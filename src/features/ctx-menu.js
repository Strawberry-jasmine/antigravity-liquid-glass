  // =========================================================================
  // 8B. STANDALONE LIQUID GLASS CONTEXT MENU
  //     - React Fiber menus (sidebar/app) take strict precedence
  //     - Chat file links ([data-uri] / a[href^="file:"]) get Liquid Glass Copy / Reveal / Open menu
  //     - Native OS menu preserved for inputs, plain selections, Browser Hole & Shift+RightClick
  // =========================================================================
  let ctxMenuRoot = null;
  let ctxSubMenuEl = null;
  let ctxOnClose = null;
  let ctxCloseTimer = 0;
  let ctxOpenedAt = 0;
  let ctxKbdIndex = -1;
  let ctxItemActions = new WeakMap();

  // Mirrors daemon.mjs ALLOWED_OPEN_EXTS (conservative safe document/media allowlist).
  const CLIENT_ALLOWED_OPEN_EXTS = new Set([
    '.pdf', '.txt', '.md', '.markdown', '.mdx', '.csv', '.tsv', '.log',
    '.json', '.jsonc', '.yaml', '.yml', '.xml', '.toml', '.ini', '.rtf', '.epub', '.tex', '.bib',
    '.docx', '.xlsx', '.pptx', '.odt', '.ods', '.odp',
    '.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.ico', '.tif', '.tiff', '.avif',
    '.mp4', '.webm', '.mkv', '.mov', '.avi', '.mp3', '.wav', '.flac', '.ogg', '.m4a',
  ]);
  const CTX_CTRL_OR_BIDI_RE = /[\x00-\x1f\x7f\u200e\u200f\u202a-\u202e\u2066-\u2069]/;
  const CTX_WIN_RESERVED_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
  const EDITOR_FRIENDLY_EXTS = new Set([
    '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.pyw', '.ps1', '.psm1',
    '.psd1', '.bat', '.cmd', '.sh', '.bash', '.zsh', '.rb', '.pl', '.vbs',
    '.json', '.jsonc', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.env',
    '.txt', '.md', '.mdx', '.csv', '.tsv', '.xml', '.html', '.htm', '.css',
    '.scss', '.less', '.svg', '.sql', '.c', '.cpp', '.cc', '.h', '.hpp', '.cs',
    '.java', '.go', '.rs', '.lua', '.r', '.m', '.tex', '.bib', '.log', '.lsf',
    '.gitignore', '.editorconfig', '.npmrc',
  ]);

  // Private closure-isolated CDP host bridge (attached strictly via lexical __AG_LG_ATTACH, zero window global)
  const hostBridge = {
    connected: false,
    disposed: false,
    editorName: '',
    nextId: 1,
    queue: [],
    waiter: null,
    waiterTimer: 0,
    inflight: new Map(), // id -> { resolve, timer }
  };

  function isHostBridgeConnected() {
    return Boolean(hostBridge.connected && !hostBridge.disposed);
  }

  function getHostEditorName() {
    return hostBridge.editorName || '';
  }

  function clearHostBridgeWaiter(payload = { closed: true }) {
    if (hostBridge.waiterTimer) {
      clearTimeout(hostBridge.waiterTimer);
      hostBridge.waiterTimer = 0;
    }
    if (hostBridge.waiter) {
      const fn = hostBridge.waiter;
      hostBridge.waiter = null;
      try { fn(payload); } catch {}
    }
  }

  function detachHostBridge() {
    hostBridge.connected = false;
    hostBridge.editorName = '';
    clearHostBridgeWaiter({ closed: true });
    hostBridge.queue.length = 0;
    for (const entry of hostBridge.inflight.values()) {
      clearTimeout(entry.timer);
      try { entry.resolve({ ok: false, code: 'bridge_offline' }); } catch {}
    }
    hostBridge.inflight.clear();
  }

  function disposeHostBridge() {
    hostBridge.disposed = true;
    detachHostBridge();
  }

  function requestHostFileAction(op, fsPath, timeoutMs = 10000, extra = null) {
    if (!isHostBridgeConnected()) {
      return Promise.resolve({ ok: false, code: 'bridge_offline' });
    }
    const id = hostBridge.nextId++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        hostBridge.inflight.delete(id);
        resolve({ ok: false, code: 'timeout' });
      }, timeoutMs);
      hostBridge.inflight.set(id, { resolve, timer });
      const msg = extra && typeof extra === 'object' ? { id, op, fsPath, ...extra } : { id, op, fsPath };
      if (hostBridge.waiter) {
        clearHostBridgeWaiter(msg);
      } else {
        hostBridge.queue.push(msg);
      }
    });
  }

  function claimHostBridge(meta) {
    if (hostBridge.disposed || hostBridge.connected) return null;
    hostBridge.connected = true;
    hostBridge.editorName = typeof meta?.editorName === 'string' ? meta.editorName.slice(0, 32) : '';
    return {
      take(waitMs = 25000) {
        if (hostBridge.disposed || !hostBridge.connected) return Promise.resolve({ closed: true });
        if (hostBridge.queue.length > 0) return Promise.resolve(hostBridge.queue.shift());
        return new Promise((resolve) => {
          clearHostBridgeWaiter({ noop: true });
          hostBridge.waiter = resolve;
          const ms = Number.isFinite(waitMs) && waitMs >= 1000 ? Math.min(waitMs, 60000) : 25000;
          hostBridge.waiterTimer = setTimeout(() => {
            hostBridge.waiterTimer = 0;
            if (hostBridge.waiter === resolve) {
              hostBridge.waiter = null;
              resolve({ noop: true });
            }
          }, ms);
        });
      },
      reply(id, payload) {
        const entry = hostBridge.inflight.get(id);
        if (!entry) return false;
        hostBridge.inflight.delete(id);
        clearTimeout(entry.timer);
        entry.resolve(payload && typeof payload === 'object' ? payload : { ok: false, code: 'bad_reply' });
        return true;
      },
      close() {
        detachHostBridge();
        return true;
      },
    };
  }

  try {
    if (typeof __AG_LG_ATTACH === 'function') {
      __AG_LG_ATTACH(claimHostBridge);
    }
  } catch {}

  function parseLocalFileUri(rawUri) {
    if (typeof rawUri !== 'string') return null;
    const trimmed = rawUri.trim();
    if (!trimmed || trimmed.length > 32767) return null;
    if (CTX_CTRL_OR_BIDI_RE.test(trimmed)) return null;
    if (!/^file:/i.test(trimmed)) return null;
    // Reject 4+ slashes (UNC-like) and explicit remote authorities (anything other than empty or localhost)
    if (/^file:\/\/\/\/+/i.test(trimmed)) return null;
    // Reject literal or percent-encoded dot-segment traversal before URL normalization collapses it
    const prePath = trimmed.split(/[?#]/, 1)[0];
    if (/(?:^|[\\/])(?:\.|%2e){1,2}(?:[\\/]|$)/i.test(prePath)) return null;
    let url;
    try {
      url = new URL(trimmed);
    } catch {
      return null;
    }
    if (url.protocol !== 'file:') return null;
    const host = (url.hostname || '').toLowerCase();
    if (host !== '' && host !== 'localhost') return null;

    let rawPath = url.pathname || '';
    if (!rawPath || rawPath.startsWith('//')) return null;
    if (rawPath.startsWith('/')) rawPath = rawPath.slice(1);
    const rawSegs = rawPath.split('/');
    if (rawSegs.length === 0) return null;

    let firstSeg;
    try {
      firstSeg = decodeURIComponent(rawSegs[0]);
    } catch {
      return null;
    }
    if (!/^[A-Za-z]:$/.test(firstSeg)) return null;
    const drive = firstSeg[0].toUpperCase() + ':';

    const decodedSegs = [];
    for (let i = 1; i < rawSegs.length; i++) {
      const s = rawSegs[i];
      if (!s) {
        if (i === rawSegs.length - 1) continue; // allow trailing slash on directory URIs
        return null;
      }
      if (/%2f|%5c|%00/i.test(s)) return null;
      let dec;
      try {
        dec = decodeURIComponent(s);
      } catch {
        return null;
      }
      if (!dec || dec === '.' || dec === '..') return null;
      if (/[\\/:*?"<>|]/.test(dec)) return null;
      if (CTX_CTRL_OR_BIDI_RE.test(dec)) return null;
      if (/[. ]$/.test(dec)) return null;
      if (CTX_WIN_RESERVED_RE.test(dec)) return null;
      decodedSegs.push(dec);
    }

    const fsPath = decodedSegs.length ? `${drive}\\${decodedSegs.join('\\')}` : `${drive}\\`;
    if (!/^[A-Za-z]:\\/.test(fsPath) || fsPath.startsWith('\\\\')) return null;
    const basename = decodedSegs.length ? decodedSegs[decodedSegs.length - 1] : `${drive}\\`;
    const dotIdx = basename.lastIndexOf('.');
    const ext = dotIdx > 0 ? basename.slice(dotIdx).toLowerCase() : '';
    const openBlocked = !(ext && CLIENT_ALLOWED_OPEN_EXTS.has(ext));
    const canOpenEditor = Boolean(decodedSegs.length && (EDITOR_FRIENDLY_EXTS.has(ext) || (!ext && basename && !basename.endsWith('\\'))));
    let line = 0;
    let lineLabel = '';
    const hm = String(url.hash || '').match(/^#L(\d+)(?:-L?(\d+))?$/i);
    if (hm) {
      const startL = Number.parseInt(hm[1], 10);
      const endL = hm[2] ? Number.parseInt(hm[2], 10) : 0;
      if (Number.isFinite(startL) && startL >= 1 && startL <= 1000000) {
        line = startL;
        lineLabel = endL > startL ? `L${startL}-L${endL}` : `L${startL}`;
      }
    }
    const cleanUri = `file:///${drive[0].toLowerCase()}%3A/${decodedSegs.map((s) => encodeURIComponent(s)).join('/')}`;
    return { fsPath, cleanUri, basename, ext, openBlocked, canOpenEditor, line, lineLabel };
  }

  function computeWorkspaceRelativePath(fsPath) {
    try {
      const bc = document.querySelector('[data-testid="breadcrumb-segment"]');
      const wsName = (bc?.textContent || '').trim();
      if (!wsName || wsName.length < 2 || /[\\/:]/.test(wsName)) return '';
      const segs = fsPath.split('\\');
      const idx = segs.findIndex((s, i) => i >= 1 && s.toLowerCase() === wsName.toLowerCase());
      if (idx >= 1 && idx < segs.length - 1) {
        return segs.slice(idx + 1).join('/');
      }
    } catch {}
    return '';
  }

  function resolveChatFileTarget(target) {
    if (!target || target.nodeType !== 1) return null;
    const inChat = target.closest('[data-testid="conversation-view"], [data-markdown-root]');
    if (!inChat) return null;
    if (target.closest('input, textarea, [contenteditable="true"]')) return null;

    const hit = target.closest('[data-uri], .context-scope-mention, a[href^="file:" i]');
    if (!hit || !inChat.contains(hit)) return null;

    let rawUri = hit.getAttribute('data-uri') || '';
    if (!rawUri && hit.classList?.contains('context-scope-mention')) {
      const inner = hit.querySelector('[data-uri]');
      if (inner) rawUri = inner.getAttribute('data-uri') || '';
    }
    if (!rawUri && hit.tagName === 'A') {
      rawUri = hit.getAttribute('href') || '';
    }
    if (!rawUri) return null;

    const parsed = parseLocalFileUri(rawUri);
    if (!parsed) return null;
    const relPath = computeWorkspaceRelativePath(parsed.fsPath);
    return { ...parsed, relPath, el: hit };
  }

  function resolveChatHttpTarget(target) {
    if (!target || target.nodeType !== 1) return null;
    const inChat = target.closest('[data-testid="conversation-view"], [data-markdown-root]');
    if (!inChat) return null;
    if (target.closest('input, textarea, [contenteditable="true"]')) return null;

    const hit = target.closest('a[href^="http://" i], a[href^="https://" i], [data-uri^="http://" i], [data-uri^="https://" i]');
    if (!hit || !inChat.contains(hit)) return null;

    const rawUrl = (hit.getAttribute('href') || hit.getAttribute('data-uri') || '').trim();
    if (!rawUrl || rawUrl.length > 8192 || CTX_CTRL_OR_BIDI_RE.test(rawUrl)) return null;
    let u;
    try {
      u = new URL(rawUrl);
    } catch {
      return null;
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname) return null;
    return { url: u.href, host: u.hostname, el: hit };
  }

  function captureTargetSelection(targetEl) {
    try {
      const sel = window.getSelection?.();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return '';
      const txt = sel.toString();
      if (!txt || !txt.trim()) return '';
      const anchor = targetEl.closest?.('.context-scope-mention') || targetEl;
      for (let i = 0; i < sel.rangeCount; i++) {
        const range = sel.getRangeAt(i);
        if (range.intersectsNode(anchor)) return txt;
      }
    } catch {}
    return '';
  }

  async function copyTextSafe(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    const prevActive = document.activeElement;
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (prevActive && typeof prevActive.focus === 'function' && prevActive.isConnected) {
        try { prevActive.focus({ preventScroll: true }); } catch {}
      }
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function createMenuSvgIcon(kind) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.4');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('ag-lg-ctx-icon');

    const addPath = (d) => {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    };
    const addRect = (x, y, w, h, rx) => {
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(x));
      r.setAttribute('y', String(y));
      r.setAttribute('width', String(w));
      r.setAttribute('height', String(h));
      r.setAttribute('rx', String(rx));
      svg.appendChild(r);
    };

    if (kind === 'copy') {
      addRect(5.5, 5.5, 7.5, 8.5, 1.5);
      addPath('M3.5 10.5H3a1.5 1.5 0 0 1-1.5-1.5V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5');
    } else if (kind === 'path') {
      addPath('M6.5 9.5l3-3');
      addPath('M8.5 11l-1.3 1.3a2.4 2.4 0 0 1-3.4-3.4L5.1 7.6');
      addPath('M7.5 5l1.3-1.3a2.4 2.4 0 0 1 3.4 3.4L10.9 8.4');
    } else if (kind === 'folder') {
      addPath('M2 4.2A1.2 1.2 0 0 1 3.2 3h2.9l1.3 1.5h5.4A1.2 1.2 0 0 1 14 5.7v6.1a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 11.8V4.2z');
    } else if (kind === 'open') {
      addPath('M9.5 2.5h4v4');
      addPath('M13.5 2.5L7.5 8.5');
      addPath('M12 9v3.2a1.3 1.3 0 0 1-1.3 1.3H3.8A1.3 1.3 0 0 1 2.5 12.2V5.3A1.3 1.3 0 0 1 3.8 4H7');
    } else if (kind === 'edit') {
      addPath('M11.2 2.4l2.4 2.4-7.2 7.2-3 .6.6-3 7.2-7.2z');
      addPath('M9.6 4l2.4 2.4');
    }
    return svg;
  }

  function showHostActionErrorToast(code, basename, isOpen) {
    if (code === 'not_found') showToast(t('toastFileNotFound', { name: basename }));
    else if (code === 'blocked_ext') showToast(t('toastOpenBlocked'));
    else if (code === 'no_association') showToast(t('toastOpenNoAssoc', { name: basename }));
    else if (code === 'unc_blocked' || code === 'invalid_path' || code === 'invalid_chars' || code === 'ads_blocked' || code === 'device_blocked') {
      showToast(t('toastUncBlocked'));
    } else if (code === 'bridge_offline') showToast(t('ctxBridgeOffTip'));
    else showToast(t(isOpen ? 'toastOpenFailed' : 'toastRevealFailed', { name: basename }));
  }

  function buildFileContextMenuItems(fileInfo, selText) {
    const isSsh = window.sshRemote?.kind === 'ssh';
    const bridgeLive = isHostBridgeConnected();
    const hasNativeReveal = typeof window.electronNative?.revealInFilePicker === 'function';
    const items = [];

    if (selText) {
      items.push({
        label: t('ctxCopy'),
        icon: 'copy',
        accelerator: 'Ctrl+C',
        onClick: () => {
          copyTextSafe(selText).then((ok) => showToast(t(ok ? 'toastCopied' : 'toastCopyFailed')));
        },
      });
    }

    items.push({
      label: t('ctxCopyPath'),
      icon: 'path',
      tooltip: fileInfo.fsPath,
      onClick: () => {
        copyTextSafe(fileInfo.fsPath).then((ok) => showToast(t(ok ? 'toastCopiedPath' : 'toastCopyFailed')));
      },
    });

    if (fileInfo.relPath) {
      items.push({
        label: t('ctxCopyRelPath'),
        icon: 'copy',
        tooltip: fileInfo.relPath,
        onClick: () => {
          copyTextSafe(fileInfo.relPath).then((ok) => showToast(t(ok ? 'toastCopiedRelPath' : 'toastCopyFailed')));
        },
      });
    }

    items.push({ type: 'separator' });

    const revealDisabled = isSsh || (!hasNativeReveal && !bridgeLive);
    items.push({
      label: t('ctxReveal'),
      icon: 'folder',
      disabled: revealDisabled,
      tooltip: isSsh ? t('ctxRemoteTip') : (!hasNativeReveal && !bridgeLive ? t('ctxBridgeOffTip') : fileInfo.fsPath),
      onClick: async () => {
        if (isHostBridgeConnected()) {
          const check = await requestHostFileAction('validate-reveal', fileInfo.fsPath, 5000);
          if (!check.ok) {
            showHostActionErrorToast(check.code, fileInfo.basename, false);
            return;
          }
          if (hasNativeReveal) {
            try {
              await window.electronNative.revealInFilePicker(check.cleanUri || fileInfo.cleanUri);
              return;
            } catch {}
          }
          const fb = await requestHostFileAction('reveal', fileInfo.fsPath, 6000);
          if (!fb.ok) showHostActionErrorToast(fb.code, fileInfo.basename, false);
          return;
        }
        if (hasNativeReveal) {
          try {
            await window.electronNative.revealInFilePicker(fileInfo.cleanUri);
          } catch {
            showToast(t('toastRevealFailed', { name: fileInfo.basename }));
          }
        }
      },
    });

    const openDisabled = isSsh || fileInfo.openBlocked || !bridgeLive;
    let openMeta = '';
    let openTip = fileInfo.fsPath;
    if (isSsh) {
      openTip = t('ctxRemoteTip');
    } else if (fileInfo.openBlocked) {
      openMeta = t('ctxBlockedMeta');
      openTip = t('ctxBlockedTip');
    } else if (!bridgeLive) {
      openMeta = t('ctxBridgeOffMeta');
      openTip = t('ctxBridgeOffTip');
    }

    items.push({
      label: t('ctxOpenDefault'),
      icon: 'open',
      disabled: openDisabled,
      metaText: openMeta,
      tooltip: openTip,
      onClick: async () => {
        showToast(t('toastOpening', { name: fileInfo.basename }));
        const res = await requestHostFileAction('open', fileInfo.fsPath, 14000);
        if (!res.ok) showHostActionErrorToast(res.code, fileInfo.basename, true);
      },
    });

    if (fileInfo.canOpenEditor && !isSsh) {
      const editorName = getHostEditorName();
      const edDisabled = !bridgeLive || !editorName;
      items.push({
        label: t('ctxOpenEditor'),
        icon: 'edit',
        disabled: edDisabled,
        metaText: !bridgeLive ? t('ctxBridgeOffMeta') : (editorName || t('ctxNoEditorMeta')),
        tooltip: !bridgeLive ? t('ctxBridgeOffTip') : (editorName ? `${editorName} · ${fileInfo.fsPath}` : t('ctxNoEditorMeta')),
        onClick: async () => {
          showToast(t('toastOpeningEditor', { editor: editorName || 'Editor', name: fileInfo.basename }));
          const res = await requestHostFileAction('open-editor', fileInfo.fsPath, 10000, fileInfo.line ? { line: fileInfo.line } : null);
          if (!res.ok) {
            if (res.code === 'not_found') showToast(t('toastFileNotFound', { name: fileInfo.basename }));
            else showToast(t('toastOpenEditorFailed', { name: fileInfo.basename }));
          }
        },
      });
    }

    return items;
  }

  function buildHttpContextMenuItems(httpInfo, selText) {
    const items = [];
    if (selText) {
      items.push({
        label: t('ctxCopy'),
        icon: 'copy',
        accelerator: 'Ctrl+C',
        onClick: () => {
          copyTextSafe(selText).then((ok) => showToast(t(ok ? 'toastCopied' : 'toastCopyFailed')));
        },
      });
    }
    items.push({
      label: t('ctxCopyLink'),
      icon: 'path',
      tooltip: httpInfo.url,
      onClick: () => {
        copyTextSafe(httpInfo.url).then((ok) => showToast(t(ok ? 'toastCopiedLink' : 'toastCopyFailed')));
      },
    });
    items.push({ type: 'separator' });
    items.push({
      label: t('ctxOpenBrowser'),
      icon: 'open',
      tooltip: httpInfo.url,
      onClick: () => {
        const openExt = window.electronNative?.openExternal;
        if (typeof openExt === 'function') {
          Promise.resolve(openExt(httpInfo.url)).catch(() => {
            showToast(t('toastOpenBrowserFailed'));
          });
        } else {
          try {
            window.open(httpInfo.url, '_blank', 'noopener,noreferrer');
          } catch {
            showToast(t('toastOpenBrowserFailed'));
          }
        }
      },
    });
    return items;
  }

  function closeLiquidSubMenu() {
    clearTimeout(ctxCloseTimer);
    if (ctxSubMenuEl) {
      try { detachSurface(ctxSubMenuEl); } catch {}
      try { ctxSubMenuEl.remove(); } catch {}
      ctxSubMenuEl = null;
    }
  }

  function closeLiquidContextMenu() {
    closeLiquidSubMenu();
    ctxKbdIndex = -1;
    ctxOpenedAt = 0;
    ctxItemActions = new WeakMap();
    if (ctxMenuRoot) {
      const el = ctxMenuRoot;
      ctxMenuRoot = null;
      try { detachSurface(el); } catch {}
      try { el.remove(); } catch {}
    }
    if (ctxOnClose) {
      const cb = ctxOnClose;
      ctxOnClose = null;
      try { cb(); } catch {}
    }
  }

  function getFocusableMenuButtons(panel) {
    if (!panel) return [];
    return [...panel.querySelectorAll('.ag-lg-ctx-item:not([disabled])')];
  }

  function setMenuKbdHighlight(panel, idx) {
    const btns = getFocusableMenuButtons(panel);
    for (const b of panel.querySelectorAll('.ag-lg-ctx-item[data-kbd="1"]')) b.removeAttribute('data-kbd');
    if (btns.length === 0 || idx < 0) {
      ctxKbdIndex = -1;
      return;
    }
    const clamped = ((idx % btns.length) + btns.length) % btns.length;
    ctxKbdIndex = clamped;
    btns[clamped].setAttribute('data-kbd', '1');
  }

  function handleCtxMenuKeyDown(e) {
    if (!ctxMenuRoot) return false;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeLiquidContextMenu();
      return true;
    }
    const btns = getFocusableMenuButtons(ctxMenuRoot);
    if (btns.length === 0) return false;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      setMenuKbdHighlight(ctxMenuRoot, ctxKbdIndex < 0 ? 0 : ctxKbdIndex + 1);
      return true;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      setMenuKbdHighlight(ctxMenuRoot, ctxKbdIndex < 0 ? btns.length - 1 : ctxKbdIndex - 1);
      return true;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      setMenuKbdHighlight(ctxMenuRoot, 0);
      return true;
    }
    if (e.key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      setMenuKbdHighlight(ctxMenuRoot, btns.length - 1);
      return true;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (ctxKbdIndex >= 0 && ctxKbdIndex < btns.length && e.isTrusted) {
        e.preventDefault();
        e.stopPropagation();
        const fn = ctxItemActions.get(btns[ctxKbdIndex]);
        closeLiquidContextMenu();
        if (typeof fn === 'function') {
          try { fn(); } catch (err) { console.warn('[ag-lg-ctx]', err); }
        }
        return true;
      }
    }
    return false;
  }

  function isValidContextMenuItems(raw) {
    if (!Array.isArray(raw) || raw.length === 0 || raw.length > 40) return false;
    let actionable = 0;
    for (const it of raw) {
      if (!it || typeof it !== 'object') return false;
      if (it.type === 'separator') continue;
      if (typeof it.label !== 'string' || !it.label.trim()) return false;
      if (typeof it.onClick === 'function' || (it.type === 'submenu' && Array.isArray(it.items) && it.items.length > 0)) {
        actionable += 1;
      }
    }
    return actionable > 0;
  }

  function resolveReactContextMenu(target) {
    let cur = target;
    for (let step = 0; step < 14 && cur && cur !== document.body; step++) {
      const pk = Object.keys(cur).find((k) => k.startsWith('__reactProps$'));
      if (pk && typeof cur[pk]?.onContextMenu === 'function') {
        const fk = Object.keys(cur).find((k) => k.startsWith('__reactFiber$'));
        let f = fk ? cur[fk] : null;
        for (let depth = 0; depth < 8 && f; depth++) {
          const p = f.memoizedProps;
          if (p && !p.disabled && p.items && (typeof p.items === 'function' || Array.isArray(p.items))) {
            try {
              const raw = typeof p.items === 'function' ? p.items() : p.items;
              if (isValidContextMenuItems(raw)) {
                return {
                  items: raw,
                  onOpenChange: typeof p.onOpenChange === 'function' ? p.onOpenChange : null,
                };
              }
            } catch {}
          }
          f = f.return;
        }
      }
      cur = cur.parentElement;
    }
    return null;
  }

  function setCtxMenu(enabled, opts = {}) {
    const next = Boolean(enabled);
    state.ctxMenu = next;
    state.featuresEnabled.ctxMenu = next;
    if (opts.persist !== false) {
      savePrefs({ ctxMenu: next, features: { ...state.featuresEnabled } });
    }
    if (!next) closeLiquidContextMenu();
    return { ctxMenu: state.ctxMenu };
  }

  function createLiquidMenuPanel(items, x, y, isSub = false, anchorRect = null, opts = null) {
    const panel = document.createElement('div');
    if (!isSub) panel.id = CTX_MENU_ID;
    panel.className = isSub ? 'ag-lg-ctx-menu ag-lg-ctx-submenu' : 'ag-lg-ctx-menu';
    panel.setAttribute('role', 'menu');
    panel.setAttribute('tabindex', '-1');
    panel.setAttribute('data-theme', isDarkTheme() ? 'dark' : 'light');
    panel.style.left = '0px';
    panel.style.top = '0px';

    // Keep text selection & IME focus intact when clicking menu items
    panel.addEventListener('pointerdown', (ev) => { ev.preventDefault(); });
    panel.addEventListener('mousedown', (ev) => { ev.preventDefault(); });

    if (!isSub && opts?.header?.title) {
      const hdr = document.createElement('div');
      hdr.className = 'ag-lg-ctx-header';
      hdr.textContent = opts.header.title;
      if (opts.header.tooltip) hdr.title = opts.header.tooltip;
      panel.appendChild(hdr);
    }

    for (const item of items) {
      if (!item) continue;
      if (item.type === 'separator') {
        const sep = document.createElement('div');
        sep.className = 'ag-lg-ctx-sep';
        sep.setAttribute('role', 'separator');
        panel.appendChild(sep);
        continue;
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ag-lg-ctx-item';
      btn.setAttribute('role', 'menuitem');
      if (item.disabled) btn.disabled = true;
      if (item.tooltip) btn.title = item.tooltip;
      const isDanger = Boolean(item.destructive) || /^delete\b|^remove\b|删除/i.test(String(item.label || '').trim());
      if (isDanger) btn.setAttribute('data-danger', '1');

      const lbl = document.createElement('span');
      lbl.className = 'ag-lg-ctx-label';
      if (item.checked) {
        const ck = document.createElement('span');
        ck.textContent = '✓';
        ck.style.fontSize = '11px';
        lbl.appendChild(ck);
      } else if (item.icon) {
        lbl.appendChild(createMenuSvgIcon(item.icon));
      }
      const txt = document.createElement('span');
      txt.textContent = item.label;
      lbl.appendChild(txt);
      btn.appendChild(lbl);

      const isSubmenu = item.type === 'submenu' && Array.isArray(item.items) && item.items.length > 0;
      if (item.accelerator || item.metaText || isSubmenu) {
        const meta = document.createElement('span');
        meta.className = 'ag-lg-ctx-meta';
        if (item.metaText) {
          meta.textContent = String(item.metaText);
        } else if (item.accelerator) {
          meta.textContent = String(item.accelerator).replace(/CommandOrControl/gi, 'Ctrl');
        } else if (isSubmenu) {
          meta.textContent = '›';
          meta.style.fontSize = '14px';
        }
        btn.appendChild(meta);
      }

      if (isSubmenu && !item.disabled) {
        btn.addEventListener('pointerenter', () => {
          clearTimeout(ctxCloseTimer);
          closeLiquidSubMenu();
          for (const sib of panel.querySelectorAll('.ag-lg-ctx-item[data-active="1"], .ag-lg-ctx-item[data-kbd="1"]')) {
            sib.removeAttribute('data-active');
            sib.removeAttribute('data-kbd');
          }
          btn.setAttribute('data-active', '1');
          const br = btn.getBoundingClientRect();
          ctxSubMenuEl = createLiquidMenuPanel(item.items, br.right + 4, br.top - 5, true, br);
        });
      } else if (!isSub) {
        btn.addEventListener('pointerenter', () => {
          clearTimeout(ctxCloseTimer);
          for (const sib of panel.querySelectorAll('.ag-lg-ctx-item[data-kbd="1"]')) sib.removeAttribute('data-kbd');
          ctxKbdIndex = -1;
          ctxCloseTimer = setTimeout(() => {
            closeLiquidSubMenu();
            for (const sib of panel.querySelectorAll('.ag-lg-ctx-item[data-active="1"]')) sib.removeAttribute('data-active');
          }, 90);
        });
      }

      if (typeof item.onClick === 'function' && !item.disabled && !isSubmenu) {
        ctxItemActions.set(btn, item.onClick);
      }

      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (item.disabled || isSubmenu) return;
        if (!ev.isTrusted || ev.button !== 0) return;
        if (ctxOpenedAt && performance.now() - ctxOpenedAt < 150) return;
        const fn = item.onClick;
        closeLiquidContextMenu();
        if (typeof fn === 'function') {
          try { fn(); } catch (err) { console.warn('[ag-lg-ctx]', err); }
        }
      });

      panel.appendChild(btn);
    }

    (document.body || document.documentElement).appendChild(panel);
    const pr = panel.getBoundingClientRect();
    const pad = 10;
    let left = x;
    let top = y;
    if (isSub && anchorRect && left + pr.width > window.innerWidth - pad) {
      left = Math.max(pad, anchorRect.left - pr.width - 4);
    } else if (left + pr.width > window.innerWidth - pad) {
      left = Math.max(pad, window.innerWidth - pr.width - pad);
    }
    if (top + pr.height > window.innerHeight - pad) {
      top = Math.max(pad, window.innerHeight - pr.height - pad);
    }

    const candidateRect = { left, top, right: left + pr.width, bottom: top + pr.height };
    if (hasBrowserHoleRectRisk(candidateRect)) {
      const holes = document.querySelectorAll('[data-has-browser-hole="true"]');
      let nudged = false;
      for (const h of holes) {
        const hr = h.getBoundingClientRect();
        if (hr.width <= 1 || hr.height <= 1) continue;
        const attempts = [
          { l: hr.left - HOLE_MARGIN_PX - pr.width, t: top },
          { l: hr.right + HOLE_MARGIN_PX, t: top },
          { l: left, t: hr.top - HOLE_MARGIN_PX - pr.height },
          { l: left, t: hr.bottom + HOLE_MARGIN_PX },
        ];
        for (const a of attempts) {
          const cl = clamp(a.l, pad, Math.max(pad, window.innerWidth - pr.width - pad));
          const ct = clamp(a.t, pad, Math.max(pad, window.innerHeight - pr.height - pad));
          if (!hasBrowserHoleRectRisk({ left: cl, top: ct, right: cl + pr.width, bottom: ct + pr.height })) {
            left = cl;
            top = ct;
            nudged = true;
            break;
          }
        }
        if (nudged) break;
      }
      if (!nudged && hasBrowserHoleRectRisk({ left, top, right: left + pr.width, bottom: top + pr.height })) {
        try { panel.remove(); } catch {}
        return null;
      }
    }

    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${Math.round(top)}px`;
    scanAndSync();
    return panel;
  }

  function openLiquidContextMenu(items, x, y, onOpenChange, opts = null) {
    closeLiquidContextMenu();
    ctxOpenedAt = performance.now();
    const panel = createLiquidMenuPanel(items, x, y, false, null, opts);
    if (!panel) {
      ctxOpenedAt = 0;
      return false;
    }
    try { onOpenChange?.(true); } catch {}
    ctxOnClose = onOpenChange ? () => { try { onOpenChange(false); } catch {} } : null;
    ctxMenuRoot = panel;
    if (!opts?.preserveFocus) {
      try { ctxMenuRoot.focus({ preventScroll: true }); } catch {}
    }
    return true;
  }

  const onCtxDismissPointer = (e) => {
    if (!ctxMenuRoot) return;
    if (ctxMenuRoot.contains(e.target) || (ctxSubMenuEl && ctxSubMenuEl.contains(e.target))) return;
    closeLiquidContextMenu();
  };

  const onCtxMenu = (e) => {
    if (state.destroyed) return;
    const pointNearHole = hasBrowserHoleRectRisk({ left: e.clientX, top: e.clientY, right: e.clientX + 1, bottom: e.clientY + 1 });
    if (
      isFeatureEnabled('ctxMenu') &&
      state.ctxMenu &&
      !e.shiftKey &&
      !pointNearHole &&
      !shouldYieldContextMenuToPrism() &&
      !e.target?.closest?.('[data-has-browser-hole="true"]') &&
      !e.target?.closest?.(`#${DEMO_ID}`)
    ) {
      const fileTarget = resolveChatFileTarget(e.target);
      if (fileTarget) {
        const selText = captureTargetSelection(fileTarget.el);
        const items = buildFileContextMenuItems(fileTarget, selText);
        const hdrTitle = fileTarget.lineLabel ? `${fileTarget.basename} · ${fileTarget.lineLabel}` : fileTarget.basename;
        const opened = openLiquidContextMenu(items, e.clientX, e.clientY, null, {
          header: { title: hdrTitle, tooltip: fileTarget.fsPath },
          preserveFocus: true,
        });
        if (opened) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
      }
      const httpTarget = resolveChatHttpTarget(e.target);
      if (httpTarget) {
        const selText = captureTargetSelection(httpTarget.el);
        const items = buildHttpContextMenuItems(httpTarget, selText);
        const opened = openLiquidContextMenu(items, e.clientX, e.clientY, null, {
          header: { title: httpTarget.host, tooltip: httpTarget.url },
          preserveFocus: true,
        });
        if (opened) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
      }
      const reactMenu = resolveReactContextMenu(e.target);
      if (reactMenu) {
        const opened = openLiquidContextMenu(reactMenu.items, e.clientX, e.clientY, reactMenu.onOpenChange);
        if (opened) {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
      }
    }
    closeLiquidContextMenu();
    scheduleScan(true);
    setTimeout(() => { if (!state.destroyed) scanAndSync(); }, 60);
  };
