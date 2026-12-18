// Standalone Zero-Dependency Liquid Glass Companion Daemon (Node >= 22)
// - Monitors %APPDATA%\Antigravity\DevToolsActivePort dynamically (survives account switches & restarts)
// - Direct 127.0.0.1 HTTP + one-shot WebSocket via lib/cdp.mjs (zero proxy interference)
// - Debounced hot-reload with node:vm syntax precheck, SHA-256 diffing, and per-target error circuit breaker
// - Respects .runtime/control.json & window.__AG_LG_DISABLED; NEVER kills or modifies Antigravity host
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFile, spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import {
  PAYLOAD_PATH,
  PID_PATH,
  STATE_PATH,
  LOG_PATH,
  ensureRuntimeDir,
  stripProxyEnv,
  writeJsonAtomic,
  discoverLiveCdp,
  CdpSessionPool,
  checkDaemonProcess,
  isAntigravityProcessRunning,
  readControlState,
} from './lib/cdp.mjs';

stripProxyEnv(process.env);
ensureRuntimeDir();

const NODE_MAJOR = Number.parseInt(process.versions.node.split('.')[0], 10);
if (!Number.isFinite(NODE_MAJOR) || NODE_MAJOR < 22 || typeof WebSocket !== 'function') {
  try {
    writeJsonAtomic(STATE_PATH, {
      pid: process.pid,
      status: 'node-version-unsupported',
      nodeVersion: process.versions.node,
      hint: 'Antigravity Liquid Glass requires Node.js >= 22 (with native WebSocket).',
      updatedAt: new Date().toISOString(),
    });
  } catch {}
  process.exit(1);
}

const POLL_HEALTHY_MS = 3000;
const POLL_WAITING_MS = 1500;
const PAYLOAD_DEBOUNCE_MS = 300;
const STATE_HEARTBEAT_MS = 30000;
const TARGET_MAX_ERRORS = 3;
const TARGET_PAUSE_MS = 5 * 60 * 1000;
const MAX_LOG_BYTES = 256 * 1024;
const FS_IO_TIMEOUT_MS = 2500;
const ACTION_DEDUP_MS = 1000;

const BRIDGE_POLL_MS = 25000;

// Conservative safe document/media allowlist for "Open with default app" (UseShellExecute=true).
// Executables, scripts (.py/.pyc/.wsc/.ps1/.js/.vbs/...), installers (.msi/.msu/.msix),
// macro-enabled Office (.docm/.xlsm/.pptm), HTML/SVG, directories and extensionless files
// are intentionally excluded and routed to "Reveal in Folder" or "Open in External Editor".
const ALLOWED_OPEN_EXTS = new Set([
  '.pdf', '.txt', '.md', '.markdown', '.mdx', '.csv', '.tsv', '.log',
  '.json', '.jsonc', '.yaml', '.yml', '.xml', '.toml', '.ini', '.rtf', '.epub', '.tex', '.bib',
  '.docx', '.xlsx', '.pptx', '.odt', '.ods', '.odp',
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico', '.tif', '.tiff', '.avif',
  '.mp4', '.webm', '.mkv', '.mov', '.avi', '.mp3', '.wav', '.flac', '.ogg', '.m4a',
]);

const CTRL_OR_BIDI_RE = /[\x00-\x1f\x7f\u200e\u200f\u202a-\u202e\u2066-\u2069]/;
const WIN_RESERVED_NAME_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
const SYSTEM_ROOT = process.env.SystemRoot || 'C:\\Windows';
const POWERSHELL_EXE = path.win32.join(SYSTEM_ROOT, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
const EXPLORER_EXE = path.win32.join(SYSTEM_ROOT, 'explorer.exe');
const realpathNativeAsync = promisify(fs.realpath.native);

const BLOCKED_EDITOR_BIN_EXTS = new Set([
  '.exe', '.dll', '.sys', '.drv', '.ocx', '.msi', '.msp', '.mst', '.com',
  '.scr', '.pif', '.cpl', '.msc', '.lnk', '.iso', '.img', '.vhd', '.vhdx', '.jar',
]);

let cachedEditorInfo = undefined;
function detectSafeEditor() {
  if (cachedEditorInfo && cachedEditorInfo.exe && fs.existsSync(cachedEditorInfo.exe)) {
    return cachedEditorInfo;
  }
  const localApp = process.env.LOCALAPPDATA || '';
  const pf = process.env.ProgramFiles || 'C:\\Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  const candidates = [
    { name: 'VS Code', lineMode: 'vscode', exe: localApp ? path.win32.join(localApp, 'Programs', 'Microsoft VS Code', 'Code.exe') : '' },
    { name: 'VS Code', lineMode: 'vscode', exe: path.win32.join(pf, 'Microsoft VS Code', 'Code.exe') },
    { name: 'Cursor', lineMode: 'vscode', exe: localApp ? path.win32.join(localApp, 'Programs', 'cursor', 'Cursor.exe') : '' },
    { name: 'Notepad++', lineMode: 'npp', exe: path.win32.join(pf, 'Notepad++', 'notepad++.exe') },
    { name: 'Notepad++', lineMode: 'npp', exe: path.win32.join(pf86, 'Notepad++', 'notepad++.exe') },
    { name: 'Sublime', lineMode: 'sublime', exe: path.win32.join(pf, 'Sublime Text', 'sublime_text.exe') },
    { name: 'Notepad', lineMode: 'none', exe: path.win32.join(SYSTEM_ROOT, 'System32', 'notepad.exe') },
  ];
  for (const c of candidates) {
    if (c.exe && fs.existsSync(c.exe)) {
      cachedEditorInfo = c;
      return c;
    }
  }
  cachedEditorInfo = null;
  return null;
}
const FIXED_OPEN_PS_CMD = [
  '$p = $env:AG_LG_OPEN_TARGET;',
  'if (-not $p) { [Console]::Error.WriteLine("EMPTY_PATH"); exit 2 }',
  'try {',
  '  $psi = New-Object System.Diagnostics.ProcessStartInfo;',
  '  $psi.FileName = $p;',
  '  $psi.UseShellExecute = $true;',
  '  $d = [System.IO.Path]::GetDirectoryName($p);',
  '  if ($d) { $psi.WorkingDirectory = $d }',
  '  [void][System.Diagnostics.Process]::Start($psi);',
  '} catch {',
  '  [Console]::Error.WriteLine($_.Exception.Message);',
  '  exit 1',
  '}',
].join(' ');

function withTimeout(promise, ms, code = 'io_timeout') {
  let t;
  const timeoutP = new Promise((_, reject) => {
    t = setTimeout(() => reject(Object.assign(new Error(code), { code })), ms);
  });
  return Promise.race([promise, timeoutP]).finally(() => clearTimeout(t));
}

function validateWindowsPathString(raw) {
  if (typeof raw !== 'string' || raw.length < 3 || raw.length > 32767) return { ok: false, code: 'invalid_path' };
  if (CTRL_OR_BIDI_RE.test(raw) || raw.includes('"')) return { ok: false, code: 'invalid_chars' };
  let p = raw.trim();
  if (/^\\\\\?\\[A-Za-z]:\\/.test(p)) p = p.slice(4);
  if (/^(?:\\\\|\/\/|\\\?\?\\)/.test(p)) return { ok: false, code: 'unc_blocked' };
  if (/(?:^|[\\/])\.\.?(?:[\\/]|$)/.test(p)) return { ok: false, code: 'traversal_blocked' };
  const norm = path.win32.normalize(p);
  if (!/^[A-Za-z]:\\/.test(norm) || norm.startsWith('\\\\')) return { ok: false, code: 'invalid_path' };
  if (norm.indexOf(':', 2) !== -1) return { ok: false, code: 'ads_blocked' };
  const rest = norm.slice(3);
  if (rest) {
    const segs = rest.split('\\').filter(Boolean);
    for (const seg of segs) {
      if (seg === '.' || seg === '..') return { ok: false, code: 'traversal_blocked' };
      if (/[. ]$/.test(seg)) return { ok: false, code: 'invalid_segment' };
      if (WIN_RESERVED_NAME_RE.test(seg)) return { ok: false, code: 'device_blocked' };
    }
  }
  return { ok: true, norm };
}

async function validateLocalFileForOp(rawPath, op) {
  const v1 = validateWindowsPathString(rawPath);
  if (!v1.ok) return v1;
  let realPath;
  try {
    realPath = await withTimeout(realpathNativeAsync(v1.norm), FS_IO_TIMEOUT_MS, 'io_timeout');
  } catch (err) {
    if (err?.code === 'ENOENT' || err?.code === 'ENOTDIR') return { ok: false, code: 'not_found' };
    if (err?.code === 'io_timeout') return { ok: false, code: 'io_timeout' };
    return { ok: false, code: 'stat_failed', detail: String(err?.code || err?.message || '').slice(0, 80) };
  }
  const v2 = validateWindowsPathString(realPath);
  if (!v2.ok) return { ok: false, code: v2.code === 'unc_blocked' ? 'unc_blocked' : 'invalid_realpath' };
  realPath = v2.norm;
  let st;
  try {
    st = await withTimeout(fs.promises.stat(realPath), FS_IO_TIMEOUT_MS, 'io_timeout');
  } catch (err) {
    if (err?.code === 'ENOENT' || err?.code === 'ENOTDIR') return { ok: false, code: 'not_found' };
    if (err?.code === 'io_timeout') return { ok: false, code: 'io_timeout' };
    return { ok: false, code: 'stat_failed' };
  }
  const isFile = st.isFile();
  const isDir = st.isDirectory();
  if (!isFile && !isDir) return { ok: false, code: 'unsupported_type' };
  if (op === 'open') {
    if (!isFile) return { ok: false, code: 'blocked_ext', ext: '' };
    const ext = path.win32.extname(realPath.replace(/[. ]+$/, '')).toLowerCase();
    if (!ext || !ALLOWED_OPEN_EXTS.has(ext)) {
      return { ok: false, code: 'blocked_ext', ext };
    }
  }
  if (op === 'open-editor') {
    if (!isFile) return { ok: false, code: 'not_a_file' };
    const ext = path.win32.extname(realPath.replace(/[. ]+$/, '')).toLowerCase();
    if (ext && BLOCKED_EDITOR_BIN_EXTS.has(ext)) {
      return { ok: false, code: 'blocked_ext', ext };
    }
  }
  const cleanUri = pathToFileURL(realPath).href;
  return { ok: true, realPath, cleanUri, isFile, isDir };
}

let actionInFlight = false;
const recentActionMap = new Map(); // `${op}:${lowerPath}` -> ts

function pruneRecentActions(now) {
  for (const [k, ts] of recentActionMap.entries()) {
    if (now - ts > ACTION_DEDUP_MS * 3) recentActionMap.delete(k);
  }
}

async function handleHostFileAction(req) {
  const op = String(req?.op || '');
  const rawPath = req?.fsPath;
  if (!['open', 'open-editor', 'reveal', 'validate-reveal'].includes(op)) {
    return { ok: false, code: 'invalid_op' };
  }
  if (process.platform !== 'win32') {
    return { ok: false, code: 'unsupported_platform' };
  }
  if (actionInFlight) {
    return { ok: false, code: 'busy' };
  }
  actionInFlight = true;
  const safeBase = typeof rawPath === 'string' ? path.win32.basename(rawPath).slice(0, 64) : '?';
  try {
    const checked = await validateLocalFileForOp(rawPath, op);
    if (!checked.ok) {
      log('WARN', 'Host file action rejected', { op, base: safeBase, code: checked.code });
      return checked;
    }
    const now = Date.now();
    pruneRecentActions(now);
    const dedupKey = `${op}:${checked.realPath.toLowerCase()}`;
    const prevTs = recentActionMap.get(dedupKey) || 0;
    if (now - prevTs < ACTION_DEDUP_MS) {
      return { ok: true, code: 'deduped', cleanUri: checked.cleanUri };
    }
    recentActionMap.set(dedupKey, now);

    if (op === 'validate-reveal') {
      log('INFO', 'Host file action validated', { op, base: path.win32.basename(checked.realPath).slice(0, 64) });
      return { ok: true, code: 'ok', cleanUri: checked.cleanUri };
    }

    if (op === 'reveal') {
      const child = spawn(EXPLORER_EXE, [`/select,"${checked.realPath}"`], {
        windowsVerbatimArguments: true,
        windowsHide: true,
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
      log('INFO', 'Host file action executed', { op, base: path.win32.basename(checked.realPath).slice(0, 64) });
      return { ok: true, code: 'ok', cleanUri: checked.cleanUri };
    }

    if (op === 'open-editor') {
      const editor = detectSafeEditor();
      if (!editor) {
        return { ok: false, code: 'no_editor' };
      }
      const lineNum = Number.isInteger(req?.line) && req.line >= 1 && req.line <= 1000000 ? req.line : 0;
      let args;
      if (editor.lineMode === 'vscode') {
        args = ['-g', lineNum ? `${checked.realPath}:${lineNum}` : checked.realPath];
      } else if (editor.lineMode === 'npp') {
        args = lineNum ? [`-n${lineNum}`, checked.realPath] : [checked.realPath];
      } else if (editor.lineMode === 'sublime') {
        args = [lineNum ? `${checked.realPath}:${lineNum}` : checked.realPath];
      } else {
        args = [checked.realPath];
      }
      const child = spawn(editor.exe, args, {
        windowsHide: false,
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
      log('INFO', 'Host file opened in editor', {
        op,
        editor: editor.name,
        base: path.win32.basename(checked.realPath).slice(0, 64),
      });
      return { ok: true, code: 'ok', editor: editor.name };
    }

    // op === 'open': absolute system PowerShell + env-carried path + .NET ProcessStartInfo(UseShellExecute=true)
    const openRes = await new Promise((resolve) => {
      execFile(
        POWERSHELL_EXE,
        ['-NoLogo', '-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command', FIXED_OPEN_PS_CMD],
        {
          env: { ...process.env, AG_LG_OPEN_TARGET: checked.realPath },
          windowsHide: true,
          timeout: 12000,
          maxBuffer: 64 * 1024,
        },
        (err, _stdout, stderr) => {
          if (!err) return resolve({ ok: true, code: 'ok' });
          const msg = `${stderr || ''} ${err.message || ''}`;
          if (/no application is associated|没有与此文件关联|1155/i.test(msg)) {
            return resolve({ ok: false, code: 'no_association' });
          }
          return resolve({ ok: false, code: 'open_failed' });
        }
      );
    });
    log(openRes.ok ? 'INFO' : 'WARN', 'Host file open result', {
      op,
      base: path.win32.basename(checked.realPath).slice(0, 64),
      code: openRes.code,
    });
    return openRes;
  } catch (err) {
    log('WARN', 'Host file action error', { op, base: safeBase, error: err?.message?.slice(0, 120) });
    return { ok: false, code: 'internal_error' };
  } finally {
    actionInFlight = false;
  }
}

function log(level, msg, extra = null) {
  const ts = new Date().toISOString();
  const line = extra ? `[${ts}] [${level}] ${msg} ${JSON.stringify(extra)}\n` : `[${ts}] [${level}] ${msg}\n`;
  try {
    ensureRuntimeDir();
    if (fs.existsSync(LOG_PATH) && fs.statSync(LOG_PATH).size > MAX_LOG_BYTES) {
      const tail = fs.readFileSync(LOG_PATH, 'utf8').slice(-Math.floor(MAX_LOG_BYTES * 0.5));
      fs.writeFileSync(LOG_PATH, tail, 'utf8');
    }
    fs.appendFileSync(LOG_PATH, line, 'utf8');
  } catch {}
}

let lastStateSig = '';
let lastStateWriteAt = 0;

function writeStateThrottled(obj, force = false) {
  try {
    const { updatedAt, ...stable } = obj || {};
    const sig = JSON.stringify(stable);
    const now = Date.now();
    if (!force && sig === lastStateSig && now - lastStateWriteAt < STATE_HEARTBEAT_MS) return;
    writeJsonAtomic(STATE_PATH, obj);
    lastStateSig = sig;
    lastStateWriteAt = now;
  } catch {}
}

function readPayloadInfo() {
  const st = fs.statSync(PAYLOAD_PATH);
  const code = fs.readFileSync(PAYLOAD_PATH, 'utf8');
  const sha256 = crypto.createHash('sha256').update(code).digest('hex');
  const m = code.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/);
  return { mtimeMs: st.mtimeMs, sha256, version: m ? m[1] : 'unknown', code };
}

function acquireSingleInstanceLock() {
  ensureRuntimeDir();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      fs.writeFileSync(PID_PATH, String(process.pid), { encoding: 'utf8', flag: 'wx' });
      return;
    } catch (err) {
      if (err?.code !== 'EEXIST') return;
      let oldPid = NaN;
      try { oldPid = Number.parseInt(fs.readFileSync(PID_PATH, 'utf8').trim(), 10); } catch {}
      if (oldPid && oldPid !== process.pid) {
        const procState = checkDaemonProcess(oldPid);
        if (procState === 'alive' || procState === 'unknown') {
          console.error(`Liquid Glass daemon already running or indeterminate (PID ${oldPid}, state=${procState})`);
          process.exit(0);
        }
      }
      try { fs.unlinkSync(PID_PATH); } catch {}
    }
  }
  try { fs.writeFileSync(PID_PATH, String(process.pid), 'utf8'); } catch {}
}

acquireSingleInstanceLock();

let shuttingDown = false;
let lastPort = null;
let lastGuid = '';
let cachedPayload = null;
let lastRejectedHash = '';
let nextPollOverrideMs = 0;
let injectedByTarget = new Map(); // `${port}:${guid}:${targetId}` -> { sha256, version }
let targetErrors = new Map(); // tKey -> { count, pausedUntil, hash }
let bridgeLoops = new Map(); // tKey -> { active, wsUrl, objectId }
const sessionPool = new CdpSessionPool();

function stopBridgeLoop(tKey) {
  const b = bridgeLoops.get(tKey);
  if (!b) return;
  b.active = false;
  bridgeLoops.delete(tKey);
  if (b.objectId && b.wsUrl) {
    sessionPool.call(b.wsUrl, 'Runtime.callFunctionOn', {
      objectId: b.objectId,
      functionDeclaration: 'function() { try { if (typeof this.close === "function") this.close(); } catch {} }',
      returnByValue: true,
    }, 1500).catch(() => {});
  }
}

function stopAllBridgeLoops() {
  for (const k of [...bridgeLoops.keys()]) stopBridgeLoop(k);
}

function startBridgeLoop(tKey, wsUrl, objectId) {
  if (!objectId || shuttingDown || bridgeLoops.has(tKey)) {
    if (objectId) {
      sessionPool.call(wsUrl, 'Runtime.releaseObject', { objectId }, 2000).catch(() => {});
    }
    return false;
  }
  const loopState = { active: true, wsUrl, objectId };
  bridgeLoops.set(tKey, loopState);
  log('INFO', 'Host file bridge attached', { target: tKey.slice(-16) });
  (async () => {
    try {
      while (!shuttingDown && loopState.active && bridgeLoops.get(tKey) === loopState) {
        const res = await sessionPool.call(wsUrl, 'Runtime.callFunctionOn', {
          objectId,
          functionDeclaration: `function() { return this.take(${BRIDGE_POLL_MS}); }`,
          awaitPromise: true,
          returnByValue: true,
        }, BRIDGE_POLL_MS + 8000);
        if (!loopState.active || shuttingDown || bridgeLoops.get(tKey) !== loopState) break;
        const req = res?.result?.value;
        if (!req || req.closed) break;
        if (req.noop) continue;
        const reply = await handleHostFileAction(req);
        if (!loopState.active || shuttingDown || bridgeLoops.get(tKey) !== loopState) break;
        await sessionPool.call(wsUrl, 'Runtime.callFunctionOn', {
          objectId,
          functionDeclaration: 'function(id, payload) { this.reply(id, payload); }',
          arguments: [{ value: req.id }, { value: reply }],
          returnByValue: true,
        }, 5000);
      }
    } catch (err) {
      if (!shuttingDown && loopState.active) {
        log('INFO', 'Host file bridge detached', { target: tKey.slice(-16), reason: String(err?.message || '').slice(0, 120) });
      }
    } finally {
      if (bridgeLoops.get(tKey) === loopState) bridgeLoops.delete(tKey);
      sessionPool.call(wsUrl, 'Runtime.callFunctionOn', {
        objectId,
        functionDeclaration: 'function() { try { if (typeof this.close === "function") this.close(); } catch {} }',
        returnByValue: true,
      }, 1500).catch(() => {});
      sessionPool.call(wsUrl, 'Runtime.releaseObject', { objectId }, 2000).catch(() => {});
    }
  })();
  return true;
}

async function injectAndAttachBridge(tKey, wsUrl, payloadCode) {
  stopBridgeLoop(tKey);
  const editorInfo = detectSafeEditor();
  const claimMeta = JSON.stringify({ editorName: editorInfo?.name || '' });
  // Lexical closure injection: passes private __AG_LG_ATTACH strictly inside a local IIFE scope
  // with zero window global exposure, then returns { status, bridge } as a remote object.
  const exprCode = String(payloadCode || '').trim().replace(/;+\s*$/, '');
  const wrappedExpr = `(() => {
    let __agFactory = null;
    const __agStatus = ((__AG_LG_ATTACH) => {
      return (\n${exprCode}\n);
    })((fn) => { if (typeof fn === 'function' && !__agFactory) __agFactory = fn; });
    const __agBridge = typeof __agFactory === 'function' ? __agFactory(${claimMeta}) : null;
    return { status: __agStatus, bridge: __agBridge };
  })()`;
  const evalRes = await sessionPool.call(wsUrl, 'Runtime.evaluate', {
    expression: wrappedExpr,
    returnByValue: false,
    awaitPromise: false,
  }, 12000);
  const exc = evalRes?.exceptionDetails;
  const bundleObjId = evalRes?.result?.objectId || null;
  if (exc) {
    if (bundleObjId) sessionPool.call(wsUrl, 'Runtime.releaseObject', { objectId: bundleObjId }, 2000).catch(() => {});
    throw new Error(`Runtime exception: ${exc.exception?.description || exc.text}`);
  }
  if (!bundleObjId) return { status: null, bridgeOk: false };
  let status = null;
  let bridgeObjId = null;
  try {
    const stRes = await sessionPool.call(wsUrl, 'Runtime.callFunctionOn', {
      objectId: bundleObjId,
      functionDeclaration: 'function() { return this.status || null; }',
      returnByValue: true,
    }, 5000);
    status = stRes?.result?.value || null;
    const brRes = await sessionPool.call(wsUrl, 'Runtime.callFunctionOn', {
      objectId: bundleObjId,
      functionDeclaration: 'function() { return this.bridge || null; }',
      returnByValue: false,
    }, 5000);
    bridgeObjId = brRes?.result?.objectId || null;
  } finally {
    sessionPool.call(wsUrl, 'Runtime.releaseObject', { objectId: bundleObjId }, 2000).catch(() => {});
  }
  const bridgeOk = bridgeObjId ? startBridgeLoop(tKey, wsUrl, bridgeObjId) : false;
  return { status, bridgeOk };
}
let unreachableSince = 0;
let lastHostCheckAt = 0;
let lastStatusKind = '';

async function pollOnce() {
  if (shuttingDown) return;
  nextPollOverrideMs = 0;

  let payload = cachedPayload;
  try {
    const st = fs.statSync(PAYLOAD_PATH);
    if (!cachedPayload || cachedPayload.mtimeMs !== st.mtimeMs) {
      const ageMs = Date.now() - st.mtimeMs;
      if (cachedPayload && ageMs >= 0 && ageMs < PAYLOAD_DEBOUNCE_MS) {
        nextPollOverrideMs = Math.max(120, PAYLOAD_DEBOUNCE_MS - ageMs + 40);
      } else {
        const candidate = readPayloadInfo();
        if (cachedPayload && cachedPayload.sha256 === candidate.sha256) {
          cachedPayload.mtimeMs = candidate.mtimeMs;
        } else {
          try {
            new vm.Script(candidate.code, { filename: 'payload.js' });
            cachedPayload = candidate;
            lastRejectedHash = '';
            targetErrors.clear();
            log('INFO', 'Loaded payload.js', {
              version: cachedPayload.version,
              sha256: cachedPayload.sha256.slice(0, 12),
              mtimeMs: cachedPayload.mtimeMs,
            });
          } catch (syntaxErr) {
            if (lastRejectedHash !== candidate.sha256) {
              lastRejectedHash = candidate.sha256;
              log('ERROR', 'Payload syntax precheck failed; keeping previous valid payload', {
                sha256: candidate.sha256.slice(0, 12),
                error: syntaxErr.message,
              });
            }
          }
        }
      }
    }
    payload = cachedPayload;
  } catch (err) {
    log('ERROR', 'Failed to read payload.js', { error: err.message });
    if (!payload) return;
  }

  if (!payload) {
    writeStateThrottled({
      pid: process.pid,
      status: 'invalid-payload',
      port: null,
      payloadVersion: null,
      injectedTargets: 0,
      hint: 'payload.js failed syntax precheck on startup; fix syntax to enable injection.',
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  const ctrl = readControlState();
  if (!ctrl.enabled) {
    stopAllBridgeLoops();
    sessionPool.closeAll();
    if (lastStatusKind !== 'paused-by-user') {
      log('INFO', 'Daemon state -> paused-by-user (control.json enabled=false)');
      lastStatusKind = 'paused-by-user';
    }
    writeStateThrottled({
      pid: process.pid,
      status: 'paused-by-user',
      transport: 'persistent-ws',
      openSockets: sessionPool.size,
      port: lastPort,
      payloadVersion: payload.version,
      injectedTargets: 0,
      hint: 'Paused by user (cli.mjs disable). Run "node cli.mjs enable" to resume.',
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  const cdp = await discoverLiveCdp();
  if (!cdp) {
    stopAllBridgeLoops();
    sessionPool.closeAll();
    if (!unreachableSince) unreachableSince = Date.now();
    const downMs = Date.now() - unreachableSince;
    let status = 'waiting-for-host';
    let hint = null;
    if (downMs >= 6000 && Date.now() - lastHostCheckAt >= 15000) {
      lastHostCheckAt = Date.now();
      const hostRunning = await isAntigravityProcessRunning();
      if (hostRunning) {
        status = 'host-missing-cdp-flag';
        hint = 'Antigravity.exe is running without CDP enabled. Fully quit Antigravity (including system tray) and relaunch via launch-antigravity-cdp.cmd.';
      }
    } else if (lastStatusKind === 'host-missing-cdp-flag') {
      status = 'host-missing-cdp-flag';
      hint = 'Antigravity.exe is running without CDP enabled. Fully quit Antigravity (including system tray) and relaunch via launch-antigravity-cdp.cmd.';
    }
    if (status !== lastStatusKind) {
      log(status === 'host-missing-cdp-flag' ? 'WARN' : 'INFO', `Daemon state -> ${status}`, hint ? { hint } : null);
      lastStatusKind = status;
    }
    injectedByTarget.clear();
    writeStateThrottled({
      pid: process.pid,
      status,
      port: null,
      payloadVersion: payload.version,
      injectedTargets: 0,
      hint,
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  unreachableSince = 0;
  if (cdp.port !== lastPort || cdp.guid !== lastGuid) {
    stopAllBridgeLoops();
    sessionPool.closeAll();
    log('INFO', 'Connected to Antigravity CDP', { port: cdp.port, source: cdp.source, pages: cdp.pages.length });
    lastPort = cdp.port;
    lastGuid = cdp.guid;
    injectedByTarget.clear();
  }

  const activeKeys = new Set();
  const activeWsUrls = new Set();
  const targetSummaries = [];

  for (const page of cdp.pages) {
    const tKey = `${cdp.port}:${cdp.guid}:${page.id}`;
    activeKeys.add(tKey);
    activeWsUrls.add(page.webSocketDebuggerUrl);
    const errRec = targetErrors.get(tKey);
    if (errRec && errRec.hash === payload.sha256 && errRec.pausedUntil > Date.now()) {
      targetSummaries.push({ id: page.id, title: page.title, status: 'paused-errors', errors: errRec.count });
      continue;
    }
    try {
      const probe = await sessionPool.eval(
        page.webSocketDebuggerUrl,
        '(() => { const api = window.__AG_LG || window.__AG_LG_PROTO; return { ready: document.readyState === "complete" && Boolean(document.body), hasElectronHost: typeof window.electronNative === "object" && window.electronNative !== null, disabled: Boolean(window.__AG_LG_DISABLED), ver: api?.version || null, mode: api?.getStatus?.().mode || null, bridgeConnected: Boolean(api?.getStatus?.().hostBridge) }; })()',
        false,
        6000
      );
      if (!probe || !probe.ready) {
        targetSummaries.push({ id: page.id, title: page.title, status: 'loading' });
        continue;
      }
      if (!probe.hasElectronHost) {
        stopBridgeLoop(tKey);
        injectedByTarget.delete(tKey);
        targetSummaries.push({ id: page.id, title: page.title, status: 'skipped-non-host' });
        continue;
      }
      if (probe.disabled) {
        stopBridgeLoop(tKey);
        injectedByTarget.delete(tKey);
        targetSummaries.push({ id: page.id, title: page.title, status: 'disabled-by-page' });
        continue;
      }
      const prev = injectedByTarget.get(tKey);
      const bridgeMissing = !bridgeLoops.has(tKey) || !probe.bridgeConnected;
      const needsInject = !probe.ver || probe.ver !== payload.version || !prev || prev.sha256 !== payload.sha256 || bridgeMissing;
      if (needsInject) {
        const { status: res, bridgeOk } = await injectAndAttachBridge(tKey, page.webSocketDebuggerUrl, payload.code);
        injectedByTarget.set(tKey, { sha256: payload.sha256, version: payload.version });
        targetErrors.delete(tKey);
        log('INFO', 'Injected Liquid Glass into window', {
          port: cdp.port,
          title: page.title,
          version: res?.version || payload.version,
          mode: res?.mode,
          theme: res?.theme,
          hostBridge: bridgeOk,
        });
        targetSummaries.push({ id: page.id, title: page.title, version: res?.version || payload.version, mode: res?.mode, hostBridge: bridgeOk, status: 'injected' });
      } else {
        targetErrors.delete(tKey);
        targetSummaries.push({ id: page.id, title: page.title, version: probe.ver, mode: probe.mode, hostBridge: bridgeLoops.has(tKey), status: 'active' });
      }
    } catch (err) {
      stopBridgeLoop(tKey);
      sessionPool.close(page.webSocketDebuggerUrl);
      injectedByTarget.delete(tKey);
      const nextCount = (errRec && errRec.hash === payload.sha256 ? errRec.count : 0) + 1;
      const pausedUntil = nextCount >= TARGET_MAX_ERRORS ? Date.now() + TARGET_PAUSE_MS : 0;
      targetErrors.set(tKey, { count: nextCount, pausedUntil, hash: payload.sha256 });
      if (nextCount >= TARGET_MAX_ERRORS) {
        log('WARN', 'Pausing target after consecutive injection errors', {
          title: page.title,
          errors: nextCount,
          error: err.message,
        });
      }
      targetSummaries.push({ id: page.id, title: page.title, status: pausedUntil ? 'paused-errors' : 'error', error: err.message });
    }
  }

  sessionPool.prune(activeWsUrls);
  for (const k of [...injectedByTarget.keys()]) {
    if (!activeKeys.has(k)) {
      stopBridgeLoop(k);
      injectedByTarget.delete(k);
    }
  }
  for (const k of [...bridgeLoops.keys()]) {
    if (!activeKeys.has(k)) stopBridgeLoop(k);
  }

  const nextStatus = cdp.pages.length > 0 ? 'connected' : 'connected-no-pages';
  if (nextStatus !== lastStatusKind) {
    log('INFO', `Daemon state -> ${nextStatus}`, { port: cdp.port, pages: cdp.pages.length });
    lastStatusKind = nextStatus;
  }

  writeStateThrottled({
    pid: process.pid,
    status: nextStatus,
    transport: 'persistent-ws',
    openSockets: sessionPool.size,
    port: cdp.port,
    source: cdp.source,
    payloadVersion: payload.version,
    injectedTargets: targetSummaries.filter((t) => t.status === 'active' || t.status === 'injected').length,
    targets: targetSummaries,
    hint: null,
    updatedAt: new Date().toISOString(),
  });
}

let timer = null;
async function loop() {
  if (shuttingDown) return;
  await pollOnce();
  if (shuttingDown) return;
  const delay = nextPollOverrideMs > 0
    ? nextPollOverrideMs
    : (lastStatusKind === 'connected' || lastStatusKind === 'paused-by-user' ? POLL_HEALTHY_MS : POLL_WAITING_MS);
  timer = setTimeout(loop, delay);
}

function cleanupAndExit(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (timer) clearTimeout(timer);
  stopAllBridgeLoops();
  sessionPool.closeAll();
  log('INFO', 'Daemon stopping', { pid: process.pid });
  try {
    if (fs.existsSync(PID_PATH) && fs.readFileSync(PID_PATH, 'utf8').trim() === String(process.pid)) {
      fs.unlinkSync(PID_PATH);
    }
  } catch {}
  writeStateThrottled({
    pid: null,
    status: 'stopped',
    port: null,
    updatedAt: new Date().toISOString(),
  }, true);
  process.exit(code);
}

process.on('SIGINT', () => cleanupAndExit(0));
process.on('SIGTERM', () => cleanupAndExit(0));
process.on('uncaughtException', (err) => {
  log('ERROR', 'Uncaught exception', { error: err?.stack || String(err) });
});
process.on('unhandledRejection', (err) => {
  log('ERROR', 'Unhandled rejection', { error: err?.stack || String(err) });
});

log('INFO', 'Liquid Glass companion daemon started', { pid: process.pid });
loop();
