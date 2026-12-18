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
export const FALLBACK_PORTS = [9333, 9222];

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

export function isEligiblePage(target) {
  if (!target || target.type !== 'page' || !target.webSocketDebuggerUrl) return false;
  const url = String(target.url || '').trim().toLowerCase();
  const title = String(target.title || '').trim();
  if (!url) return false;
  if (/^(?:devtools|data|about|chrome|chrome-extension|edge|blob|plugin):/.test(url)) return false;
  if (/^(?:untitled|launchpad)$/i.test(title) || /\/launchpad(?:\.html)?(?:[?#]|$)/i.test(url)) return false;
  if (url.startsWith('vscode-file://') || url.startsWith('app://')) return true;
  if (url.startsWith('file://')) return /workbench|antigravity/i.test(url) || /\bantigravity\b/i.test(title);
  if (/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?/.test(url)) {
    if (/\/(?:viewer|sandbox|stream|api)(?:\/|$)/.test(url)) return false;
    return /\bantigravity\b/i.test(title) || url.startsWith('https://');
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

export async function discoverLiveCdp(fallbackPorts = FALLBACK_PORTS) {
  const pf = readPortFile();
  const candidates = [];
  if (pf) candidates.push({ port: pf.port, guid: pf.guid, source: 'DevToolsActivePort', portFile: pf.portFile });
  for (const p of fallbackPorts) {
    if (!candidates.some((c) => c.port === p)) candidates.push({ port: p, guid: '', source: 'fallback', portFile: null });
  }
  for (const c of candidates) {
    try {
      const targets = await httpGetJson(c.port, '/json/list', 2000);
      if (Array.isArray(targets)) {
        const pages = targets.filter(isEligiblePage);
        // Never latch onto unrelated browsers (e.g. Edge on 9222) via fallback ports.
        if (c.source === 'fallback' && pages.length === 0) continue;
        return { ...c, targets, pages };
      }
    } catch {}
  }
  return null;
}

export async function listEligiblePages(port) {
  const targets = await httpGetJson(port, '/json/list', 4000);
  return Array.isArray(targets) ? targets.filter(isEligiblePage) : [];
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
  }

  get size() {
    return this._sessions.size;
  }

  _drop(wsUrl, reason = 'closed') {
    const sess = this._sessions.get(wsUrl);
    if (!sess) return;
    this._sessions.delete(wsUrl);
    for (const p of sess.pending.values()) {
      if (p.timer) clearTimeout(p.timer);
      p.reject(new Error(`CDP session ${reason}`));
    }
    sess.pending.clear();
    try { sess.ws.close(); } catch {}
  }

  _open(wsUrl, timeoutMs = 5000) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      const sess = { ws, nextId: 1, pending: new Map() };
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { ws.close(); } catch {}
        reject(new Error(`CDP WebSocket open timeout (${timeoutMs}ms)`));
      }, timeoutMs);

      ws.addEventListener('open', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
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
        this._drop(wsUrl, 'closed');
      });

      ws.addEventListener('error', (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(new Error(`WebSocket error: ${err?.message || 'connection failed'}`));
        }
        this._drop(wsUrl, 'error');
      });
    });
  }

  async call(wsUrl, method, params = {}, timeoutMs = 12000) {
    let sess = this._sessions.get(wsUrl);
    if (!sess || sess.ws.readyState !== WebSocket.OPEN) {
      this._drop(wsUrl, 'stale');
      sess = await this._open(wsUrl, Math.min(timeoutMs, 5000));
    }
    return new Promise((resolve, reject) => {
      const id = sess.nextId++;
      const timer = timeoutMs > 0
        ? setTimeout(() => {
            sess.pending.delete(id);
            this._drop(wsUrl, 'timeout');
            reject(new Error(`CDP ${method} timed out after ${timeoutMs}ms`));
          }, timeoutMs)
        : null;
      sess.pending.set(id, { resolve, reject, timer });
      try {
        sess.ws.send(JSON.stringify({ id, method, params }));
      } catch (err) {
        sess.pending.delete(id);
        if (timer) clearTimeout(timer);
        this._drop(wsUrl, 'send-error');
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

export function isDaemonProcess(pid) {
  if (!isPidAlive(pid)) return false;
  if (process.platform !== 'win32') return true;
  try {
    const out = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', `(Get-CimInstance Win32_Process -Filter "ProcessId = ${pid}").CommandLine`],
      { encoding: 'utf8', timeout: 4000, windowsHide: true }
    );
    return /daemon\.mjs/i.test(out);
  } catch {
    return false;
  }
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
