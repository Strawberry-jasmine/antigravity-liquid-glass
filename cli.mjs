// Standalone Liquid Glass CDP CLI (Zero npm dependencies, Node >= 22)
// Uses shared lib/cdp.mjs transport and .runtime/ state files.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync, spawn } from 'node:child_process';
import {
  ROOT_DIR,
  RUNTIME_DIR,
  PAYLOAD_PATH,
  DAEMON_PATH,
  BUILD_SCRIPT_PATH,
  PID_PATH,
  STATE_PATH,
  LOG_PATH,
  CONTROL_PATH,
  stripProxyEnv,
  readActivePort,
  discoverLiveCdp,
  listEligiblePages,
  cdpCall,
  cdpEval,
  checkDaemonProcess,
  isDaemonProcess,
  readControlState,
  writeControlState,
} from './lib/cdp.mjs';
import { buildPayload } from './scripts/build.mjs';

stripProxyEnv(process.env);

function readDaemonStatus() {
  let pid = null;
  if (fs.existsSync(PID_PATH)) {
    const n = Number.parseInt(fs.readFileSync(PID_PATH, 'utf8').trim(), 10);
    if (Number.isFinite(n)) pid = n;
  }
  const procState = pid ? checkDaemonProcess(pid) : 'dead';
  const alive = procState === 'alive';
  let state = null;
  if (fs.existsSync(STATE_PATH)) {
    try { state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')); } catch {}
  }
  return {
    pid,
    alive,
    procState,
    daemonPath: DAEMON_PATH,
    runtimeDir: RUNTIME_DIR,
    control: readControlState(),
    state,
  };
}

function spawnDaemonDetachedWindows() {
  const exe = process.execPath.replace(/'/g, "''");
  const cwd = ROOT_DIR.replace(/'/g, "''");
  const psScript = [
    '$startup = New-CimInstance -ClassName Win32_ProcessStartup -Property @{ ShowWindow = [uint16]0 } -ClientOnly',
    `$cmd = '"' + '${exe}' + '" daemon.mjs --lg-companion'`,
    `$res = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd; CurrentDirectory = '${cwd}'; ProcessStartupInformation = $startup }`,
    'if ($res.ReturnValue -ne 0 -or -not $res.ProcessId) { exit 1 }',
    'Write-Output $res.ProcessId',
  ].join('; ');
  const out = execFileSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-Command', psScript],
    { encoding: 'utf8', timeout: 8000, windowsHide: true }
  ).trim();
  const pid = Number.parseInt(out.split(/\r?\n/).pop() || '', 10);
  if (!Number.isFinite(pid) || pid <= 0) {
    throw new Error(`Unexpected WMI PID output: ${out}`);
  }
  return pid;
}

async function handleDaemonCmd(sub = 'status') {
  if (sub === 'status') return readDaemonStatus();
  if (sub === 'stop') {
    const cur = readDaemonStatus();
    if (cur.procState === 'unknown') {
      return { stopped: false, indeterminate: true, pid: cur.pid, error: 'Unable to verify daemon process identity safely; PID file preserved.' };
    }
    if (!cur.alive || !cur.pid) {
      try { if (fs.existsSync(PID_PATH)) fs.unlinkSync(PID_PATH); } catch {}
      return { stopped: true, wasRunning: false };
    }
    try { process.kill(cur.pid, 'SIGTERM'); } catch {}
    await new Promise((r) => setTimeout(r, 350));
    if (checkDaemonProcess(cur.pid) === 'alive') {
      try { process.kill(cur.pid, 'SIGKILL'); } catch {}
    }
    try { if (fs.existsSync(PID_PATH)) fs.unlinkSync(PID_PATH); } catch {}
    return { stopped: true, wasRunning: true, pid: cur.pid };
  }
  if (sub === 'start') {
    const cur = readDaemonStatus();
    if (cur.alive) return { started: false, alreadyRunning: true, ...cur };
    if (cur.procState === 'unknown') {
      return { started: false, indeterminate: true, ...cur, error: 'Existing PID could not be verified; refusing to start duplicate daemon.' };
    }
    let childPid = null;
    if (process.platform === 'win32') {
      try {
        childPid = spawnDaemonDetachedWindows();
      } catch {}
    }
    if (!childPid) {
      const cleanEnv = stripProxyEnv({ ...process.env });
      const child = spawn(process.execPath, ['daemon.mjs', '--lg-companion'], {
        cwd: ROOT_DIR,
        detached: true,
        stdio: 'ignore',
        windowsHide: true,
        env: cleanEnv,
      });
      child.unref();
      childPid = child.pid;
    }
    for (let i = 0; i < 25; i++) {
      await new Promise((r) => setTimeout(r, 200));
      const st = readDaemonStatus();
      if (st.alive && st.state && st.state.pid === childPid && st.state.status !== 'stopped') {
        return { started: true, ...st };
      }
    }
    const finalSt = readDaemonStatus();
    const ok = Boolean(finalSt.alive && finalSt.state?.pid === childPid && finalSt.state?.status !== 'stopped');
    return { started: ok, ...(ok ? {} : { error: 'daemon_not_ready' }), ...finalSt };
  }
  if (sub === 'restart') {
    await handleDaemonCmd('stop');
    return handleDaemonCmd('start');
  }
  throw new Error(`Unknown daemon subcommand: ${sub}. Use start | stop | restart | status`);
}

async function runOnAllPages(expression, awaitPromise = false, timeoutMs = 15000) {
  const { port, guid } = readActivePort();
  const pages = await listEligiblePages(port, guid);
  if (pages.length === 0) {
    throw new Error(`No eligible Antigravity page targets found on CDP port ${port}`);
  }
  const results = [];
  for (const p of pages) {
    const value = await cdpEval(p.webSocketDebuggerUrl, expression, awaitPromise, timeoutMs);
    results.push({ title: p.title, id: p.id, value });
  }
  return { port, targetCount: pages.length, results };
}

const API_EXPR = '(window.__AG_LG || window.__AG_LG_PROTO)';

function buildStandaloneBenchExpr(ms) {
  return `(() => new Promise((resolve) => {
    const dur = Math.max(500, Math.min(12000, ${ms}));
    const api = ${API_EXPR};
    if (api && typeof api.measureFrames === 'function') {
      api.measureFrames(dur).then(resolve);
      return;
    }
    const deltas = [];
    const loafs = [];
    let po = null;
    try {
      po = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) loafs.push(e.duration);
      });
      po.observe({ type: 'long-animation-frame', buffered: false });
    } catch {}
    let prev = performance.now();
    const endAt = prev + dur;
    function tick(now) {
      const dt = now - prev;
      prev = now;
      if (dt > 0.2 && dt < 500) deltas.push(dt);
      if (now < endAt) requestAnimationFrame(tick);
      else {
        try { po?.disconnect(); } catch {}
        deltas.sort((a, b) => a - b);
        const n = deltas.length || 1;
        const avg = deltas.reduce((s, v) => s + v, 0) / n;
        const dropped = deltas.filter((d) => d > 20).length;
        resolve({
          source: 'bare-host',
          frames: deltas.length,
          avgMs: +avg.toFixed(2),
          estFps: avg > 0 ? +(1000 / avg).toFixed(1) : 0,
          p50Ms: +(deltas[Math.floor(n * 0.5)] || 0).toFixed(2),
          p95Ms: +(deltas[Math.floor(n * 0.95)] || 0).toFixed(2),
          p99Ms: +(deltas[Math.floor(n * 0.99)] || 0).toFixed(2),
          maxMs: +(deltas[n - 1] || 0).toFixed(2),
          droppedFrames: dropped,
          droppedPct: +((dropped * 100) / n).toFixed(2),
          loafCount: loafs.length,
          loafMaxMs: loafs.length ? +Math.max(...loafs).toFixed(2) : 0,
        });
      }
    }
    requestAnimationFrame(tick);
  }))()`;
}

const PROBE_DOM_EXPR = `(() => {
  const detectTheme = () => {
    const de = document.documentElement;
    const body = document.body;
    const attr = (de.getAttribute('data-theme') || '').toLowerCase();
    if (attr === 'light' || attr === 'dark') return attr;
    const cs = (de.style?.colorScheme || '').toLowerCase();
    if (cs.includes('light') && !cs.includes('dark')) return 'light';
    if (cs.includes('dark') && !cs.includes('light')) return 'dark';
    if (body) {
      if (body.classList.contains('light') || body.classList.contains('light-theme') || body.classList.contains('theme-light')) return 'light';
      if (body.classList.contains('dark') || body.classList.contains('dark-theme') || body.classList.contains('theme-dark')) return 'dark';
    }
    const bg = getComputedStyle(body || de).backgroundColor || '';
    const m = bg.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/);
    if (m) return ((0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255 < 0.5) ? 'dark' : 'light';
    return 'dark';
  };
  const sels = ['[data-testid="agent-input-box"]', '.surface-composer-card', '.agy-composer-footer', '[data-testid="conversation-view"]', '[data-has-browser-hole="true"]'];
  const map = {};
  for (const s of sels) {
    const els = [...document.querySelectorAll(s)];
    map[s] = els.slice(0, 4).map(el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), bg: cs.backgroundColor, br: cs.borderTopLeftRadius, bf: cs.backdropFilter };
    });
  }
  return { title: document.title, theme: detectTheme(), dpr: window.devicePixelRatio, map };
})()`;

async function runDoctor() {
  const checks = [];
  const add = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });

  const major = Number.parseInt(process.versions.node.split('.')[0], 10);
  add('node_version', major >= 22, `v${process.versions.node}`);

  let payloadOk = false;
  let payloadVer = null;
  try {
    const code = fs.readFileSync(PAYLOAD_PATH, 'utf8');
    new vm.Script(code, { filename: 'payload.js' });
    const m = code.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/);
    payloadVer = m ? m[1] : 'unknown';
    payloadOk = true;
  } catch (err) {
    add('payload_syntax', false, err.message);
  }
  if (payloadOk) add('payload_syntax', true, { version: payloadVer, bytes: fs.statSync(PAYLOAD_PATH).size });

  if (fs.existsSync(BUILD_SCRIPT_PATH)) {
    try {
      const b = buildPayload({ checkOnly: true });
      const diskCode = fs.readFileSync(PAYLOAD_PATH, 'utf8').replace(/\r\n/g, '\n');
      const diskSha = crypto.createHash('sha256').update(diskCode).digest('hex').slice(0, 12);
      const inSync = diskSha === b.sha256;
      add('modular_build_check', Boolean(b.ok && inSync), {
        modules: b.modules,
        version: b.version,
        sha256: b.sha256,
        diskSha256: diskSha,
        inSync,
      });
    } catch (err) {
      add('modular_build_check', false, err.message);
    }
  }

  const daemon = readDaemonStatus();
  add('daemon_running', daemon.alive, {
    pid: daemon.pid,
    status: daemon.state?.status || null,
    transport: daemon.state?.transport || 'one-shot',
    openSockets: daemon.state?.openSockets ?? 0,
    controlEnabled: daemon.control.enabled,
  });

  const cdp = await discoverLiveCdp();
  add('cdp_reachable', Boolean(cdp && cdp.pages.length > 0), cdp ? { port: cdp.port, source: cdp.source, eligiblePages: cdp.pages.length } : 'No reachable CDP port');

  let liveStatus = null;
  if (cdp && cdp.pages.length > 0) {
    try {
      liveStatus = await cdpEval(cdp.pages[0].webSocketDebuggerUrl, `${API_EXPR} ? ${API_EXPR}.getStatus() : null`, false, 6000);
      add('payload_live', Boolean(liveStatus && liveStatus.enabled), liveStatus ? {
        version: liveStatus.version,
        theme: liveStatus.theme,
        rendererMode: liveStatus.rendererMode,
        rafActive: liveStatus.rafActive,
        caps: liveStatus.caps,
        features: liveStatus.features,
      } : 'Not injected');
      if (liveStatus) {
        add('caps_quota_rpc', Boolean(liveStatus.caps?.quotaRpc), liveStatus.hud?.quotaSource);
        add('caps_asp_events', Boolean(liveStatus.caps?.aspEvents), { tps: liveStatus.hud?.tps, contextUsed: liveStatus.hud?.contextUsed });
        add('caps_composer_footer', Boolean(liveStatus.caps?.composerFooter), { hudEnabled: liveStatus.hud?.enabled });
        add('caps_webgl2', Boolean(liveStatus.caps?.webgl2), liveStatus.gpuRenderer);
        add('caps_host_bridge', Boolean(liveStatus.hostBridge), { connected: Boolean(liveStatus.hostBridge), editor: liveStatus.hostEditor || null });
        add('idle_zero_raf', liveStatus.rafActive === false, { rafActive: liveStatus.rafActive, totalRafTicks: liveStatus.totalRafTicks });
      }
    } catch (err) {
      add('payload_live', false, err.message);
    }
  }

  return {
    ok: checks.every((c) => c.ok),
    runtimeFiles: {
      pid: fs.existsSync(PID_PATH),
      state: fs.existsSync(STATE_PATH),
      log: fs.existsSync(LOG_PATH),
      control: fs.existsSync(CONTROL_PATH),
    },
    checks,
  };
}

async function runSelfTest() {
  const steps = [];
  const rec = (name, ok, detail) => steps.push({ name, ok: Boolean(ok), detail });

  const { port, guid } = readActivePort();
  const pages = await listEligiblePages(port, guid);
  if (pages.length === 0) throw new Error(`No eligible Antigravity page targets on port ${port}`);
  const wsUrl = pages[0].webSocketDebuggerUrl;

  const st0 = await cdpEval(wsUrl, `${API_EXPR}?.getStatus?.()`, false, 6000);
  rec('live_injected', Boolean(st0?.enabled), { version: st0?.version, mode: st0?.mode });
  if (!st0?.enabled) return { ok: false, steps };

  // 0. Namespace & alias check + estHz resampling check
  const nsCheck = await cdpEval(wsUrl, '({ hasPrimary: Boolean(window.__AG_LG), hasAlias: Boolean(window.__AG_LG_PROTO), sameRef: window.__AG_LG === window.__AG_LG_PROTO, hasResample: typeof window.__AG_LG?.resampleDisplayHz === "function" })', false, 6000);
  await cdpEval(wsUrl, 'window.__AG_LG.resampleDisplayHz(10)', false, 6000);
  await new Promise((r) => setTimeout(r, 350));
  const afterResample = await cdpEval(wsUrl, '({ estHz: window.__AG_LG.getStatus().estHz, rafActive: window.__AG_LG.getStatus().rafActive })', false, 6000);
  rec('namespace_and_hz_resample', Boolean(nsCheck.hasPrimary && nsCheck.hasAlias && nsCheck.sameRef && nsCheck.hasResample && afterResample.estHz >= 50 && afterResample.rafActive === false), {
    ...nsCheck,
    ...afterResample,
  });

  // 1. probe-dom returns real native theme
  const dom = await cdpEval(wsUrl, PROBE_DOM_EXPR, false, 6000);
  rec('probe_dom_theme', dom?.theme === 'dark' || dom?.theme === 'light', { theme: dom?.theme, dpr: dom?.dpr });

  // 2. capabilities check
  const caps = st0.caps || {};
  rec('capabilities', Boolean(caps.quotaRpc && caps.aspEvents && caps.composerFooter && caps.webgl2), caps);

  // 3. feature decoupling test: disable optics -> HUD stays mounted & enabled, then restore optics
  const origOptics = st0.features?.optics !== false;
  try {
    await cdpEval(wsUrl, `${API_EXPR}.setFeature("optics", false, { persist: false })`, false, 6000);
    const stNoOpt = await cdpEval(wsUrl, `${API_EXPR}.getStatus()`, false, 6000);
    const hudOkWithoutOptics = stNoOpt?.features?.optics === false && stNoOpt?.rendererMode === 'disabled' && stNoOpt?.hud?.enabled === true;
    rec('feature_optics_decoupled_from_hud', hudOkWithoutOptics, {
      optics: stNoOpt?.features?.optics,
      rendererMode: stNoOpt?.rendererMode,
      hudEnabled: stNoOpt?.hud?.enabled,
    });
  } finally {
    await cdpEval(wsUrl, `${API_EXPR}.setFeature("optics", ${origOptics}, { persist: false })`, false, 6000);
  }

  // 4. HUD card open/close round-trip
  await cdpEval(wsUrl, `${API_EXPR}.openHudCard({ pin: true })`, false, 6000);
  const hudOpen = await cdpEval(wsUrl, `${API_EXPR}.getHudState().expanded`, false, 6000);
  await cdpEval(wsUrl, `${API_EXPR}.closeHudCard()`, false, 6000);
  const hudClosed = await cdpEval(wsUrl, `${API_EXPR}.getHudState().expanded`, false, 6000);
  rec('hud_card_toggle', hudOpen === true && hudClosed === false, { hudOpen, hudClosed });

  // 4b. Accent theme lossless toggle round-trip
  const origAccent = st0.accent || 'amber-obsidian';
  try {
    await cdpEval(wsUrl, `${API_EXPR}.setAccent("jade-amber", { persist: false })`, false, 6000);
    const jadeState = await cdpEval(wsUrl, '({ attr: document.documentElement.getAttribute("data-ag-lg-accent"), link: getComputedStyle(document.documentElement).getPropertyValue("--link").trim() })', false, 6000);
    await cdpEval(wsUrl, `${API_EXPR}.setAccent("off", { persist: false })`, false, 6000);
    const offState = await cdpEval(wsUrl, '({ attr: document.documentElement.getAttribute("data-ag-lg-accent"), link: getComputedStyle(document.documentElement).getPropertyValue("--link").trim() })', false, 6000);
    rec('accent_theme_roundtrip', jadeState.attr === 'jade-amber' && jadeState.link !== offState.link && offState.attr === null, { jadeState, offState });
  } finally {
    await cdpEval(wsUrl, `${API_EXPR}.setAccent(${JSON.stringify(origAccent)}, { persist: false })`, false, 6000);
  }

  // 4c. Host bridge attached with zero global claim leak
  const bridgeCheck = await cdpEval(wsUrl, '(() => ({ hostBridge: Boolean(window.__AG_LG?.getStatus?.().hostBridge), hostEditor: window.__AG_LG?.getStatus?.().hostEditor || null, claimLeak: typeof window.__AG_LG_CLAIM_BRIDGE, nativeReveal: typeof window.electronNative?.revealInFilePicker }))()', false, 6000);
  rec('host_bridge_zero_leak', Boolean(bridgeCheck.hostBridge && bridgeCheck.claimLeak === 'undefined' && bridgeCheck.nativeReveal === 'function'), bridgeCheck);

  // 4d. Static URI security matrix (24 cases against src/features/ctx-menu.js allowlist)
  try {
    const ctxSrc = fs.readFileSync(path.join(ROOT_DIR, 'src', 'features', 'ctx-menu.js'), 'utf8');
    const constPart = ctxSrc.slice(ctxSrc.indexOf('const CLIENT_ALLOWED_OPEN_EXTS'), ctxSrc.indexOf('// Private closure-isolated'));
    const fnPart = ctxSrc.slice(ctxSrc.indexOf('function parseLocalFileUri'), ctxSrc.indexOf('function computeWorkspaceRelativePath'));
    const parseLocalFileUri = new Function(`${constPart}\n${fnPart}\nreturn parseLocalFileUri;`)();
    const cases = [
      { n: 'encoded_colon_hash', u: 'file:///c%3A/Users/Alice/doc.md#L10-L20', ok: true, blk: false, line: 10 },
      { n: 'unicode_special', u: 'file:///c%3A/Users/Alice/' + encodeURIComponent("测试 & (1) 'a,b' $x [2].txt"), ok: true, blk: false },
      { n: 'pdf_allowed', u: 'file:///c%3A/Users/Alice/report.pdf', ok: true, blk: false },
      { n: 'docx_allowed', u: 'file:///c%3A/Users/Alice/paper.docx', ok: true, blk: false },
      { n: 'js_blocked_ed_ok', u: 'file:///c%3A/Users/Alice/app.js', ok: true, blk: true, ed: true },
      { n: 'mjs_blocked_ed_ok', u: 'file:///c%3A/Users/Alice/daemon.mjs', ok: true, blk: true, ed: true },
      { n: 'py_blocked_ed_ok', u: 'file:///c%3A/Users/Alice/run.py', ok: true, blk: true, ed: true },
      { n: 'pyc_blocked', u: 'file:///c%3A/Users/Alice/run.pyc', ok: true, blk: true },
      { n: 'wsc_blocked', u: 'file:///c%3A/Users/Alice/evil.wsc', ok: true, blk: true },
      { n: 'msix_blocked', u: 'file:///c%3A/Users/Alice/pkg.msix', ok: true, blk: true },
      { n: 'docm_macro_blocked', u: 'file:///c%3A/Users/Alice/macro.docm', ok: true, blk: true },
      { n: 'ps1_blocked_ed_ok', u: 'file:///c%3A/Users/Alice/run.ps1', ok: true, blk: true, ed: true },
      { n: 'exe_blocked_ed_no', u: 'file:///c%3A/Users/Alice/tool.exe', ok: true, blk: true, ed: false },
      { n: 'iso_blocked', u: 'file:///c%3A/Users/Alice/disk.iso', ok: true, blk: true },
      { n: 'theme_blocked', u: 'file:///c%3A/Users/Alice/evil.theme', ok: true, blk: true },
      { n: 'extensionless_blocked', u: 'file:///c%3A/Users/Alice/Makefile', ok: true, blk: true, ed: true },
      { n: 'unc_host', u: 'file://evil-server/share/a.txt', ok: false },
      { n: 'five_slash_unc', u: 'file://///evil-server/share/a.txt', ok: false },
      { n: 'four_slash_unc', u: 'file:////evil-server/share/a.txt', ok: false },
      { n: 'trailing_dot', u: 'file:///c%3A/Users/Alice/evil.exe.', ok: false },
      { n: 'ads', u: 'file:///c%3A/Users/Alice/a.txt::$DATA', ok: false },
      { n: 'reserved_nul', u: 'file:///c%3A/Users/Alice/NUL.txt', ok: false },
      { n: 'rtlo_bidi', u: 'file:///c%3A/Users/Alice/doc\u202Etxt.exe', ok: false },
      { n: 'encoded_slash', u: 'file:///c%3A/Users/Alice/a%2Fb.txt', ok: false },
      { n: 'traversal', u: 'file:///c%3A/Users/Alice/../Windows/win.ini', ok: false },
    ];
    const fails = [];
    for (const c of cases) {
      const g = parseLocalFileUri(c.u);
      if (Boolean(g) !== c.ok) fails.push(c.n);
      else if (c.ok && (g.openBlocked !== c.blk || (c.line && g.line !== c.line) || (typeof c.ed === 'boolean' && g.canOpenEditor !== c.ed))) fails.push(c.n);
    }
    rec('uri_security_matrix', fails.length === 0, { total: cases.length, fails });
  } catch (err) {
    rec('uri_security_matrix', false, err.message);
  }

  // 4e. Vivid ::selection CSS & panel compact feature toggles check
  const styleAndPanel = await (async () => {
    const cssText = await cdpEval(wsUrl, 'document.getElementById("ag-lg-proto-style")?.textContent || ""', false, 6000);
    const hasSelectionRule = cssText.includes('body[data-agy-theme] ::selection') && cssText.includes('rgba(245, 166, 56, 0.44)');
    const wasDemoOpen = Boolean(st0.demoActive);
    try {
      if (!wasDemoOpen) await cdpEval(wsUrl, `${API_EXPR}.toggleDemo(true, { persist: false })`, false, 6000);
      const featBtns = await cdpEval(wsUrl, '[...document.querySelectorAll("#ag-lg-proto-demo .ag-lg-feat-btn")].map(b => ({ feat: b.getAttribute("data-feat"), active: b.getAttribute("data-active") }))', false, 6000);
      return { hasSelectionRule, featBtns };
    } finally {
      if (!wasDemoOpen) await cdpEval(wsUrl, `${API_EXPR}.toggleDemo(false, { persist: false })`, false, 6000);
    }
  })();
  rec('selection_css_and_panel_toggles', Boolean(styleAndPanel.hasSelectionRule && styleAndPanel.featBtns.length === 4), styleAndPanel);

  // 4f. Live chat file context menu E2E (if a file link is currently visible in conversation view)
  const liveLink = await cdpEval(wsUrl, `(() => {
    const el = document.querySelector('[data-testid="conversation-view"] [data-uri^="file:"], [data-markdown-root] [data-uri^="file:"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.top < 0 || r.bottom > window.innerHeight) return null;
    return { x: Math.round(r.left + Math.min(r.width * 0.5, 40)), y: Math.round(r.top + r.height * 0.5) };
  })()`, false, 6000);
  if (liveLink) {
    await cdpCall(wsUrl, 'Input.dispatchMouseEvent', { type: 'mouseMoved', x: liveLink.x, y: liveLink.y });
    await cdpCall(wsUrl, 'Input.dispatchMouseEvent', { type: 'mousePressed', x: liveLink.x, y: liveLink.y, button: 'right', buttons: 2, clickCount: 1 });
    await cdpCall(wsUrl, 'Input.dispatchMouseEvent', { type: 'mouseReleased', x: liveLink.x, y: liveLink.y, button: 'right', buttons: 0, clickCount: 1 });
    await new Promise((r) => setTimeout(r, 200));
    const menuCheck = await cdpEval(wsUrl, `(() => {
      const m = document.getElementById('ag-lg-ctx-menu');
      if (!m) return { open: false };
      const st = window.__AG_LG.getStatus();
      return {
        open: true,
        hasCanvas: Boolean(m.querySelector('canvas.ag-lg-cv')),
        hasMenuOpt: st.opticalSurfaces.some((s) => s.kind === 'menu'),
        items: [...m.querySelectorAll('.ag-lg-ctx-item .ag-lg-ctx-label')].map((n) => n.textContent.trim()),
      };
    })()`, false, 6000);
    await cdpCall(wsUrl, 'Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdpCall(wsUrl, 'Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await new Promise((r) => setTimeout(r, 150));
    const closed = await cdpEval(wsUrl, `!document.getElementById('ag-lg-ctx-menu')`, false, 6000);
    const hasFileItems = Array.isArray(menuCheck.items)
      && menuCheck.items.some((s) => /复制文件路径|Copy File Path/.test(s))
      && menuCheck.items.some((s) => /在文件夹中显示|Reveal in File Explorer/.test(s));
    rec('live_file_ctx_menu_e2e', Boolean(menuCheck.open && menuCheck.hasCanvas && menuCheck.hasMenuOpt && hasFileItems && closed), { ...menuCheck, closed });
  }

  // 5. Passive 0-rAF & frame headroom check (wait until settled before measuring)
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const settled = await cdpEval(wsUrl, `${API_EXPR}.getStatus().rafActive === false`, false, 4000);
    if (settled) break;
  }
  const bench = await cdpEval(wsUrl, buildStandaloneBenchExpr(2000), true, 12000);
  const perfOk = bench.rafActiveAfter === false && bench.scriptP95Ms <= 1.0 && bench.loafCount === 0 && bench.payloadTicks === 0;
  rec('idle_perf_budget', perfOk, {
    estFps: bench.estFps,
    payloadTicks: bench.payloadTicks,
    glDraws: bench.glDraws,
    scriptP95Ms: bench.scriptP95Ms,
    loafCount: bench.loafCount,
    rafActiveAfter: bench.rafActiveAfter,
  });

  return { ok: steps.every((s) => s.ok), port, target: pages[0].title, steps };
}

async function main() {
  const [cmd = 'status', arg1, arg2] = process.argv.slice(2);
  let out;
  if (cmd === 'inject') {
    writeControlState(true, 'cli-inject');
    const payload = fs.readFileSync(PAYLOAD_PATH, 'utf8');
    out = await runOnAllPages(payload, false);
  } else if (cmd === 'enable') {
    writeControlState(true, 'cli-enable');
    const payload = fs.readFileSync(PAYLOAD_PATH, 'utf8');
    out = await runOnAllPages(payload, false);
  } else if (cmd === 'disable') {
    writeControlState(false, 'cli-disable');
    out = await runOnAllPages(`(() => { window.__AG_LG_DISABLED = true; const api = ${API_EXPR}; return api ? api.disable() : { disabled: true, wasAbsent: true }; })()`);
  } else if (cmd === 'reload') {
    const built = fs.existsSync(BUILD_SCRIPT_PATH) ? buildPayload({ checkOnly: false }) : null;
    writeControlState(true, 'cli-reload');
    const payload = fs.readFileSync(PAYLOAD_PATH, 'utf8');
    const injected = await runOnAllPages(payload, false);
    out = { built, injected };
  } else if (cmd === 'status') {
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.getStatus() : { enabled: false, disabledByUser: Boolean(window.__AG_LG_DISABLED) }; })()`);
  } else if (cmd === 'mode') {
    const m = arg1 || 'dispersion';
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.setMode(${JSON.stringify(m)}) : { error: "not_injected" }; })()`);
  } else if (cmd === 'accent') {
    const a = arg1 || 'amber-obsidian';
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.setAccent(${JSON.stringify(a)}, { withToast: true }) : { error: "not_injected" }; })()`);
  } else if (cmd === 'ambient') {
    const m = arg1 || 'auto';
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.setAmbient(${JSON.stringify(m)}) : { error: "not_injected" }; })()`);
  } else if (cmd === 'lang') {
    const l = arg1 || 'zh';
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.setLang(${JSON.stringify(l)}) : { error: "not_injected" }; })()`);
  } else if (cmd === 'demo') {
    const on = arg1 === 'off' ? 'false' : arg1 === 'on' ? 'true' : '';
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.toggleDemo(${on}) : { error: "not_injected" }; })()`);
  } else if (cmd === 'feature') {
    if (!arg1 || !['on', 'off'].includes(arg2)) {
      throw new Error('Usage: node cli.mjs feature <optics|surfaces|panel|ctxMenu|hud|accent> <on|off>');
    }
    const enabled = arg2 === 'on';
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.setFeature(${JSON.stringify(arg1)}, ${enabled}) : { error: "not_injected" }; })()`);
  } else if (cmd === 'hud') {
    const sub = arg1 || 'status';
    if (sub === 'status') {
      out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.getHudState() : { error: "not_injected" }; })()`);
    } else if (sub === 'on' || sub === 'off') {
      out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.toggleHud(${sub === 'on'}) : { error: "not_injected" }; })()`);
    } else if (sub === 'open') {
      out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? (api.openHudCard({ pin: true }), api.getHudState()) : { error: "not_injected" }; })()`);
    } else if (sub === 'close') {
      out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? (api.closeHudCard(), api.getHudState()) : { error: "not_injected" }; })()`);
    } else {
      throw new Error(`Unknown hud subcommand: ${sub}. Use status | on | off | open | close`);
    }
  } else if (cmd === 'refresh-quota') {
    out = await runOnAllPages(`(() => { const api = ${API_EXPR}; return api ? api.refreshQuota(true).then((ok) => ({ ok, hud: api.getHudState() })) : { error: "not_injected" }; })()`, true, 15000);
  } else if (cmd === 'bench') {
    const ms = Number.parseInt(arg1 || '2500', 10) || 2500;
    const scenario = arg2 || 'passive';
    if (scenario === 'sweep') {
      out = await runOnAllPages(
        `(() => { const api = ${API_EXPR}; return api && api.benchSweep ? api.benchSweep(${ms}) : { error: "not_injected" }; })()`,
        true,
        ms + 10000
      );
    } else {
      out = await runOnAllPages(buildStandaloneBenchExpr(ms), true, ms + 10000);
    }
  } else if (cmd === 'shot') {
    const outPath = arg1;
    if (!outPath) throw new Error('Usage: node cli.mjs shot <out.png> [clipJson]');
    const clip = arg2 ? JSON.parse(arg2) : undefined;
    const { port } = readActivePort();
    const pages = await listEligiblePages(port);
    if (pages.length === 0) throw new Error(`No eligible Antigravity page targets found on CDP port ${port}`);
    const target = pages[0];
    const params = { format: 'png' };
    if (clip) params.clip = { x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: clip.scale || 1 };
    const res = await cdpCall(target.webSocketDebuggerUrl, 'Page.captureScreenshot', params, 15000);
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, Buffer.from(res.data, 'base64'));
    out = { port, title: target.title, saved: path.resolve(outPath), bytes: fs.statSync(outPath).size, clip: params.clip || null };
  } else if (cmd === 'daemon') {
    out = await handleDaemonCmd(arg1 || 'status');
    if (out?.error || (arg1 === 'start' && !out?.started && !out?.alreadyRunning)) {
      process.exitCode = 1;
    }
  } else if (cmd === 'eval') {
    if (!arg1) throw new Error('Usage: node cli.mjs eval <jsExpr>');
    out = await runOnAllPages(arg1, true, 15000);
  } else if (cmd === 'probe-dom') {
    out = await runOnAllPages(PROBE_DOM_EXPR);
  } else if (cmd === 'doctor') {
    out = await runDoctor();
    if (!out.ok) process.exitCode = 1;
  } else if (cmd === 'selftest') {
    out = await runSelfTest();
    if (!out.ok) process.exitCode = 1;
  } else {
    console.error(
      'Usage: node cli.mjs <status|inject|reload|enable|disable|mode <dispersion|refract|blur>|accent <amber-obsidian|jade-amber|terracotta-warm|amber|jade|terracotta|off>|ambient <auto|on|off>|lang <zh|en>|demo <on|off>|feature <optics|surfaces|panel|ctxMenu|hud|accent> <on|off>|hud <status|on|off|open|close>|refresh-quota|bench [ms] [passive|sweep]|shot <png> [clipJson]|daemon <start|stop|restart|status>|probe-dom|doctor|selftest|eval <expr>>'
    );
    process.exit(1);
  }
  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
