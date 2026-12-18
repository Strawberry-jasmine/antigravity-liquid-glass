// Shared zero-dependency CDP transport, runtime paths & process helpers (Node >= 22)
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RUNTIME_DIR = path.join(ROOT_DIR, '.runtime');
export const PAYLOAD_PATH = path.join(ROOT_DIR, 'payload.js');
export const DAEMON_PATH = path.join(ROOT_DIR, 'daemon.mjs');
export const BUILD_SCRIPT_PATH = path.join(ROOT_DIR, 'scripts', 'build.mjs');
export const PID_PATH = path.join(RUNTIME_DIR, 'daemon.pid');
export const STATE_PATH = path.join(RUNTIME_DIR, 'daemon-state.json');
export const LOG_PATH = path.join(RUNTIME_DIR, 'daemon.log');
export const CONTROL_PATH = path.join(RUNTIME_DIR, 'control.json');
export const FALLBACK_PORTS = [];

export function getOptInFallbackPorts() {
  const raw = String(process.env.AG_LG_FALLBACK_PORTS || '').trim();
  if (!raw) return [];
  return raw
    .split(/[\s,;]+/)
    .map((s) => Number.parseInt(s, 10))
    .filter((n) => Number.isInteger(n) && n > 0 && n <= 65535);
}

export function isLoopbackWsUrl(wsUrl, expectedPort = null) {
  if (typeof wsUrl !== 'string' || !wsUrl) return false;
  let u;
  try {
    u = new URL(wsUrl);
  } catch {
    return false;
  }
  if (u.protocol !== 'ws:' && u.protocol !== 'wss:') return false;
  const host = u.hostname.toLowerCase();
  if (host !== '127.0.0.1' && host !== 'localhost' && host !== '[::1]' && host !== '::1') return false;
  if (expectedPort != null && Number.parseInt(u.port, 10) !== Number(expectedPort)) return false;
  return true;
}

const PROXY_ENV_KEYS = ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy'];

export function stripProxyEnv(envObj = process.env) {
  for (const k of PROXY_ENV_KEYS) delete envObj[k];
  envObj.NO_PROXY = '127.0.0.1,localhost';
  return envObj;
}

export function ensureRuntimeDir() {
  fs.mkdirSync(RUNTIME_DIR, { recursive: true });
  return RUNTIME_DIR;
}

export function writeJsonAtomic(filePath, obj) {
  ensureRuntimeDir();
  const tmp = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

export function resolvePortFile() {
  const appData = process.platform === 'win32'
    ? (process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'))
    : process.platform === 'darwin'
      ? path.join(os.homedir(), 'Library', 'Application Support')
      : (process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'));
  return path.join(appData, 'Antigravity', 'DevToolsActivePort');
}

export function readPortFile() {
  const portFile = resolvePortFile();
  try {
    if (!fs.existsSync(portFile)) return null;
    const st = fs.statSync(portFile);
    const lines = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
    const port = Number.parseInt(lines[0], 10);
    if (!Number.isFinite(port) || port <= 0) return null;
    return { port, guid: (lines[1] || '').trim(), mtimeMs: st.mtimeMs, portFile };
  } catch {
    return null;
  }
}

export function readActivePort() {
  const info = readPortFile();
  if (!info) {
    throw new Error(`DevToolsActivePort not found or invalid at: ${resolvePortFile()}`);
  }
  return info;
}

export function isEligiblePage(target, expectedPort = null) {
  if (!target || target.type !== 'page' || !isLoopbackWsUrl(target.webSocketDebuggerUrl, expectedPort)) return false;
  const rawUrl = String(target.url || '').trim();
  const title = String(target.title || '').trim();
  if (!rawUrl) return false;
  if (/^(?:untitled|launchpad)$/i.test(title) || /\/launchpad(?:\.html)?(?:[?#]|$)/i.test(rawUrl)) return false;
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  const proto = parsed.protocol.toLowerCase();
  if (/^(?:devtools|data|about|chrome|chrome-extension|edge|blob|plugin):$/.test(proto)) return false;
  if (proto === 'http:' || proto === 'https:') {
    const host = parsed.hostname.toLowerCase();
    if (host !== '127.0.0.1' && host !== 'localhost' && host !== '[::1]' && host !== '::1') return false;
    if (/\/(?:viewer|sandbox|stream|api)(?:\/|$)/i.test(parsed.pathname || '')) return false;
    return /\bantigravity\b/i.test(title);
  }
  if (proto === 'vscode-file:' || proto === 'file:' || proto === 'app:') {
    return /antigravity/i.test(rawUrl) || (/\bantigravity\b/i.test(title) && /workbench|antigravity/i.test(rawUrl));
  }
  return false;
}

export function httpGetJson(port, urlPath, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    const req = http.get(
      { host: '127.0.0.1', port, path: urlPath, timeout: timeoutMs, headers: { Connection: 'close' } },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode} querying CDP ${urlPath} on port ${port}`));
          return;
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          try { resolve(JSON.parse(body)); } catch (err) { reject(err); }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error(`Timeout querying CDP on port ${port}`)));
    req.on('error', reject);
  });
}

export async function verifyPortGuid(port, expectedGuid) {
  const ver = await httpGetJson(port, '/json/version', 2000);
  const ws = String(ver?.webSocketDebuggerUrl || '');
  if (!isLoopbackWsUrl(ws, port)) return null;
  if (expectedGuid) {
    const normGuid = expectedGuid.startsWith('/') ? expectedGuid : `/${expectedGuid}`;
    if (!ws.endsWith(normGuid)) return null;
  }
  return ver;
}

export async function discoverLiveCdp(fallbackPorts = getOptInFallbackPorts()) {
  const pf = readPortFile();
  const candidates = [];
  if (pf) candidates.push({ port: pf.port, guid: pf.guid, source: 'DevToolsActivePort', portFile: pf.portFile });
  for (const p of fallbackPorts) {
    if (!candidates.some((c) => c.port === p)) candidates.push({ port: p, guid: '', source: 'fallback', portFile: null });
  }
  for (const c of candidates) {
    try {
      const ver = await verifyPortGuid(c.port, c.guid);
      if (!ver) continue;
      const targets = await httpGetJson(c.port, '/json/list', 2000);
      if (Array.isArray(targets)) {
        const pages = targets.filter((t) => isEligiblePage(t, c.port));
        if (c.source === 'fallback' && pages.length === 0) continue;
        return { ...c, browser: ver.Browser || '', targets, pages };
      }
    } catch {}
  }
  return null;
}

export async function listEligiblePages(port, expectedGuid = '') {
  if (expectedGuid) {
    const ver = await verifyPortGuid(port, expectedGuid);
    if (!ver) return [];
  }
  const targets = await httpGetJson(port, '/json/list', 4000);
  return Array.isArray(targets) ? targets.filter((t) => isEligiblePage(t, port)) : [];
}

export function cdpCall(wsUrl, method, params = {}, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const id = 1;
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { ws.close(); } catch {}
      reject(new Error(`CDP ${method} timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ id, method, params }));
    });

    ws.addEventListener('message', (ev) => {
      try {
        const msg = JSON.parse(String(ev.data));
        if (msg.id !== id) return;
        settled = true;
        clearTimeout(timer);
        try { ws.close(); } catch {}
        if (msg.error) {
          reject(new Error(`CDP error: ${msg.error.message || JSON.stringify(msg.error)}`));
          return;
        }
        resolve(msg.result);
      } catch (err) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          try { ws.close(); } catch {}
          reject(err);
        }
      }
    });

    ws.addEventListener('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new Error(`WebSocket error: ${err?.message || 'connection failed'}`));
    });
  });
}

export async function cdpEval(wsUrl, expression, awaitPromise = false, timeoutMs = 15000) {
  const result = await cdpCall(wsUrl, 'Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise,
  }, timeoutMs);
  const exc = result?.exceptionDetails;
  if (exc) {
    throw new Error(`Runtime exception: ${exc.exception?.description || exc.text}`);
  }
  return result?.result?.value;
}

export class CdpSessionPool {
  constructor() {
    this._sessions = new Map(); // wsUrl -> { ws, nextId, pending: Map<id, { resolve, reject, timer }> }
    this._opening = new Map(); // wsUrl -> Promise<sess>
  }

  get size() {
    return this._sessions.size;
  }

  _drop(wsUrl, reason = 'closed', expectedSess = null) {
    const sess = this._sessions.get(wsUrl);
    if (!sess) return;
    if (expectedSess && sess !== expectedSess) return;
    this._sessions.delete(wsUrl);
    for (const p of sess.pending.values()) {
      if (p.timer) clearTimeout(p.timer);
      p.reject(new Error(`CDP session ${reason}`));
    }
    sess.pending.clear();
    try { sess.ws.close(); } catch {}
  }

  _open(wsUrl, timeoutMs = 5000) {
    const existingOpen = this._opening.get(wsUrl);
    if (existingOpen) return existingOpen;
    const openTimeout = timeoutMs > 0 ? Math.min(timeoutMs, 5000) : 5000;
    const p = new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const sess = { ws, nextId: 1, pending: new Map() };
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { ws.close(); } catch {}
        reject(new Error(`CDP WebSocket open timeout (${openTimeout}ms)`));
      }, openTimeout);

      ws.addEventListener('open', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const prev = this._sessions.get(wsUrl);
        if (prev && prev !== sess) this._drop(wsUrl, 'replaced', prev);
        this._sessions.set(wsUrl, sess);
        resolve(sess);
      });

      ws.addEventListener('message', (ev) => {
        try {
          const msg = JSON.parse(String(ev.data));
          if (msg.id === undefined) return;
          const req = sess.pending.get(msg.id);
          if (!req) return;
          sess.pending.delete(msg.id);
          if (req.timer) clearTimeout(req.timer);
          if (msg.error) {
            req.reject(new Error(`CDP error: ${msg.error.message || JSON.stringify(msg.error)}`));
          } else {
            req.resolve(msg.result);
          }
        } catch {}
      });

      ws.addEventListener('close', () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(new Error('CDP WebSocket closed before open'));
        }
        this._drop(wsUrl, 'closed', sess);
      });

      ws.addEventListener('error', (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(new Error(`WebSocket error: ${err?.message || 'connection failed'}`));
        }
        this._drop(wsUrl, 'error', sess);
      });
    }).finally(() => {
      if (this._opening.get(wsUrl) === p) this._opening.delete(wsUrl);
    });
    this._opening.set(wsUrl, p);
    return p;
  }

  async call(wsUrl, method, params = {}, timeoutMs = 12000) {
    let sess = this._sessions.get(wsUrl);
    if (!sess || sess.ws.readyState !== WebSocket.OPEN) {
      if (sess) this._drop(wsUrl, 'stale', sess);
      const openTimeout = timeoutMs > 0 ? Math.min(timeoutMs, 5000) : 5000;
      sess = await this._open(wsUrl, openTimeout);
    }
    return new Promise((resolve, reject) => {
      const id = sess.nextId++;
      const timer = timeoutMs > 0
        ? setTimeout(() => {
            sess.pending.delete(id);
            this._drop(wsUrl, 'timeout', sess);
            reject(new Error(`CDP ${method} timed out after ${timeoutMs}ms`));
          }, timeoutMs)
        : null;
      sess.pending.set(id, { resolve, reject, timer });
      try {
        sess.ws.send(JSON.stringify({ id, method, params }));
      } catch (err) {
        sess.pending.delete(id);
        if (timer) clearTimeout(timer);
        this._drop(wsUrl, 'send-error', sess);
        reject(err);
      }
    });
  }

  async eval(wsUrl, expression, awaitPromise = false, timeoutMs = 12000) {
    const result = await this.call(wsUrl, 'Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise,
    }, timeoutMs);
    const exc = result?.exceptionDetails;
    if (exc) {
      throw new Error(`Runtime exception: ${exc.exception?.description || exc.text}`);
    }
    return result?.result?.value;
  }

  prune(validWsUrls) {
    for (const url of [...this._sessions.keys()]) {
      if (!validWsUrls.has(url)) this._drop(url, 'pruned');
    }
  }

  close(wsUrl) {
    this._drop(wsUrl, 'closed');
  }

  closeAll() {
    for (const url of [...this._sessions.keys()]) this._drop(url, 'shutdown');
  }
}

export function isPidAlive(pid) {
  if (!Number.isFinite(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function isNodeProcessWin32(pid) {
  try {
    const out = execFileSync(
      'tasklist.exe',
      ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'],
      { encoding: 'utf8', timeout: 2500, windowsHide: true }
    );
    return /"node\.exe"/i.test(out);
  } catch {
    return null;
  }
}

export function checkDaemonProcess(pid) {
  if (!isPidAlive(pid)) return 'dead';
  if (process.platform !== 'win32') return 'alive';
  const isNode = isNodeProcessWin32(pid);
  if (isNode === false) return 'dead';
  // Fast path: live node.exe matching fresh daemon-state.json heartbeat for this exact repo
  try {
    if (isNode === true && fs.existsSync(STATE_PATH)) {
      const st = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
      const ageMs = st?.updatedAt ? Date.now() - Date.parse(st.updatedAt) : Infinity;
      if (st?.pid === pid && st?.status !== 'stopped' && Number.isFinite(ageMs) && ageMs >= -5000 && ageMs < 45000) {
        return 'alive';
      }
    }
  } catch {}
  try {
    const out = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', `(Get-CimInstance Win32_Process -Filter "ProcessId = ${pid}").CommandLine`],
      { encoding: 'utf8', timeout: 5000, windowsHide: true }
    );
    const cmd = String(out || '').trim();
    if (!cmd) return 'dead';
    const hasFlag = /--lg-companion\b/i.test(cmd);
    const hasScript = /\bdaemon\.mjs\b/i.test(cmd);
    return (hasFlag && hasScript) ? 'alive' : 'dead';
  } catch {
    return isNode === true ? 'unknown' : 'unknown';
  }
}

export function isDaemonProcess(pid) {
  return checkDaemonProcess(pid) === 'alive';
}

export function isAntigravityProcessRunning() {
  if (process.platform !== 'win32') return Promise.resolve(false);
  return new Promise((resolve) => {
    execFile('tasklist.exe', ['/FI', 'IMAGENAME eq Antigravity.exe', '/FO', 'CSV', '/NH'], { timeout: 3000, windowsHide: true }, (err, stdout) => {
      if (err) return resolve(false);
      resolve(/"Antigravity\.exe"/i.test(String(stdout || '')));
    });
  });
}

export function writeControlState(enabled, reason = '') {
  const obj = { enabled: Boolean(enabled), reason, updatedAt: new Date().toISOString() };
  writeJsonAtomic(CONTROL_PATH, obj);
  return obj;
}

export function readControlState() {
  try {
    if (!fs.existsSync(CONTROL_PATH)) return { enabled: true, mtimeMs: -1, reason: '' };
    const st = fs.statSync(CONTROL_PATH);
    const raw = JSON.parse(fs.readFileSync(CONTROL_PATH, 'utf8'));
    return { enabled: raw?.enabled !== false, mtimeMs: st.mtimeMs, reason: String(raw?.reason || '') };
  } catch {
    return { enabled: true, mtimeMs: -1, reason: '' };
  }
}
