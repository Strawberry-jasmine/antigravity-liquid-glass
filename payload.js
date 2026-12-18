// >>> MODULE: src/core/header.js
// Antigravity Liquid Glass Standalone Hybrid Engine (Built from modular src/ by scripts/build.mjs)
// Pure stock Antigravity Desktop companion (Electron / Chrome 152), zero npm deps, zero app.asar / DB writes.
(function () {
  'use strict';
  const NS = '__AG_LG';
  const LEGACY_NS = '__AG_LG_PROTO';
  const VERSION = '1.0.1';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const STYLE_ID = 'ag-lg-proto-style';
  const SVG_ID = 'ag-lg-proto-svg';
  const DEMO_ID = 'ag-lg-proto-demo';
  const TOAST_ID = 'ag-lg-proto-toast';
  const AMBIENT_ID = 'ag-lg-standalone-ambient';
  const CTX_MENU_ID = 'ag-lg-ctx-menu';
  const HUD_PILL_ID = 'ag-lg-hud-pill';
  const HUD_CARD_ID = 'ag-lg-hud-card';
  const QUOTA_CACHE_KEY = 'ag_lg_quota_cache_v2';
  const USAGE_LEDGER_KEY = 'ag_lg_usage_ledger_v2';
  const QUOTA_CAL_KEY = 'ag_lg_quota_cal_v2';
  const PREFS_KEY = 'ag_lg_prefs_v1';
  const HOLE_MARGIN_PX = 28;
  const FEATURE_NAMES = ['optics', 'surfaces', 'panel', 'ctxMenu', 'hud', 'accent'];
  const ACCENT_PRESETS = ['amber-obsidian', 'jade-amber', 'terracotta-warm', 'off'];
  const ACCENT_ALIASES = {
    amber: 'amber-obsidian',
    warm: 'amber-obsidian',
    jade: 'jade-amber',
    terracotta: 'terracotta-warm',
    rose: 'terracotta-warm',
    none: 'off',
    default: 'off',
  };
  const ACCENT_OPTICS_TINT = {
    'amber-obsidian': [1.0, 0.86, 0.68, 0.085],
    'jade-amber': [0.76, 0.96, 0.88, 0.075],
    'terracotta-warm': [1.0, 0.82, 0.76, 0.08],
    off: [1.0, 1.0, 1.0, 0.0],
  };

  try {
    const prevInst = window[NS] || window[LEGACY_NS];
    if (prevInst && typeof prevInst.disable === 'function') {
      prevInst.disable({ reloading: true });
    }
    delete window.__AG_LG_DISABLED;
  } catch {}

  const STRINGS = {
    zh: {
      modeDispersion: '色散折射',
      modeRefract: '纯折射',
      modeBlur: '普通磨砂',
      themeDark: '暗色',
      themeLight: '浅色',
      panelTitle: 'Liquid Glass',
      panelDotTip: '蓝灯=WebGL2/弹簧活跃 · 灰灯=严格 0 rAF 休眠',
      panelModeAria: 'Liquid Glass 光学模式',
      panelFootHint: 'Ctrl+Alt+G 面板 · Shift+G 切模式 · 拖曳体验 PULL',
      panelFootCounts: 'Ctrl+Alt+G 面板 · Shift+G 切模式 · {opt} 玻璃 / {btn} 按钮',
      panelCloseTip: '关闭面板 (Ctrl+Alt+G 随时呼出)',
      toastPanelOpen: 'Liquid Glass 面板已展开',
      toastPanelClose: 'Liquid Glass 面板已收起 (Ctrl+Alt+G)',
      toastModePrefix: 'Liquid Glass · {label}',
      toastAccentPrefix: '主题色 · {label}',
      accentAmber: '暖珀',
      accentJade: '青玉',
      accentTerracotta: '赤陶',
      accentOff: '原生',
      accentAria: '主题色预设',
      hudAriaPill: 'TPS、额度与上下文遥测',
      hudAriaCard: 'TPS 与额度面板',
      hudThinking: 'Thinking…',
      hudThinkingLabel: 'Thinking',
      hudLiveTps: 'Live TPS',
      hudLastTps: 'Last TPS',
      hudEstTps: 'Est. TPS',
      hudOutput: 'Output',
      hudTtft: 'TTFT',
      hudDuration: 'Duration',
      hudRefreshTip: '立即刷新额度',
      hudRecalTip: '重置当前账号预测基线（切号或校准用）',
      hudRecalToast: '已重置当前账号额度预测基线',
      hudDeltaCalibrating: '本号增量校准中',
      hudDeltaUsed: '本号已计',
      hudResetsIn: 'Resets in {t}',
      hudActiveWin: 'Active window',
      hudSyncing: 'Syncing…',
      hudNativeStream: 'Native stream',
      hudWaitingStream: 'Waiting stream',
      hudAuto: 'Auto',
      hudJustNow: 'just now',
      hudUsedLabel: '已用',
      hudEstTotal: '预测总额',
      hudEstPrior: '参考总额',
      hudCalibrating: '校准中',
      hudEstLeft: '余',
      hudConfHigh: '高',
      hudConfMed: '中',
      hudConfLow: '低',
      hudEstApiEq: 'API等价',
      hudEstPartial: '近7天会话>100，覆盖不全',
      hudEstExtBurn: '检测到其他设备/外部消耗',
      ctxCopy: '复制',
      ctxCopyPath: '复制文件路径',
      ctxCopyRelPath: '复制相对路径',
      ctxCopyLink: '复制链接',
      ctxReveal: '在文件夹中显示',
      ctxOpenDefault: '用系统默认的应用打开',
      ctxOpenEditor: '在外部编辑器打开',
      ctxOpenBrowser: '用系统默认浏览器打开',
      ctxBlockedMeta: '已拦截',
      ctxBlockedTip: '出于安全原因仅支持直接打开常见文档/媒体文件，其它类型请改用「在文件夹中显示」或「在外部编辑器打开」',
      ctxBridgeOffMeta: '守护未连',
      ctxBridgeOffTip: 'Liquid Glass 伴生守护进程未连接，请运行 node cli.mjs daemon start',
      ctxNoEditorMeta: '未检测到',
      ctxRemoteTip: '远程 SSH 会话不支持打开本机文件夹',
      toastCopied: '已复制选中文本',
      toastCopiedPath: '已复制文件路径',
      toastCopiedRelPath: '已复制相对路径',
      toastCopiedLink: '已复制链接',
      toastCopyFailed: '复制失败',
      toastOpening: '正在用默认应用打开 · {name}',
      toastOpeningEditor: '正在用 {editor} 打开 · {name}',
      toastFileNotFound: '文件不存在或已移动 · {name}',
      toastOpenBlocked: '已拦截非安全白名单文件，请使用「在文件夹中显示」或「在外部编辑器打开」',
      toastOpenNoAssoc: '该文件类型未关联默认应用 · {name}',
      toastOpenFailed: '无法用默认应用打开 · {name}',
      toastOpenEditorFailed: '无法用外部编辑器打开 · {name}',
      toastOpenBrowserFailed: '无法打开外部链接',
      toastRevealFailed: '无法在文件夹中显示 · {name}',
      toastUncBlocked: '出于安全原因已拦截网络共享或非法路径',
      panelFeatAria: '快捷功能开关',
      featCtxMenu: '右键',
      featHud: 'HUD',
      featAccent: '主题',
      featSurfaces: '玻璃',
      toastFeatOn: '{label} · 已开启',
      toastFeatOff: '{label} · 已关闭',
    },
    en: {
      modeDispersion: 'Dispersion',
      modeRefract: 'Refract',
      modeBlur: 'Blur',
      themeDark: 'Dark',
      themeLight: 'Light',
      panelTitle: 'Liquid Glass',
      panelDotTip: 'Blue=WebGL2/Springs active · Gray=0-rAF idle',
      panelModeAria: 'Liquid Glass optical mode',
      panelFootHint: 'Ctrl+Alt+G Panel · Shift+G Mode · Drag for PULL',
      panelFootCounts: 'Ctrl+Alt+G Panel · Shift+G Mode · {opt} glass / {btn} btns',
      panelCloseTip: 'Close panel (Ctrl+Alt+G)',
      toastPanelOpen: 'Liquid Glass panel opened',
      toastPanelClose: 'Liquid Glass panel closed (Ctrl+Alt+G)',
      toastModePrefix: 'Liquid Glass · {label}',
      toastAccentPrefix: 'Accent · {label}',
      accentAmber: 'Amber',
      accentJade: 'Jade',
      accentTerracotta: 'Terracotta',
      accentOff: 'Stock',
      accentAria: 'Accent theme presets',
      hudAriaPill: 'TPS, Quota, and Context Telemetry',
      hudAriaCard: 'TPS and Quota Dashboard',
      hudThinking: 'Thinking…',
      hudThinkingLabel: 'Thinking',
      hudLiveTps: 'Live TPS',
      hudLastTps: 'Last TPS',
      hudEstTps: 'Est. TPS',
      hudOutput: 'Output',
      hudTtft: 'TTFT',
      hudDuration: 'Duration',
      hudRefreshTip: 'Refresh quota now',
      hudRecalTip: 'Recalibrate quota baseline for current account',
      hudRecalToast: 'Recalibrated baseline for current account',
      hudDeltaCalibrating: 'Calibrating (account)',
      hudDeltaUsed: 'Acct',
      hudResetsIn: 'Resets in {t}',
      hudActiveWin: 'Active window',
      hudSyncing: 'Syncing…',
      hudNativeStream: 'Native stream',
      hudWaitingStream: 'Waiting stream',
      hudAuto: 'Auto',
      hudJustNow: 'just now',
      hudUsedLabel: 'Used',
      hudEstTotal: 'Est.',
      hudEstPrior: 'Ref.',
      hudCalibrating: 'Calibrating',
      hudEstLeft: 'Left',
      hudConfHigh: 'High',
      hudConfMed: 'Med',
      hudConfLow: 'Low',
      hudEstApiEq: 'API-eq',
      hudEstPartial: '>100 convs in 7d, partial coverage',
      hudEstExtBurn: 'External/other-device burn detected',
      ctxCopy: 'Copy',
      ctxCopyPath: 'Copy File Path',
      ctxCopyRelPath: 'Copy Relative Path',
      ctxCopyLink: 'Copy Link',
      ctxReveal: 'Reveal in File Explorer',
      ctxOpenDefault: 'Open with Default App',
      ctxOpenEditor: 'Open in Editor',
      ctxOpenBrowser: 'Open in Default Browser',
      ctxBlockedMeta: 'Blocked',
      ctxBlockedTip: 'Only safe document/media types can open directly; use Reveal or Open in Editor instead',
      ctxBridgeOffMeta: 'Offline',
      ctxBridgeOffTip: 'Companion daemon disconnected; run node cli.mjs daemon start',
      ctxNoEditorMeta: 'No Editor',
      ctxRemoteTip: 'Unavailable in SSH remote session',
      toastCopied: 'Copied selection',
      toastCopiedPath: 'File path copied',
      toastCopiedRelPath: 'Relative path copied',
      toastCopiedLink: 'Link copied',
      toastCopyFailed: 'Copy failed',
      toastOpening: 'Opening with default app · {name}',
      toastOpeningEditor: 'Opening in {editor} · {name}',
      toastFileNotFound: 'File not found · {name}',
      toastOpenBlocked: 'Blocked non-allowlisted file type; use Reveal or Open in Editor',
      toastOpenNoAssoc: 'No default app associated · {name}',
      toastOpenFailed: 'Failed to open file · {name}',
      toastOpenEditorFailed: 'Failed to open in editor · {name}',
      toastOpenBrowserFailed: 'Failed to open external link',
      toastRevealFailed: 'Failed to reveal file · {name}',
      toastUncBlocked: 'Blocked network share or invalid local path',
      panelFeatAria: 'Quick feature toggles',
      featCtxMenu: 'Menu',
      featHud: 'HUD',
      featAccent: 'Accent',
      featSurfaces: 'Glass',
      toastFeatOn: '{label} · Enabled',
      toastFeatOff: '{label} · Disabled',
    },
  };

  function loadPrefs() {
    try {
      const raw = window.localStorage?.getItem(PREFS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function savePrefs(patch) {
    try {
      const cur = loadPrefs();
      const next = { ...cur, ...patch, updatedAt: Date.now() };
      window.localStorage?.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    } catch {
      return null;
    }
  }

  const initialPrefs = loadPrefs();
  const initialLang = ['zh', 'en'].includes(initialPrefs.lang)
    ? initialPrefs.lang
    : (/^zh\b/i.test(navigator.language || '') ? 'zh' : 'en');
  const initialMode = ['dispersion', 'refract', 'blur'].includes(initialPrefs.mode) ? initialPrefs.mode : 'dispersion';
  const initialAmbient = ['auto', 'on', 'off'].includes(initialPrefs.ambient) ? initialPrefs.ambient : 'auto';
  const rawSavedAccent = ACCENT_ALIASES[initialPrefs.accent] || initialPrefs.accent;
  const initialAccent = ACCENT_PRESETS.includes(rawSavedAccent) ? rawSavedAccent : 'amber-obsidian';
  const savedFeatures = (initialPrefs.features && typeof initialPrefs.features === 'object') ? initialPrefs.features : {};

  function resolveInitialFeature(name) {
    if (name === 'accent') {
      if (initialAccent === 'off') return false;
      if (typeof savedFeatures.accent === 'boolean') return savedFeatures.accent;
      return true;
    }
    if (typeof savedFeatures[name] === 'boolean') return savedFeatures[name];
    if (name === 'hud' && typeof initialPrefs.hudVisible === 'boolean') return initialPrefs.hudVisible;
    if (name === 'ctxMenu' && typeof initialPrefs.ctxMenu === 'boolean') return initialPrefs.ctxMenu;
    return true;
  }

  const SPRINGS = {
    hoverX: { w: 17.5, z: 0.40 },
    hoverY: { w: 12.2, z: 0.33 },
    press: { w: 16.5, z: 0.56 },
    slide: { w: 15.5, z: 0.68 },
    clearRise: { w: 22.0, z: 0.72 },
    clearFade: { w: 11.5, z: 0.78 },
    drag: { w: 40, z: 0.999 },
    cursor: { w: 30, z: 0.999 },
    lightRise: { w: (2 * Math.PI) / 0.22, z: 0.78 },
    lightFade: { w: (2 * Math.PI) / 0.44, z: 1.0 },
    pullRelease: { w: (2 * Math.PI) / 0.46, z: 0.56 },
  };

  const state = {
    version: VERSION,
    enabled: true,
    lang: initialLang,
    featuresEnabled: {
      optics: resolveInitialFeature('optics'),
      surfaces: resolveInitialFeature('surfaces'),
      panel: resolveInitialFeature('panel'),
      ctxMenu: resolveInitialFeature('ctxMenu'),
      hud: resolveInitialFeature('hud'),
      accent: resolveInitialFeature('accent'),
    },
    accentPreset: initialAccent === 'off' ? 'amber-obsidian' : initialAccent,
    holeActive: false,
    lastThemeSig: '',
    sidebarCapsule: { lastEl: null, lastRect: null },
    ctxMenu: resolveInitialFeature('ctxMenu'),
    mode: initialMode, // 'dispersion' | 'refract' | 'blur'
    ambientMode: initialAmbient, // 'auto' | 'on' | 'off'
    ambientActive: false,
    ambientEl: null,
    bendPx: 14,
    refractBendPx: 11.5,
    refractPeakRatio: 0.42,
    bevelRatio: 0.28,
    maxBevelPx: 28,
    dispersion: 0.17,
    lightDispersion: 0.115,
    centerFrostPx: 0,
    dispPreSoftPx: 0,
    edgeBlurPx: 0.45,
    saturate: 1.46,
    lightSaturate: 1.26,
    refractSaturate: 1.22,
    estHz: 75,
    dtSamples: [],
    hzResampleFrames: 0,
    lastDpr: window.devicePixelRatio || 1,
    dprChanges: 0,
    lastScreenPos: { x: window.screenX || 0, y: window.screenY || 0 },
    shellPacing: 'auto',
    reducedMotion: Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches),
    prewarmed: false,
    surfaces: new Map(),
    filterCache: new Map(),
    maxCache: 36,
    activeSurface: null,
    imeComposing: false,
    pointer: { x: -9999, y: -9999, active: false },
    rafId: 0,
    lastFrameTs: 0,
    prevTickTs: 0,
    totalRafTicks: 0,
    glDraws: 0,
    renderer: null,
    rendererMode: 'init',
    benchCapture: null,
    mo: null,
    moHtml: null,
    rafScan: 0,
    scanDebounceTimer: 0,
    rectDirty: true,
    demoEl: null,
    toastEl: null,
    toastTimer: 0,
    slider: null,
    destroyed: false,
    cleanupFns: [],
    activeWaapis: new Set(),
  };

  function t(key, vars = null) {
    const dict = STRINGS[state.lang] || STRINGS.en;
    let out = dict[key] ?? STRINGS.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replace(`{${k}}`, String(v));
      }
    }
    return out;
  }

  function getModes() {
    return [
      { id: 'dispersion', label: t('modeDispersion') },
      { id: 'refract', label: t('modeRefract') },
      { id: 'blur', label: t('modeBlur') },
    ];
  }

  function getAccents() {
    return [
      { id: 'amber-obsidian', label: t('accentAmber'), swatch: '#D98A3C' },
      { id: 'jade-amber', label: t('accentJade'), swatch: '#2AA382' },
      { id: 'terracotta-warm', label: t('accentTerracotta'), swatch: '#D96B52' },
      { id: 'off', label: t('accentOff'), swatch: '#2F71E3' },
    ];
  }

  function getActiveAccentKey() {
    return isFeatureEnabled('accent') ? state.accentPreset : 'off';
  }

  function isFeatureEnabled(name) {
    return Boolean(state.featuresEnabled[name]);
  }

  function clamp(v, lo = 0, hi = 1) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, tVal) {
    return a + (b - a) * tVal;
  }

  function smoothstep(a, b, x) {
    const u = clamp((x - a) / (b - a), 0, 1);
    return u * u * (3 - 2 * u);
  }

  function stepSpring(s, target, dt, w, z) {
    const d = s.x - target;
    const scale = Math.max(1, Math.abs(target));
    if (Math.abs(d) < 5e-4 * scale && Math.abs(s.v) < 5e-3 * scale) {
      s.x = target;
      s.v = 0;
      return false;
    }
    if (z > 0.9995) {
      const b = s.v + w * d;
      const e = Math.exp(-w * dt);
      s.x = target + (d + b * dt) * e;
      s.v = (s.v - w * b * dt) * e;
    } else {
      const wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z));
      const b = (s.v + z * w * d) / wd;
      const e = Math.exp(-z * w * dt);
      const cos = Math.cos(wd * dt);
      const sin = Math.sin(wd * dt);
      const x = (d * cos + b * sin) * e;
      s.x = target + x;
      s.v = e * wd * (b * cos - d * sin) - z * w * x;
    }
    if (Math.abs(s.x - target) < 5e-4 * scale && Math.abs(s.v) < 5e-3 * scale) {
      s.x = target;
      s.v = 0;
      return false;
    }
    return true;
  }

  function roundedBoxSdf(px, py, hx, hy, r) {
    const rr = Math.min(r, hx, hy);
    const qx = Math.abs(px) - (hx - rr);
    const qy = Math.abs(py) - (hy - rr);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr;
  }

// >>> MODULE: src/compat/prism.js
  // Minimal passive coexistence guard if Obsidian Prism is ever present alongside stock Antigravity.
  function isPrismActive() {
    return Boolean(document.documentElement?.hasAttribute('data-ag-prism'));
  }

  function shouldYieldContextMenuToPrism() {
    return isPrismActive();
  }

// >>> MODULE: src/core/dom.js
  // Native theme detection, Browser Hole 28px guard & formatting helpers
  function isDarkTheme() {
    const de = document.documentElement;
    const body = document.body;
    const tAttr = (de.getAttribute('data-theme') || '').toLowerCase();
    if (tAttr === 'light') return false;
    if (tAttr === 'dark') return true;
    const csScheme = (de.style?.colorScheme || '').toLowerCase();
    if (csScheme.includes('light') && !csScheme.includes('dark')) return false;
    if (csScheme.includes('dark') && !csScheme.includes('light')) return true;
    if (body) {
      if (body.classList.contains('light') || body.classList.contains('light-theme') || body.classList.contains('theme-light')) return false;
      if (body.classList.contains('dark') || body.classList.contains('dark-theme') || body.classList.contains('theme-dark')) return true;
    }
    const bg = getComputedStyle(body || de).backgroundColor || '';
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) return (0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3]) / 255 < 0.5;
    return true;
  }

  function hasBrowserHoleRectRisk(rect) {
    if (!rect) return false;
    const holes = document.querySelectorAll('[data-has-browser-hole="true"]');
    if (holes.length === 0) return false;
    for (const h of holes) {
      const hr = h.getBoundingClientRect();
      if (hr.width > 1 && hr.height > 1) {
        if (
          !(
            rect.right + HOLE_MARGIN_PX <= hr.left ||
            rect.left - HOLE_MARGIN_PX >= hr.right ||
            rect.bottom + HOLE_MARGIN_PX <= hr.top ||
            rect.top - HOLE_MARGIN_PX >= hr.bottom
          )
        ) {
          return true;
        }
      }
    }
    return false;
  }

  function hasBrowserHoleRisk(el) {
    if (!el || !el.isConnected) return true;
    if (el.matches?.('[data-has-browser-hole="true"]')) return true;
    if (el.closest?.('[data-has-browser-hole="true"]')) return true;
    if (el.querySelector?.('[data-has-browser-hole="true"]')) return true;
    return hasBrowserHoleRectRisk(el.getBoundingClientRect());
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function estimateTokens(str) {
    if (!str) return 0;
    let cjk = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if ((code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3000 && code <= 0x303f) || (code >= 0xff00 && code <= 0xffef)) {
        cjk += 1;
      }
    }
    return cjk * 0.65 + (str.length - cjk) * 0.27;
  }

  function pbTsToNs(ts) {
    if (!ts) return 0n;
    try {
      if (typeof ts === 'string') {
        const m = ts.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d{1,9}))?(Z|[+-]\d{2}:\d{2})$/);
        if (!m) {
          const ms = Date.parse(ts);
          return Number.isFinite(ms) ? BigInt(Math.round(ms)) * 1000000n : 0n;
        }
        const ms = Date.parse(m[1] + m[3]);
        if (!Number.isFinite(ms)) return 0n;
        const nanosPart = BigInt((m[2] || '').padEnd(9, '0'));
        return BigInt(ms) * 1000000n + nanosPart;
      }
      if (typeof ts === 'object') {
        const secRaw = ts.seconds;
        if (secRaw === undefined || secRaw === null) return 0n;
        const sec = typeof secRaw === 'bigint' ? secRaw : BigInt(String(secRaw).trim() || '0');
        const nanos = BigInt(Math.max(0, Math.round(Number(ts.nanos || 0))));
        if (sec <= 0n) return 0n;
        return sec * 1000000000n + nanos;
      }
    } catch {}
    return 0n;
  }

  function pbTsToSec(ts) {
    if (!ts) return 0;
    if (typeof ts === 'number' && Number.isFinite(ts)) return ts > 1e12 ? Math.floor(ts / 1000) : Math.floor(ts);
    if (typeof ts === 'string') {
      if (/^\d+$/.test(ts.trim())) return Number(ts.trim());
      const ms = Date.parse(ts);
      return Number.isFinite(ms) ? Math.floor(ms / 1000) : 0;
    }
    if (typeof ts === 'object' && ts.seconds !== undefined && ts.seconds !== null) {
      const s = Number(ts.seconds);
      return Number.isFinite(s) && s > 0 ? s : 0;
    }
    return 0;
  }

  function formatResetCompact(secVal, fallbackText = '') {
    const sec = Number(secVal || 0);
    if (!sec || !Number.isFinite(sec)) {
      return fallbackText ? fallbackText.replace(/^Resets in\s+/i, '') : '';
    }
    const diffMs = sec * 1000 - Date.now();
    if (diffMs <= 0) return '<1m';
    const mins = Math.floor(diffMs / 60000);
    const d = Math.floor(mins / 1440);
    const h = Math.floor((mins % 1440) / 60);
    const m = mins % 60;
    if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
    if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
    return `${Math.max(1, m)}m`;
  }

  function formatAgo(ts) {
    if (!ts) return '';
    const s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 8) return t('hudJustNow');
    if (s < 60) return `${s}s ago`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}m ago`;
    return `${Math.floor(m / 60)}h ago`;
  }

  function formatCompactK(n) {
    if (!Number.isFinite(n) || n <= 0) return '0';
    if (n >= 1000000000) return `${(n / 1000000000).toFixed(2)}B`;
    if (n >= 100000000) return `${Math.round(n / 1000000)}M`;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 10000) return `${Math.round(n / 1000)}k`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(Math.round(n));
  }

  function formatUsdCompact(usd) {
    if (!Number.isFinite(usd) || usd < 0) return '--';
    if (usd >= 100) return `$${Math.round(usd)}`;
    if (usd >= 10) return `$${usd.toFixed(1)}`;
    return `$${usd.toFixed(2)}`;
  }

  function formatQuotaPct(frac, fallbackInt = null, { decimals = true } = {}) {
    if (typeof frac === 'number' && Number.isFinite(frac)) {
      const f = clamp(frac, 0, 1);
      if (f >= 1) return '100%';
      if (f <= 0) return '0%';
      if (!decimals) return `${Math.floor(f * 100)}%`;
      if (f < 0.001) return '<0.1%';
      const floored = Math.floor(f * 1000) / 10;
      return `${floored.toFixed(1)}%`;
    }
    if (typeof fallbackInt === 'number' && Number.isFinite(fallbackInt)) {
      return `${Math.round(clamp(fallbackInt, 0, 100))}%`;
    }
    return '--%';
  }

  function fnv1a64Hex(str) {
    let h = 0xcbf29ce484222325n;
    const prime = 0x100000001b3n;
    const mask = 0xffffffffffffffffn;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= BigInt(s.charCodeAt(i));
      h = (h * prime) & mask;
    }
    return h.toString(16).padStart(16, '0');
  }

  function contextTone(pct) {
    if (pct === null || pct === undefined || Number.isNaN(pct)) return 'ok';
    if (pct >= 90) return 'low';
    if (pct >= 75) return 'warn';
    return 'ok';
  }

  function quotaTone(pct) {
    if (pct === null || pct === undefined || Number.isNaN(pct)) return 'idle';
    if (pct <= 20) return 'low';
    if (pct < 50) return 'warn';
    return 'ok';
  }

// >>> MODULE: src/optics/webgl-shell.js
  // =========================================================================
  // 1. SINGLE SHARED OFFSCREEN WEBGL2 OPTICAL SHELL RENDERER (Tier A')
  //    Exact continuous SDF bevel math + legal Premultiplied Alpha source-over
  // =========================================================================
  const SHELL_VERT = `#version 300 es
  in vec2 aPos;
  in vec2 aUv;
  out vec2 vUv;
  void main() {
    vUv = aUv;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }`;

  const SHELL_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;

  uniform vec2 uSize;      // CSS px (w, h)
  uniform float uDpr;      // devicePixelRatio
  uniform float uRadius;   // CSS border-radius
  uniform float uBevel;    // CSS bevel width
  uniform float uDark;     // 1.0 dark, 0.0 light
  uniform vec2 uCursor;    // smoothed cursor relative to center (CSS px, y-down)
  uniform float uPresence; // 0..1 cursor proximity engagement
  uniform vec4 uLight;     // xy = press point rel center, z = radius, w = intensity
  uniform float uStrength; // 0..1 overall alpha multiplier
  uniform float uFrost;    // 0..1 frosted milky surface veil (for resting Travel-Lens thumb)
  uniform float uRimWidth; // rim line width multiplier (default 1.0)
  uniform vec2 uVel;       // normalized pointer velocity shimmer on hovered surface (0 at rest)
  uniform vec4 uAccentTint; // rgb = subtle neutral-first accent tint, a <= 0.09 blend weight

  float dimSrgb(float k) {
    return pow(clamp(k, 0.0, 1.0), 0.45454545454545453);
  }

  float sdRoundBox(vec2 p, vec2 halfSz, float r) {
    vec2 q = abs(p) - (halfSz - vec2(r));
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec2 gradRoundBox(vec2 p, vec2 halfSz, float r) {
    vec2 q = abs(p) - (halfSz - vec2(r));
    vec2 sgn = vec2(p.x >= 0.0 ? 1.0 : -1.0, p.y >= 0.0 ? 1.0 : -1.0);
    if (q.x > 0.0 && q.y > 0.0) {
      return (q / max(length(q), 1e-5)) * sgn;
    } else if (q.x > q.y) {
      return vec2(sgn.x, 0.0);
    } else {
      return vec2(0.0, sgn.y);
    }
  }

  // C2-smooth superellipse inner normal field (n=3.2): eliminates C1 corner highlight kinks
  // while keeping outer silhouette sdRoundBox bit-aligned to CSS border-radius (zero corner clip!).
  vec2 gradSmoothBox(vec2 p, vec2 halfSz, float r) {
    vec2 q = abs(p) - (halfSz - vec2(r));
    vec2 sgn = vec2(p.x >= 0.0 ? 1.0 : -1.0, p.y >= 0.0 ? 1.0 : -1.0);
    if (q.x > 0.0 && q.y > 0.0) {
      vec2 qp = max(q, vec2(1e-5));
      vec2 g = pow(qp, vec2(2.2));
      return (g / max(length(g), 1e-5)) * sgn;
    } else if (q.x > q.y) {
      return vec2(sgn.x, 0.0);
    } else {
      return vec2(0.0, sgn.y);
    }
  }

  void main() {
    // DOM-aligned CSS coordinates centered at (0, 0), y-down
    vec2 p = (vec2(vUv.x, 1.0 - vUv.y) - 0.5) * uSize;
    vec2 halfSz = uSize * 0.5;
    float minHalf = min(halfSz.x, halfSz.y);
    float r = clamp(uRadius, 1.0, max(1.0, minHalf - 0.25));
    float dist = sdRoundBox(p, halfSz, r);

    float aa = max(fwidth(dist), 0.75 / max(uDpr, 1.0));
    float mask = 1.0 - smoothstep(-aa, aa, dist);
    if (mask <= 0.0005 || uStrength <= 0.001) {
      outColor = vec4(0.0);
      return;
    }

    vec2 gradReal = gradRoundBox(p, halfSz, r);
    // Smoothed C2-continuous inner field normal (blends back to gradReal at u->0 for zero border seam)
    float bev = max(uBevel, 2.0);
    float u = clamp(-dist / bev, 0.0, 1.0);
    float rField = min(max(r, bev), max(1.0, minHalf - 0.25));
    vec2 nSmooth = gradSmoothBox(p, halfSz, rField);
    vec2 n = normalize(mix(gradReal, nSmooth, smoothstep(0.0, 0.35, u)) + vec2(1e-5, 0.0));

    // Continuous bevel heightfield (bilalgursen/liquid-glass engine.ts: flatness = 1.4)
    float t = pow(u, 0.7142857142857143);
    float h = sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));
    float depth = clamp(1.0 - h, 0.0, 1.0);

    // Analytic height slope for smooth Fresnel without finite-difference noise
    float slope = (dist < 0.0 && u < 0.999)
      ? ((1.0 - t) / max(h, 0.09)) * (0.7142857142857143 * pow(max(u, 1e-4), -0.2857142857142857)) / bev
      : 0.0;
    float normalZ = 1.0 / sqrt(1.0 + (slope * 18.0) * (slope * 18.0));
    float fresnel = pow(clamp(1.0 - normalZ, 0.0, 1.0), 5.0);

    // Cursor point-light with smooth inside/outside wall flip (C^infinity across centerline!)
    float cursorDist = sdRoundBox(uCursor, halfSz, r);
    float wIn = smoothstep(-6.0, 6.0, -cursorDist);
    vec2 v = uCursor - p;
    float rCur = length(v);
    vec2 l = v / max(rCur, 1e-4);

    float R = clamp(uSize.y * 1.15, 52.0, 185.0);
    float atten = 1.0 / (1.0 + (rCur / R) * (rCur / R));

    vec2 Lstudio = normalize(vec2(-0.55, -0.835));
    float wallDot = mix(dot(gradReal, l), dot(-gradReal, l), wIn);
    float cursorFacing = clamp(wallDot, 0.0, 1.0);
    float cursorOpp = clamp(-wallDot, 0.0, 1.0);

    // Rotate inner shading basis by up to 40% toward local cursor light (zero jump at rest!)
    vec2 lEff = mix(l, -l, wIn);
    vec2 Lmix = normalize(mix(Lstudio, lEff, 0.40 * uPresence * atten));
    vec2 Lperp = vec2(-Lmix.y, Lmix.x);
    float upD    = clamp(dot(n, Lmix), 0.0, 1.0);
    float downD  = clamp(-dot(n, Lmix), 0.0, 1.0);
    float leftD  = clamp(dot(n, Lperp), 0.0, 1.0);
    float rightD = clamp(-dot(n, Lperp), 0.0, 1.0);

    // Three continuous inner-shading depth bands (engine.ts verbatim smooth decay -> ZERO hard inner line!)
    // Calibrated for both dark obsidian & light crystal themes so 3D bevel stays legible on bright white surfaces.
    float clearFactor = 1.0 - uFrost * 0.85;
    float inner = mix(0.142, 0.155, uDark) * clearFactor;

    float innerBand = smoothstep(bev * -0.22, bev * -0.024, dist);
    float m1 = dimSrgb(1.0 - innerBand * (upD + leftD * 0.6 + rightD * 0.3 + downD * 0.15) * inner * 2.1);

    float deepBand = smoothstep(bev * -0.78, bev * -0.14, dist);
    float m2 = dimSrgb(1.0 - deepBand * (downD * 0.65 + leftD * 0.55) * inner * 1.6);

    float hx = (dist + bev * 0.45) / (bev * 0.28);
    float ring = exp(-hx * hx);
    float m3 = dimSrgb(1.0 - ring * (rightD * 0.85 + upD * 0.45 + leftD * 0.40 + downD * 0.35) * inner * 1.35);

    // Subtle top ambient reflection gradient + crisp light-mode outer crystal boundary
    float ny = p.y / max(halfSz.y, 1.0);
    float nx = p.x / max(halfSz.x, 1.0);
    float topAmt = (1.0 - smoothstep(-0.05, 0.78, ny)) * (1.0 - nx * 0.10) * mix(0.16, 0.075, uDark) * clearFactor;
    float mTop = dimSrgb(1.0 - topAmt);
    float lightEdge = (1.0 - uDark) * (1.0 - smoothstep(0.0, 2.2, -dist)) * 0.095 * clearFactor;
    float mEdge = dimSrgb(1.0 - lightEdge);

    float M = m1 * m2 * m3 * mTop * mEdge;

    // iOS 26 Directional Liquid Specular Rim + Soft Curved Shoulder + Localized Cursor Wave
    float px = 1.0 / max(uDpr, 1.0);
    float dIn = max(-dist, 0.0);
    float rimSpan = max(px * 1.35, 0.90) * uRimWidth;
    // Ultra-fine outer hairline with smooth exponential inward feathering (zero thick chalk band!)
    float rimLine = exp(-pow(dIn / rimSpan, 1.55)) * smoothstep(0.0, px * 0.65, dIn);

    // Properly normalized top-left key + softer bottom-right bounce specular arcs:
    // Unlike min(1.0, abs(nx+ny)), straight edges never saturate to 1.0 and melt naturally into backdrop.
    vec2 Ldiag = normalize(vec2(-0.68, -0.733));
    float dKey = clamp(dot(gradReal, Ldiag), 0.0, 1.0);
    float dOpp = clamp(dot(gradReal, -Ldiag), 0.0, 1.0);
    float diagArc = pow(dKey, 3.4) + 0.52 * pow(dOpp, 4.2);

    float bezelSpan = clamp(bev * 0.28, 3.0, 6.5);
    float bezelShine = diagArc * exp(-pow(dIn / bezelSpan, 1.35)) * smoothstep(0.0, px * 0.8, dIn);

    float studioRim = 0.055 + 0.62 * diagArc;
    float velMag = clamp(length(uVel), 0.0, 1.0);
    vec2 velDir = velMag > 0.01 ? (uVel / velMag) : vec2(0.0);
    float velShimmer = velMag * pow(clamp(dot(n, velDir), 0.0, 1.0), 2.4) * atten * uPresence * 0.28;
    float cursorRim = (0.28 + 0.72 * pow(cursorFacing, 2.2)) * atten * uPresence + velShimmer;
    float oppBounce = pow(cursorOpp, 2.2) * (0.25 + 0.75 * atten) * uPresence * 0.24;

    float rimPower = mix(studioRim, studioRim * 0.55 + cursorRim * 1.10 + oppBounce, uPresence);
    float rimGlow = (
      rimLine * rimPower * mix(0.68, 0.42, uDark) +
      bezelShine * mix(0.22, 0.11, uDark)
    ) * (0.35 + 0.65 * clearFactor);

    // Continuous 3D curved bevel sheen (pow(depth, 2.35) fades asymptotically to 0 inside -> ZERO hard edge!)
    float bevelSheen = pow(depth, 2.35) * (0.042 * studioRim + 0.22 * cursorRim + 0.045 * oppBounce) * clearFactor;

    // Directionally modulated Fresnel so resting dark edges stay liquid-soft instead of a 360-deg white ring
    float fresnelDir = mix(0.22 + 0.78 * diagArc, 0.35 + 0.65 * max(diagArc, cursorRim), uPresence);
    float fresnelGlow = fresnel * fresnelDir * (0.055 + 0.26 * cursorRim) * mix(0.65, 0.42, uDark) * clearFactor;

    // Delicate optical prism tint along rim shoulders (kept optically neutral; <=9% gentle accent harmony)
    vec3 prismTint = mix(
      vec3(0.82, 0.93, 1.0),
      vec3(1.0, 0.94, 0.86),
      smoothstep(-0.65, 0.65, gradReal.x - gradReal.y)
    );
    prismTint = mix(prismTint, uAccentTint.rgb, clamp(uAccentTint.a, 0.0, 0.09));
    vec3 rimTint = mix(prismTint, vec3(1.0), clamp(rimLine * 0.35 + cursorRim * 0.45, 0.0, 1.0));

    // Warm internal bottom caustic (engine.ts L1670; boosted sunlit amber-cream on light theme)
    float causticAmt = smoothstep(0.66, 0.98, depth) * downD * mix(0.165, 0.075, uDark) * clearFactor;
    vec3 causticCol = mix(
      mix(vec3(1.0, 0.90, 0.76), vec3(1.0, 0.92, 0.85), uDark),
      uAccentTint.rgb,
      clamp(uAccentTint.a * 1.4, 0.0, 0.14)
    );

    // Press-anchored radial LIGHT (engine.ts L1665)
    float pressLight = (uLight.w > 0.001)
      ? uLight.w * max(1.0 - length(p - uLight.xy) / max(uLight.z, 1.0), 0.0)
      : 0.0;

    // Optional resting frosted milky pill veil (Travel-Lens slider thumb at rest)
    float frostAmt = uFrost * mix(0.62, 0.24, uDark);
    vec3 frostCol = mix(vec3(0.98, 0.99, 1.0), vec3(0.92, 0.95, 1.0), uDark);

    float wRim = rimGlow + bevelSheen + fresnelGlow;
    float hSum = clamp(wRim + causticAmt + pressLight + frostAmt, 0.0, 0.96);
    vec3 hColor = (
      rimTint * wRim +
      causticCol * causticAmt +
      vec3(1.0) * pressLight +
      frostCol * frostAmt
    ) / max(wRim + causticAmt + pressLight + frostAmt, 1e-4);

    // Legal premultiplied alpha source-over (exact multiplicative darkening M + highlight hColor):
    // result = dst * M * (1 - hSum) + hSum * hColor
    float outA = clamp(1.0 - M * (1.0 - hSum), 0.0, 1.0) * mask * uStrength;
    vec3 outPremul = min(clamp(hColor * hSum, 0.0, 1.0) * mask * uStrength, vec3(outA));
    outColor = vec4(outPremul, outA);
  }`;

  function createWebGLRenderer() {
    const glCanvas = document.createElement('canvas');
    glCanvas.width = 4;
    glCanvas.height = 4;
    const gl = glCanvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return null;

    // Software renderer guard (avoid SwiftShader / Basic Render slow path)
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
      if (/SwiftShader|Microsoft Basic Render|llvmpipe|Software/i.test(rName)) {
        try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
        return null;
      }
    } catch {}

    const r = {
      glCanvas,
      gl,
      glW: 4,
      glH: 4,
      prog: null,
      vao: null,
      vbo: null,
      loc: {},
      lost: false,
      rendererInfo: '',
      compile() {
        const mk = (type, src) => {
          const s = gl.createShader(type);
          if (!s) return null;
          gl.shaderSource(s, src);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            gl.deleteShader(s);
            return null;
          }
          return s;
        };
        const vs = mk(gl.VERTEX_SHADER, SHELL_VERT);
        const fs = mk(gl.FRAGMENT_SHADER, SHELL_FRAG);
        if (!vs || !fs) return false;
        const p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          gl.deleteProgram(p);
          return false;
        }
        r.prog = p;
        const quad = new Float32Array([
          -1,  1, 0, 1,
          -1, -1, 0, 0,
           1,  1, 1, 1,
          -1, -1, 0, 0,
           1, -1, 1, 0,
           1,  1, 1, 1,
        ]);
        r.vao = gl.createVertexArray();
        gl.bindVertexArray(r.vao);
        r.vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, r.vbo);
        gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);
        const aPos = gl.getAttribLocation(p, 'aPos');
        const aUv = gl.getAttribLocation(p, 'aUv');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
        gl.enableVertexAttribArray(aUv);
        gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);
        gl.bindVertexArray(null);

        const names = ['uSize', 'uDpr', 'uRadius', 'uBevel', 'uDark', 'uCursor', 'uPresence', 'uLight', 'uStrength', 'uFrost', 'uRimWidth', 'uVel', 'uAccentTint'];
        r.loc = {};
        for (const n of names) r.loc[n] = gl.getUniformLocation(p, n);
        try {
          const dbg = gl.getExtension('WEBGL_debug_renderer_info');
          r.rendererInfo = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : String(gl.getParameter(gl.RENDERER) || '');
        } catch {}
        return true;
      },
      drawTo(targetCanvas, targetCtx, params) {
        if (r.lost || !r.prog) return false;
        const { w, h, dpr, radius, bevel, dark, cursorX, cursorY, presence, lightX, lightY, lightR, lightW, strength, frost, rimWidth, velX, velY, accentTint } = params;
        const devW = Math.max(2, Math.round(w * dpr));
        const devH = Math.max(2, Math.round(h * dpr));
        if (targetCanvas.width !== devW || targetCanvas.height !== devH) {
          targetCanvas.width = devW;
          targetCanvas.height = devH;
        }
        if (r.glW < devW || r.glH < devH) {
          r.glW = glCanvas.width = Math.max(r.glW, devW);
          r.glH = glCanvas.height = Math.max(r.glH, devH);
        }
        // Render into top-left of shared GL canvas (matches bilalgursen/liquid-glass runtime.ts)
        gl.viewport(0, r.glH - devH, devW, devH);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, r.glH - devH, devW, devH);
        gl.disable(gl.BLEND);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(r.prog);
        gl.bindVertexArray(r.vao);
        const L = r.loc;
        gl.uniform2f(L.uSize, w, h);
        gl.uniform1f(L.uDpr, dpr);
        gl.uniform1f(L.uRadius, radius);
        gl.uniform1f(L.uBevel, bevel);
        gl.uniform1f(L.uDark, dark ? 1.0 : 0.0);
        gl.uniform2f(L.uCursor, cursorX, cursorY);
        gl.uniform1f(L.uPresence, presence);
        gl.uniform4f(L.uLight, lightX, lightY, lightR, lightW);
        gl.uniform1f(L.uStrength, strength);
        gl.uniform1f(L.uFrost, frost || 0);
        gl.uniform1f(L.uRimWidth, rimWidth || 1.0);
        gl.uniform2f(L.uVel, velX || 0, velY || 0);
        const at = accentTint || ACCENT_OPTICS_TINT[getActiveAccentKey()] || ACCENT_OPTICS_TINT.off;
        gl.uniform4f(L.uAccentTint, at[0], at[1], at[2], at[3]);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.disable(gl.SCISSOR_TEST);

        targetCtx.clearRect(0, 0, devW, devH);
        targetCtx.drawImage(glCanvas, 0, 0, devW, devH, 0, 0, devW, devH);
        state.glDraws += 1;
        return true;
      },
      dispose() {
        try {
          if (r.vbo) gl.deleteBuffer(r.vbo);
          if (r.vao) gl.deleteVertexArray(r.vao);
          if (r.prog) gl.deleteProgram(r.prog);
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {}
        r.prog = null;
        r.lost = true;
      },
    };

    if (!r.compile()) {
      r.dispose();
      return null;
    }

    glCanvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      r.lost = true;
      if (state.destroyed || !isFeatureEnabled('optics') || state.renderer !== r) return;
      state.rendererMode = 'fallback-2d';
      for (const entry of state.surfaces.values()) entry.shellDirty = true;
      wakeLoop();
    });
    glCanvas.addEventListener('webglcontextrestored', () => {
      r.lost = false;
      if (state.destroyed || !isFeatureEnabled('optics') || state.renderer !== r) return;
      if (r.compile()) {
        state.rendererMode = 'webgl2';
        for (const entry of state.surfaces.values()) entry.shellDirty = true;
        wakeLoop();
      }
    });

    return r;
  }

  // Tier B Fallback: Continuous SDF Soft-Alpha Canvas2D Bevel + Rim (zero hard inner line!)
  function drawShellFallback2D(targetCanvas, targetCtx, params) {
    const { w, h, radius, bevel, dark, cursorX, cursorY, presence, lightX, lightY, lightR, lightW, strength, frost } = params;
    const scale = Math.max(w, h) > 400 ? 0.5 : 1.0;
    const cw = Math.max(16, Math.round(w * scale));
    const ch = Math.max(16, Math.round(h * scale));
    if (targetCanvas.width !== cw || targetCanvas.height !== ch) {
      targetCanvas.width = cw;
      targetCanvas.height = ch;
    }
    const img = targetCtx.createImageData(cw, ch);
    const data = img.data;
    const hx = w * 0.5;
    const hy = h * 0.5;
    const rr = Math.min(radius, hx - 0.5, hy - 0.5);
    const bev = Math.max(bevel, 2);
    const R = clamp(h * 1.15, 52, 185);
    const invScale = 1 / scale;

    for (let py = 0; py < ch; py++) {
      const y = (py + 0.5) * invScale - hy;
      for (let px = 0; px < cw; px++) {
        const x = (px + 0.5) * invScale - hx;
        const dist = roundedBoxSdf(x, y, hx, hy, rr);
        if (dist > 0.75) continue;
        const mask = 1 - smoothstep(-0.75, 0.75, dist);
        const u = clamp(-dist / bev, 0, 1);
        const t = Math.pow(u, 0.7142857);
        const hh = Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
        const depth = clamp(1 - hh, 0, 1);
        const innerBand = smoothstep(-bev * 0.22, -bev * 0.024, dist);
        const rxh = (dist + bev * 0.45) / (bev * 0.28);
        const ring = Math.exp(-rxh * rxh);
        const M = Math.pow(clamp(1 - (innerBand * 0.28 + ring * 0.16) * (dark ? 1.1 : 0.8), 0, 1), 0.4545);

        const rCur = Math.hypot(cursorX - x, cursorY - y);
        const atten = 1 / (1 + (rCur / R) * (rCur / R));
        const rimLine = Math.exp(-Math.pow(Math.max(-dist, 0) / 1.2, 1.5)) * smoothstep(0, 0.7, Math.max(-dist, 0));
        const press = lightW > 0.001 ? lightW * Math.max(0, 1 - Math.hypot(x - lightX, y - lightY) / Math.max(lightR, 1)) : 0;
        const hSum = clamp(rimLine * (0.14 + 0.52 * atten * presence) + Math.pow(depth, 2.3) * (0.04 + 0.18 * atten * presence) + press + (frost || 0) * 0.3, 0, 0.94);

        const outA = clamp(1 - M * (1 - hSum), 0, 1) * mask * strength;
        const col = outA > 1e-4 ? clamp(hSum / outA, 0, 1) * 255 : 0;
        const idx = (py * cw + px) * 4;
        data[idx] = col;
        data[idx + 1] = col;
        data[idx + 2] = Math.min(255, col * 1.03);
        data[idx + 3] = Math.round(outA * 255);
      }
    }
    targetCtx.putImageData(img, 0, 0);
  }

  function renderOpticalShell(canvas, ctx, params) {
    if (state.renderer && !state.renderer.lost) {
      if (state.renderer.drawTo(canvas, ctx, params)) return;
    }
    drawShellFallback2D(canvas, ctx, params);
  }

// >>> MODULE: src/optics/svg-refract.js
  // =========================================================================
  // 2. LIVE SVG BACKDROP REFRACTION (rField Smoothing + Bayer Dithering +
  //    B-Channel Edge-Weighted Blur + Soft Smart-LOD Chromatic Dispersion)
  // =========================================================================
  const BAYER2 = [
    [-0.375, 0.125],
    [0.375, -0.125],
  ];

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        const s = String(v);
        el.setAttribute(k, s);
        if (k === 'href') el.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', s);
      }
    }
    return el;
  }

  function ensureSvgDefs() {
    let root = document.getElementById(SVG_ID);
    if (!root) {
      root = svgEl('svg', { id: SVG_ID, width: 0, height: 0, 'aria-hidden': 'true' });
      root.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;overflow:hidden;opacity:0;';
      root.appendChild(svgEl('defs'));
      // Mount on documentElement (not document.body) so React portals never touch it
      document.documentElement.appendChild(root);
    }
    return root.querySelector('defs');
  }

  function generateBevelDisplacementMaps(w, h, radius, bevelPx, dpr, withDispersion, dispSpread) {
    // 1:1 device-pixel sampling up to 1.25x (cached once per size) avoids softening steep bevel curvature
    const oversample = Math.max(w, h) > 1400 ? 1.0 : Math.min(1.25, Math.max(1.0, dpr));
    const cw = Math.max(24, Math.round(w * oversample));
    const ch = Math.max(24, Math.round(h * oversample));
    const sx = cw / w;
    const sy = ch / h;
    const rReal = Math.min(radius, w * 0.5, h * 0.5);
    const bev = Math.max(4, Math.min(bevelPx, Math.min(w, h) * 0.48));
    // uFieldRadius: corners at least as round as bevel width -> ZERO 45deg corner diagonal creases!
    const rField = Math.min(Math.max(rReal, bev), Math.min(w, h) * 0.5);

    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    const imgG = ctx.createImageData(cw, ch);
    const dG = imgG.data;
    const imgR = withDispersion ? ctx.createImageData(cw, ch) : null;
    const imgB = withDispersion ? ctx.createImageData(cw, ch) : null;
    const dR = imgR?.data;
    const dB = imgB?.data;

    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const bxReal = Math.max(0, halfW - rReal);
    const byReal = Math.max(0, halfH - rReal);
    const bxField = Math.max(0, halfW - rField);
    const byField = Math.max(0, halfH - rField);

    // Physical normal dispersion (Cauchy: blue refracts most, green mid, red least).
    // All 3 maps share IDENTICAL feDisplacementMap scale (Chrome 152 / Skia pitfall guard).
    // Refract mode uses gainG so toggling dispersion <-> refract has zero geometry jump.
    const k = clamp(dispSpread, 0, 0.45);
    const gainB = 1.0;
    const gainG = 1.0 - k * 0.5;
    const gainR = 1.0 - k;

    for (let py = 0; py < ch; py++) {
      const cy = (py + 0.5) / sy - halfH;
      const qyR = Math.abs(cy) - byReal;
      const qyF = Math.abs(cy) - byField;
      const bRow = BAYER2[py & 1];
      for (let px = 0; px < cw; px++) {
        const cx = (px + 0.5) / sx - halfW;
        const qxR = Math.abs(cx) - bxReal;
        const sdfReal = Math.hypot(Math.max(qxR, 0), Math.max(qyR, 0)) + Math.min(Math.max(qxR, qyR), 0) - rReal;

        const distIn = -sdfReal;
        let dx = 0;
        let dy = 0;
        let edgeMask = 0;
        let interiorAlpha = 0;

        if (distIn >= bev) {
          interiorAlpha = 1;
        } else if (distIn >= 0) {
          const qxF = Math.abs(cx) - bxField;
          let gx = 0;
          let gy = 0;
          if (qxF > 0 && qyF > 0) {
            // C2-smooth superellipse normal (n=3.2) inside bevel field -> continuous prism refraction around corners
            const pxn = Math.pow(qxF, 2.2);
            const pyn = Math.pow(qyF, 2.2);
            const len = Math.hypot(pxn, pyn);
            if (len > 1e-6) {
              gx = (pxn / len) * (cx >= 0 ? 1 : -1);
              gy = (pyn / len) * (cy >= 0 ? 1 : -1);
            }
          } else if (qxF > qyF) {
            gx = cx >= 0 ? 1 : -1;
          } else {
            gy = cy >= 0 ? 1 : -1;
          }

          const x = clamp(distIn / bev, 0, 1);
          // Strictly monotonic C1 convex glass bevel: p=1.45 with peakPull<=0.50*bev keeps q'(t)>=0.275>0 everywhere (zero foldback/streaks!)
          const mag = Math.pow(1 - x, 1.45);
          dx = -gx * mag;
          dy = -gy * mag;

          const edge = 1 - smoothstep(0, bev * 0.55, distIn);
          edgeMask = Math.pow(edge, 1.3);
          interiorAlpha = smoothstep(0.78, 0.96, x);
        }

        const dither = (distIn >= 0 && distIn < bev) ? bRow[px & 1] : 0;
        const idx = (py * cw + px) * 4;
        const bVal = clamp(Math.round(edgeMask * 255), 0, 255);
        const intVal = clamp(Math.round(interiorAlpha * 255), 0, 255);

        dG[idx] = clamp(Math.round(128 + dx * gainG * 127 + dither), 0, 255);
        dG[idx + 1] = clamp(Math.round(128 + dy * gainG * 127 + dither), 0, 255);
        dG[idx + 2] = bVal;
        dG[idx + 3] = 255;

        if (withDispersion) {
          dR[idx] = clamp(Math.round(128 + dx * gainR * 127 + dither), 0, 255);
          dR[idx + 1] = clamp(Math.round(128 + dy * gainR * 127 + dither), 0, 255);
          // Unused B channel of dispMapR carries smooth interior bypass mask (0 in bevel -> 255 in flat center)
          dR[idx + 2] = intVal;
          dR[idx + 3] = 255;

          dB[idx] = clamp(Math.round(128 + dx * gainB * 127 + dither), 0, 255);
          dB[idx + 1] = clamp(Math.round(128 + dy * gainB * 127 + dither), 0, 255);
          dB[idx + 2] = 128;
          dB[idx + 3] = 255;
        }
      }
    }

    ctx.putImageData(imgG, 0, 0);
    const urlG = canvas.toDataURL('image/png');
    if (!withDispersion) return { urlG, urlR: null, urlB: null };
    ctx.putImageData(imgR, 0, 0);
    const urlR = canvas.toDataURL('image/png');
    ctx.putImageData(imgB, 0, 0);
    const urlB = canvas.toDataURL('image/png');
    return { urlG, urlR, urlB };
  }

  function getOrCreateFilter(w, h, radius, filterMode, customOpt = null) {
    const dpr = Math.round((window.devicePixelRatio || 1) * 4) / 4;
    // Exact ceil CSS px bounds: under primitiveUnits="userSpaceOnUse", <feImage> MUST use explicit px
    // (percentage widths resolve against the 0x0 <svg> host viewport -> 0x0 empty black image!).
    const bw = Math.max(24, Math.ceil(w));
    const bh = Math.max(24, Math.ceil(h));
    const br = Math.max(6, Math.min(Math.round(radius / 2) * 2, Math.floor(Math.min(bw, bh) * 0.5)));
    const isDisp = filterMode === 'dispersion';
    const bevelRatio = customOpt?.bevelRatio ?? state.bevelRatio;
    const maxBevel = customOpt?.maxBevelPx ?? state.maxBevelPx;
    const centerFrost = customOpt?.frostPx ?? (isDisp ? state.dispPreSoftPx : state.centerFrostPx);
    // Never run post-refraction edgeBlur in dispersion mode (it smears the rainbow prism fringe back to gray!)
    const edgeBlur = isDisp ? 0 : (customOpt?.edgeBlurPx ?? state.edgeBlurPx);
    const bendPx = customOpt?.bendPx ?? (isDisp ? state.bendPx : state.refractBendPx);
    const peakRatio = customOpt?.peakRatio ?? (isDisp ? 0.50 : state.refractPeakRatio);
    const dispSpread = customOpt?.dispersion ?? state.dispersion;
    const satVal = customOpt?.saturate ?? (isDisp ? state.saturate : state.refractSaturate);
    const bevelPx = Math.max(6, Math.min(maxBevel, Math.round(Math.min(bw, bh) * bevelRatio)));
    // Compensate SVG feDisplacementMap 0.5x half-range: P(x + scale*(C/255 - 0.5)) -> peak px = 0.5 * scale
    // Keep peakPull <= 0.50 * bevelPx (0.42 * bevelPx in refract) so q'(t) > 0 everywhere (zero foldback/streaks!)
    const peakPull = Math.min(bendPx, bevelPx * peakRatio);
    const baseScale = (peakPull * 2.0).toFixed(2);
    const key = `v61_${bw}x${bh}r${br}b${bevelPx}d${Math.round(dpr * 100)}s${Math.round(peakPull * 10)}k${Math.round(dispSpread * 100)}f${Math.round(centerFrost * 100)}e${Math.round(edgeBlur * 100)}sat${Math.round(satVal * 100)}_${filterMode}`;

    const existing = state.filterCache.get(key);
    if (existing && existing.el.isConnected) {
      existing.lastUsed = performance.now();
      return existing.id;
    }

    if (state.filterCache.size >= state.maxCache) {
      let oldestKey = null;
      let oldestTime = Infinity;
      for (const [k, v] of state.filterCache.entries()) {
        if (v.lastUsed < oldestTime) { oldestTime = v.lastUsed; oldestKey = k; }
      }
      if (oldestKey) {
        state.filterCache.get(oldestKey)?.el?.remove?.();
        state.filterCache.delete(oldestKey);
      }
    }

    const defs = ensureSvgDefs();
    const id = `ag-lg-f-${key}`;
    document.getElementById(id)?.remove();

    const { urlG, urlR, urlB } = generateBevelDisplacementMaps(bw, bh, br, bevelPx, dpr, isDisp, dispSpread);
    const filter = svgEl('filter', {
      id,
      x: '0%',
      y: '0%',
      width: '100%',
      height: '100%',
      'color-interpolation-filters': 'sRGB',
    });

    if (centerFrost > 0.05) {
      filter.appendChild(svgEl('feGaussianBlur', {
        in: 'SourceGraphic',
        stdDeviation: centerFrost,
        edgeMode: 'duplicate',
        result: 'baseSrc',
      }));
    }
    const srcIn = centerFrost > 0.05 ? 'baseSrc' : 'SourceGraphic';

    filter.appendChild(svgEl('feImage', {
      href: urlG,
      x: 0,
      y: 0,
      width: bw,
      height: bh,
      preserveAspectRatio: 'none',
      result: 'dispMapG',
    }));

    if (isDisp) {
      // Identical scale on R/G/B avoids Chromium 152/Skia subregion shift while dispersion is baked into dispMapR/G/B!
      filter.appendChild(svgEl('feImage', {
        href: urlR, x: 0, y: 0, width: bw, height: bh, preserveAspectRatio: 'none', result: 'dispMapR',
      }));
      filter.appendChild(svgEl('feImage', {
        href: urlB, x: 0, y: 0, width: bw, height: bh, preserveAspectRatio: 'none', result: 'dispMapB',
      }));

      filter.appendChild(svgEl('feDisplacementMap', { in: srcIn, in2: 'dispMapR', scale: baseScale, xChannelSelector: 'R', yChannelSelector: 'G', result: 'dispR' }));
      filter.appendChild(svgEl('feColorMatrix', { in: 'dispR', type: 'matrix', values: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', result: 'chR' }));

      filter.appendChild(svgEl('feDisplacementMap', { in: srcIn, in2: 'dispMapG', scale: baseScale, xChannelSelector: 'R', yChannelSelector: 'G', result: 'dispG' }));
      filter.appendChild(svgEl('feColorMatrix', { in: 'dispG', type: 'matrix', values: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', result: 'chG' }));

      filter.appendChild(svgEl('feDisplacementMap', { in: srcIn, in2: 'dispMapB', scale: baseScale, xChannelSelector: 'R', yChannelSelector: 'G', result: 'dispB' }));
      filter.appendChild(svgEl('feColorMatrix', { in: 'dispB', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', result: 'chB' }));

      filter.appendChild(svgEl('feBlend', { in: 'chR', in2: 'chG', mode: 'screen', result: 'chRG' }));
      filter.appendChild(svgEl('feBlend', { in: 'chRG', in2: 'chB', mode: 'screen', result: 'refracted' }));

      // Vivid prism saturation on the curved bevel, then bit-exact SourceGraphic bypass over the flat interior!
      filter.appendChild(svgEl('feColorMatrix', {
        in: 'refracted',
        type: 'saturate',
        values: String(satVal),
        result: 'bevelSat',
      }));
      filter.appendChild(svgEl('feColorMatrix', {
        in: 'dispMapR',
        type: 'matrix',
        values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0',
        result: 'interiorMask',
      }));
      filter.appendChild(svgEl('feComposite', {
        in: srcIn,
        in2: 'interiorMask',
        operator: 'in',
        result: 'sharpCenter',
      }));
      filter.appendChild(svgEl('feComposite', {
        in: 'sharpCenter',
        in2: 'bevelSat',
        operator: 'over',
        result: 'final',
      }));
    } else {
      filter.appendChild(svgEl('feDisplacementMap', {
        in: srcIn,
        in2: 'dispMapG',
        scale: baseScale,
        xChannelSelector: 'R',
        yChannelSelector: 'G',
        result: 'refracted',
      }));

      let postRefract = 'refracted';
      if (edgeBlur > 0.05) {
        filter.appendChild(svgEl('feColorMatrix', {
          in: 'dispMapG',
          type: 'matrix',
          values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0',
          result: 'edgeMask',
        }));
        filter.appendChild(svgEl('feGaussianBlur', {
          in: 'refracted',
          stdDeviation: edgeBlur.toFixed(2),
          edgeMode: 'duplicate',
          result: 'edgeBlurred',
        }));
        filter.appendChild(svgEl('feComposite', {
          in: 'edgeBlurred',
          in2: 'edgeMask',
          operator: 'in',
          result: 'edgeMaskedBlur',
        }));
        filter.appendChild(svgEl('feComposite', {
          in: 'edgeMaskedBlur',
          in2: 'refracted',
          operator: 'over',
          result: 'edgeMerged',
        }));
        postRefract = 'edgeMerged';
      }

      filter.appendChild(svgEl('feColorMatrix', {
        in: postRefract,
        type: 'saturate',
        values: String(satVal),
        result: 'final',
      }));
    }

    defs.appendChild(filter);
    state.filterCache.set(key, { id, el: filter, lastUsed: performance.now() });
    return id;
  }

// >>> MODULE: src/styles/inject-style.js
  // =========================================================================
  // 3. CLEAN CSS (No 9px XOR cutout! Drop shadows on CSS, Optical Shell on WebGL2)
  // =========================================================================
  function injectStyle() {
    let st = document.getElementById(STYLE_ID);
    if (!st) {
      st = document.createElement('style');
      st.id = STYLE_ID;
      document.head.appendChild(st);
    }
    st.textContent = `
      /* Unblock native opaque .surface-composer wrapper so composer backdrop-filter refracts real chat backdrop */
      .surface-composer:has(> [data-ag-lg="1"][data-ag-lg-opt="1"]) {
        background: transparent !important;
        background-color: transparent !important;
        box-shadow: none !important;
        border-color: transparent !important;
      }

      /* Optical Glass Surfaces: isolation creates stacking context so z-index:-1 canvas
         paints ABOVE backdrop-filter refraction & background, and BELOW text/icons!
         border: none eliminates the double-border seam & 1px canvas inset mismatch. */
      [data-ag-lg="1"][data-ag-lg-opt="1"] {
        isolation: isolate !important;
        border: none !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-theme="dark"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(30, 34, 44, 0.28) 0%,
          rgba(14, 16, 22, 0.21) 55%,
          rgba(24, 28, 38, 0.30) 100%
        ) !important;
        box-shadow:
          0 16px 40px -10px rgba(0, 0, 0, 0.54),
          0 3px 12px rgba(0, 0, 0, 0.28) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-theme="light"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.50) 0%,
          rgba(242, 247, 255, 0.40) 55%,
          rgba(255, 255, 255, 0.48) 100%
        ) !important;
        box-shadow:
          0 14px 36px -10px rgba(15, 23, 42, 0.15),
          0 2px 10px rgba(15, 23, 42, 0.08),
          0 0 0 0.5px rgba(15, 23, 42, 0.09) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="composer"][data-ag-lg-theme="dark"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(28, 31, 40, 0.30) 0%,
          rgba(14, 16, 22, 0.22) 55%,
          rgba(24, 27, 36, 0.32) 100%
        ) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="composer"][data-ag-lg-theme="light"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.48) 0%,
          rgba(245, 248, 255, 0.38) 55%,
          rgba(255, 255, 255, 0.46) 100%
        ) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="menu"][data-ag-lg-theme="dark"],
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="popover"][data-ag-lg-theme="dark"],
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="toast"][data-ag-lg-theme="dark"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(24, 26, 34, 0.52) 0%,
          rgba(14, 16, 22, 0.44) 55%,
          rgba(20, 22, 30, 0.54) 100%
        ) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="menu"][data-ag-lg-theme="light"],
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="popover"][data-ag-lg-theme="light"],
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="toast"][data-ag-lg-theme="light"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.66) 0%,
          rgba(244, 248, 255, 0.56) 55%,
          rgba(255, 255, 255, 0.64) 100%
        ) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="codebar"][data-ag-lg-theme="dark"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(28, 30, 38, 0.38) 0%,
          rgba(18, 20, 26, 0.32) 100%
        ) !important;
        box-shadow: 0 6px 18px -6px rgba(0, 0, 0, 0.36) !important;
      }
      [data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-kind="codebar"][data-ag-lg-theme="light"] {
        background-color: transparent !important;
        background-image: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.56) 0%,
          rgba(242, 246, 255, 0.46) 100%
        ) !important;
        box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.10) !important;
      }

      /* Standalone Liquid Glass Context Menu (intercepts stock Antigravity native Win32 menu; Shift+RightClick keeps OS menu) */
      .ag-lg-ctx-menu {
        position: fixed;
        z-index: 2147483600;
        min-width: 196px;
        max-width: 310px;
        padding: 5px;
        border-radius: 12px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
        font-size: 13px;
        line-height: 1.35;
        user-select: none;
        outline: none;
        overflow: visible;
      }
      .ag-lg-ctx-menu[data-theme="dark"] {
        color: rgba(244, 246, 250, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.11);
        box-shadow: 0 18px 42px -12px rgba(0, 0, 0, 0.62), 0 2px 8px rgba(0, 0, 0, 0.30);
      }
      .ag-lg-ctx-menu[data-theme="light"] {
        color: rgba(15, 23, 42, 0.94);
        background-image: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.88) 0%,
          rgba(246, 249, 255, 0.80) 56%,
          rgba(255, 255, 255, 0.86) 100%
        ) !important;
        border: 1px solid rgba(15, 23, 42, 0.14);
        box-shadow: 0 14px 36px -10px rgba(15, 23, 42, 0.22), 0 2px 8px rgba(15, 23, 42, 0.08);
      }
      .ag-lg-ctx-item {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        width: 100%;
        padding: 6px 10px;
        border: none;
        border-radius: 7px;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: default;
        transition: background-color 90ms ease, color 90ms ease;
      }
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-item:not([disabled]):hover,
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-item[data-active="1"] {
        background: rgba(255, 255, 255, 0.11);
      }
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-item:not([disabled]):hover,
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-item[data-active="1"] {
        background: rgba(15, 23, 42, 0.08);
      }
      .ag-lg-ctx-item[disabled] {
        opacity: 0.38;
        pointer-events: none;
      }
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-item[data-danger="1"] {
        color: rgba(248, 113, 113, 0.95);
      }
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-item[data-danger="1"] {
        color: rgba(220, 38, 38, 0.94);
      }
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-item[data-danger="1"]:not([disabled]):hover,
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-item[data-danger="1"][data-active="1"] {
        background: rgba(248, 113, 113, 0.16);
      }
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-item[data-danger="1"]:not([disabled]):hover,
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-item[data-danger="1"][data-active="1"] {
        background: rgba(220, 38, 38, 0.10);
      }
      .ag-lg-ctx-label {
        display: flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ag-lg-ctx-meta {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
        font-size: 11px;
        opacity: 0.56;
      }
      .ag-lg-ctx-sep {
        position: relative;
        z-index: 1;
        height: 1px;
        margin: 4px 8px;
      }
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-sep {
        background: rgba(255, 255, 255, 0.10);
      }
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-sep {
        background: rgba(15, 23, 42, 0.10);
      }
      .ag-lg-ctx-header {
        position: relative;
        z-index: 1;
        padding: 5px 10px 6px;
        margin-bottom: 3px;
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.01em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: auto;
      }
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-header {
        color: rgba(244, 246, 250, 0.56);
        border-bottom: 1px solid rgba(255, 255, 255, 0.09);
      }
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-header {
        color: rgba(15, 23, 42, 0.56);
        border-bottom: 1px solid rgba(15, 23, 42, 0.09);
      }
      .ag-lg-ctx-icon {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
        opacity: 0.78;
        transition: opacity 90ms ease;
      }
      .ag-lg-ctx-item:not([disabled]):hover .ag-lg-ctx-icon,
      .ag-lg-ctx-item[data-active="1"] .ag-lg-ctx-icon,
      .ag-lg-ctx-item[data-kbd="1"] .ag-lg-ctx-icon {
        opacity: 0.98;
      }
      .ag-lg-ctx-menu[data-theme="dark"] .ag-lg-ctx-item[data-kbd="1"] {
        background: rgba(255, 255, 255, 0.11);
      }
      .ag-lg-ctx-menu[data-theme="light"] .ag-lg-ctx-item[data-kbd="1"] {
        background: rgba(15, 23, 42, 0.08);
      }

      /* Native-Style Liquid Glass Telemetry HUD (borderless native toolbar item left of Turbo + hover-open glass card) */
      #${HUD_PILL_ID} {
        position: relative;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 28px;
        padding: 0 7px;
        margin-right: 0;
        border-radius: 9999px;
        border: none;
        background: transparent;
        font-family: inherit;
        font-size: 11px;
        font-weight: 350;
        line-height: 14px;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.005em;
        cursor: pointer;
        user-select: none;
        white-space: nowrap;
        outline: none;
        transition: background-color 140ms ease, color 140ms ease, opacity 160ms ease;
      }
      #${HUD_PILL_ID}[data-theme="dark"] {
        color: rgba(188, 189, 198, 0.76);
      }
      #${HUD_PILL_ID}[data-theme="dark"]:hover,
      #${HUD_PILL_ID}[data-theme="dark"][data-open="1"] {
        color: rgba(242, 245, 252, 0.96);
        background: rgba(255, 255, 255, 0.065);
      }
      #${HUD_PILL_ID}[data-theme="light"] {
        color: rgba(15, 23, 42, 0.72);
      }
      #${HUD_PILL_ID}[data-theme="light"]:hover,
      #${HUD_PILL_ID}[data-theme="light"][data-open="1"] {
        color: rgba(15, 23, 42, 0.96);
        background: rgba(15, 23, 42, 0.065);
      }
      #${HUD_PILL_ID}[data-compact="1"] {
        padding: 0 6px;
      }
      #${HUD_PILL_ID}[data-compact="1"] .ag-lg-hud-ctx-inline {
        display: none;
      }
      .ag-lg-hud-pill-body {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        line-height: 14px;
      }
      .ag-lg-hud-seg {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }
      .ag-lg-hud-ctx-inline {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      @supports (text-box: trim-both cap alphabetic) {
        .ag-lg-hud-pill-body .ag-lg-hud-val,
        .ag-lg-hud-pill-body .ag-lg-hud-qtag,
        .ag-lg-hud-pill-body .ag-lg-hud-qdot {
          text-box: trim-both cap alphabetic;
        }
      }
      #${HUD_CARD_ID} > *:not(.ag-lg-cv) {
        position: relative;
        z-index: 1;
      }
      .ag-lg-hud-dot {
        width: 5px;
        height: 5px;
        border-radius: 999px;
        flex-shrink: 0;
        background: #34d399;
      }
      .ag-lg-hud-dot[data-tone="warn"] { background: #fbbf24; }
      .ag-lg-hud-dot[data-tone="low"] { background: #f87171; }
      .ag-lg-hud-dot[data-tone="idle"] { background: rgba(148, 163, 184, 0.72); }
      #${HUD_PILL_ID}[data-theme="light"] .ag-lg-hud-dot { background: #10b981; }
      #${HUD_PILL_ID}[data-theme="light"] .ag-lg-hud-dot[data-tone="warn"] { background: #d97706; }
      #${HUD_PILL_ID}[data-theme="light"] .ag-lg-hud-dot[data-tone="low"] { background: #dc2626; }
      #${HUD_PILL_ID}[data-theme="light"] .ag-lg-hud-dot[data-tone="idle"] { background: rgba(100, 116, 139, 0.65); }
      #${HUD_PILL_ID}[data-streaming="1"] .ag-lg-hud-dot {
        background: #34d399;
        box-shadow: 0 0 7px rgba(52, 211, 153, 0.85);
        animation: agLgHudPulse 1.2s ease-in-out infinite;
      }
      #${HUD_PILL_ID}[data-theme="light"][data-streaming="1"] .ag-lg-hud-dot {
        background: #10b981;
        box-shadow: 0 0 6px rgba(16, 185, 129, 0.65);
      }
      @keyframes agLgHudPulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.45; transform: scale(0.82); }
      }
      .ag-lg-hud-qtag {
        font-size: 11px;
        opacity: 0.58;
        font-weight: 350;
        margin-right: 0;
      }
      .ag-lg-hud-val {
        font-weight: 420;
      }
      .ag-lg-hud-val[data-tone="warn"] { color: #fbbf24; }
      .ag-lg-hud-val[data-tone="low"] { color: #f87171; }
      #${HUD_PILL_ID}[data-theme="light"] .ag-lg-hud-val[data-tone="warn"] { color: #92400e; }
      #${HUD_PILL_ID}[data-theme="light"] .ag-lg-hud-val[data-tone="low"] { color: #b91c1c; }
      .ag-lg-hud-qdot {
        opacity: 0.36;
        margin: 0;
      }

      #${HUD_CARD_ID} {
        position: fixed;
        z-index: 46;
        width: 304px;
        padding: 11px 12px 10px;
        border-radius: 14px;
        font-family: inherit;
        font-size: 11.5px;
        line-height: 1.4;
        font-variant-numeric: tabular-nums;
        user-select: none;
      }
      #${HUD_CARD_ID}[data-theme="dark"] {
        color: rgba(242, 245, 250, 0.92);
      }
      #${HUD_CARD_ID}[data-theme="light"] {
        color: rgba(15, 23, 42, 0.92);
      }
      #${HUD_CARD_ID}[data-ag-lg="1"][data-ag-lg-opt="1"][data-ag-lg-theme="light"] {
        background-image: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.88) 0%,
          rgba(244, 248, 255, 0.80) 55%,
          rgba(255, 255, 255, 0.86) 100%
        ) !important;
        border: 1px solid rgba(15, 23, 42, 0.13) !important;
        box-shadow: 0 16px 38px -12px rgba(15, 23, 42, 0.20), 0 2px 6px rgba(15, 23, 42, 0.06) !important;
      }
      .ag-lg-hud-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 9px;
      }
      .ag-lg-hud-title {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        font-weight: 600;
        font-size: 12px;
      }
      .ag-lg-hud-title > span:first-child {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ag-lg-hud-badge {
        font-size: 10px;
        font-weight: 500;
        padding: 1px 6px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.16);
        opacity: 0.85;
        flex-shrink: 0;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-badge {
        background: rgba(15, 23, 42, 0.075);
      }
      .ag-lg-hud-head-acts {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        flex-shrink: 0;
      }
      .ag-lg-hud-refresh {
        width: 24px;
        height: 24px;
        border-radius: 7px;
        border: none;
        background: transparent;
        color: inherit;
        opacity: 0.68;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        flex-shrink: 0;
        transition: opacity 120ms ease, background-color 120ms ease;
      }
      .ag-lg-hud-refresh:hover {
        opacity: 1;
        background: rgba(148, 163, 184, 0.16);
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-refresh:hover {
        background: rgba(15, 23, 42, 0.08);
      }
      .ag-lg-hud-refresh svg {
        width: 13.5px;
        height: 13.5px;
        display: block;
      }
      .ag-lg-hud-refresh.is-spinning svg {
        animation: agLgHudSpin 0.72s linear infinite;
      }
      @keyframes agLgHudSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .ag-lg-hud-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        padding: 7px 9px;
        border-radius: 9px;
        margin-bottom: 9px;
        background: rgba(148, 163, 184, 0.085);
        box-shadow: inset 0 0 0 0.5px rgba(255, 255, 255, 0.06);
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-metrics {
        background: rgba(15, 23, 42, 0.045);
        box-shadow: inset 0 0 0 0.5px rgba(15, 23, 42, 0.07);
      }
      .ag-lg-hud-metric-k {
        font-size: 10px;
        opacity: 0.58;
        white-space: nowrap;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-metric-k {
        opacity: 0.68;
      }
      .ag-lg-hud-metric-v {
        font-size: 12px;
        font-weight: 600;
        margin-top: 1px;
        white-space: nowrap;
      }
      .ag-lg-hud-qgroup {
        margin-bottom: 8px;
      }
      .ag-lg-hud-qgroup:last-of-type {
        margin-bottom: 0;
      }
      .ag-lg-hud-qhead {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 5px;
      }
      .ag-lg-hud-qname {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-weight: 600;
        font-size: 11px;
      }
      .ag-lg-hud-active-dot {
        width: 5px;
        height: 5px;
        border-radius: 999px;
        background: #34d399;
        flex-shrink: 0;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-active-dot {
        background: #10b981;
      }
      .ag-lg-hud-qwin {
        margin-bottom: 5px;
      }
      .ag-lg-hud-qwin:last-child {
        margin-bottom: 0;
      }
      .ag-lg-hud-qrow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 3px;
      }
      .ag-lg-hud-qwin-left {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        min-width: 0;
      }
      .ag-lg-hud-winpill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 46px;
        box-sizing: border-box;
        padding: 0.5px 5px;
        border-radius: 5px;
        font-size: 9.5px;
        font-weight: 600;
        letter-spacing: 0.01em;
        background: rgba(148, 163, 184, 0.16);
        opacity: 0.88;
        flex-shrink: 0;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-winpill {
        background: rgba(15, 23, 42, 0.09);
      }
      .ag-lg-hud-qreset {
        font-size: 10.5px;
        opacity: 0.58;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-qreset {
        opacity: 0.68;
      }
      .ag-lg-hud-qpct {
        font-weight: 600;
        font-size: 11px;
        min-width: 5ch;
        text-align: right;
        flex-shrink: 0;
      }
      .ag-lg-hud-qpct[data-tone="warn"] { color: #fbbf24; }
      .ag-lg-hud-qpct[data-tone="low"] { color: #f87171; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-qpct[data-tone="warn"] { color: #92400e; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-qpct[data-tone="low"] { color: #b91c1c; }
      .ag-lg-hud-bar {
        width: 100%;
        height: 3.5px;
        border-radius: 999px;
        overflow: hidden;
        background: rgba(148, 163, 184, 0.18);
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-bar {
        background: rgba(15, 23, 42, 0.14);
      }
      .ag-lg-hud-bar > i {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: #34d399;
        transition: width 280ms ease;
      }
      .ag-lg-hud-bar > i[data-tone="warn"] { background: #fbbf24; }
      .ag-lg-hud-bar > i[data-tone="low"] { background: #f87171; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-bar > i { background: #10b981; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-bar > i[data-tone="warn"] { background: #d97706; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-bar > i[data-tone="low"] { background: #dc2626; }
      .ag-lg-hud-qest {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-top: 3px;
        font-size: 10px;
        line-height: 1.3;
        opacity: 0.78;
        white-space: nowrap;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-qest {
        opacity: 0.82;
      }
      .ag-lg-hud-qest-right {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-weight: 500;
      }
      .ag-lg-hud-conf {
        width: 4.5px;
        height: 4.5px;
        border-radius: 999px;
        flex-shrink: 0;
        background: #94a3b8;
      }
      .ag-lg-hud-conf[data-conf="high"] { background: #34d399; }
      .ag-lg-hud-conf[data-conf="medium"] { background: #fbbf24; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-conf[data-conf="high"] { background: #10b981; }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-conf[data-conf="medium"] { background: #d97706; }
      .ag-lg-hud-divider {
        height: 1px;
        margin: 8px 0;
        background: currentColor;
        opacity: 0.10;
      }
      .ag-lg-hud-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 8px;
        padding-top: 7px;
        border-top: 1px solid rgba(148, 163, 184, 0.14);
        font-size: 10px;
        opacity: 0.56;
      }
      #${HUD_CARD_ID}[data-theme="light"] .ag-lg-hud-foot {
        border-top-color: rgba(15, 23, 42, 0.12);
        opacity: 0.70;
      }

      /* WebGL2 Optical Shell Canvas inside optical host (z-index: -1 -> never darkens text!) */
      [data-ag-lg="1"] > .ag-lg-cv {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        pointer-events: none;
        z-index: -1;
        display: block;
        transform: translateZ(0);
      }

      /* Outer-Skin Layer for Toolbar Buttons/Pills (out-of-phase wobbly liquid droplet) */
      [data-ag-lg="1"] > .ag-lg-skin {
        position: absolute;
        inset: -1px;
        border-radius: inherit;
        pointer-events: none;
        z-index: 0;
        transform-origin: center center;
        will-change: transform, opacity;
        opacity: 0;
        overflow: hidden;
        background: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.075) 0%,
          rgba(255, 255, 255, 0.02) 50%,
          rgba(255, 255, 255, 0.045) 100%
        );
        box-shadow: 0 6px 18px -4px rgba(0, 0, 0, 0.34);
      }
      [data-ag-lg="1"][data-ag-lg-theme="light"] > .ag-lg-skin {
        background: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.66) 0%,
          rgba(235, 244, 255, 0.28) 55%,
          rgba(255, 255, 255, 0.52) 100%
        );
        box-shadow: 0 6px 18px -4px rgba(15, 23, 42, 0.15);
      }
      [data-ag-lg="1"] > .ag-lg-skin > .ag-lg-cv {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        pointer-events: none;
        display: block;
      }
      [data-ag-lg="1"][data-ag-lg-kind="btn"] > *:not(.ag-lg-skin):not(.ag-lg-cv):not(.absolute) {
        position: relative;
        z-index: 1;
      }
      [data-ag-lg="1"][data-ag-lg-kind="btn"] > .absolute:not(.ag-lg-skin):not(.ag-lg-cv) {
        z-index: 1;
      }
      [data-ag-lg="1"][data-ag-lg-kind="btn"][data-testid="conversation-row-sidebar"] {
        isolation: isolate;
      }

      /* =====================================================================
         P0-1: Lossless Toggleable Personal Accent Theme Layer
         Overrides inline html[style] custom props via !important without ever
         mutating document.documentElement.style; preserves --primary-foreground: #FFFFFF
         and semantic status/diff colors (--error, --warning, --success, diffs).
         ===================================================================== */
      html[data-ag-lg-accent="amber-obsidian"][data-ag-lg-theme="dark"] {
        --primary: #B85B16 !important;
        --color-primary: #B85B16 !important;
        --primary-foreground: #FFFFFF !important;
        --color-primary-foreground: #FFFFFF !important;
        --link: #F2AE57 !important;
        --color-link: #F2AE57 !important;
        --code-foreground: #C0A96E !important;
        --color-code: #C0A96E !important;
        --home-glow: color-mix(in srgb, #D98A3C 13%, transparent) !important;
        --editor-selection-background: rgba(245 166 56 / 0.44) !important;
        --editor-comment-selection-background: rgba(245 166 56 / 0.26) !important;
        --color-selection-background: rgba(245 166 56 / 0.44) !important;
        --color-blue-300: #D2C0A8 !important;
        --color-blue-400: #BFA07A !important;
        --color-blue-500: #8A6842 !important;
        --color-blue-600: #6E5030 !important;
        --ag-lg-dot-hot: #F2AE57;
        --ag-lg-dot-glow: rgba(242, 174, 87, 0.85);
        --ag-lg-cap-tint: rgba(242, 174, 87, 0.12);
        --ag-lg-cap-rim: rgba(242, 190, 126, 0.28);
      }
      html[data-ag-lg-accent="amber-obsidian"][data-ag-lg-theme="light"] {
        --primary: #9E490E !important;
        --color-primary: #9E490E !important;
        --primary-foreground: #FFFFFF !important;
        --color-primary-foreground: #FFFFFF !important;
        --link: #8A3D08 !important;
        --color-link: #8A3D08 !important;
        --code-foreground: #7A5D24 !important;
        --color-code: #7A5D24 !important;
        --home-glow: color-mix(in srgb, #B85B16 9%, transparent) !important;
        --editor-selection-background: rgba(245 168 42 / 0.38) !important;
        --editor-comment-selection-background: rgba(245 168 42 / 0.22) !important;
        --color-selection-background: rgba(245 168 42 / 0.38) !important;
        --color-blue-300: #BFA88E !important;
        --color-blue-400: #9C7E5E !important;
        --color-blue-500: #7D6144 !important;
        --color-blue-600: #624A32 !important;
        --ag-lg-dot-hot: #B45614;
        --ag-lg-dot-glow: rgba(180, 86, 20, 0.65);
        --ag-lg-cap-tint: rgba(180, 86, 20, 0.09);
        --ag-lg-cap-rim: rgba(158, 73, 14, 0.22);
      }

      html[data-ag-lg-accent="jade-amber"][data-ag-lg-theme="dark"] {
        --primary: #1B7F64 !important;
        --color-primary: #1B7F64 !important;
        --primary-foreground: #FFFFFF !important;
        --color-primary-foreground: #FFFFFF !important;
        --link: #66D8B4 !important;
        --color-link: #66D8B4 !important;
        --code-foreground: #7AB8B4 !important;
        --color-code: #7AB8B4 !important;
        --home-glow: color-mix(in srgb, #2AA382 12%, transparent) !important;
        --editor-selection-background: rgba(42 206 162 / 0.42) !important;
        --editor-comment-selection-background: rgba(42 206 162 / 0.24) !important;
        --color-selection-background: rgba(42 206 162 / 0.42) !important;
        --color-blue-300: #A8CFC4 !important;
        --color-blue-400: #7BB5A4 !important;
        --color-blue-500: #3A7868 !important;
        --color-blue-600: #2A5E50 !important;
        --ag-lg-dot-hot: #66D8B4;
        --ag-lg-dot-glow: rgba(102, 216, 180, 0.85);
        --ag-lg-cap-tint: rgba(102, 216, 180, 0.11);
        --ag-lg-cap-rim: rgba(102, 216, 180, 0.26);
      }
      html[data-ag-lg-accent="jade-amber"][data-ag-lg-theme="light"] {
        --primary: #136D56 !important;
        --color-primary: #136D56 !important;
        --primary-foreground: #FFFFFF !important;
        --color-primary-foreground: #FFFFFF !important;
        --link: #0B5B46 !important;
        --color-link: #0B5B46 !important;
        --code-foreground: #236C6B !important;
        --color-code: #236C6B !important;
        --home-glow: color-mix(in srgb, #1B7F64 9%, transparent) !important;
        --editor-selection-background: rgba(34 197 150 / 0.34) !important;
        --editor-comment-selection-background: rgba(34 197 150 / 0.20) !important;
        --color-selection-background: rgba(34 197 150 / 0.34) !important;
        --color-blue-300: #90BDB0 !important;
        --color-blue-400: #5E9787 !important;
        --color-blue-500: #3F7A6A !important;
        --color-blue-600: #2C5E50 !important;
        --ag-lg-dot-hot: #136D56;
        --ag-lg-dot-glow: rgba(19, 109, 86, 0.65);
        --ag-lg-cap-tint: rgba(19, 109, 86, 0.09);
        --ag-lg-cap-rim: rgba(19, 109, 86, 0.22);
      }

      html[data-ag-lg-accent="terracotta-warm"][data-ag-lg-theme="dark"] {
        --primary: #B8472E !important;
        --color-primary: #B8472E !important;
        --primary-foreground: #FFFFFF !important;
        --color-primary-foreground: #FFFFFF !important;
        --link: #F4997D !important;
        --color-link: #F4997D !important;
        --code-foreground: #CE9294 !important;
        --color-code: #CE9294 !important;
        --home-glow: color-mix(in srgb, #D96B52 13%, transparent) !important;
        --editor-selection-background: rgba(242 114 86 / 0.44) !important;
        --editor-comment-selection-background: rgba(242 114 86 / 0.26) !important;
        --color-selection-background: rgba(242 114 86 / 0.44) !important;
        --color-blue-300: #D8BAB0 !important;
        --color-blue-400: #C29288 !important;
        --color-blue-500: #8F544C !important;
        --color-blue-600: #6E3E38 !important;
        --ag-lg-dot-hot: #F4997D;
        --ag-lg-dot-glow: rgba(244, 153, 125, 0.85);
        --ag-lg-cap-tint: rgba(244, 153, 125, 0.12);
        --ag-lg-cap-rim: rgba(244, 153, 125, 0.28);
      }
      html[data-ag-lg-accent="terracotta-warm"][data-ag-lg-theme="light"] {
        --primary: #9E371F !important;
        --color-primary: #9E371F !important;
        --primary-foreground: #FFFFFF !important;
        --color-primary-foreground: #FFFFFF !important;
        --link: #882B16 !important;
        --color-link: #882B16 !important;
        --code-foreground: #8E434D !important;
        --color-code: #8E434D !important;
        --home-glow: color-mix(in srgb, #B8472E 9%, transparent) !important;
        --editor-selection-background: rgba(235 108 78 / 0.34) !important;
        --editor-comment-selection-background: rgba(235 108 78 / 0.20) !important;
        --color-selection-background: rgba(235 108 78 / 0.34) !important;
        --color-blue-300: #C6A299 !important;
        --color-blue-400: #A2766B !important;
        --color-blue-500: #82584E !important;
        --color-blue-600: #66423A !important;
        --ag-lg-dot-hot: #9E371F;
        --ag-lg-dot-glow: rgba(158, 55, 31, 0.65);
        --ag-lg-cap-tint: rgba(158, 55, 31, 0.09);
        --ag-lg-cap-rim: rgba(158, 55, 31, 0.22);
      }

      /* Scoped Jetbox & SDK overrides + distinct file-link hover underline */
      html[data-ag-lg-accent] .theme-dark {
        --bg-selection: var(--editor-selection-background) !important;
        --bg-selection-overlay: var(--editor-comment-selection-background) !important;
      }

      /* High-Visibility Text Drag Selection Highlight (Dark & Light, all accent presets + stock) */
      html[data-ag-lg-theme="dark"] body[data-agy-theme] ::selection,
      html[data-ag-lg-theme="dark"] ::selection {
        background-color: rgba(56, 152, 255, 0.44) !important;
        color: #FFFFFF !important;
      }
      html[data-ag-lg-theme="light"] body[data-agy-theme] ::selection,
      html[data-ag-lg-theme="light"] ::selection {
        background-color: rgba(59, 130, 246, 0.30) !important;
        color: #0F172A !important;
      }
      html[data-ag-lg-accent="amber-obsidian"][data-ag-lg-theme="dark"] body[data-agy-theme] ::selection,
      html[data-ag-lg-accent="amber-obsidian"][data-ag-lg-theme="dark"] ::selection {
        background-color: rgba(245, 166, 56, 0.44) !important;
        color: #FFFFFF !important;
      }
      html[data-ag-lg-accent="amber-obsidian"][data-ag-lg-theme="light"] body[data-agy-theme] ::selection,
      html[data-ag-lg-accent="amber-obsidian"][data-ag-lg-theme="light"] ::selection {
        background-color: rgba(245, 168, 42, 0.38) !important;
        color: #111827 !important;
      }
      html[data-ag-lg-accent="jade-amber"][data-ag-lg-theme="dark"] body[data-agy-theme] ::selection,
      html[data-ag-lg-accent="jade-amber"][data-ag-lg-theme="dark"] ::selection {
        background-color: rgba(42, 206, 162, 0.42) !important;
        color: #FFFFFF !important;
      }
      html[data-ag-lg-accent="jade-amber"][data-ag-lg-theme="light"] body[data-agy-theme] ::selection,
      html[data-ag-lg-accent="jade-amber"][data-ag-lg-theme="light"] ::selection {
        background-color: rgba(34, 197, 150, 0.34) !important;
        color: #0F172A !important;
      }
      html[data-ag-lg-accent="terracotta-warm"][data-ag-lg-theme="dark"] body[data-agy-theme] ::selection,
      html[data-ag-lg-accent="terracotta-warm"][data-ag-lg-theme="dark"] ::selection {
        background-color: rgba(242, 114, 86, 0.44) !important;
        color: #FFFFFF !important;
      }
      html[data-ag-lg-accent="terracotta-warm"][data-ag-lg-theme="light"] body[data-agy-theme] ::selection,
      html[data-ag-lg-accent="terracotta-warm"][data-ag-lg-theme="light"] ::selection {
        background-color: rgba(235, 108, 78, 0.34) !important;
        color: #111827 !important;
      }
      html body .xterm .xterm-accessibility-tree:not(.debug) ::selection {
        color: transparent !important;
      }
      html[data-ag-lg-accent] .theme-light {
        --bg-selection: var(--editor-selection-background) !important;
        --bg-selection-overlay: var(--editor-comment-selection-background) !important;
      }
      html[data-ag-lg-accent] [data-theme="dark"] {
        --sdk-primary: var(--primary) !important;
        --sdk-primary-color: var(--primary) !important;
        --sdk-primary-hover: var(--link) !important;
        --sdk-primary-light: color-mix(in srgb, var(--primary) 18%, transparent) !important;
        --sdk-search-focus-border: color-mix(in srgb, var(--primary) 60%, transparent) !important;
        --sdk-search-focus-ring: color-mix(in srgb, var(--primary) 22%, transparent) !important;
      }
      html[data-ag-lg-accent] a.text-link:hover,
      html[data-ag-lg-accent] .text-link:hover,
      html[data-ag-lg-accent] a[href^="file://"]:hover {
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      html[data-ag-lg-accent] :focus-visible {
        outline-offset: 1px;
      }

      /* Standalone-only zero-cost CSS ambient mesh (uses html[data-ag-lg-hole] instead of :has() for zero streaming invalidation) */
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="dark"] [data-testid="conversation-view"]::before,
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="light"] [data-testid="conversation-view"]::before {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: -1;
        transition: opacity 260ms ease;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="dark"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(196, 148, 108, 0.17) 0%, rgba(76, 114, 184, 0.095) 46%, transparent 78%),
          radial-gradient(44% 32% at 16% 14%, rgba(86, 126, 198, 0.085) 0%, transparent 70%),
          radial-gradient(rgba(255, 242, 228, 0.09) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="light"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(56, 132, 232, 0.11) 0%, rgba(238, 166, 106, 0.08) 46%, transparent 78%),
          radial-gradient(44% 32% at 16% 14%, rgba(99, 102, 241, 0.065) 0%, transparent 70%),
          radial-gradient(rgba(15, 23, 42, 0.055) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      /* Accent-harmonized ambient meshes */
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="dark"][data-ag-lg-accent="amber-obsidian"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(217, 138, 60, 0.15) 0%, rgba(164, 96, 46, 0.075) 48%, transparent 78%),
          radial-gradient(42% 30% at 16% 14%, rgba(234, 178, 108, 0.065) 0%, transparent 70%),
          radial-gradient(rgba(255, 240, 220, 0.075) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="light"][data-ag-lg-accent="amber-obsidian"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(217, 138, 60, 0.10) 0%, rgba(196, 132, 76, 0.055) 48%, transparent 78%),
          radial-gradient(42% 30% at 16% 14%, rgba(180, 118, 68, 0.05) 0%, transparent 70%),
          radial-gradient(rgba(82, 56, 34, 0.045) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="dark"][data-ag-lg-accent="jade-amber"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(217, 158, 92, 0.13) 0%, rgba(42, 163, 130, 0.085) 48%, transparent 78%),
          radial-gradient(42% 30% at 16% 14%, rgba(110, 212, 180, 0.07) 0%, transparent 70%),
          radial-gradient(rgba(228, 250, 242, 0.07) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="light"][data-ag-lg-accent="jade-amber"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(42, 163, 130, 0.09) 0%, rgba(217, 158, 92, 0.065) 48%, transparent 78%),
          radial-gradient(42% 30% at 16% 14%, rgba(27, 127, 100, 0.05) 0%, transparent 70%),
          radial-gradient(rgba(19, 78, 62, 0.045) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="dark"][data-ag-lg-accent="terracotta-warm"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(217, 107, 82, 0.15) 0%, rgba(164, 78, 60, 0.075) 48%, transparent 78%),
          radial-gradient(42% 30% at 16% 14%, rgba(242, 156, 130, 0.065) 0%, transparent 70%),
          radial-gradient(rgba(255, 236, 230, 0.075) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-ambient="light"][data-ag-lg-accent="terracotta-warm"] [data-testid="conversation-view"]::before {
        background:
          radial-gradient(58% 36% at 50% 96%, rgba(204, 92, 68, 0.095) 0%, rgba(184, 98, 78, 0.055) 48%, transparent 78%),
          radial-gradient(42% 30% at 16% 14%, rgba(158, 55, 31, 0.05) 0%, transparent 70%),
          radial-gradient(rgba(82, 42, 34, 0.045) 1px, transparent 1px);
        background-size: 100% 100%, 100% 100%, 24px 24px;
        background-position: 0 0, 0 0, 12px 12px;
      }

      /* P1-2: iOS 26 Scroll Edge Progressive Feather (non-scrolling parent ::after, zero mask-image Backdrop-Root breakage!) */
      html:not([data-ag-lg-hole="1"])[data-ag-lg-surfaces="1"] [data-testid="conversation-view"]::after {
        content: "";
        position: absolute;
        inset: 0 12px 0 0;
        pointer-events: none;
        z-index: 4;
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="conversation-view"]::after {
        background:
          linear-gradient(to bottom, rgba(7, 7, 8, 0.72) 0%, rgba(7, 7, 8, 0.24) 14px, transparent 26px),
          linear-gradient(to top, rgba(7, 7, 8, 0.62) 0%, rgba(7, 7, 8, 0.16) 24px, transparent 44px);
      }
      html:not([data-ag-lg-hole="1"])[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="conversation-view"]::after {
        background:
          linear-gradient(to bottom, rgba(255, 255, 255, 0.80) 0%, rgba(255, 255, 255, 0.28) 14px, transparent 26px),
          linear-gradient(to top, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.18) 24px, transparent 44px);
      }

      /* P1-3: Sidebar Fluid Selection Capsule (::before FLIP WAAPI on compositor thread — zero DOM insertion, 0-rAF!) */
      html[data-ag-lg-surfaces="1"] [data-testid="conversation-row-sidebar"][data-selected="true"] {
        --row-bg: transparent !important;
        background-color: transparent !important;
      }
      html[data-ag-lg-surfaces="1"] [data-testid="conversation-row-sidebar"][data-selected="true"]::before {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 0;
        transform-origin: center center;
        will-change: transform, opacity;
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="conversation-row-sidebar"][data-selected="true"]::before {
        background: linear-gradient(
          165deg,
          var(--ag-lg-cap-tint, rgba(255, 255, 255, 0.11)) 0%,
          rgba(255, 255, 255, 0.055) 55%,
          rgba(255, 255, 255, 0.085) 100%
        );
        box-shadow:
          inset 0 1px 0 var(--ag-lg-cap-rim, rgba(255, 255, 255, 0.18)),
          inset 0 0 0 0.5px rgba(255, 255, 255, 0.10),
          0 4px 12px -4px rgba(0, 0, 0, 0.42);
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="conversation-row-sidebar"][data-selected="true"]::before {
        background: linear-gradient(
          165deg,
          rgba(255, 255, 255, 0.88) 0%,
          var(--ag-lg-cap-tint, rgba(15, 23, 42, 0.06)) 100%
        );
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.95),
          inset 0 0 0 0.5px var(--ag-lg-cap-rim, rgba(15, 23, 42, 0.12)),
          0 3px 10px -4px rgba(15, 23, 42, 0.14);
      }

      /* P2: Pure-CSS Regular Glass Cards & Conversation Hover Controls (0-rAF, 0 WebGL blit, 0 backdrop-filter) */
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="user-message-bubble"],
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="step-plan"],
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] .artifact-card,
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] .agy-card,
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] .agy-callout {
        background-image: linear-gradient(
          168deg,
          rgba(255, 255, 255, 0.042) 0%,
          rgba(255, 255, 255, 0.008) 48%,
          rgba(255, 255, 255, 0.022) 100%
        );
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.095),
          inset 0 0 0 0.5px rgba(255, 255, 255, 0.075),
          0 8px 22px -12px rgba(0, 0, 0, 0.45);
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="user-message-bubble"],
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="step-plan"],
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] .artifact-card,
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] .agy-card,
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] .agy-callout {
        background-image: linear-gradient(
          168deg,
          rgba(255, 255, 255, 0.72) 0%,
          rgba(248, 250, 252, 0.35) 100%
        );
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.92),
          inset 0 0 0 0.5px rgba(15, 23, 42, 0.085),
          0 6px 18px -10px rgba(15, 23, 42, 0.10);
      }
      html[data-ag-lg-surfaces="1"] [data-testid="tool-group-collapsible"] {
        transition: background-color 140ms ease, box-shadow 160ms ease;
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="tool-group-collapsible"]:hover {
        background-color: rgba(255, 255, 255, 0.045);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.09), inset 0 0 0 0.5px rgba(255, 255, 255, 0.07);
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="tool-group-collapsible"]:hover {
        background-color: rgba(15, 23, 42, 0.04);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), inset 0 0 0 0.5px rgba(15, 23, 42, 0.08);
      }
      html[data-ag-lg-surfaces="1"] [data-testid="user-message-actions"] button,
      html[data-ag-lg-surfaces="1"] [data-testid="revert-button"] {
        border-radius: 7px;
        transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease, box-shadow 150ms ease;
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="user-message-actions"] button:hover,
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="dark"] [data-testid="revert-button"]:hover {
        transform: scale(1.07);
        background-color: rgba(255, 255, 255, 0.09);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
      }
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="user-message-actions"] button:hover,
      html[data-ag-lg-surfaces="1"][data-ag-lg-theme="light"] [data-testid="revert-button"]:hover {
        transform: scale(1.07);
        background-color: rgba(15, 23, 42, 0.07);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.90);
      }

      /* Hard Guard: Browser Hole & Disabled Surfaces */
      [data-has-browser-hole="true"],
      *:has([data-has-browser-hole="true"]),
      [data-ag-lg-off="1"] {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }
      [data-ag-lg-off="1"] > .ag-lg-cv,
      [data-ag-lg-off="1"] > .ag-lg-skin {
        display: none !important;
      }

      /* Interactive Probe Capsule + Travel-Lens Segmented Slider */
      #${DEMO_ID} {
        position: fixed;
        top: 120px;
        left: 340px;
        width: 340px;
        height: 186px;
        border-radius: 30px;
        z-index: 2147483000;
        cursor: grab;
        user-select: none;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 7px;
        transform-origin: center center;
        will-change: transform;
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        color: rgba(255, 255, 255, 0.96);
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.55);
      }
      /* Keep curved 28px bevel crystal-clear for prism dispersion while giving inner text a soft readable scrim */
      #${DEMO_ID}[data-ag-lg-theme="dark"] {
        background: radial-gradient(
          ellipse 78% 72% at 50% 50%,
          rgba(16, 18, 25, 0.68) 0%,
          rgba(18, 20, 28, 0.50) 64%,
          rgba(26, 30, 40, 0.24) 100%
        ) !important;
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] {
        color: rgba(15, 23, 42, 0.94);
        text-shadow: 0 1px 2px rgba(255, 255, 255, 0.90);
        background: radial-gradient(
          ellipse 78% 72% at 50% 50%,
          rgba(255, 255, 255, 0.80) 0%,
          rgba(246, 250, 255, 0.64) 64%,
          rgba(255, 255, 255, 0.36) 100%
        ) !important;
      }
      #${DEMO_ID}:active { cursor: grabbing; }
      #${DEMO_ID} .ag-lg-demo-head {
        display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 600;
        letter-spacing: 0.01em; pointer-events: none; opacity: 0.96;
      }
      #${DEMO_ID} .ag-lg-demo-badge {
        font-size: 10px; font-weight: 600; padding: 1.5px 7px; border-radius: 999px;
        background: rgba(255, 255, 255, 0.16); color: rgba(255, 255, 255, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.22);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-demo-badge {
        background: rgba(15, 23, 42, 0.09); color: rgba(15, 23, 42, 0.88);
        border-color: rgba(15, 23, 42, 0.18);
      }
      #${DEMO_ID} .ag-lg-demo-foot {
        font-size: 10.5px; opacity: 0.78; pointer-events: none; letter-spacing: 0.01em;
        padding: 1px 8px; border-radius: 999px;
      }
      #${DEMO_ID} .ag-lg-demo-dot {
        width: 6.5px; height: 6.5px; border-radius: 99px; background: #64748b;
        transition: background 180ms ease, box-shadow 180ms ease;
      }
      #${DEMO_ID} .ag-lg-demo-dot[data-hot="1"] {
        background: var(--ag-lg-dot-hot, #38bdf8);
        box-shadow: 0 0 8px var(--ag-lg-dot-glow, rgba(56, 189, 248, 0.9));
      }
      #${DEMO_ID} .ag-lg-accent-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        pointer-events: auto;
      }
      #${DEMO_ID} .ag-lg-accent-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 22px;
        padding: 0 8px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: rgba(255, 255, 255, 0.80);
        font-size: 10.5px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 140ms ease, border-color 140ms ease, transform 140ms ease, color 140ms ease;
      }
      #${DEMO_ID} .ag-lg-accent-btn:hover {
        background: rgba(255, 255, 255, 0.13);
        transform: translateY(-0.5px);
      }
      #${DEMO_ID} .ag-lg-accent-btn[data-active="1"] {
        background: rgba(255, 255, 255, 0.20);
        border-color: rgba(255, 255, 255, 0.42);
        color: #ffffff;
        font-weight: 600;
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-accent-btn {
        border-color: rgba(15, 23, 42, 0.12);
        background: rgba(15, 23, 42, 0.05);
        color: rgba(15, 23, 42, 0.78);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-accent-btn[data-active="1"] {
        background: rgba(15, 23, 42, 0.13);
        border-color: rgba(15, 23, 42, 0.30);
        color: rgba(15, 23, 42, 0.96);
      }
      #${DEMO_ID} .ag-lg-accent-swatch {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        flex-shrink: 0;
        box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.28);
      }
      #${DEMO_ID} .ag-lg-feat-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        pointer-events: auto;
      }
      #${DEMO_ID} .ag-lg-feat-btn {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 21px;
        padding: 0 8px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.13);
        background: rgba(255, 255, 255, 0.05);
        color: rgba(255, 255, 255, 0.62);
        font-size: 10px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, opacity 140ms ease;
      }
      #${DEMO_ID} .ag-lg-feat-btn:hover {
        background: rgba(255, 255, 255, 0.12);
        color: rgba(255, 255, 255, 0.92);
      }
      #${DEMO_ID} .ag-lg-feat-btn[data-active="1"] {
        background: rgba(255, 255, 255, 0.16);
        border-color: rgba(255, 255, 255, 0.34);
        color: rgba(255, 255, 255, 0.96);
        font-weight: 600;
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-feat-btn {
        border-color: rgba(15, 23, 42, 0.13);
        background: rgba(15, 23, 42, 0.04);
        color: rgba(15, 23, 42, 0.60);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-feat-btn:hover {
        background: rgba(15, 23, 42, 0.09);
        color: rgba(15, 23, 42, 0.92);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-feat-btn[data-active="1"] {
        background: rgba(15, 23, 42, 0.13);
        border-color: rgba(15, 23, 42, 0.30);
        color: rgba(15, 23, 42, 0.96);
      }
      #${DEMO_ID} .ag-lg-feat-dot {
        width: 5.5px;
        height: 5.5px;
        border-radius: 999px;
        background: currentColor;
        opacity: 0.38;
        transition: background-color 140ms ease, opacity 140ms ease, box-shadow 140ms ease;
      }
      #${DEMO_ID} .ag-lg-feat-btn[data-active="1"] .ag-lg-feat-dot {
        background: var(--ag-lg-dot-hot, #38bdf8);
        opacity: 1;
        box-shadow: 0 0 6px var(--ag-lg-dot-glow, rgba(56, 189, 248, 0.7));
      }
      #${DEMO_ID} .ag-lg-demo-close {
        position: absolute; top: 14px; right: 20px; width: 20px; height: 20px;
        display: flex; align-items: center; justify-content: center; border-radius: 999px;
        font-size: 15px; line-height: 1; opacity: 0.70; cursor: pointer; pointer-events: auto; z-index: 5;
        transition: opacity 140ms ease, background 140ms ease;
      }
      #${DEMO_ID} .ag-lg-demo-close:hover { opacity: 1; background: rgba(128, 128, 128, 0.22); }

      /* Brief Hotkey HUD Toast */
      #${TOAST_ID} {
        position: fixed;
        bottom: 126px;
        left: 50%;
        transform: translateX(-50%) translateY(6px);
        padding: 7px 16px;
        border-radius: 999px;
        z-index: 2147483001;
        pointer-events: none;
        opacity: 0;
        transition: opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
        font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.01em;
        color: rgba(255, 255, 255, 0.94);
        background: rgba(20, 22, 30, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 10px 28px -6px rgba(0, 0, 0, 0.50);
        backdrop-filter: blur(14px) saturate(1.35);
        -webkit-backdrop-filter: blur(14px) saturate(1.35);
      }
      #${TOAST_ID}[data-show="1"] {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      #${TOAST_ID}[data-theme="light"] {
        color: rgba(15, 23, 42, 0.95);
        background: rgba(255, 255, 255, 0.92);
        border-color: rgba(15, 23, 42, 0.16);
        box-shadow: 0 12px 30px -8px rgba(15, 23, 42, 0.24), 0 2px 6px rgba(15, 23, 42, 0.08);
      }

      /* Travel-Lens Track */
      #${DEMO_ID} .ag-lg-seg {
        position: relative;
        width: 276px;
        height: 36px;
        padding: 3px;
        border-radius: 999px;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        align-items: center;
        pointer-events: auto;
        cursor: pointer;
        touch-action: none;
        isolation: isolate;
        background: rgba(8, 10, 14, 0.58);
        box-shadow:
          inset 0 1px 3px rgba(0, 0, 0, 0.55),
          inset 0 -0.5px 0 rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.10);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-seg {
        background: rgba(15, 23, 42, 0.10);
        box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.14);
        border: 1px solid rgba(15, 23, 42, 0.10);
      }
      /* Travel-Lens Thumb: frosted at rest -> swells (+12% W, +35% H) & clears to crystal lens in motion! */
      #${DEMO_ID} .ag-lg-seg-thumb {
        position: absolute;
        left: 3px;
        top: 3px;
        width: calc((100% - 6px) / 3);
        height: calc(100% - 6px);
        border-radius: 999px;
        pointer-events: none;
        z-index: 2;
        isolation: isolate;
        will-change: transform;
        transform-origin: center center;
        box-shadow:
          0 4px 14px -2px rgba(0, 0, 0, 0.44),
          0 1px 3px rgba(0, 0, 0, 0.24);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-seg-thumb {
        box-shadow: 0 4px 12px -2px rgba(15, 23, 42, 0.16);
      }
      #${DEMO_ID} .ag-lg-seg-thumb > .ag-lg-cv {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        pointer-events: none;
        z-index: -1;
      }
      #${DEMO_ID} .ag-lg-seg-item {
        position: relative;
        z-index: 1;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11.5px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.78);
        transition: color 140ms ease;
        pointer-events: none;
      }
      #${DEMO_ID} .ag-lg-seg-item[data-active="1"] {
        color: rgba(255, 255, 255, 0.99);
        font-weight: 600;
        z-index: 3;
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-seg-item {
        color: rgba(15, 23, 42, 0.70);
      }
      #${DEMO_ID}[data-ag-lg-theme="light"] .ag-lg-seg-item[data-active="1"] {
        color: rgba(15, 23, 42, 0.98);
      }
    `;
  }

// >>> MODULE: src/optics/surface-optics.js
  // =========================================================================
  // 4. SURFACE OPTICS & RECT CACHE (Zero getBoundingClientRect in pointermove!)
  // =========================================================================
  function resolveFilterMode(el, entry) {
    if (!entry.opticalBackdrop) return null;
    if (!isFeatureEnabled('optics')) return 'blur';
    if (state.mode === 'blur') return 'blur';
    if (state.mode === 'refract') return 'refract';
    // Primary glass surfaces stay permanently in dispersion when dispersion mode is active (zero hover filter-rebuild jank!)
    const isPrimary =
      entry.kind === 'composer' ||
      entry.kind === 'demo' ||
      entry.kind === 'menu' ||
      entry.kind === 'popover' ||
      entry.kind === 'toast';
    const isHot = isPrimary || el === state.activeSurface || entry.hovered;
    return isHot ? 'dispersion' : 'refract';
  }

  function refreshRect(el, entry) {
    const r = el.getBoundingClientRect();
    entry.rect = { left: r.left, top: r.top, width: r.width, height: r.height, cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5 };
    entry.rectDirty = false;
    return entry.rect;
  }

  function getUntransformedBox(el, fallbackRect) {
    const ow = el.offsetWidth;
    const oh = el.offsetHeight;
    if (ow > 0 && oh > 0) return { w: ow, h: oh };
    return { w: fallbackRect.width, h: fallbackRect.height };
  }

  function applySurfaceOptics(el, entry) {
    if (!el || !el.isConnected || state.destroyed) return;
    if (hasBrowserHoleRisk(el)) {
      el.setAttribute('data-ag-lg-off', '1');
      if (entry.canvas) entry.canvas.style.display = 'none';
      if (entry.skin) entry.skin.style.display = 'none';
      return;
    } else if (el.getAttribute('data-ag-lg-off') === '1') {
      el.removeAttribute('data-ag-lg-off');
      if (entry.canvas) entry.canvas.style.display = '';
      if (entry.skin) entry.skin.style.display = '';
    }

    const opticsOn = isFeatureEnabled('optics');
    if (entry.canvas) entry.canvas.style.display = opticsOn ? '' : 'none';

    const rect = refreshRect(el, entry);
    if (rect.width < 18 || rect.height < 18) return;
    const box = getUntransformedBox(el, rect);
    if (box.w < 18 || box.h < 18) return;

    const dark = isDarkTheme();
    const theme = dark ? 'dark' : 'light';
    if (entry.theme !== theme) {
      entry.theme = theme;
      el.setAttribute('data-ag-lg-theme', theme);
      entry.shellDirty = true;
    }

    const cs = getComputedStyle(el);
    const radius = parseFloat(cs.borderTopLeftRadius) || (entry.kind === 'btn' ? box.h * 0.5 : 14);
    const bevel = clamp(Math.min(box.w, box.h) * state.bevelRatio, entry.kind === 'btn' ? 5 : 10, state.maxBevelPx);
    if (
      Math.abs(entry.w - box.w) > 0.5 ||
      Math.abs(entry.h - box.h) > 0.5 ||
      Math.abs(entry.radius - radius) > 0.5 ||
      Math.abs(entry.bevel - bevel) > 0.5
    ) {
      entry.w = box.w;
      entry.h = box.h;
      entry.radius = radius;
      entry.bevel = bevel;
      entry.shellDirty = true;
    }

    if (!entry.opticalBackdrop) return;

    const fMode = resolveFilterMode(el, entry);
    if (fMode === 'blur') {
      if (entry.filterId !== 'css-blur') {
        el.style.setProperty('backdrop-filter', 'blur(18px) saturate(1.36)', 'important');
        el.style.setProperty('-webkit-backdrop-filter', 'blur(18px) saturate(1.36)', 'important');
        entry.filterId = 'css-blur';
      }
      return;
    }

    const isFloatingCard = entry.kind === 'menu' || entry.kind === 'popover' || entry.kind === 'toast';
    const themeOpt = fMode === 'dispersion'
      ? {
          dispersion: dark ? state.dispersion : state.lightDispersion,
          saturate: dark ? state.saturate : state.lightSaturate,
          frostPx: isFloatingCard ? 2.8 : state.dispPreSoftPx,
        }
      : isFloatingCard
        ? { frostPx: 2.8 }
        : null;
    const filterId = getOrCreateFilter(box.w, box.h, radius, fMode, themeOpt);
    if (entry.filterId !== filterId) {
      const val = `url(#${filterId})`;
      el.style.setProperty('backdrop-filter', val, 'important');
      el.style.setProperty('-webkit-backdrop-filter', val, 'important');
      entry.filterId = filterId;
    }
  }

// >>> MODULE: src/optics/render-loop.js
  // =========================================================================
  // 5. UNIFIED 0-rAF IDLE SPRING + DIRTY-ONLY WEBGL2 LOOP
  // =========================================================================
  function wakeLoop() {
    if (state.rafId || state.destroyed) return;
    state.lastFrameTs = performance.now();
    state.prevTickTs = 0;
    state.rafId = requestAnimationFrame(tickLoop);
    updateDemoDot(true);
  }

  function updateDemoDot(isHot) {
    if (!state.demoEl) return;
    const dot = state.demoEl.querySelector('.ag-lg-demo-dot');
    if (dot) dot.setAttribute('data-hot', isHot ? '1' : '0');
  }

  function tickLoop(now) {
    state.rafId = 0;
    if (state.destroyed) return;
    const tStart = performance.now();
    state.totalRafTicks += 1;
    const rawDtMs = now - state.lastFrameTs;
    if (state.prevTickTs > 0) {
      const consecutiveDt = now - state.prevTickTs;
      if (consecutiveDt >= 3.5 && consecutiveDt <= 35) {
        state.dtSamples.push(consecutiveDt);
        if (state.dtSamples.length > 19) state.dtSamples.shift();
        if (state.dtSamples.length >= 7) {
          const sortedDt = state.dtSamples.slice().sort((a, b) => a - b);
          const medMs = sortedDt[Math.floor(sortedDt.length * 0.5)];
          if (medMs > 0) state.estHz = Math.round(1000 / medMs);
        }
      }
    }
    state.prevTickTs = now;
    const dt = Math.min(1 / 30, Math.max(0.001, rawDtMs / 1000));
    state.lastFrameTs = now;

    const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
    const dark = isDarkTheme();
    const stillMotion = state.reducedMotion;
    const shellMinIntervalMs = (state.shellPacing === 'auto' && state.estHz >= 115) ? 13.8 : 0;
    let anyMoving = false;
    if (state.hzResampleFrames > 0) {
      state.hzResampleFrames -= 1;
      anyMoving = true;
    }
    let blitsThisFrame = 0;
    const MAX_BLITS_PER_FRAME = 2;
    const pendingDraws = [];

    // 1. Step all surfaces (all springs & CSS transforms run at full native 75Hz/144Hz!)
    for (const [el, entry] of state.surfaces.entries()) {
      if (!el.isConnected) {
        entry.pressed = false;
        entry.keyPressed = false;
        continue;
      }
      if (el.getAttribute('data-ag-lg-off') === '1') continue;
      if (entry.rectDirty || !entry.rect) refreshRect(el, entry);
      if (entry.w < 18 || entry.h < 18) continue;

      const frozenByIme = entry.kind === 'composer' && state.imeComposing;
      // Electron Windows -webkit-app-region:drag guard: self-heal stuck hover when pointer enters drag strip
      if (entry.hovered && !entry.pressed && entry.kind === 'btn' && (!state.pointer.active || !el.matches(':hover'))) {
        entry.hovered = false;
        entry.targetMagX = 0;
        entry.targetMagY = 0;
        if (state.activeSurface === el) state.activeSurface = null;
      }
      const isPressed = Boolean(entry.pressed || entry.keyPressed);

      // Compute cursor proximity presence (focus live tracking on hovered/near surfaces; keep distant ones quiet)
      let targetPresence = 0;
      const R = clamp(entry.h * 1.15, 52, 185);
      if (!frozenByIme && state.pointer.active) {
        const lx = state.pointer.x - entry.rect.cx;
        const ly = state.pointer.y - entry.rect.cy;
        const cDist = roundedBoxSdf(lx, ly, entry.w * 0.5, entry.h * 0.5, entry.radius);
        const maxReach = entry.hovered ? R * 2.5 : R * 1.45;
        if (cDist < maxReach) {
          targetPresence = entry.hovered ? 1.0 : (1 - smoothstep(R * 0.55, maxReach, cDist));
          entry.targetCursorX = lx;
          entry.targetCursorY = ly;
        }
      }
      entry.targetPresence = targetPresence;

      // Smooth cursor position & presence
      if (!frozenByIme) {
        let pMoving = false;
        let cMoving = false;
        if (stillMotion) {
          entry.presence.x = entry.targetPresence; entry.presence.v = 0;
          entry.cursorX.x = entry.targetCursorX; entry.cursorX.v = 0;
          entry.cursorY.x = entry.targetCursorY; entry.cursorY.v = 0;
        } else {
          pMoving = stepSpring(entry.presence, entry.targetPresence, dt, 18, 0.999);
          if (entry.presence.x > 0.002 || entry.targetPresence > 0.002) {
            const cxM = stepSpring(entry.cursorX, entry.targetCursorX, dt, SPRINGS.cursor.w, SPRINGS.cursor.z);
            const cyM = stepSpring(entry.cursorY, entry.targetCursorY, dt, SPRINGS.cursor.w, SPRINGS.cursor.z);
            cMoving = cxM || cyM;
          }
        }
        if (pMoving || cMoving) anyMoving = true;
      }

      // Press-anchored LIGHT (bilalgursen/liquid-glass LIGHT constants)
      const lightTarget = isPressed ? 1.0 : 0.0;
      const lightSp = isPressed ? SPRINGS.lightRise : SPRINGS.lightFade;
      let lightMoving = false;
      if (stillMotion) {
        entry.lightGlow.x = lightTarget; entry.lightGlow.v = 0;
      } else {
        lightMoving = stepSpring(entry.lightGlow, lightTarget, dt, lightSp.w, lightSp.z);
      }
      if (lightMoving) anyMoving = true;

      // Out-of-phase wobbly HOVER_X / HOVER_Y + glisse equal-pixel press grow (1 + 6/max(w,h)) on outer skin
      if (entry.allowSwell && entry.skin) {
        const isSelectedRow = el.getAttribute('data-selected') === 'true' && el.getAttribute('data-testid') !== 'conversation-row-sidebar';
        const skinTargetOp = (entry.hovered || isPressed) ? 1 : (isSelectedRow ? 0.68 : 0);
        let movingBtn = false;
        if (stillMotion) {
          const hT = entry.hovered ? 1 : 0;
          const pT = isPressed ? 1 : 0;
          const oT = skinTargetOp;
          if (entry.hoverX.x !== hT || entry.pressSp.x !== pT || entry.skinOp.x !== oT) {
            entry.hoverX.x = entry.hoverY.x = hT; entry.hoverX.v = entry.hoverY.v = 0;
            entry.pressSp.x = pT; entry.pressSp.v = 0;
            entry.skinOp.x = oT; entry.skinOp.v = 0;
            entry.magX.x = entry.magY.x = 0; entry.magX.v = entry.magY.v = 0;
            movingBtn = true;
          }
        } else {
          const hxM = stepSpring(entry.hoverX, entry.hovered ? 1 : 0, dt, SPRINGS.hoverX.w, SPRINGS.hoverX.z);
          const hyM = stepSpring(entry.hoverY, entry.hovered ? 1 : 0, dt, SPRINGS.hoverY.w, SPRINGS.hoverY.z);
          const prM = stepSpring(entry.pressSp, isPressed ? 1 : 0, dt, SPRINGS.press.w, SPRINGS.press.z);
          const opM = stepSpring(entry.skinOp, skinTargetOp, dt, 24, 0.88);
          const mxM = stepSpring(entry.magX, entry.targetMagX, dt, 24, 0.80);
          const myM = stepSpring(entry.magY, entry.targetMagY, dt, 24, 0.80);
          movingBtn = hxM || hyM || prM || opM || mxM || myM;
          if (movingBtn) anyMoving = true;
        }
        if (movingBtn) {
          const isWide = entry.w > 72;
          // glisse press.ts equal-pixel grow (<=6px on longer side), kept strictly on decorative .ag-lg-skin
          const pressGrow = clamp(6 / Math.max(entry.w, entry.h, 24), 0.018, 0.14);
          const sx = isWide
            ? (1 + entry.hoverX.x * 0.018 + entry.pressSp.x * pressGrow)
            : (1 + entry.hoverX.x * 0.068 + entry.pressSp.x * pressGrow);
          const sy = isWide
            ? (1 + entry.hoverY.x * 0.062 + entry.pressSp.x * (pressGrow * 0.92))
            : (1 + entry.hoverY.x * 0.088 + entry.pressSp.x * (pressGrow * 0.85));
          entry.skin.style.transform = `translate3d(${entry.magX.x.toFixed(2)}px, ${entry.magY.x.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
          entry.skin.style.opacity = clamp(entry.skinOp.x, 0, 1).toFixed(3);
        }
      }

      // Self-owned Probe Capsule: gentle hover/press swell + area-preserving PULL gel stretch!
      if (entry.kind === 'demo') {
        const hxM = stillMotion ? false : stepSpring(entry.hoverX, entry.hovered ? 1 : 0, dt, SPRINGS.hoverX.w, SPRINGS.hoverX.z);
        const hyM = stillMotion ? false : stepSpring(entry.hoverY, entry.hovered ? 1 : 0, dt, SPRINGS.hoverY.w, SPRINGS.hoverY.z);
        const prM = stillMotion ? false : stepSpring(entry.pressSp, isPressed ? 1 : 0, dt, SPRINGS.press.w, SPRINGS.press.z);
        const gxM = stillMotion ? false : stepSpring(entry.gelX, entry.targetGelX, dt, SPRINGS.pullRelease.w, SPRINGS.pullRelease.z);
        const gyM = stillMotion ? false : stepSpring(entry.gelY, entry.targetGelY, dt, SPRINGS.pullRelease.w, SPRINGS.pullRelease.z);
        if (hxM || hyM || prM || gxM || gyM) {
          anyMoving = true;
          const baseSx = 1 + entry.hoverX.x * 0.012 + entry.pressSp.x * 0.016;
          const baseSy = 1 + entry.hoverY.x * 0.016 + entry.pressSp.x * 0.012;
          // Strictly area-preserving stretch along velocity/pull (sx*sy = 1)
          const kx = clamp(Math.abs(entry.gelX.x), 0, 0.10);
          const ky = clamp(Math.abs(entry.gelY.x), 0, 0.10);
          const norm = Math.sqrt((1 + kx) * (1 + ky));
          const sx = (baseSx * (1 + kx)) / norm;
          const sy = (baseSy * (1 + ky)) / norm;
          el.style.transform = (Math.abs(sx - 1) < 5e-4 && Math.abs(sy - 1) < 5e-4)
            ? ''
            : `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        }
      }

      // Determine whether WebGL2 optical shell needs a redraw (half-degree aim + distance deadzone + 144Hz pacing!)
      const strength = entry.opticalBackdrop ? 1.0 : clamp(entry.skinOp.x, 0, 1);
      const maxLightStrength = entry.kind === 'composer'
        ? (dark ? 0.085 : 0.14)
        : entry.kind === 'btn'
          ? (dark ? 0.24 : 0.34)
          : (dark ? 0.20 : 0.30);
      const lightW = clamp(entry.lightGlow.x, 0, 1) * maxLightStrength;
      const lightR = clamp(0.9 * Math.max(entry.w, entry.h), 36, 180);

      const cDistFromCenter = Math.hypot(entry.cursorX.x, entry.cursorY.x);
      const aimKey = cDistFromCenter > 2
        ? Math.round(Math.atan2(entry.cursorY.x, entry.cursorX.x) * (360 / Math.PI))
        : entry.drawnAimKey;
      const posThreshold = Math.max(1.5, 0.018 * R);
      const cursorMoved = Math.hypot(entry.cursorX.x - entry.drawnCursorX, entry.cursorY.x - entry.drawnCursorY) >= posThreshold;
      const aimChanged = cDistFromCenter > 4 && aimKey !== entry.drawnAimKey;
      const cursorChanged =
        (entry.presence.x > 0.005 || entry.drawnPresence > 0.005) &&
        (cursorMoved || aimChanged);
      const needsDraw =
        entry.shellDirty ||
        cursorChanged ||
        Math.abs(entry.presence.x - entry.drawnPresence) >= 0.010 ||
        Math.abs(lightW - entry.drawnLightW) >= 0.005 ||
        Math.abs(strength - entry.drawnStrength) >= 0.008;

      if (isFeatureEnabled('optics') && needsDraw && entry.canvas && entry.ctx && strength > 0.002) {
        const elapsedSinceDraw = now - (entry.lastShellDrawTs || 0);
        const pacingReady = entry.shellDirty || shellMinIntervalMs <= 0 || elapsedSinceDraw >= shellMinIntervalMs || !anyMoving;
        if (pacingReady) {
          const priority = (isPressed ? 4 : 0) + (entry.hovered ? 2 : 0) + (entry.shellDirty ? 1 : 0);
          pendingDraws.push({ entry, priority, aimKey, lightR, lightW, strength });
        } else {
          // Wait for next paced shell window (will flush cleanly when elapsed or right before idle)
          anyMoving = true;
        }
      }
    }

    if (pendingDraws.length > 1) pendingDraws.sort((a, b) => b.priority - a.priority);
    for (const item of pendingDraws) {
      if (blitsThisFrame < MAX_BLITS_PER_FRAME) {
        blitsThisFrame += 1;
        const { entry, aimKey, lightR, lightW, strength } = item;
        const isHotVel = entry.hovered && entry.presence.x > 0.05;
        const rawVx = isHotVel ? clamp(entry.cursorX.v / 900, -1, 1) : 0;
        const rawVy = isHotVel ? clamp(entry.cursorY.v / 900, -1, 1) : 0;
        const velX = Math.abs(rawVx) < 0.04 ? 0 : rawVx;
        const velY = Math.abs(rawVy) < 0.04 ? 0 : rawVy;
        renderOpticalShell(entry.canvas, entry.ctx, {
          w: entry.w,
          h: entry.h,
          dpr,
          radius: entry.radius,
          bevel: entry.bevel,
          dark,
          cursorX: entry.cursorX.x,
          cursorY: entry.cursorY.x,
          presence: clamp(entry.presence.x, 0, 1),
          lightX: entry.lightX,
          lightY: entry.lightY,
          lightR,
          lightW,
          strength,
          frost: 0,
          rimWidth: entry.kind === 'btn' ? 0.92 : 1.0,
          velX,
          velY,
        });
        entry.shellDirty = false;
        entry.drawnCursorX = entry.cursorX.x;
        entry.drawnCursorY = entry.cursorY.x;
        entry.drawnAimKey = aimKey;
        entry.drawnPresence = entry.presence.x;
        entry.drawnLightW = lightW;
        entry.drawnStrength = strength;
        entry.lastShellDrawTs = now;
      } else {
        anyMoving = true;
      }
    }

    // 2. Step Travel-Lens Segmented Slider (frosted at rest -> +12%W/+35%H crystal lens in motion!)
    const sl = state.slider;
    if (sl && sl.thumb && sl.thumb.isConnected) {
      const sp = sl.dragging ? SPRINGS.drag : SPRINGS.slide;
      const posMoving = stepSpring(sl.pos, sl.targetPos, dt, sp.w, sp.z);
      const activeMotion = sl.dragging || Math.abs(sl.pos.x - sl.targetPos) > 0.025 || Math.abs(sl.pos.v) > 0.12;
      const clearTarget = activeMotion ? 1.0 : 0.0;
      const clSp = activeMotion ? SPRINGS.clearRise : SPRINGS.clearFade;
      const clMoving = stepSpring(sl.clear, clearTarget, dt, clSp.w, clSp.z);

      if (posMoving || clMoving || sl.needsPaint) {
        sl.needsPaint = false;
        const slotW = sl.slotW || 88.6;
        const tx = sl.pos.x * slotW;
        const velPx = sl.pos.v * slotW;
        const speed = Math.abs(velPx);
        const c = clamp(sl.clear.x, -0.04, 1.16);
        // bilalgursen/liquid-glass GlassLens: TRAVEL_W = +12%, TRAVEL_H = +35%, plus velocity stretch
        const velStretch = 1 + Math.min(0.15, speed / 2400);
        const sx = (1 + 0.12 * c) * velStretch;
        const sy = (1 + 0.35 * c) / Math.sqrt(velStretch);
        sl.thumb.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;

        // Redraw thumb's own WebGL2 optical shell with live frost -> crystal clear transition & velocity specular sweep!
        if (sl.canvas && sl.ctx) {
          const frost = clamp(1 - c, 0, 1);
          const dynCursorX = sl.dragging ? sl.cursorX : clamp(velPx * 0.045, -slotW * 0.42, slotW * 0.42);
          const dynCursorY = sl.dragging ? sl.cursorY : -6;
          if (Math.abs(frost - sl.drawnFrost) >= 0.008 || sl.shellDirty || (!sl.dragging && speed > 18)) {
            renderOpticalShell(sl.canvas, sl.ctx, {
              w: slotW,
              h: 30,
              dpr,
              radius: 15,
              bevel: 11,
              dark,
              cursorX: dynCursorX,
              cursorY: dynCursorY,
              presence: activeMotion ? 0.95 : 0.32,
              lightX: sl.dragging ? sl.cursorX : 0,
              lightY: sl.dragging ? sl.cursorY : 0,
              lightR: 58,
              lightW: sl.dragging ? (dark ? 0.22 : 0.32) : (activeMotion ? (dark ? 0.08 : 0.14) : 0),
              strength: 1.0,
              frost,
              rimWidth: 1.08,
            });
            sl.drawnFrost = frost;
            sl.shellDirty = false;
          }
        }
        if (posMoving || clMoving) anyMoving = true;
      }
    }

    const scriptMs = performance.now() - tStart;
    if (state.benchCapture) state.benchCapture.scriptMs.push(scriptMs);

    if (anyMoving) {
      state.rafId = requestAnimationFrame(tickLoop);
    } else {
      state.prevTickTs = 0;
      updateDemoDot(false);
    }
  }

// >>> MODULE: src/features/surfaces.js
  // =========================================================================
  // 6. ATTACH / DETACH SURFACES & HOST SURFACE DISCOVERY
  // =========================================================================
  function attachSurface(el, kind, opts = {}) {
    if (!el || !el.isConnected || state.surfaces.has(el)) return;
    if (hasBrowserHoleRisk(el)) return;
    if (el.isContentEditable || el.getAttribute('contenteditable') === 'true') return;

    const opticalBackdrop = opts.opticalBackdrop !== false;
    const allowSwell = Boolean(opts.allowSwell);

    const cs = getComputedStyle(el);
    const prevPos = el.style.getPropertyValue('position');
    const prevPosPrio = el.style.getPropertyPriority('position');
    const prevBackdrop = el.style.getPropertyValue('backdrop-filter');
    const prevBackdropPrio = el.style.getPropertyPriority('backdrop-filter');
    const prevWebkit = el.style.getPropertyValue('-webkit-backdrop-filter');
    const prevWebkitPrio = el.style.getPropertyPriority('-webkit-backdrop-filter');

    if (cs.position === 'static') el.style.setProperty('position', 'relative', 'important');

    el.setAttribute('data-ag-lg', '1');
    el.setAttribute('data-ag-lg-kind', kind);
    el.setAttribute('data-ag-lg-opt', opticalBackdrop ? '1' : '0');

    const canvas = document.createElement('canvas');
    canvas.className = 'ag-lg-cv';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d', { willReadFrequently: false });

    let skin = null;
    if (allowSwell && !opticalBackdrop) {
      skin = document.createElement('div');
      skin.className = 'ag-lg-skin';
      skin.setAttribute('aria-hidden', 'true');
      skin.appendChild(canvas);
      el.insertBefore(skin, el.firstChild);
    } else {
      el.appendChild(canvas);
    }

    // 210ms 3-keyframe liquid overshoot unfold on menus & popovers (ONLY inner element, never positioning wrapper)
    if (
      (kind === 'menu' || kind === 'popover') &&
      !el.hasAttribute('data-radix-popper-content-wrapper') &&
      !el.hasAttribute('data-side') &&
      typeof el.animate === 'function' &&
      !(typeof el.getAnimations === 'function' && el.getAnimations().length > 0)
    ) {
      try {
        const side = el.closest?.('[data-side]')?.getAttribute('data-side') || '';
        const origin = side === 'top'
          ? 'center bottom'
          : side === 'bottom'
            ? 'center top'
            : side === 'left'
              ? 'right center'
              : side === 'right'
                ? 'left center'
                : 'center top';
        const anim = el.animate(
          [
            { opacity: 0.55, transform: 'scale(0.955, 0.90)', transformOrigin: origin },
            { opacity: 1, transform: 'scale(1.012, 1.018)', transformOrigin: origin, offset: 0.68 },
            { opacity: 1, transform: 'scale(1, 1)', transformOrigin: origin },
          ],
          { duration: 210, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        state.activeWaapis.add(anim);
        anim.onfinish = anim.oncancel = () => state.activeWaapis.delete(anim);
      } catch {}
    }

    const entry = {
      kind,
      opticalBackdrop,
      allowSwell,
      skin,
      canvas,
      ctx,
      w: 0,
      h: 0,
      radius: 14,
      bevel: 18,
      theme: '',
      filterId: '',
      rect: null,
      rectDirty: true,
      prevPos,
      prevPosPrio,
      prevBackdrop,
      prevBackdropPrio,
      prevWebkit,
      prevWebkitPrio,
      hovered: false,
      pressed: false,
      keyPressed: false,
      keyTimer: 0,
      cursorX: { x: 0, v: 0 },
      cursorY: { x: 0, v: 0 },
      targetCursorX: 0,
      targetCursorY: 0,
      presence: { x: 0, v: 0 },
      targetPresence: 0,
      lightGlow: { x: 0, v: 0 },
      lightX: 0,
      lightY: 0,
      hoverX: { x: 0, v: 0 },
      hoverY: { x: 0, v: 0 },
      pressSp: { x: 0, v: 0 },
      skinOp: { x: 0, v: 0 },
      magX: { x: 0, v: 0 },
      magY: { x: 0, v: 0 },
      targetMagX: 0,
      targetMagY: 0,
      gelX: { x: 0, v: 0 },
      gelY: { x: 0, v: 0 },
      targetGelX: 0,
      targetGelY: 0,
      shellDirty: true,
      drawnCursorX: 9999,
      drawnCursorY: 9999,
      drawnAimKey: 9999,
      drawnPresence: -1,
      drawnLightW: -1,
      drawnStrength: -1,
      lastShellDrawTs: 0,
      ro: null,
      resizeTimer: 0,
      listeners: [],
    };

    const onEnter = (e) => {
      if (state.destroyed) return;
      entry.hovered = true;
      refreshRect(el, entry);
      state.activeSurface = el;
      const lx = e.clientX - entry.rect.cx;
      const ly = e.clientY - entry.rect.cy;
      entry.cursorX.x = entry.targetCursorX = lx;
      entry.cursorY.x = entry.targetCursorY = ly;
      applySurfaceOptics(el, entry);
      wakeLoop();
    };

    const onMove = (e) => {
      if (state.destroyed || !entry.hovered) return;
      if (entry.kind === 'composer' && state.imeComposing) return;
      if (!entry.rect) refreshRect(el, entry);
      const lx = e.clientX - entry.rect.cx;
      const ly = e.clientY - entry.rect.cy;
      entry.targetCursorX = lx;
      entry.targetCursorY = ly;
      if (entry.allowSwell && entry.skin) {
        const nx = entry.w > 1 ? lx / (entry.w * 0.5) : 0;
        const ny = entry.h > 1 ? ly / (entry.h * 0.5) : 0;
        const maxMag = entry.w > 72 ? 1.6 : 2.4;
        entry.targetMagX = clamp(nx * maxMag, -maxMag, maxMag);
        entry.targetMagY = clamp(ny * maxMag, -maxMag, maxMag);
      }
      wakeLoop();
    };

    const onLeave = () => {
      if (state.destroyed) return;
      entry.hovered = false;
      entry.pressed = false;
      if (state.activeSurface === el) state.activeSurface = null;
      entry.targetMagX = 0;
      entry.targetMagY = 0;
      applySurfaceOptics(el, entry);
      wakeLoop();
    };

    const onDown = (e) => {
      if (state.destroyed || e.button !== 0) return;
      if (kind === 'demo' && e.target.closest?.('.ag-lg-seg, .ag-lg-demo-close')) return;
      if (!entry.rect) refreshRect(el, entry);
      entry.pressed = true;
      entry.lightX = e.clientX - entry.rect.cx;
      entry.lightY = e.clientY - entry.rect.cy;
      if (entry.allowSwell) {
        entry.hoverX.v += 0.85;
        entry.hoverY.v -= 0.55;
      }
      wakeLoop();
    };

    const onUp = () => {
      if (state.destroyed || !entry.pressed) return;
      entry.pressed = false;
      if (entry.allowSwell) {
        entry.pressSp.v -= 1.2;
      }
      wakeLoop();
    };

    const addL = (tgt, ev, fn, o) => {
      tgt.addEventListener(ev, fn, o);
      entry.listeners.push(() => tgt.removeEventListener(ev, fn, o));
    };
    addL(el, 'pointerenter', onEnter, { passive: true });
    addL(el, 'pointermove', onMove, { passive: true });
    addL(el, 'pointerleave', onLeave, { passive: true });
    addL(el, 'pointerdown', onDown, { passive: true });
    addL(el, 'dragstart', onUp, { passive: true });
    addL(el, 'contextmenu', onUp, { passive: true });
    addL(window, 'pointerup', onUp, { passive: true });
    addL(window, 'pointercancel', onUp, { passive: true });
    addL(window, 'blur', onUp, { passive: true });

    const ro = new ResizeObserver(() => {
      if (state.destroyed) return;
      clearTimeout(entry.resizeTimer);
      entry.resizeTimer = setTimeout(() => {
        entry.rectDirty = true;
        applySurfaceOptics(el, entry);
        if (entry.kind === 'composer' && hudState.enabled) positionTelemetryHud();
        wakeLoop();
      }, 60);
    });
    ro.observe(el);
    entry.ro = ro;

    state.surfaces.set(el, entry);
    applySurfaceOptics(el, entry);
    wakeLoop();
  }

  function detachSurface(el) {
    const entry = state.surfaces.get(el);
    if (!entry) return;
    clearTimeout(entry.resizeTimer);
    for (const off of entry.listeners) { try { off(); } catch {} }
    try { entry.ro?.disconnect(); } catch {}
    try { entry.skin?.remove(); } catch {}
    try { entry.canvas?.remove(); } catch {}
    try {
      el.removeAttribute('data-ag-lg');
      el.removeAttribute('data-ag-lg-kind');
      el.removeAttribute('data-ag-lg-opt');
      el.removeAttribute('data-ag-lg-theme');
      el.removeAttribute('data-ag-lg-off');
      if (entry.kind === 'demo') el.style.transform = '';
      if (entry.prevPos) el.style.setProperty('position', entry.prevPos, entry.prevPosPrio);
      else el.style.removeProperty('position');
      if (entry.prevBackdrop) el.style.setProperty('backdrop-filter', entry.prevBackdrop, entry.prevBackdropPrio);
      else el.style.removeProperty('backdrop-filter');
      if (entry.prevWebkit) el.style.setProperty('-webkit-backdrop-filter', entry.prevWebkit, entry.prevWebkitPrio);
      else el.style.removeProperty('-webkit-backdrop-filter');
    } catch {}
    if (state.activeSurface === el) state.activeSurface = null;
    state.surfaces.delete(el);
  }

  function isElVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.hasAttribute('data-closed') || el.closest?.('[data-closed]')) return false;
    if (el.getAttribute('data-closing') === '1' || el.closest?.('[data-closing="1"]')) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    // Fast-path geometry check before getComputedStyle to avoid style-recalc overhead on offscreen nodes
    const r = el.getBoundingClientRect();
    if (r.width < 16 || r.height < 16) return false;
    if (r.right <= -40 || r.bottom <= -40 || r.left >= window.innerWidth + 40 || r.top >= window.innerHeight + 40) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    return true;
  }

  function findTargetCandidates() {
    const optical = [];
    const lightButtons = [];
    const seen = new Set();
    const pushOptical = (el, kind, opts) => {
      if (!el || seen.has(el) || !isElVisible(el)) return;
      if (el.isContentEditable || el.getAttribute('contenteditable') === 'true') return;
      const isDetachedNested =
        (kind === 'menu' || kind === 'popover') &&
        (el.hasAttribute('data-nested') || el.closest?.('[data-nested]') === el);
      if (!isDetachedNested) {
        for (const existing of optical) {
          if (existing.el.contains(el) || el.contains(existing.el)) return;
        }
      }
      seen.add(el);
      optical.push({ el, kind, opts });
    };
    const pushBtn = (btn) => {
      if (!btn || lightButtons.length >= 120 || seen.has(btn)) return;
      if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
      if (!isElVisible(btn)) return;
      const br = btn.getBoundingClientRect();
      const maxW = btn.id === HUD_PILL_ID ? 380 : 320;
      if (br.width >= 18 && br.height >= 18 && br.width <= maxW && br.height <= 52) {
        seen.add(btn);
        lightButtons.push({ el: btn, kind: 'btn', opts: { opticalBackdrop: false, allowSwell: true } });
      }
    };

    if (isFeatureEnabled('surfaces')) {
      // 1. Native Composer Card + Toolbar Buttons
      const composerBox = document.querySelector('[data-testid="agent-input-box"]');
      if (composerBox) {
        const innerCard = composerBox.querySelector('.surface-composer-card') || composerBox;
        const r = innerCard.getBoundingClientRect();
        if (r.width >= 200 && r.height >= 44) {
          seen.add(composerBox);
          if (innerCard !== composerBox) seen.add(innerCard);
          optical.push({ el: innerCard, kind: 'composer', opts: { opticalBackdrop: true, allowSwell: false } });
        }
        for (const btn of composerBox.querySelectorAll('button')) pushBtn(btn);
      }

      // 2. Native Context Menus, Model Selector Dropdowns & Nested Submenus
      const menuSelectors = [
        '.ag-lg-ctx-menu',
        '[data-base-ui-portal] [role="menu"]',
        '[data-base-ui-portal] [role="listbox"]',
        '[data-radix-popper-content-wrapper] [role="menu"]',
        '[data-radix-popper-content-wrapper] [role="listbox"]',
        '[role="menu"][data-nested]',
        '[role="menu"]',
        '[role="listbox"]',
      ];
      for (const sel of menuSelectors) {
        for (const n of document.querySelectorAll(sel)) {
          if (seen.has(n)) continue;
          const w = n.offsetWidth || n.getBoundingClientRect().width;
          const h = n.offsetHeight || n.getBoundingClientRect().height;
          if (w >= 80 && h >= 32 && w <= 640 && h <= 680) {
            pushOptical(n, 'menu', { opticalBackdrop: true, allowSwell: false });
          }
        }
      }

      // 3. Native Floating Scroll-to-Top & Scroll-to-Bottom Pills (only attached when visible, opacity >= 0.05)
      const nativePillSel = 'button[aria-label="滚动到底部"], button[aria-label="滚动到顶部"], button[aria-label*="Scroll to bottom" i], button[aria-label*="Scroll to top" i]';
      for (const p of document.querySelectorAll(nativePillSel)) {
        if (seen.has(p)) continue;
        const r = p.getBoundingClientRect();
        if (r.width >= 26 && r.height >= 26 && r.width <= 420 && r.height <= 420) {
          pushOptical(p, 'pill', { opticalBackdrop: true, allowSwell: false });
        }
      }

      // 4. Native Floating Overlays, Command Palette / Quick Pick & Popover Cards
      const popoverSelectors = [
        '.agy-overlay.surface-glass',
        '.agy-fastpick',
        '.quick-input-widget',
        '[data-base-ui-portal] [role="dialog"]',
        '[data-base-ui-portal] > div[data-side]:not([data-closed]) > div',
        '[data-radix-popper-content-wrapper] [role="dialog"]',
        '[data-radix-popper-content-wrapper] > div',
        '[role="alertdialog"]',
      ];
      for (const sel of popoverSelectors) {
        for (const n of document.querySelectorAll(sel)) {
          if (seen.has(n)) continue;
          const r = n.getBoundingClientRect();
          if (r.width >= 110 && r.height >= 40 && r.width <= 680 && r.height <= 620) {
            pushOptical(n, 'popover', { opticalBackdrop: true, allowSwell: false });
          }
        }
      }

      // 5. Toast Notifications
      const toastSelectors = [
        '.toast-viewport [role="status"]',
        '.toast-viewport [role="alert"]',
        '.toast-viewport > div > *',
        '[data-sonner-toast]',
      ];
      for (const sel of toastSelectors) {
        for (const n of document.querySelectorAll(sel)) {
          if (seen.has(n)) continue;
          const r = n.getBoundingClientRect();
          if (r.width >= 140 && r.height >= 28 && r.width <= 460 && r.height <= 160) {
            pushOptical(n, 'toast', { opticalBackdrop: true, allowSwell: false });
          }
        }
      }

      // 6. Floating Code Block Action Headers (capped to 2 visible in viewport)
      let codeBars = 0;
      for (const n of document.querySelectorAll('.agy-code-block-header, [data-testid="code-block-header"]')) {
        if (codeBars >= 2 || seen.has(n)) continue;
        const r = n.getBoundingClientRect();
        if (r.width >= 120 && r.height >= 24 && r.height <= 52) {
          pushOptical(n, 'codebar', { opticalBackdrop: true, allowSwell: false });
          codeBars += 1;
        }
      }

      // 7. Lightweight Outer-Skin Droplet Buttons: Sidebar Nav Pills, Conversation Rows, Titlebar, Aux Panel & Code Buttons
      for (const navBtn of document.querySelectorAll(
        '.bg-sidebar a[data-testid], .bg-sidebar button[data-testid], .bg-sidebar [data-testid="conversation-row-sidebar"], .bg-sidebar button, .bg-sidebar a[aria-label]'
      )) {
        if (lightButtons.length >= 120) break;
        if (navBtn.tagName === 'BUTTON' && navBtn.closest('[data-testid="conversation-row-sidebar"]')) continue;
        pushBtn(navBtn);
      }
      for (const tbBtn of document.querySelectorAll(
        'header button[data-testid], [data-testid="app-logo-menu-trigger"], [data-testid="sidebar-toggle"], [data-testid="sidebar-search-button"], [data-testid="breadcrumb-segment"], [data-testid="titlebar-more-actions"], [data-testid="toggle-overview-panel"], [data-testid="toggle-aux-sidebar"], button[aria-label="Go Back"], button[aria-label="Go Forward"]'
      )) {
        if (lightButtons.length >= 120) break;
        pushBtn(tbBtn);
      }
      for (const auxBtn of document.querySelectorAll(
        '[data-testid="overview-panel-host"] [role="tab"], [data-side-panel-body] button, [data-side-panel-body] [role="tab"]'
      )) {
        if (lightButtons.length >= 120) break;
        if (auxBtn.closest('[data-testid="conversation-view"]')) continue;
        pushBtn(auxBtn);
      }
      for (const codeBtn of document.querySelectorAll('pre button, .agy-code-block-header button')) {
        if (lightButtons.length >= 120) break;
        pushBtn(codeBtn);
      }
    } else {
      // Even when host surfaces are disabled, keep self-owned liquid context menu styled when open
      for (const n of document.querySelectorAll('.ag-lg-ctx-menu')) {
        pushOptical(n, 'menu', { opticalBackdrop: true, allowSwell: false });
      }
    }

    // 8. Self-Owned Control Panel Capsule + Floating Telemetry HUD Card
    if (state.demoEl && state.demoEl.isConnected) {
      pushOptical(state.demoEl, 'demo', { opticalBackdrop: true, allowSwell: false });
    }
    if (hudState.cardEl && hudState.cardEl.isConnected && hudState.expanded) {
      pushOptical(hudState.cardEl, 'popover', { opticalBackdrop: true, allowSwell: false });
    }

    return [...optical.slice(0, 12), ...lightButtons.slice(0, 120)];
  }

  function scanAndSync() {
    if (state.destroyed || !state.enabled) return;
    const candidates = findTargetCandidates();
    const wanted = new Set(candidates.map((c) => c.el));
    let changed = false;
    for (const el of [...state.surfaces.keys()]) {
      if (!el.isConnected || !wanted.has(el)) {
        detachSurface(el);
        changed = true;
      }
    }
    for (const { el, kind, opts } of candidates) {
      if (!state.surfaces.has(el)) {
        attachSurface(el, kind, opts);
        changed = true;
      } else {
        const entry = state.surfaces.get(el);
        const wasDirty = entry.shellDirty;
        applySurfaceOptics(el, entry);
        if (!wasDirty && entry.shellDirty) changed = true;
      }
    }
    syncBrowserHoleAttr();
    syncSidebarCapsule();
    if (hudState.enabled && (!hudState.pillEl?.isConnected || hudState.pillEl?.style.display === 'none')) {
      positionTelemetryHud();
    }
    updateDemoMeta();
    if (changed) wakeLoop();
  }

  function setHtmlAttrIfChanged(attr, val) {
    const de = document.documentElement;
    if (val === null || val === undefined || val === '') {
      if (de.hasAttribute(attr)) de.removeAttribute(attr);
    } else if (de.getAttribute(attr) !== val) {
      de.setAttribute(attr, val);
    }
  }

  function syncBrowserHoleAttr() {
    if (state.destroyed) return;
    const hasHoles = document.querySelectorAll('[data-has-browser-hole="true"]').length > 0;
    state.holeActive = hasHoles;
    setHtmlAttrIfChanged('data-ag-lg-hole', hasHoles ? '1' : null);
  }

  function syncAccentTheme() {
    if (state.destroyed) return;
    const theme = isDarkTheme() ? 'dark' : 'light';
    const activeAccent = getActiveAccentKey();
    setHtmlAttrIfChanged('data-ag-lg-theme', theme);
    setHtmlAttrIfChanged('data-ag-lg-surfaces', isFeatureEnabled('surfaces') ? '1' : null);
    setHtmlAttrIfChanged('data-ag-lg-accent', activeAccent !== 'off' ? activeAccent : null);
  }

  // Pre-sampled damped spring easing (z=0.68, w=17) for compositor-thread ::before FLIP
  const CAPSULE_SPRING_EASING = 'linear(0, 0.014, 0.056, 0.125, 0.214, 0.318, 0.431, 0.546, 0.658, 0.761, 0.851, 0.925, 0.982, 1.022, 1.046, 1.055, 1.052, 1.041, 1.026, 1.012, 1.001, 0.995, 0.993, 0.995, 0.998, 1)';

  function syncSidebarCapsule() {
    if (state.destroyed || !isFeatureEnabled('surfaces')) {
      state.sidebarCapsule.lastEl = null;
      state.sidebarCapsule.lastRect = null;
      return;
    }
    const sel = document.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]');
    const cap = state.sidebarCapsule;
    if (!sel || !sel.isConnected) {
      cap.lastEl = null;
      cap.lastRect = null;
      return;
    }
    const nextRect = sel.getBoundingClientRect();
    if (nextRect.width < 20 || nextRect.height < 16) return;
    if (cap.lastEl === sel) {
      cap.lastRect = nextRect;
      return;
    }
    const prevEl = cap.lastEl;
    const prevRect = (prevEl && prevEl.isConnected) ? prevEl.getBoundingClientRect() : cap.lastRect;
    cap.lastEl = sel;
    cap.lastRect = nextRect;
    if (state.reducedMotion || typeof sel.animate !== 'function') return;

    const dy = prevRect ? (prevRect.top - nextRect.top) : 0;
    const dx = prevRect ? (prevRect.left - nextRect.left) : 0;
    const canSlide = Boolean(prevRect && Math.abs(dy) >= 4 && Math.abs(dy) <= 520 && Math.abs(dx) <= 48);
    try {
      if (canSlide) {
        const stretchY = clamp(1 + Math.abs(dy) / 360, 1.04, 1.24);
        const squashX = 1 / Math.sqrt(stretchY);
        const anim = sel.animate(
          [
            { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1, 1)` },
            { transform: `translate3d(${(dx * 0.45).toFixed(1)}px, ${(dy * 0.45).toFixed(1)}px, 0) scale(${squashX.toFixed(3)}, ${stretchY.toFixed(3)})`, offset: 0.36 },
            { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
          ],
          { pseudoElement: '::before', duration: 360, easing: CAPSULE_SPRING_EASING }
        );
        state.activeWaapis.add(anim);
        anim.onfinish = anim.oncancel = () => state.activeWaapis.delete(anim);
      } else if (prevEl) {
        const anim = sel.animate(
          [
            { opacity: 0.25, transform: 'scale(0.965)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { pseudoElement: '::before', duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        state.activeWaapis.add(anim);
        anim.onfinish = anim.oncancel = () => state.activeWaapis.delete(anim);
      }
    } catch {}
  }

  function syncStandaloneAmbient() {
    if (state.destroyed) return;
    syncBrowserHoleAttr();
    syncAccentTheme();
    const surfacesOn = isFeatureEnabled('surfaces');
    const shouldShow = surfacesOn && !state.holeActive && (state.ambientMode === 'on' || (state.ambientMode === 'auto' && !isPrismActive()));
    state.ambientActive = shouldShow;
    if (state.ambientEl) { try { state.ambientEl.remove(); } catch {} state.ambientEl = null; }
    try { document.getElementById(AMBIENT_ID)?.remove(); } catch {}
    if (!shouldShow) {
      setHtmlAttrIfChanged('data-ag-lg-ambient', null);
      return;
    }
    setHtmlAttrIfChanged('data-ag-lg-ambient', isDarkTheme() ? 'dark' : 'light');
  }

  function showToast(text, durationMs = 1350) {
    if (state.destroyed) return;
    if (!state.toastEl || !state.toastEl.isConnected) {
      const toast = document.createElement('div');
      toast.id = TOAST_ID;
      toast.setAttribute('aria-live', 'polite');
      (document.body || document.documentElement).appendChild(toast);
      state.toastEl = toast;
    }
    const toast = state.toastEl;
    toast.textContent = text;
    toast.setAttribute('data-theme', isDarkTheme() ? 'dark' : 'light');
    if (hasBrowserHoleRisk(toast)) {
      toast.setAttribute('data-show', '0');
      return;
    }
    requestAnimationFrame(() => {
      if (!state.destroyed && state.toastEl === toast && !hasBrowserHoleRisk(toast)) {
        toast.setAttribute('data-show', '1');
      }
    });
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      if (state.toastEl) state.toastEl.setAttribute('data-show', '0');
    }, durationMs);
  }

  function clampPanelPos(x, y, w = 340, h = 158) {
    const maxX = Math.max(12, window.innerWidth - w - 12);
    const maxY = Math.max(12, window.innerHeight - h - 12);
    return { x: clamp(Math.round(x), 12, maxX), y: clamp(Math.round(y), 12, maxY) };
  }

  function scheduleScan(immediate = true) {
    if (state.destroyed) return;
    if (immediate) {
      clearTimeout(state.scanDebounceTimer);
      state.scanDebounceTimer = 0;
      if (state.rafScan) return;
      state.rafScan = requestAnimationFrame(() => { state.rafScan = 0; scanAndSync(); });
      return;
    }
    if (state.rafScan || state.scanDebounceTimer) return;
    state.scanDebounceTimer = setTimeout(() => {
      state.scanDebounceTimer = 0;
      if (!state.destroyed && !state.rafScan) {
        state.rafScan = requestAnimationFrame(() => { state.rafScan = 0; scanAndSync(); });
      }
    }, 120);
  }

// >>> MODULE: src/features/panel.js
  // =========================================================================
  // 7. PROBE CAPSULE + TRAVEL-LENS SEGMENTED SLIDER + AREA-PRESERVING PULL
  // =========================================================================
  const PANEL_FEAT_ITEMS = [
    { id: 'ctxMenu', key: 'featCtxMenu' },
    { id: 'hud', key: 'featHud' },
    { id: 'accent', key: 'featAccent' },
    { id: 'surfaces', key: 'featSurfaces' },
  ];

  function updateDemoMeta() {
    if (!state.demoEl || !state.demoEl.isConnected) return;
    const badge = state.demoEl.querySelector('.ag-lg-demo-badge');
    if (badge) badge.textContent = isDarkTheme() ? t('themeDark') : t('themeLight');
    const foot = state.demoEl.querySelector('.ag-lg-demo-foot');
    if (foot) {
      let optCount = 0;
      let btnCount = 0;
      for (const e of state.surfaces.values()) {
        if (e.opticalBackdrop) optCount += 1;
        else btnCount += 1;
      }
      foot.textContent = t('panelFootCounts', { opt: optCount, btn: btnCount });
    }
    const modes = getModes();
    state.demoEl.querySelectorAll('.ag-lg-seg-item').forEach((it, idx) => {
      if (modes[idx]) it.textContent = modes[idx].label;
    });
    const activeAccent = getActiveAccentKey();
    const accents = getAccents();
    state.demoEl.querySelectorAll('.ag-lg-accent-btn').forEach((btn, idx) => {
      const a = accents[idx];
      if (!a) return;
      btn.setAttribute('data-active', a.id === activeAccent ? '1' : '0');
      const lbl = btn.querySelector('.ag-lg-accent-lbl');
      if (lbl) lbl.textContent = a.label;
    });
    state.demoEl.querySelectorAll('.ag-lg-feat-btn').forEach((btn, idx) => {
      const f = PANEL_FEAT_ITEMS[idx];
      if (!f) return;
      const on = isFeatureEnabled(f.id);
      btn.setAttribute('data-active', on ? '1' : '0');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const lbl = btn.querySelector('.ag-lg-feat-lbl');
      if (lbl) lbl.textContent = t(f.key);
    });
  }

  function syncSliderVisuals() {
    const sl = state.slider;
    if (!sl || !sl.track || !sl.track.isConnected) return;
    const modes = getModes();
    const idx = Math.max(0, modes.findIndex((m) => m.id === state.mode));
    sl.targetPos = idx;
    sl.needsPaint = true;
    sl.shellDirty = true;
    const items = sl.track.querySelectorAll('.ag-lg-seg-item');
    items.forEach((it, i) => it.setAttribute('data-active', i === idx ? '1' : '0'));
    if (isFeatureEnabled('optics')) {
      const thumbFilter = getOrCreateFilter(88, 30, 15, 'refract', {
        bevelRatio: 0.44,
        maxBevelPx: 14,
        frostPx: 0.15,
        edgeBlurPx: 0.45,
        bendPx: 11,
        peakRatio: 0.50,
        saturate: 1.24,
      });
      sl.thumb.style.setProperty('backdrop-filter', `url(#${thumbFilter})`, 'important');
      sl.thumb.style.setProperty('-webkit-backdrop-filter', `url(#${thumbFilter})`, 'important');
    } else {
      sl.thumb.style.setProperty('backdrop-filter', 'blur(12px) saturate(1.25)', 'important');
      sl.thumb.style.setProperty('-webkit-backdrop-filter', 'blur(12px) saturate(1.25)', 'important');
    }
    wakeLoop();
  }

  function toggleDemo(forceOn, opts = {}) {
    const persist = opts.persist !== false;
    const wantOn = typeof forceOn === 'boolean' ? forceOn : !state.demoEl;
    if (wantOn && !isFeatureEnabled('panel')) {
      return { demo: false, disabledByFeature: true };
    }
    if (!wantOn) {
      if (state.demoEl) {
        detachSurface(state.demoEl);
        state.demoEl.remove();
        state.demoEl = null;
        state.slider = null;
      }
      if (persist) savePrefs({ demoOpen: false });
      return { demo: false };
    }
    if (state.demoEl && state.demoEl.isConnected) {
      if (persist) savePrefs({ demoOpen: true });
      return { demo: true };
    }

    const modes = getModes();
    const el = document.createElement('div');
    el.id = DEMO_ID;
    const savedPos = loadPrefs().demoPos;
    if (savedPos && Number.isFinite(savedPos.x) && Number.isFinite(savedPos.y)) {
      const pos = clampPanelPos(savedPos.x, savedPos.y);
      el.style.left = `${pos.x}px`;
      el.style.top = `${pos.y}px`;
    }

    const head = document.createElement('div');
    head.className = 'ag-lg-demo-head';
    const dot = document.createElement('span');
    dot.className = 'ag-lg-demo-dot';
    dot.title = t('panelDotTip');
    const title = document.createElement('span');
    title.textContent = `${t('panelTitle')} v${VERSION.replace(/-standalone$/, '')}`;
    const badge = document.createElement('span');
    badge.className = 'ag-lg-demo-badge';
    badge.textContent = isDarkTheme() ? t('themeDark') : t('themeLight');
    head.append(dot, title, badge);

    const track = document.createElement('div');
    track.className = 'ag-lg-seg';
    track.setAttribute('role', 'radiogroup');
    track.setAttribute('aria-label', t('panelModeAria'));

    const thumb = document.createElement('div');
    thumb.className = 'ag-lg-seg-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    const thumbCanvas = document.createElement('canvas');
    thumbCanvas.className = 'ag-lg-cv';
    thumbCanvas.setAttribute('aria-hidden', 'true');
    thumb.appendChild(thumbCanvas);
    track.appendChild(thumb);

    for (const m of modes) {
      const item = document.createElement('div');
      item.className = 'ag-lg-seg-item';
      item.setAttribute('data-mode', m.id);
      item.textContent = m.label;
      track.appendChild(item);
    }

    const initIdx = Math.max(0, modes.findIndex((m) => m.id === state.mode));
    const sl = {
      track,
      thumb,
      canvas: thumbCanvas,
      ctx: thumbCanvas.getContext('2d', { willReadFrequently: false }),
      slotW: 88.66,
      pos: { x: initIdx, v: 0 },
      targetPos: initIdx,
      clear: { x: 0, v: 0 },
      cursorX: 0,
      cursorY: 0,
      dragging: false,
      needsPaint: true,
      shellDirty: true,
      drawnFrost: -1,
    };
    state.slider = sl;

    const pointerToSlot = (clientX) => {
      const tr = track.getBoundingClientRect();
      const innerW = Math.max(1, tr.width - 6);
      sl.slotW = innerW / modes.length;
      const rel = (clientX - (tr.left + 3)) / sl.slotW - 0.5;
      if (rel < 0) return -0.14 * Math.tanh(-rel * 2.5);
      if (rel > modes.length - 1) return (modes.length - 1) + 0.14 * Math.tanh((rel - (modes.length - 1)) * 2.5);
      return rel;
    };

    const commitNearest = (clientX) => {
      const tr = track.getBoundingClientRect();
      const innerW = Math.max(1, tr.width - 6);
      sl.slotW = innerW / modes.length;
      const rawIdx = Math.floor(((clientX - (tr.left + 3)) / innerW) * modes.length);
      const idx = clamp(rawIdx, 0, modes.length - 1);
      sl.targetPos = idx;
      if (modes[idx].id !== state.mode) setMode(modes[idx].id);
      else syncSliderVisuals();
    };

    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      sl.dragging = true;
      sl.targetPos = pointerToSlot(e.clientX);
      const tr = track.getBoundingClientRect();
      sl.cursorX = (e.clientX - tr.left) - (sl.pos.x + 0.5) * sl.slotW;
      sl.cursorY = (e.clientY - tr.top) - tr.height * 0.5;
      sl.shellDirty = true;
      try { track.setPointerCapture?.(e.pointerId); } catch {}
      wakeLoop();
    });

    track.addEventListener('pointermove', (e) => {
      if (!sl.dragging) return;
      e.stopPropagation();
      sl.targetPos = pointerToSlot(e.clientX);
      const tr = track.getBoundingClientRect();
      sl.cursorX = (e.clientX - tr.left) - (sl.pos.x + 0.5) * sl.slotW;
      sl.cursorY = (e.clientY - tr.top) - tr.height * 0.5;
      sl.shellDirty = true;
      const near = clamp(Math.round(sl.targetPos), 0, modes.length - 1);
      track.querySelectorAll('.ag-lg-seg-item').forEach((it, i) => it.setAttribute('data-active', i === near ? '1' : '0'));
      wakeLoop();
    });

    const endDrag = (e) => {
      if (!sl.dragging) return;
      sl.dragging = false;
      sl.shellDirty = true;
      try { track.releasePointerCapture?.(e.pointerId); } catch {}
      commitNearest(e.clientX);
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);

    const accentRow = document.createElement('div');
    accentRow.className = 'ag-lg-accent-row';
    accentRow.setAttribute('role', 'radiogroup');
    accentRow.setAttribute('aria-label', t('accentAria'));
    const curAccent = getActiveAccentKey();
    for (const a of getAccents()) {
      const ab = document.createElement('button');
      ab.type = 'button';
      ab.className = 'ag-lg-accent-btn';
      ab.setAttribute('data-accent', a.id);
      ab.setAttribute('data-active', a.id === curAccent ? '1' : '0');
      const sw = document.createElement('span');
      sw.className = 'ag-lg-accent-swatch';
      sw.style.background = a.swatch;
      const lbl = document.createElement('span');
      lbl.className = 'ag-lg-accent-lbl';
      lbl.textContent = a.label;
      ab.append(sw, lbl);
      ab.addEventListener('click', (e) => {
        e.stopPropagation();
        setAccent(a.id, { withToast: true });
      });
      accentRow.appendChild(ab);
    }

    const featRow = document.createElement('div');
    featRow.className = 'ag-lg-feat-row';
    featRow.setAttribute('role', 'group');
    featRow.setAttribute('aria-label', t('panelFeatAria'));
    for (const f of PANEL_FEAT_ITEMS) {
      const fb = document.createElement('button');
      fb.type = 'button';
      fb.className = 'ag-lg-feat-btn';
      fb.setAttribute('data-feat', f.id);
      const on = isFeatureEnabled(f.id);
      fb.setAttribute('data-active', on ? '1' : '0');
      fb.setAttribute('aria-pressed', on ? 'true' : 'false');
      const fd = document.createElement('span');
      fd.className = 'ag-lg-feat-dot';
      const fl = document.createElement('span');
      fl.className = 'ag-lg-feat-lbl';
      fl.textContent = t(f.key);
      fb.append(fd, fl);
      fb.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = !isFeatureEnabled(f.id);
        setFeature(f.id, next);
        showToast(t(next ? 'toastFeatOn' : 'toastFeatOff', { label: t(f.key) }));
      });
      featRow.appendChild(fb);
    }

    const foot = document.createElement('div');
    foot.className = 'ag-lg-demo-foot';
    foot.textContent = t('panelFootHint');

    const closeBtn = document.createElement('span');
    closeBtn.className = 'ag-lg-demo-close';
    closeBtn.textContent = '×';
    closeBtn.title = t('panelCloseTip');
    closeBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleDemo(false); });

    el.append(head, track, accentRow, featRow, foot, closeBtn);

    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;
    let lastDragX = 0;
    let lastDragY = 0;
    let lastDragT = 0;

    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.ag-lg-seg, .ag-lg-accent-row, .ag-lg-feat-row, .ag-lg-demo-close')) return;
      dragging = true;
      const r = el.getBoundingClientRect();
      origLeft = r.left;
      origTop = r.top;
      startX = lastDragX = e.clientX;
      startY = lastDragY = e.clientY;
      lastDragT = performance.now();
      el.style.left = `${origLeft}px`;
      el.style.top = `${origTop}px`;
      try { el.setPointerCapture?.(e.pointerId); } catch {}
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const nowT = performance.now();
      const dtDrag = Math.max(0.004, (nowT - lastDragT) / 1000);
      const vx = (e.clientX - lastDragX) / dtDrag;
      const vy = (e.clientY - lastDragY) / dtDrag;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      lastDragT = nowT;

      el.style.left = `${origLeft + (e.clientX - startX)}px`;
      el.style.top = `${origTop + (e.clientY - startY)}px`;
      const entry = state.surfaces.get(el);
      if (entry) {
        entry.rectDirty = true;
        entry.targetGelX = clamp(Math.abs(vx) * 0.000045, 0, 0.09);
        entry.targetGelY = clamp(Math.abs(vy) * 0.000045, 0, 0.09);
        wakeLoop();
      }
    });
    const endCapDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      try { el.releasePointerCapture?.(e.pointerId); } catch {}
      const r = el.getBoundingClientRect();
      const clamped = clampPanelPos(r.left, r.top, el.offsetWidth || 340, el.offsetHeight || 186);
      el.style.left = `${clamped.x}px`;
      el.style.top = `${clamped.y}px`;
      savePrefs({ demoPos: clamped });
      const entry = state.surfaces.get(el);
      if (entry) {
        entry.rectDirty = true;
        entry.targetGelX = 0;
        entry.targetGelY = 0;
        wakeLoop();
      }
    };
    el.addEventListener('pointerup', endCapDrag);
    el.addEventListener('pointercancel', endCapDrag);

    (document.body || document.documentElement).appendChild(el);
    state.demoEl = el;
    if (persist) savePrefs({ demoOpen: true });
    scanAndSync();
    syncSliderVisuals();
    return { demo: true };
  }

// >>> MODULE: src/host/quota-estimator.js
  // =========================================================================
  // MULTI-ACCOUNT USAGE LEDGER & HYBRID QUOTA CAPACITY ESTIMATOR (v2)
  // Modeled on antigrative-dashboard (liveFloor + ownership isolation) and
  // antigravity-dashboard (per-account storage + baseline delta calibration + recalibrate)
  // =========================================================================
  const QEST_WINDOW_SEC = { '5h': 18000, weekly: 604800 };
  const QEST_BUCKET_SEC = 300; // 5-minute buckets
  const QEST_MAX_ACCOUNTS = 12;
  const QEST_MAX_SEEN_REQS = 1400;
  const QEST_MAX_SPANS = 48;
  const QEST_MAX_LEDGER_BYTES = 110 * 1024;
  const QEST_MAX_SAMPLES = 32;
  const QEST_MIN_SAMPLE_STEP = 0.005;
  const QEST_RESET_SHIFT_MIN = 2;
  const QEST_BOUNCE_DELTA = 0.03;
  const QEST_REVERT_TOL = 0.01;
  const QEST_EXT_BURN_DELTA = 0.01;
  const QEST_PRICED_COVERAGE_MIN = 0.95;
  const QEST_SHIFT_HIGH = 1.45;
  const QEST_SHIFT_LOW = 0.68;

  const QEST_WIN_CFG = {
    weekly: {
      coldMinUsed: 0.02,
      coldMinReqs: 5,
      soloMinUsed: 0.05,
      warmMinUsed: 0.01,
      deltaHighU: 0.03,
      deltaHighReqs: 3,
      deltaMedU: 0.015,
      deltaMedReqs: 2,
      deltaLowU: 0.01,
      deltaLowReqs: 1,
      priorShrinkU0: 0.025,
      slopeMinSpan: 0.02,
      slopeMinPairDu: 0.01,
      priorUpdateMinUsed: 0.08,
      priorUpdateMinReqs: 10,
    },
    '5h': {
      coldMinUsed: 0.03,
      coldMinReqs: 5,
      soloMinUsed: 0.05,
      warmMinUsed: 0.015,
      deltaHighU: 0.03,
      deltaHighReqs: 3,
      deltaMedU: 0.015,
      deltaMedReqs: 2,
      deltaLowU: 0.01,
      deltaLowReqs: 1,
      priorShrinkU0: 0.04,
      slopeMinSpan: 0.03,
      slopeMinPairDu: 0.01,
      priorUpdateMinUsed: 0.10,
      priorUpdateMinReqs: 10,
    },
  };

  // Reference public API pricing (USD per 1M tokens) & quota weights
  const QEST_PRICING_RULES = [
    { re: /gemini[\s_-]*4[\s_-]*neon|orchestrator\s*\(\s*neon\s*\)/i, family: 'gemini', w: 0.5, r: { in: 3.0, out: 15.0, cr: 0.15, cw: 0 } },
    { re: /gemini[\s_-]*4[\s_-]*hydrogen|orchestrator\s*\(\s*hydrogen\s*\)/i, family: 'gemini', w: 0.5, r: { in: 1.5, out: 7.5, cr: 0.075, cw: 0 } },
    { re: /gemini[\s_-]*4[\s_-]*(carbon|argon)|orchestrator\s*\(\s*(carbon|argon)\s*\)/i, family: 'gemini', w: 1.0, r: { in: 4.0, out: 20.0, cr: 0.2, cw: 0 } },
    { re: /gemini[\s_-]*3[.\s_-]*[68][\s_-]*flash/i, family: 'gemini', w: 1.0, r: { in: 0.75, out: 3.75, cr: 0.075, cw: 0 } },
    { re: /gemini[\s_-]*3[.\s_-]*5[\s_-]*flash[\s_-]*lite/i, family: 'gemini', w: 1.0, r: { in: 0.3, out: 2.5, cr: 0.03, cw: 0 } },
    { re: /gemini[\s_-]*3[.\s_-]*1[\s_-]*flash[\s_-]*lite/i, family: 'gemini', w: 1.0, r: { in: 0.25, out: 1.5, cr: 0.025, cw: 0 } },
    { re: /gemini[\s_-]*3(?:[.\s_-]*[018])?[\s_-]*pro|gemini[\s_-]*pro/i, family: 'gemini', w: 1.0, r: { in: 2.0, out: 12.0, cr: 0.2, cw: 0 } },
    { re: /gemini[\s_-]*3[\s_-]*flash/i, family: 'gemini', w: 1.0, r: { in: 0.5, out: 3.0, cr: 0.05, cw: 0 } },
    { re: /gemini[\s_-]*2[.\s_-]*5[\s_-]*pro/i, family: 'gemini', w: 1.0, r: { in: 1.25, out: 10.0, cr: 0.125, cw: 0 } },
    { re: /gemini[\s_-]*2[.\s_-]*5[\s_-]*flash[\s_-]*lite/i, family: 'gemini', w: 1.0, r: { in: 0.1, out: 0.4, cr: 0.01, cw: 0 } },
    { re: /gemini[\s_-]*2[.\s_-]*5[\s_-]*flash/i, family: 'gemini', w: 1.0, r: { in: 0.3, out: 2.5, cr: 0.03, cw: 0 } },
    { re: /claude[\s_-]*opus[\s_-]*5[.\s_-]*5/i, family: 'claude', w: 1.0, r: { in: 4.0, out: 20.0, cr: 0.2, cw: 5.0 } },
    { re: /claude[\s_-]*sonnet[\s_-]*5[.\s_-]*5/i, family: 'claude', w: 1.0, r: { in: 2.0, out: 10.0, cr: 0.1, cw: 2.5 } },
    { re: /claude[\s_-]*opus[\s_-]*4[.\s_-]*[56]/i, family: 'claude', w: 1.0, r: { in: 5.0, out: 25.0, cr: 0.5, cw: 6.25 } },
    { re: /claude[\s_-]*opus[\s_-]*4(?![.\s_-]*[56])/i, family: 'claude', w: 1.0, r: { in: 15.0, out: 75.0, cr: 1.5, cw: 18.75 } },
    { re: /claude[\s_-]*sonnet/i, family: 'claude', w: 1.0, r: { in: 3.0, out: 15.0, cr: 0.3, cw: 3.75 } },
    { re: /claude[\s_-]*haiku/i, family: 'claude', w: 1.0, r: { in: 1.0, out: 5.0, cr: 0.1, cw: 1.25 } },
    { re: /gpt[\s_-]*oss[\s_-]*120b/i, family: 'claude', w: 1.0, r: { in: 0.15, out: 0.6, cr: 0.075, cw: 0 } },
  ];

  const QEST_ENUM_FALLBACK = {
    1525: 'Gemini 4 Hydrogen (High)',
    1526: 'Gemini 4 Hydrogen (Medium)',
    1527: 'Gemini 4 Hydrogen (Low)',
    1528: 'Gemini 4 Hydrogen (XHigh)',
    1530: 'Gemini 4 Hydrogen (High)',
    1532: 'Gemini 4 Neon (High)',
    1533: 'Gemini 4 Neon (Medium)',
    1534: 'Gemini 4 Neon (Low)',
    1535: 'Gemini 4 Neon (XHigh)',
    1537: 'Orchestrator (Neon)',
    1667: 'Orchestrator (Carbon)',
    1427: 'Gemini 4 Carbon (High)',
    1437: 'Gemini 4 Carbon (Medium)',
    1438: 'Gemini 4 Carbon (Low)',
    1417: 'Gemini 4 Argon (High)',
    1418: 'Gemini 4 Argon (Medium)',
    1419: 'Gemini 4 Argon (Low)',
    1400: 'Claude Opus 5.5 (Low)',
    1401: 'Claude Opus 5.5 (Medium)',
    1402: 'Claude Opus 5.5 (High)',
    1403: 'Claude Sonnet 5.5 (Low)',
    1404: 'Claude Sonnet 5.5 (Medium)',
    1405: 'Claude Sonnet 5.5 (High)',
  };

  const qEstState = {
    loaded: false,
    accountHash: '',
    modelNameById: new Map(),
    groupModelHints: { gemini: [], claude: [] },
    // Multi-account stores persisted under v2 keys (never overwrite Account A when switching to Account B)
    ledgerStore: { v: 2, accounts: {}, reqOwners: {} }, // accounts[acctHash] = { floor, lastSeen, spans: [[s,e]], b: [[b5m,grp,tok,usdMicros,pricedTok,reqs]] }; reqOwners[reqHash16] = [acctHash, atSec]
    calStore: { v: 2, accounts: {} }, // accounts[acctHash] = { wins: { "gemini:5h": entry } }
    estimates: { gemini: { h5: null, wk: null }, claude: { h5: null, wk: null } },
    indexing: false,
    lastIndexTs: 0,
    idleHandle: 0,
    saveTimer: 0,
    dirtyLedger: false,
    dirtyCal: false,
  };

  function qEstAccountHash() {
    return hudState.accountKey ? fnv1a64Hex(hudState.accountKey) : '';
  }

  function qEstEnsureLoaded() {
    if (qEstState.loaded) return;
    qEstState.loaded = true;
    // Remove legacy v1 single-slot contaminated stores cleanly
    try { window.localStorage?.removeItem('ag_lg_usage_ledger_v1'); } catch {}
    try { window.localStorage?.removeItem('ag_lg_quota_cal_v1'); } catch {}

    try {
      const raw = window.localStorage?.getItem(USAGE_LEDGER_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.v === 2 && p.accounts && typeof p.accounts === 'object') {
          qEstState.ledgerStore = {
            v: 2,
            accounts: p.accounts,
            reqOwners: p.reqOwners && typeof p.reqOwners === 'object' ? p.reqOwners : {},
          };
        }
      }
    } catch {}

    try {
      const raw = window.localStorage?.getItem(QUOTA_CAL_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.v === 2 && p.accounts && typeof p.accounts === 'object') {
          qEstState.calStore = { v: 2, accounts: p.accounts };
        }
      }
    } catch {}
  }

  function qEstTouchAccount(acctHash, nowSec = Math.floor(Date.now() / 1000)) {
    qEstEnsureLoaded();
    if (!acctHash) return null;
    const accounts = qEstState.ledgerStore.accounts;
    let rec = accounts[acctHash];
    if (!rec || typeof rec !== 'object') {
      rec = { floor: nowSec, lastSeen: nowSec, spans: [[nowSec, nowSec]], b: [] };
      accounts[acctHash] = rec;
      qEstState.dirtyLedger = true;
    } else {
      rec.lastSeen = nowSec;
      if (!Array.isArray(rec.b)) rec.b = [];
      if (!Array.isArray(rec.spans)) rec.spans = [];
      const lastSpan = rec.spans[rec.spans.length - 1];
      if (lastSpan && nowSec - lastSpan[1] <= 30 * 60) {
        lastSpan[1] = Math.max(lastSpan[1], nowSec);
      } else {
        rec.spans.push([nowSec, nowSec]);
        if (rec.spans.length > QEST_MAX_SPANS) rec.spans = rec.spans.slice(-QEST_MAX_SPANS);
      }
    }
    const calAccounts = qEstState.calStore.accounts;
    if (!calAccounts[acctHash] || typeof calAccounts[acctHash] !== 'object') {
      calAccounts[acctHash] = { wins: {} };
      qEstState.dirtyCal = true;
    } else if (!calAccounts[acctHash].wins || typeof calAccounts[acctHash].wins !== 'object') {
      calAccounts[acctHash].wins = {};
    }
    return rec;
  }

  function qEstLoadAccountStores(acctHash) {
    qEstEnsureLoaded();
    if (!acctHash) {
      qEstState.accountHash = '';
      qEstState.estimates = { gemini: { h5: null, wk: null }, claude: { h5: null, wk: null } };
      return;
    }
    const changed = qEstState.accountHash !== acctHash;
    qEstState.accountHash = acctHash;
    qEstTouchAccount(acctHash);
    if (changed) {
      qEstState.lastIndexTs = 0;
      qEstScheduleSave();
    }
  }

  function qEstIsForeignTimestamp(acctHash, atSec) {
    const accounts = qEstState.ledgerStore.accounts || {};
    for (const [other, rec] of Object.entries(accounts)) {
      if (other === acctHash || !rec || !Array.isArray(rec.spans)) continue;
      for (const sp of rec.spans) {
        if (atSec >= sp[0] && atSec <= sp[1]) return true;
      }
    }
    return false;
  }

  function qEstPruneStores(nowSec = Math.floor(Date.now() / 1000)) {
    const cutoff = nowSec - 8 * 86400;
    const accounts = qEstState.ledgerStore.accounts || {};
    const acctEntries = Object.entries(accounts);
    if (acctEntries.length > QEST_MAX_ACCOUNTS) {
      acctEntries.sort((a, b) => (b[1]?.lastSeen || 0) - (a[1]?.lastSeen || 0));
      for (let i = QEST_MAX_ACCOUNTS; i < acctEntries.length; i++) {
        delete accounts[acctEntries[i][0]];
        delete qEstState.calStore.accounts[acctEntries[i][0]];
      }
    }
    for (const rec of Object.values(accounts)) {
      if (!rec) continue;
      if (Array.isArray(rec.b)) {
        rec.b = rec.b.filter((row) => Array.isArray(row) && row[0] >= cutoff && row[2] > 0);
      }
      if (Array.isArray(rec.spans)) {
        rec.spans = rec.spans.filter((sp) => Array.isArray(sp) && sp[1] >= cutoff).slice(-QEST_MAX_SPANS);
      }
    }
    const reqOwners = qEstState.ledgerStore.reqOwners || {};
    const ownerEntries = Object.entries(reqOwners);
    for (const [rk, val] of ownerEntries) {
      if (!Array.isArray(val) || (val[1] || 0) < cutoff) delete reqOwners[rk];
    }
    const remainingOwners = Object.entries(reqOwners);
    if (remainingOwners.length > QEST_MAX_SEEN_REQS) {
      remainingOwners.sort((a, b) => (b[1]?.[1] || 0) - (a[1]?.[1] || 0));
      for (let i = QEST_MAX_SEEN_REQS; i < remainingOwners.length; i++) {
        delete reqOwners[remainingOwners[i][0]];
      }
    }
  }

  function qEstScheduleSave() {
    if (state.destroyed || !qEstState.loaded) return;
    if (qEstState.saveTimer) return;
    qEstState.saveTimer = setTimeout(() => {
      qEstState.saveTimer = 0;
      if (state.destroyed) return;
      const runSave = () => {
        if (state.destroyed) return;
        if (qEstState.dirtyLedger) {
          qEstPruneStores();
          try {
            let str = JSON.stringify(qEstState.ledgerStore);
            if (str.length > QEST_MAX_LEDGER_BYTES) {
              const reqOwners = qEstState.ledgerStore.reqOwners;
              const keys = Object.keys(reqOwners).sort((a, b) => (reqOwners[a]?.[1] || 0) - (reqOwners[b]?.[1] || 0));
              while (str.length > QEST_MAX_LEDGER_BYTES && keys.length > 200) {
                for (let k = 0; k < 100 && keys.length > 200; k++) delete reqOwners[keys.shift()];
                str = JSON.stringify(qEstState.ledgerStore);
              }
            }
            window.localStorage?.setItem(USAGE_LEDGER_KEY, str);
            qEstState.dirtyLedger = false;
          } catch {}
        }
        if (qEstState.dirtyCal) {
          try {
            window.localStorage?.setItem(QUOTA_CAL_KEY, JSON.stringify(qEstState.calStore));
            qEstState.dirtyCal = false;
          } catch {}
        }
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runSave, { timeout: 2500 });
      } else {
        runSave();
      }
    }, 1500);
  }

  function qEstRegisterModelCatalog(list) {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      const label = String(item?.displayName || item?.label || item?.name || '').trim();
      const id = item?.model ?? item?.modelOrAlias?.value ?? item?.id;
      if (label && id !== undefined && id !== null && id !== '') {
        qEstState.modelNameById.set(String(id), label);
      }
    }
  }

  function qEstRegisterGroupHints(groups) {
    if (!Array.isArray(groups)) return;
    const gHints = [];
    const cHints = [];
    for (const grp of groups) {
      const desc = String(grp?.description || '');
      const gName = String(grp?.displayName || '');
      const m = desc.match(/Models within this group:\s*([^\n.]+)/i);
      const names = m ? m[1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
      const is3p = /claude|gpt|opus|sonnet|third|3p/i.test(gName);
      const isGem = !is3p && /gemini|orchestrator/i.test(gName);
      if (is3p) cHints.push(...names);
      else if (isGem) gHints.push(...names);
    }
    if (gHints.length) qEstState.groupModelHints.gemini = gHints;
    if (cHints.length) qEstState.groupModelHints.claude = cHints;
  }

  function qEstResolveModelInfo(rawModel) {
    let label = '';
    if (typeof rawModel === 'number' || (typeof rawModel === 'string' && /^\d+$/.test(rawModel.trim()))) {
      const key = String(rawModel).trim();
      label = qEstState.modelNameById.get(key) || QEST_ENUM_FALLBACK[Number(key)] || '';
    } else if (typeof rawModel === 'string') {
      label = rawModel.trim();
    }
    const low = label.toLowerCase();
    let family = null;
    if (low) {
      if (qEstState.groupModelHints.claude.some((h) => low.includes(h) || h.includes(low))) family = 'claude';
      else if (qEstState.groupModelHints.gemini.some((h) => low.includes(h) || h.includes(low))) family = 'gemini';
    }
    for (const rule of QEST_PRICING_RULES) {
      if (label && rule.re.test(label)) {
        return { family: family || rule.family, weight: rule.w, rates: rule.r, priced: true, label };
      }
    }
    if (!family && label) {
      if (/claude|opus|sonnet|haiku|gpt|openai/i.test(label)) family = 'claude';
      else if (/gemini|neon|carbon|argon|hydrogen|orchestrator/i.test(label)) family = 'gemini';
    }
    return { family, weight: 1.0, rates: null, priced: false, label };
  }

  function qEstComputeUsageCost(usage, rawModel) {
    if (!usage || typeof usage !== 'object') return null;
    const uncached = Math.max(0, Number(usage.inputTokens || 0));
    const cacheRead = Math.max(0, Number(usage.cacheReadTokens || 0));
    const cacheWrite = Math.max(0, Number(usage.cacheWriteTokens || 0));
    const output = Math.max(0, Number(usage.outputTokens || 0));
    const total = uncached + cacheRead + cacheWrite + output;
    if (!Number.isFinite(total) || total <= 0) return null;

    const info = qEstResolveModelInfo(rawModel ?? usage.model);
    if (!info.family) return null;

    let usdMicros = 0;
    let pricedTok = 0;
    if (info.priced && info.rates) {
      const r = info.rates;
      const usd = ((uncached * r.in + cacheRead * r.cr + cacheWrite * r.cw + output * r.out) / 1e6) * info.weight;
      if (Number.isFinite(usd) && usd > 0) {
        usdMicros = Math.round(usd * 1e6);
        pricedTok = Math.round(total);
      }
    }
    return {
      grpCode: info.family === 'claude' ? 1 : 0,
      tok: Math.round(total),
      usdMicros,
      pricedTok,
    };
  }

  // Record a single live-observed request strictly under the currently authenticated account.
  // Rejects pre-floor historical records and requests already owned by another account.
  function qEstRecordOwnedRequest(acctHash, reqHash, atSec, calc) {
    const rec = qEstTouchAccount(acctHash);
    if (!rec) return false;
    // Never attribute historical requests predating this account's live floor
    if (atSec < rec.floor - 30) return false;
    const owners = qEstState.ledgerStore.reqOwners;
    const existing = owners[reqHash];
    if (existing) return false; // Already counted for this account or owned by a foreign account
    if (qEstIsForeignTimestamp(acctHash, atSec) && !rec.spans.some((sp) => atSec >= sp[0] - 60 && atSec <= sp[1] + 60)) {
      return false;
    }

    owners[reqHash] = [acctHash, atSec];
    const b5m = Math.floor(atSec / QEST_BUCKET_SEC) * QEST_BUCKET_SEC;
    let row = null;
    for (let i = rec.b.length - 1; i >= 0; i--) {
      if (rec.b[i][0] === b5m && rec.b[i][1] === calc.grpCode) {
        row = rec.b[i];
        break;
      }
    }
    if (!row) {
      row = [b5m, calc.grpCode, 0, 0, 0, 0];
      rec.b.push(row);
    }
    row[2] += calc.tok;
    row[3] += calc.usdMicros;
    row[4] += calc.pricedTok;
    row[5] += 1;
    qEstState.dirtyLedger = true;
    return true;
  }

  function qEstIngestLiveSteps(convId, entries) {
    const acctHash = qEstAccountHash();
    if (!acctHash || !convId || !Array.isArray(entries) || !entries.length) return false;
    qEstLoadAccountStores(acctHash);
    let added = false;

    for (let i = 0; i < entries.length; i++) {
      const [idx, s] = entries[i];
      if (!s || s.status !== 3) continue;
      const u = s.metadata?.modelUsage;
      if (!u) continue;
      const atSec = pbTsToSec(s.metadata?.createdAt);
      if (!atSec) continue;
      const calc = qEstComputeUsageCost(u, s.metadata?.generatorModel || u.model || hudState.selectedModel);
      if (!calc) continue;
      const reqHash = fnv1a64Hex(u.responseId ? `r:${u.responseId}` : `s:${convId}:${idx}:${atSec}`);
      if (qEstRecordOwnedRequest(acctHash, reqHash, atSec, calc)) {
        added = true;
      }
    }
    if (added) qEstScheduleSave();
    return added;
  }

  function qEstIngestTrajectoryLiveOnly(acctHash, traj, cascadeId) {
    const gmList = Array.isArray(traj?.generatorMetadata) ? traj.generatorMetadata : [];
    const steps = Array.isArray(traj?.steps) ? traj.steps : [];
    let added = false;

    for (let i = 0; i < gmList.length; i++) {
      const g = gmList[i];
      const cm = g?.metadata?.case === 'chatModel' ? g.metadata.value : g?.chatModel;
      const u = cm?.usage;
      if (!u) continue;
      let atSec = pbTsToSec(cm?.chatStartMetadata?.createdAt);
      if (!atSec && Array.isArray(g.stepIndices)) {
        for (const sIdx of g.stepIndices) {
          const tSec = pbTsToSec(steps[sIdx]?.metadata?.createdAt);
          if (tSec > 0 && (!atSec || tSec < atSec)) atSec = tSec;
        }
      }
      if (!atSec) continue;
      const calc = qEstComputeUsageCost(u, cm?.modelDisplayName || cm?.responseModel || cm?.model || u.model);
      if (!calc) continue;
      const reqHash = fnv1a64Hex(
        u.responseId
          ? `r:${u.responseId}`
          : u.messageId
            ? `m:${u.messageId}`
            : `f:${cascadeId}:${Array.isArray(g.stepIndices) ? g.stepIndices.join(',') : i}:${atSec}`
      );
      if (qEstRecordOwnedRequest(acctHash, reqHash, atSec, calc)) added = true;
    }
    return added;
  }

  function qEstMedian(arr) {
    if (!arr.length) return null;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function qEstTheilSenSlope(samples, livePt, cfg, key) {
    const pts = [];
    for (const s of samples) {
      if (s && s.u > 0 && s[key] > 0 && !s.ext) pts.push(s);
    }
    if (livePt && livePt.u > 0 && livePt[key] > 0) {
      const last = pts[pts.length - 1];
      if (!last || livePt.u > last.u + 1e-6) pts.push(livePt);
    }
    if (pts.length < 3) return null;
    if (pts[pts.length - 1].u - pts[0].u < cfg.slopeMinSpan) return null;
    const slopes = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const du = pts[j].u - pts[i].u;
        const dv = pts[j][key] - pts[i][key];
        if (du >= cfg.slopeMinPairDu && dv > 0) slopes.push(dv / du);
      }
    }
    return slopes.length >= 2 ? qEstMedian(slopes) : null;
  }

  function qEstThinSamples(samples) {
    if (samples.length <= QEST_MAX_SAMPLES) return samples;
    const out = [samples[0]];
    const inner = QEST_MAX_SAMPLES - 2;
    const lastIdx = samples.length - 1;
    for (let i = 1; i <= inner; i++) {
      const idx = Math.round((i * lastIdx) / (inner + 1));
      const item = samples[idx];
      if (item && item !== out[out.length - 1]) out.push(item);
    }
    out.push(samples[lastIdx]);
    return out;
  }

  function qEstFreshCalEntry(resetMin, baseObj = null) {
    return {
      rm: resetMin,
      base: baseObj, // { atSec, usedFrac, rm } when tracking began mid-cycle
      pTok: null,
      pUsd: null,
      pbTok: null,
      pbUsd: null,
      mid: false,
      pb: null,
      aTok: 0,
      aUsd: 0,
      aU: 0,
      aR: 0,
      ext: false,
      s: [],
    };
  }

  function qEstAggregateAccountWindow(acctHash, grpCode, startSec, endSec) {
    const rec = qEstState.ledgerStore.accounts?.[acctHash];
    if (!rec || !Array.isArray(rec.b)) {
      return { tok: 0, usd: 0, pricedTok: 0, reqs: 0 };
    }
    let tok = 0;
    let usdMicros = 0;
    let pricedTok = 0;
    let reqs = 0;
    for (const row of rec.b) {
      if (row[1] !== grpCode) continue;
      if (row[0] + QEST_BUCKET_SEC < startSec || row[0] > endSec) continue;
      tok += row[2];
      usdMicros += row[3];
      pricedTok += row[4];
      reqs += row[5];
    }
    return { tok, usd: usdMicros / 1e6, pricedTok, reqs };
  }

  function qEstEstimateSingle(grpName, winName, frac, resetSec, allowUpdate) {
    if (typeof frac !== 'number' || !Number.isFinite(frac)) return null;
    const acctHash = qEstAccountHash();
    if (!acctHash) return null;
    qEstLoadAccountStores(acctHash);

    const rem = clamp(frac, 0, 1);
    const usedFrac = Math.max(0, 1 - rem);
    const dur = QEST_WINDOW_SEC[winName] || 18000;
    const nowSec = Math.floor(Date.now() / 1000);
    const endSec = resetSec > 0 ? Math.min(nowSec, resetSec) : nowSec;
    const startSec = resetSec > 0 ? resetSec - dur : nowSec - dur;
    const resetMin = resetSec > 0 ? Math.round(resetSec / 60) : null;
    const grpCode = grpName === 'claude' ? 1 : 0;
    const key = `${grpName}:${winName}`;
    const cfg = QEST_WIN_CFG[winName] || QEST_WIN_CFG['5h'];
    const acctRec = qEstTouchAccount(acctHash, nowSec);
    const wins = qEstState.calStore.accounts[acctHash].wins;

    let entry = wins[key];
    let mutated = false;

    if (!entry && allowUpdate) {
      // If this account already has >0.5% used before our liveFloor started (mid-cycle entry),
      // anchor an automatic baseline so we NEVER divide partial live tokens by full-cycle usedFrac!
      const startedMidCycle = usedFrac >= 0.005 && acctRec.floor > startSec + 60;
      const baseObj = startedMidCycle
        ? { atSec: nowSec, usedFrac: +usedFrac.toFixed(5), rm: resetMin }
        : null;
      entry = qEstFreshCalEntry(resetMin, baseObj);
      wins[key] = entry;
      mutated = true;
    }

    // 1. Scheduled cycle reset detection -> clears mid-cycle baseline! New cycle is 100% pure single-account.
    if (entry && allowUpdate) {
      if (resetMin !== null && entry.rm !== null && Math.abs(entry.rm - resetMin) > QEST_RESET_SHIFT_MIN) {
        entry.pbTok = entry.pTok;
        entry.pbUsd = entry.pUsd;
        entry.rm = resetMin;
        entry.base = null;
        entry.mid = false;
        entry.pb = null;
        entry.aTok = 0;
        entry.aUsd = 0;
        entry.aU = 0;
        entry.aR = 0;
        entry.ext = false;
        entry.s = [];
        mutated = true;
      } else if (entry.rm === null && resetMin !== null) {
        entry.rm = resetMin;
        entry.pbTok = entry.pTok;
        entry.pbUsd = entry.pUsd;
        mutated = true;
      }
      // If window returned to 100% remaining (idle), drop stale mid-cycle baseline
      if (usedFrac <= 0.001 && entry.base) {
        entry.base = null;
        mutated = true;
      }
    }

    // Idle 100% remaining -> show cross-cycle prior reference if available
    if (usedFrac <= 1e-5) {
      if (mutated) { qEstState.dirtyCal = true; qEstScheduleSave(); }
      if (entry && entry.pTok > 0) {
        return {
          observedTokens: 0,
          observedCostUsd: 0,
          requests: 0,
          usedFraction: 0,
          deltaMode: false,
          estimatedFullTokens: Math.round(entry.pTok),
          estimatedRemTokens: Math.round(entry.pTok),
          estimatedFullUsd: entry.pUsd > 0 ? +entry.pUsd.toFixed(2) : null,
          estimatedRemUsd: entry.pUsd > 0 ? +entry.pUsd.toFixed(2) : null,
          confidence: 'medium',
          basis: 'prior',
          externalBurn: false,
        };
      }
      return null;
    }

    const activeBase = entry?.base &&
      (resetMin === null || entry.base.rm === null || Math.abs(entry.base.rm - resetMin) <= QEST_RESET_SHIFT_MIN) &&
      usedFrac + 0.02 >= entry.base.usedFrac
      ? entry.base
      : null;

    // Effective start is max(windowStart, baseline.atSec) so we only count live owned tokens since baseline
    const effStartSec = activeBase ? Math.max(startSec, activeBase.atSec - 30) : startSec;
    const agg = qEstAggregateAccountWindow(acctHash, grpCode, effStartSec, endSec);
    const baseUsed = activeBase ? activeBase.usedFrac : 0;
    const rawEffUsed = Math.max(0, usedFrac - baseUsed);
    const pricedCoverage = agg.tok > 0 ? agg.pricedTok / agg.tok : 0;
    const costEligible = agg.usd > 0 && pricedCoverage >= QEST_PRICED_COVERAGE_MIN;

    if (entry && allowUpdate) {
      // 2. Mid-cycle bounce/top-up detection (>3% drop in effective usedFraction)
      const prevS = entry.s[entry.s.length - 1] || null;
      const curSnap = {
        u: +rawEffUsed.toFixed(5),
        t: Math.round(agg.tok),
        ...(costEligible ? { c: +agg.usd.toFixed(6) } : {}),
        r: agg.reqs,
      };
      if (prevS) {
        if (entry.pb) {
          if (rawEffUsed >= prevS.u - QEST_REVERT_TOL) {
            entry.pb = null;
            mutated = true;
          } else if (rawEffUsed < entry.pb.u - 1e-6 || rawEffUsed > entry.pb.u + 1e-6) {
            const anchor = rawEffUsed < entry.pb.u ? curSnap : entry.pb;
            entry.pbTok = entry.pTok;
            entry.pbUsd = entry.pUsd;
            entry.mid = true;
            entry.pb = null;
            entry.aTok = anchor.t;
            entry.aUsd = anchor.c || 0;
            entry.aU = anchor.u;
            entry.aR = anchor.r;
            entry.ext = false;
            entry.s = [anchor];
            mutated = true;
          }
        } else if (rawEffUsed < prevS.u - QEST_BOUNCE_DELTA) {
          entry.pb = curSnap;
          mutated = true;
        }
      }

      // 3. Monotonic sampling + external burn detection
      if (!entry.pb && rawEffUsed > 0) {
        const last = entry.s[entry.s.length - 1] || null;
        if (!last && agg.tok > 0) {
          entry.s.push(curSnap);
          mutated = true;
        } else if (last && curSnap.u >= last.u + QEST_MIN_SAMPLE_STEP) {
          const isExt = (curSnap.u - last.u >= QEST_EXT_BURN_DELTA) && (curSnap.t <= last.t);
          if (isExt) {
            entry.ext = true;
            curSnap.ext = 1;
          }
          if (curSnap.t > last.t || isExt) {
            entry.s.push(curSnap);
            if (entry.s.length > QEST_MAX_SAMPLES) entry.s = qEstThinSamples(entry.s);
            mutated = true;
          }
        }
      }
    }

    const effTok = entry?.mid ? Math.max(0, agg.tok - (entry.aTok || 0)) : agg.tok;
    const effUsd = entry?.mid ? Math.max(0, agg.usd - (entry.aUsd || 0)) : agg.usd;
    const effUsed = entry?.mid ? Math.max(0, rawEffUsed - (entry.aU || 0)) : rawEffUsed;
    const effReqs = entry?.mid ? Math.max(0, agg.reqs - (entry.aR || 0)) : agg.reqs;
    const deltaMode = Boolean(activeBase);

    const livePt = { u: rawEffUsed, t: agg.tok, ...(costEligible ? { c: agg.usd } : {}), r: agg.reqs };
    const samples = entry?.s || [];

    const runSpace = (valKey, effVal, priorVal) => {
      const ratioEst = effVal > 0 && effUsed > 0 ? effVal / effUsed : null;
      const slopeEst = qEstTheilSenSlope(samples, livePt, cfg, valKey);
      let obs = null;
      let basis = deltaMode ? 'delta' : 'current';
      if (entry?.mid) {
        obs = slopeEst ?? ratioEst;
        basis = slopeEst !== null ? 'slope' : (deltaMode ? 'delta' : 'current');
      } else if (slopeEst !== null && ratioEst !== null) {
        const div = ratioEst / slopeEst;
        if (div < 0.65 || div > 1.5) {
          obs = slopeEst;
          basis = 'slope';
        } else {
          obs = 0.6 * ratioEst + 0.4 * slopeEst;
          basis = 'blended';
        }
      } else {
        obs = slopeEst ?? ratioEst;
        basis = slopeEst !== null ? 'slope' : (deltaMode ? 'delta' : 'current');
      }

      const hasPrior = priorVal > 0;
      const deltaReady = deltaMode && (
        (effUsed >= cfg.deltaLowU && effReqs >= cfg.deltaLowReqs)
      );
      const fullReady = !deltaMode && (
        effUsed >= cfg.soloMinUsed || (effUsed >= cfg.coldMinUsed && effReqs >= cfg.coldMinReqs)
      );
      const warmReady = hasPrior && effUsed >= cfg.warmMinUsed && (effVal > 0 || slopeEst !== null);
      if (obs === null || (!deltaReady && !fullReady && !warmReady)) {
        return { est: null, obs, basis: 'calibrating' };
      }

      let est = obs;
      if (hasPrior) {
        const rPrior = obs / priorVal;
        if (rPrior > QEST_SHIFT_HIGH || rPrior < QEST_SHIFT_LOW) {
          est = obs;
        } else {
          const w = effUsed / (effUsed + cfg.priorShrinkU0);
          est = w * obs + (1 - w) * priorVal;
          basis = 'blended';
        }
      }
      return { est, obs, basis };
    };

    const tokRes = runSpace('t', effTok, entry?.pbTok || 0);
    const usdRes = costEligible ? runSpace('c', effUsd, entry?.pbUsd || 0) : { est: null, obs: null, basis: 'calibrating' };

    // Update cross-cycle prior only when this account reaches strong confidence
    if (entry && allowUpdate && !entry.ext && effUsed >= cfg.priorUpdateMinUsed && effReqs >= cfg.priorUpdateMinReqs) {
      if (tokRes.obs > 0) {
        const nextPTok = entry.pTok > 0 ? Math.round(0.30 * tokRes.obs + 0.70 * entry.pTok) : Math.round(tokRes.obs);
        if (nextPTok !== entry.pTok) { entry.pTok = nextPTok; mutated = true; }
      }
      if (usdRes.obs > 0) {
        const nextPUsd = entry.pUsd > 0 ? +(0.30 * usdRes.obs + 0.70 * entry.pUsd).toFixed(4) : +usdRes.obs.toFixed(4);
        if (nextPUsd !== entry.pUsd) { entry.pUsd = nextPUsd; mutated = true; }
      }
    }

    if (mutated) {
      qEstState.dirtyCal = true;
      qEstScheduleSave();
    }

    const winUsdPerTok = costEligible && agg.tok > 0 ? agg.usd / agg.tok : null;
    let estimatedFullTokens = null;
    let estimatedFullUsd = null;
    let basis = 'calibrating';

    if (usdRes.est > 0 && winUsdPerTok > 0) {
      estimatedFullUsd = +usdRes.est.toFixed(2);
      estimatedFullTokens = Math.round(usdRes.est / winUsdPerTok);
      basis = usdRes.basis;
    } else if (tokRes.est > 0) {
      estimatedFullTokens = Math.round(tokRes.est);
      basis = tokRes.basis;
    } else if (entry?.pTok > 0) {
      estimatedFullTokens = Math.round(entry.pTok);
      estimatedFullUsd = entry.pUsd > 0 ? +entry.pUsd.toFixed(2) : null;
      basis = 'prior';
    }

    const externalBurn = Boolean(entry?.ext);
    let confidence = 'low';
    if (estimatedFullTokens !== null) {
      if (externalBurn || basis === 'prior') {
        confidence = 'low';
      } else if (deltaMode) {
        if (effUsed >= cfg.deltaHighU && effReqs >= cfg.deltaHighReqs) confidence = 'high';
        else if (effUsed >= cfg.deltaMedU && effReqs >= cfg.deltaMedReqs) confidence = 'medium';
        else confidence = 'low';
      } else if (effUsed >= 0.08 && effReqs >= 10) {
        confidence = 'high';
      } else if (effUsed >= cfg.coldMinUsed && effReqs >= cfg.coldMinReqs) {
        confidence = 'medium';
      }
    }

    const estimatedRemTokens = estimatedFullTokens !== null ? Math.max(0, Math.round(estimatedFullTokens * rem)) : null;
    const estimatedRemUsd = estimatedFullUsd !== null ? +Math.max(0, estimatedFullUsd * rem).toFixed(2) : null;

    return {
      observedTokens: Math.round(agg.tok),
      observedCostUsd: costEligible ? +agg.usd.toFixed(2) : null,
      requests: agg.reqs,
      usedFraction: +usedFrac.toFixed(5),
      effUsedFraction: +effUsed.toFixed(5),
      deltaMode,
      estimatedFullTokens,
      estimatedRemTokens,
      estimatedFullUsd,
      estimatedRemUsd,
      confidence,
      basis,
      externalBurn,
    };
  }

  function recomputeQuotaEstimates(allowUpdate = true) {
    const ub = hudState.usageBuckets;
    if (!ub || !qEstAccountHash()) {
      qEstState.estimates = { gemini: { h5: null, wk: null }, claude: { h5: null, wk: null } };
      return;
    }
    qEstState.estimates = {
      gemini: {
        h5: ub.gemini ? qEstEstimateSingle('gemini', '5h', ub.gemini.h5Frac, ub.gemini.h5ResetSec, allowUpdate) : null,
        wk: ub.gemini ? qEstEstimateSingle('gemini', 'weekly', ub.gemini.wkFrac, ub.gemini.wkResetSec, allowUpdate) : null,
      },
      claude: {
        h5: ub.claude ? qEstEstimateSingle('claude', '5h', ub.claude.h5Frac, ub.claude.h5ResetSec, allowUpdate) : null,
        wk: ub.claude ? qEstEstimateSingle('claude', 'weekly', ub.claude.wkFrac, ub.claude.wkResetSec, allowUpdate) : null,
      },
    };
  }

  // One-click baseline recalibration for the CURRENT authenticated account only
  function recalibrateCurrentAccountQuota() {
    const acctHash = qEstAccountHash();
    if (!acctHash) return { ok: false, reason: 'no-account' };
    qEstLoadAccountStores(acctHash);
    const nowSec = Math.floor(Date.now() / 1000);
    const ub = hudState.usageBuckets;
    const acctRec = qEstTouchAccount(acctHash, nowSec);
    acctRec.floor = nowSec;
    acctRec.b = [];
    const wins = {};
    const seedWin = (grp, win, frac, resetSec) => {
      if (typeof frac !== 'number' || !Number.isFinite(frac)) return;
      const usedFrac = Math.max(0, 1 - clamp(frac, 0, 1));
      const rm = resetSec > 0 ? Math.round(resetSec / 60) : null;
      const base = usedFrac >= 0.002 ? { atSec: nowSec, usedFrac: +usedFrac.toFixed(5), rm } : null;
      wins[`${grp}:${win}`] = qEstFreshCalEntry(rm, base);
    };
    if (ub?.gemini) {
      seedWin('gemini', '5h', ub.gemini.h5Frac, ub.gemini.h5ResetSec);
      seedWin('gemini', 'weekly', ub.gemini.wkFrac, ub.gemini.wkResetSec);
    }
    if (ub?.claude) {
      seedWin('claude', '5h', ub.claude.h5Frac, ub.claude.h5ResetSec);
      seedWin('claude', 'weekly', ub.claude.wkFrac, ub.claude.wkResetSec);
    }
    qEstState.calStore.accounts[acctHash] = { wins };
    qEstState.dirtyLedger = true;
    qEstState.dirtyCal = true;
    qEstScheduleSave();
    recomputeQuotaEstimates(false);
    renderHud();
    return { ok: true, accountHash: acctHash.slice(0, 8), recalibratedAt: new Date(nowSec * 1000).toISOString() };
  }

  // Lightweight live-only background sync: ONLY scans conversations modified AFTER this account's liveFloor
  // (captures background/parallel chats run under the current account without EVER pulling pre-floor multi-account history)
  async function runIdleUsageIndexing(expectedGen) {
    if (state.destroyed || !hudState.enabled || qEstState.indexing) return;
    const acctHash = qEstAccountHash();
    const rpc = hudState.rpcClient;
    if (!acctHash || !rpc || typeof rpc.searchConversations !== 'function' || typeof rpc.getCascadeTrajectory !== 'function') return;
    if (hudState.streaming || state.imeComposing || document.hidden) return;

    qEstLoadAccountStores(acctHash);
    const acctRec = qEstTouchAccount(acctHash);
    if (!acctRec) return;

    qEstState.indexing = true;
    qEstState.lastIndexTs = Date.now();
    try {
      if (qEstState.modelNameById.size === 0 && typeof rpc.listAvailableModels === 'function') {
        try {
          const mRes = await rpc.listAvailableModels({});
          const list = mRes?.models || mRes?.modelConfigs || Object.values(mRes || {}).find(Array.isArray) || [];
          qEstRegisterModelCatalog(list);
        } catch {}
      }
      if (state.destroyed || expectedGen !== hudState.accountGen) return;

      const sRes = await rpc.searchConversations({ query: '' });
      if (state.destroyed || expectedGen !== hudState.accountGen) return;
      const results = Array.isArray(sRes?.results) ? sRes.results : [];
      const floorSec = acctRec.floor;

      // Strictly filter to conversations modified AFTER this account's liveFloor (max 8 recent active convs)
      const recentActive = [];
      for (const item of results) {
        const cid = String(item?.cascadeId || '');
        if (!cid) continue;
        const mSec = pbTsToSec(item?.lastModifiedTime);
        if (!mSec || mSec < floorSec) continue;
        recentActive.push(cid);
        if (recentActive.length >= 8) break;
      }

      let addedAny = false;
      for (const cid of recentActive) {
        if (state.destroyed || expectedGen !== hudState.accountGen || hudState.streaming || state.imeComposing || document.hidden) break;
        await new Promise((resolve) => {
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(() => resolve(), { timeout: 900 });
          } else {
            setTimeout(resolve, 120);
          }
        });
        if (state.destroyed || expectedGen !== hudState.accountGen || hudState.streaming || state.imeComposing) break;
        try {
          const trRes = await rpc.getCascadeTrajectory({ cascadeId: cid });
          if (state.destroyed || expectedGen !== hudState.accountGen) break;
          const traj = trRes?.trajectory || trRes?.response?.trajectory || trRes;
          if (qEstIngestTrajectoryLiveOnly(acctHash, traj, cid)) addedAny = true;
        } catch {}
        await new Promise((r) => setTimeout(r, 100));
      }

      if (addedAny && !state.destroyed && expectedGen === hudState.accountGen) {
        qEstScheduleSave();
        recomputeQuotaEstimates(true);
        if (hudState.expanded) renderHud();
      }
    } catch {
    } finally {
      qEstState.indexing = false;
    }
  }

  function scheduleIdleUsageIndex({ force = false, delayMs = 2400 } = {}) {
    if (state.destroyed || !hudState.enabled || !qEstAccountHash()) return;
    if (!force && Date.now() - qEstState.lastIndexTs < 45000) return;
    if (qEstState.idleHandle) return;
    const gen = hudState.accountGen;
    qEstState.idleHandle = setTimeout(() => {
      qEstState.idleHandle = 0;
      if (state.destroyed || !hudState.enabled || gen !== hudState.accountGen) return;
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => { runIdleUsageIndexing(gen); }, { timeout: 2500 });
      } else {
        runIdleUsageIndexing(gen);
      }
    }, delayMs);
  }

  function clearQuotaEstimatorRuntime() {
    clearTimeout(qEstState.idleHandle);
    clearTimeout(qEstState.saveTimer);
    qEstState.idleHandle = 0;
    qEstState.saveTimer = 0;
    qEstState.indexing = false;
  }

  function getQuotaEstimatorDebugInfo() {
    qEstEnsureLoaded();
    const acctHash = qEstAccountHash();
    const acctKeys = Object.keys(qEstState.ledgerStore.accounts || {});
    const cur = acctHash ? qEstState.ledgerStore.accounts[acctHash] : null;
    const calWins = acctHash ? qEstState.calStore.accounts?.[acctHash]?.wins || {} : {};
    return {
      accountHash: acctHash ? acctHash.slice(0, 8) : '',
      storedAccounts: acctKeys.length,
      liveFloorSec: cur?.floor || 0,
      bucketCount: cur?.b?.length || 0,
      reqOwnersCount: Object.keys(qEstState.ledgerStore.reqOwners || {}).length,
      baselines: Object.fromEntries(Object.entries(calWins).map(([k, v]) => [k, v?.base || null])),
    };
  }

// >>> MODULE: src/host/native-services.js
  // =========================================================================
  // HOST BRIDGE: Antigravity Native Services (Quota RPC, Redux Store, Trajectory ASP)
  // =========================================================================
  const HUD_QUOTA_POLL_MS = 60000;
  const HUD_QUOTA_COOLDOWN_MS = 4000;

  const hudState = {
    enabled: isFeatureEnabled('hud'),
    expanded: false,
    pinned: false,
    hoverOpenTimer: 0,
    hoverCloseTimer: 0,
    pillEl: null,
    cardEl: null,
    cloudCodeService: null,
    rpcClient: null,
    reduxStore: null,
    storeUnsub: null,
    agentStateProvider: null,
    aspUnsub: null,
    aspBindGen: 0,
    aspRetryTimers: [],
    boundConvEl: null,
    boundCtxEl: null,
    lastRouteKey: '',
    serviceRootEl: null,
    serviceRetryAt: 0,
    serviceBackoffIdx: 0,
    convId: '',
    authSignature: '',
    accountKey: '',
    accountGen: 0,
    cachedAccountKey: '',
    streaming: false,
    streamPhase: '',
    activeStepIdx: -1,
    lastCompletedStepIdx: -1,
    streamStartMs: 0,
    firstTokenMs: 0,
    baseTokens: 0,
    lastMeasuredTokens: 0,
    lastSampleTs: 0,
    samples: [],
    liveTps: 0,
    lastTps: 0,
    tpsExact: false,
    lastTurnTokens: 0,
    lastThinkingTokens: 0,
    lastResponseTokens: 0,
    lastTtftSec: 0,
    lastDurationSec: 0,
    contextUsed: 0,
    contextMax: 0,
    endTimer: 0,
    tierName: '',
    selectedModel: '',
    geminiPct: null,
    geminiFrac: null,
    geminiResetSec: 0,
    claudePct: null,
    claudeFrac: null,
    claudeResetSec: 0,
    usageBuckets: null,
    usageSig: '',
    quotaSource: 'none',
    quotaInFlight: false,
    quotaInFlightPromise: null,
    quotaUpdatedAt: 0,
    lastQuotaAttemptTs: 0,
    lastQuotaReadTs: 0,
    pollTimer: 0,
    cardTickTimer: 0,
    quotaDebounceTimer: 0,
    bootRetryTimers: [],
    lastPillHtml: '',
    lastCardHtml: '',
  };

  function hydrateQuotaCache() {
    try {
      const raw = window.localStorage?.getItem(QUOTA_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && cached.ts && Date.now() - cached.ts < 6 * 3600 * 1000) {
          hudState.usageBuckets = cached;
          hudState.quotaUpdatedAt = cached.ts;
          hudState.quotaSource = 'cache';
          hudState.cachedAccountKey = String(cached.accountKey || '');
        }
      }
    } catch {}
  }
  hydrateQuotaCache();

  function getModelCtxFromFiber() {
    const box = document.querySelector('[data-testid="agent-input-box"]');
    if (!box) return null;
    const mb = Array.from(box.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-haspopup') === 'menu' && (b.innerText || '').trim().length > 2
    );
    if (!mb) return null;
    const fk = Object.keys(mb).find((k) => k.startsWith('__reactFiber$'));
    let f = fk ? mb[fk] : null;
    for (let up = 0; up < 35 && f; up++) {
      const v = f.memoizedProps?.value;
      if (v && typeof v === 'object' && Array.isArray(v.modelOptions) && v.userStatus) {
        return { ctx: v, modelBtnText: (mb.innerText || '').replace(/\s+/g, ' ').trim() };
      }
      f = f.return;
    }
    return null;
  }

  function getAccountKeyFromState(st) {
    if (!st || typeof st !== 'object') return '';
    const email = st.userStatus?.email || st.authState?.context?.email || '';
    const uid = st.authState?.context?.userId || st.authState?.context?.accountId || '';
    return String(email || uid || '').trim().toLowerCase();
  }

  function clearQuotaStateAndCache(nextAccountKey = '') {
    hudState.accountGen += 1;
    clearQuotaEstimatorRuntime();
    hudState.usageBuckets = null;
    hudState.usageSig = '';
    hudState.quotaUpdatedAt = 0;
    hudState.geminiPct = null;
    hudState.geminiFrac = null;
    hudState.geminiResetSec = 0;
    hudState.claudePct = null;
    hudState.claudeFrac = null;
    hudState.claudeResetSec = 0;
    hudState.quotaSource = 'none';
    hudState.accountKey = nextAccountKey;
    hudState.cachedAccountKey = nextAccountKey;
    qEstLoadAccountStores(qEstAccountHash());
    try { window.localStorage?.removeItem(QUOTA_CACHE_KEY); } catch {}
  }

  function getActiveRouteConvId() {
    const m = String(window.location?.pathname || '').match(/\/c\/([a-f0-9-]{16,})/i);
    if (m) return m[1];
    const sel = document.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]');
    const cid = sel?.getAttribute('data-cascade-id');
    return cid ? String(cid).trim() : '';
  }

  function clearAspRetryTimers() {
    for (const tid of hudState.aspRetryTimers) clearTimeout(tid);
    hudState.aspRetryTimers = [];
  }

  function resetConversationTelemetry(nextConvId = '') {
    clearTimeout(hudState.quotaDebounceTimer);
    hudState.quotaDebounceTimer = 0;
    hudState.convId = nextConvId;
    hudState.streaming = false;
    hudState.streamPhase = '';
    hudState.activeStepIdx = -1;
    hudState.lastCompletedStepIdx = -1;
    hudState.streamStartMs = 0;
    hudState.firstTokenMs = 0;
    hudState.baseTokens = 0;
    hudState.lastMeasuredTokens = 0;
    hudState.lastSampleTs = 0;
    hudState.samples = [];
    hudState.liveTps = 0;
    hudState.lastTps = 0;
    hudState.tpsExact = false;
    hudState.lastTurnTokens = 0;
    hudState.lastThinkingTokens = 0;
    hudState.lastResponseTokens = 0;
    hudState.lastTtftSec = 0;
    hudState.lastDurationSec = 0;
    hudState.contextUsed = 0;
    hudState.contextMax = 0;
  }

  function resolveActiveAspFromDom() {
    const ctxEl = document.querySelector('[data-testid="context-usage-indicator"]');
    const boxEl = document.querySelector('[data-testid="agent-input-box"]');
    const convEl = document.querySelector('[data-testid="conversation-view"]');
    const seeds = [ctxEl, boxEl?.querySelector('button[aria-haspopup="menu"]'), boxEl, convEl].filter(Boolean);

    let asp = null;
    let selectedModelObj = null;
    for (const el of seeds) {
      const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      let f = fk ? el[fk] : null;
      for (let depth = 0; depth < 90 && f; depth++) {
        const v = f.memoizedProps?.value;
        if (v && typeof v === 'object' && v.cascadeContext?.state?.agentStateProvider) {
          asp = v.cascadeContext.state.agentStateProvider;
          selectedModelObj = v.cascadeContext.state.selectedModel || null;
          break;
        }
        f = f.return;
      }
      if (asp) break;
    }
    return { asp, selectedModelObj, ctxEl, convEl };
  }

  function syncActiveConversation({ force = false, retry = true } = {}) {
    if (state.destroyed || !hudState.enabled) return false;
    const routeKey = `${window.location?.pathname || ''}|${getActiveRouteConvId()}`;
    const routeChanged = routeKey !== hudState.lastRouteKey;
    const domDisconnected =
      (hudState.boundConvEl && !hudState.boundConvEl.isConnected) ||
      (hudState.boundCtxEl && !hudState.boundCtxEl.isConnected) ||
      (!hudState.boundCtxEl && Boolean(document.querySelector('[data-testid="context-usage-indicator"]')));

    if (!force && !routeChanged && !domDisconnected && hudState.agentStateProvider) {
      return false;
    }
    hudState.lastRouteKey = routeKey;

    const { asp, selectedModelObj, ctxEl, convEl } = resolveActiveAspFromDom();
    hudState.boundConvEl = convEl || null;
    hudState.boundCtxEl = ctxEl || null;

    if (selectedModelObj?.label) {
      hudState.selectedModel = String(selectedModelObj.label);
    }

    const expectedCid = getActiveRouteConvId();
    let aspCid = '';
    if (asp) {
      try { aspCid = String(asp.getState()?.conversationId || ''); } catch {}
    }

    if (asp && asp !== hudState.agentStateProvider) {
      clearAspRetryTimers();
      bindAgentStateProvider(asp);
      if (Date.now() - (hudState.quotaUpdatedAt || 0) > 20000) {
        fetchNativeQuotaSummary({ forceRefresh: true });
      }
      return true;
    }

    // Route changed before React committed the new conversation's ASP -> clear stale state & bounded retry
    if (routeChanged && expectedCid && expectedCid !== hudState.convId) {
      if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
      hudState.agentStateProvider = null;
      hudState.aspBindGen += 1;
      resetConversationTelemetry(expectedCid);
      renderHud();
      if (retry) {
        clearAspRetryTimers();
        const gen = hudState.aspBindGen;
        for (const ms of [60, 220, 600]) {
          hudState.aspRetryTimers.push(setTimeout(() => {
            if (!state.destroyed && hudState.enabled && gen === hudState.aspBindGen) {
              syncActiveConversation({ force: true, retry: false });
            }
          }, ms));
        }
      }
      return true;
    }

    if (!asp && hudState.agentStateProvider && !convEl) {
      if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
      hudState.agentStateProvider = null;
      hudState.aspBindGen += 1;
      resetConversationTelemetry('');
      renderHud();
      return true;
    }

    if (asp && asp === hudState.agentStateProvider && aspCid && aspCid !== hudState.convId) {
      onAgentStateChange(asp, hudState.aspBindGen);
      return true;
    }
    return false;
  }

  function resolveNativeServices({ force = false } = {}) {
    if (hudState.serviceRootEl && !hudState.serviceRootEl.isConnected) {
      hudState.serviceRootEl = null;
      hudState.serviceBackoffIdx = 0;
      hudState.serviceRetryAt = 0;
      hudState.cloudCodeService = null;
      hudState.rpcClient = null;
      if (hudState.storeUnsub) { try { hudState.storeUnsub(); } catch {} hudState.storeUnsub = null; }
      hudState.reduxStore = null;
      if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
      hudState.agentStateProvider = null;
      hudState.aspBindGen += 1;
    }

    // Always keep foreground conversation's ASP fresh (cheap O(1) when route/DOM unchanged)
    syncActiveConversation({ force });

    let ccs = hudState.cloudCodeService;
    let store = hudState.reduxStore;
    let rpc = hudState.rpcClient;
    let asp = hudState.agentStateProvider;

    if (!force && ccs && store && rpc && asp) {
      return { ccs, store, rpc, asp };
    }
    const now = Date.now();
    if (!force && hudState.serviceRetryAt && now < hudState.serviceRetryAt) {
      return { ccs, store, rpc, asp };
    }

    const seeds = [
      document.querySelector('[data-testid="context-usage-indicator"]'),
      document.querySelector('[data-testid="agent-input-box"] button[aria-haspopup="menu"]'),
      document.querySelector('[data-testid="agent-input-box"]'),
      document.querySelector('[data-testid="conversation-view"]'),
      document.getElementById('root')?.firstElementChild,
      document.body?.firstElementChild,
    ].filter(Boolean);

    let selectedModelObj = null;

    for (const el of seeds) {
      const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      let f = fk ? el[fk] : null;
      for (let depth = 0; depth < 420 && f; depth++) {
        const v = f.memoizedProps?.value;
        if (v && typeof v === 'object') {
          if (!asp && v.cascadeContext?.state?.agentStateProvider) {
            asp = v.cascadeContext.state.agentStateProvider;
            selectedModelObj = v.cascadeContext.state.selectedModel || null;
          }
          if (!ccs && v.core?.cloudCodeService && typeof v.core.cloudCodeService.retrieveUserQuotaSummary === 'function') {
            ccs = v.core.cloudCodeService;
          }
          if (!rpc && typeof v.getCascadeTrajectory === 'function' && typeof v.searchConversations === 'function') {
            rpc = v;
          }
          if (!store && v.store && typeof v.store.getState === 'function' && typeof v.store.subscribe === 'function') {
            try {
              const st = v.store.getState();
              if (st && typeof st === 'object' && 'modelQuotaApi' in st) {
                store = v.store;
              }
            } catch {}
          }
        }
        if (ccs && store && rpc && asp) break;
        f = f.return;
      }
      if (ccs && store && rpc && asp) break;
    }

    hudState.serviceRootEl = document.getElementById('root')?.firstElementChild || seeds[0] || null;

    if (ccs && ccs !== hudState.cloudCodeService) {
      hudState.cloudCodeService = ccs;
    }
    if (rpc && rpc !== hudState.rpcClient) {
      hudState.rpcClient = rpc;
    }
    if (store && store !== hudState.reduxStore) {
      if (hudState.storeUnsub) { try { hudState.storeUnsub(); } catch {} hudState.storeUnsub = null; }
      hudState.reduxStore = store;
      try {
        const st = store.getState();
        const curKey = getAccountKeyFromState(st);
        if (curKey) {
          if (hudState.cachedAccountKey && hudState.cachedAccountKey !== curKey) {
            clearQuotaStateAndCache(curKey);
          } else {
            hudState.accountKey = curKey;
            hudState.cachedAccountKey = curKey;
            qEstLoadAccountStores(qEstAccountHash());
          }
        }
        hudState.storeUnsub = store.subscribe(() => onReduxStoreChange());
      } catch {}
    }
    if (asp && asp !== hudState.agentStateProvider) {
      bindAgentStateProvider(asp);
    }
    if (selectedModelObj?.label && !hudState.selectedModel) {
      hudState.selectedModel = String(selectedModelObj.label);
    }

    if (ccs && store && rpc && asp) {
      hudState.serviceBackoffIdx = 0;
      hudState.serviceRetryAt = 0;
    } else {
      const delays = [15000, 60000, 300000];
      const delay = delays[Math.min(hudState.serviceBackoffIdx, delays.length - 1)];
      hudState.serviceRetryAt = Date.now() + delay;
      hudState.serviceBackoffIdx = Math.min(hudState.serviceBackoffIdx + 1, delays.length - 1);
    }
    return { ccs, store, rpc, asp };
  }

  function classifyBucketWindow(bucket, nowMs = Date.now()) {
    const w = String(bucket?.window || '').trim().toLowerCase();
    const idName = `${bucket?.bucketId || ''} ${bucket?.displayName || ''}`.toLowerCase();
    if (w === '5h' || /(?:^|[-_\s])5h(?:$|[-_\s])|five[-_\s]?hour/.test(w) || /(?:^|[-_\s])5h(?:$|[-_\s])|five[-_\s]?hour/.test(idName)) {
      return '5h';
    }
    if (w === 'weekly' || w === '7d' || /week/.test(w) || /week/.test(idName)) {
      return 'weekly';
    }
    const resetSec = pbTsToSec(bucket?.resetTime);
    if (resetSec > 0 && resetSec * 1000 <= nowMs + 6 * 3600 * 1000) return '5h';
    return 'weekly';
  }

  function extractBucketMetrics(bucket, nowMs = Date.now()) {
    if (!bucket || typeof bucket !== 'object') return null;
    const resetSec = pbTsToSec(bucket.resetTime);
    let frac = null;
    if (bucket.disabled === true) {
      frac = 0;
    } else if (bucket.remaining?.case === 'remainingFraction' && Number.isFinite(Number(bucket.remaining.value))) {
      frac = clamp(Number(bucket.remaining.value), 0, 1);
    } else if (Number.isFinite(Number(bucket.remainingFraction))) {
      frac = clamp(Number(bucket.remainingFraction), 0, 1);
    } else if (resetSec > 0 && resetSec * 1000 > nowMs) {
      frac = 0;
    }
    if (frac === null) return null;
    return {
      frac,
      pct: Math.round(frac * 100),
      pct1: +(frac * 100).toFixed(1),
      resetSec,
      disabled: Boolean(bucket.disabled),
      desc: String(bucket.description || ''),
    };
  }

  function normalizeQuotaGroups(groups, source = 'native-rpc', ts = Date.now()) {
    if (!Array.isArray(groups) || groups.length === 0) return null;
    qEstRegisterGroupHints(groups);
    const out = { gemini: null, claude: null, extraGroups: [], ts, source };
    const ensurePool = (key) => {
      if (!out[key]) out[key] = { h5: null, h5Frac: null, h5Pct1: null, h5ResetSec: 0, h5ResetText: '', wk: null, wkFrac: null, wkPct1: null, wkResetSec: 0, wkResetText: '' };
      return out[key];
    };
    const assignBucket = (pool, win, m) => {
      if (win === '5h') {
        if (pool.h5 === null || m.frac < (pool.h5Frac ?? 2)) {
          pool.h5 = m.pct;
          pool.h5Frac = m.frac;
          pool.h5Pct1 = m.pct1;
          pool.h5ResetSec = m.resetSec;
          pool.h5ResetText = '';
        }
      } else {
        if (pool.wk === null || m.frac < (pool.wkFrac ?? 2)) {
          pool.wk = m.pct;
          pool.wkFrac = m.frac;
          pool.wkPct1 = m.pct1;
          pool.wkResetSec = m.resetSec;
          pool.wkResetText = '';
        }
      }
    };

    for (const grp of groups) {
      const gName = String(grp?.displayName || '');
      const buckets = Array.isArray(grp?.buckets) ? grp.buckets : [];
      if (!buckets.length) continue;
      const is3pGroup = /claude|gpt|opus|sonnet|third|3p/i.test(gName) || buckets.some((b) => /^3p[-_]/i.test(String(b?.bucketId || '')));
      const isGeminiGroup = !is3pGroup && /gemini|orchestrator/i.test(gName);
      if (is3pGroup || isGeminiGroup) {
        const pool = ensurePool(is3pGroup ? 'claude' : 'gemini');
        for (const b of buckets) {
          const m = extractBucketMetrics(b, ts);
          if (!m) continue;
          assignBucket(pool, classifyBucketWindow(b, ts), m);
        }
      } else {
        const extra = { name: gName || 'Other', h5: null, h5Frac: null, h5Pct1: null, h5ResetSec: 0, wk: null, wkFrac: null, wkPct1: null, wkResetSec: 0 };
        for (const b of buckets) {
          const m = extractBucketMetrics(b, ts);
          if (!m) continue;
          assignBucket(extra, classifyBucketWindow(b, ts), m);
        }
        if (extra.h5 !== null || extra.wk !== null) out.extraGroups.push(extra);
      }
    }
    if (!out.gemini && !out.claude && !out.extraGroups.length) return null;
    return out;
  }

  function applyNormalizedQuota(normalized) {
    if (!normalized) return false;
    const sig = JSON.stringify({
      g: normalized.gemini,
      c: normalized.claude,
      e: normalized.extraGroups,
    });
    hudState.usageBuckets = normalized;
    hudState.quotaUpdatedAt = normalized.ts || Date.now();
    hudState.quotaSource = normalized.source || 'native-rpc';
    if (normalized.gemini?.h5 != null) {
      hudState.geminiPct = normalized.gemini.h5;
      if (typeof normalized.gemini.h5Frac === 'number') hudState.geminiFrac = normalized.gemini.h5Frac;
      if (normalized.gemini.h5ResetSec) hudState.geminiResetSec = normalized.gemini.h5ResetSec;
    }
    if (normalized.claude?.h5 != null) {
      hudState.claudePct = normalized.claude.h5;
      if (typeof normalized.claude.h5Frac === 'number') hudState.claudeFrac = normalized.claude.h5Frac;
      if (normalized.claude.h5ResetSec) hudState.claudeResetSec = normalized.claude.h5ResetSec;
    }
    const cachePayload = hudState.accountKey ? { ...normalized, accountKey: hudState.accountKey } : normalized;
    try { window.localStorage?.setItem(QUOTA_CACHE_KEY, JSON.stringify(cachePayload)); } catch {}
    if (hudState.accountKey) hudState.cachedAccountKey = hudState.accountKey;
    recomputeQuotaEstimates(normalized.source === 'native-rpc' || normalized.source === 'redux');
    scheduleIdleUsageIndex({ force: false, delayMs: 2500 });
    const changed = sig !== hudState.usageSig;
    hudState.usageSig = sig;
    return changed;
  }

  async function fetchNativeQuotaSummary({ forceRefresh = false, manual = false, forceResolve = false } = {}) {
    if (state.destroyed || !hudState.enabled) return false;
    if (hudState.quotaInFlightPromise) return hudState.quotaInFlightPromise;
    const now = Date.now();
    if (!manual && now - hudState.lastQuotaAttemptTs < HUD_QUOTA_COOLDOWN_MS) return false;

    const { ccs, store } = resolveNativeServices({ force: Boolean(manual || forceResolve) });
    if (store) {
      try {
        const st = store.getState();
        if (st?.authState?.state === 'signedOut') return false;
        const curKey = getAccountKeyFromState(st);
        if (curKey) {
          hudState.accountKey = curKey;
          qEstLoadAccountStores(qEstAccountHash());
        }
        const plan = st?.userStatus?.planStatus?.planInfo?.planName || st?.userStatus?.userTier?.name || '';
        if (plan) hudState.tierName = plan;
      } catch {}
    }
    if (!ccs || typeof ccs.retrieveUserQuotaSummary !== 'function') return false;

    const reqAcctGen = hudState.accountGen;
    hudState.quotaInFlight = true;
    hudState.lastQuotaAttemptTs = now;
    if (manual && hudState.expanded) renderHud();

    const p = (async () => {
      try {
        const res = await ccs.retrieveUserQuotaSummary(Boolean(forceRefresh));
        if (state.destroyed || reqAcctGen !== hudState.accountGen) return false;
        const groups = res?.response?.groups || res?.groups;
        const norm = normalizeQuotaGroups(groups, 'native-rpc', Date.now());
        if (norm) {
          applyNormalizedQuota(norm);
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        hudState.quotaInFlight = false;
        hudState.quotaInFlightPromise = null;
        if (!state.destroyed && hudState.enabled) renderHud();
      }
    })();
    hudState.quotaInFlightPromise = p;
    return p;
  }

  function scheduleQuotaRefreshAfterTurn(delayMs = 1000) {
    clearTimeout(hudState.quotaDebounceTimer);
    hudState.quotaDebounceTimer = setTimeout(() => {
      if (!state.destroyed && hudState.enabled && !document.hidden) {
        fetchNativeQuotaSummary({ forceRefresh: true });
      }
    }, delayMs);
  }

  function onReduxStoreChange() {
    if (state.destroyed || !hudState.enabled || !hudState.reduxStore) return;
    try {
      const st = hudState.reduxStore.getState();
      if (!st) return;
      const curKey = getAccountKeyFromState(st);
      const authSig = `${st.authState?.state || ''}|${st.authState?.context?.authSuccessCount ?? ''}|${curKey}`;
      if (hudState.authSignature && authSig !== hudState.authSignature) {
        hudState.authSignature = authSig;
        hudState.serviceBackoffIdx = 0;
        hudState.serviceRetryAt = 0;
        clearQuotaStateAndCache(curKey);
        renderHud();
        if (st.authState?.state === 'signedIn') {
          setTimeout(() => fetchNativeQuotaSummary({ forceRefresh: true, manual: true, forceResolve: true }), 450);
        }
      } else if (!hudState.authSignature) {
        hudState.authSignature = authSig;
        if (curKey) {
          if (hudState.cachedAccountKey && hudState.cachedAccountKey !== curKey) {
            clearQuotaStateAndCache(curKey);
            renderHud();
            if (st.authState?.state === 'signedIn') {
              setTimeout(() => fetchNativeQuotaSummary({ forceRefresh: true, manual: true }), 300);
            }
          } else {
            hudState.accountKey = curKey;
          }
        }
      }

      const plan = st.userStatus?.planStatus?.planInfo?.planName || st.userStatus?.userTier?.name || '';
      if (plan && plan !== hudState.tierName) hudState.tierName = plan;

      const qEntry = st.modelQuotaApi?.queries?.all;
      if (qEntry?.status === 'fulfilled' && Array.isArray(qEntry.data?.groups) && qEntry.fulfilledTimeStamp) {
        if (qEntry.fulfilledTimeStamp > (hudState.quotaUpdatedAt || 0) + 500) {
          const norm = normalizeQuotaGroups(qEntry.data.groups, 'redux', qEntry.fulfilledTimeStamp);
          if (norm) {
            applyNormalizedQuota(norm);
            renderHud();
          }
        }
      }
    } catch {}
  }

  function harvestViewUsageSubmenu() {
    const menus = document.querySelectorAll('[role="menu"][data-nested], [data-base-ui-portal] [role="menu"]');
    for (const m of menus) {
      const txt = m.innerText || '';
      if (!/Weekly limit|5h limit/i.test(txt)) continue;
      const parseSection = (pattern) => {
        const idx = txt.search(pattern);
        if (idx === -1) return null;
        const slice = txt.slice(idx, idx + 240);
        const wkMatch = slice.match(/Weekly limit[\s\S]{0,40}?(\d+)%\s*left(?:\s*(Resets in [^\n]+))?/i);
        const h5Match = slice.match(/5h limit[\s\S]{0,40}?(\d+)%\s*left(?:\s*(Resets in [^\n]+))?/i);
        if (!wkMatch && !h5Match) return null;
        return {
          wk: wkMatch ? Number(wkMatch[1]) : null,
          wkResetText: wkMatch?.[2]?.trim() || '',
          wkResetSec: 0,
          h5: h5Match ? Number(h5Match[1]) : null,
          h5ResetText: h5Match?.[2]?.trim() || '',
          h5ResetSec: 0,
        };
      };
      const gemini = parseSection(/Gemini Models/i);
      const claude = parseSection(/Claude(?:\s+and\s+GPT)?\s+models/i);
      if (gemini || claude) {
        if (hudState.quotaSource === 'native-rpc' && Date.now() - hudState.quotaUpdatedAt < 15000) return false;
        return applyNormalizedQuota({ gemini, claude, extraGroups: [], ts: Date.now(), source: 'dom' });
      }
    }
    return false;
  }

  function syncHudQuota(force = false) {
    const now = Date.now();
    if (!force && now - hudState.lastQuotaReadTs < 2500) return;
    hudState.lastQuotaReadTs = now;
    resolveNativeServices({ force });
    const res = getModelCtxFromFiber();
    if (!res) return;
    const { ctx, modelBtnText } = res;
    hudState.selectedModel = modelBtnText || ctx.selectedModel?.label || '';
    const plan = ctx.userStatus?.planStatus?.planInfo?.planName || ctx.userStatus?.userTier?.name || '';
    if (plan) hudState.tierName = plan;
    let gMin = null;
    let gFrac = null;
    let gReset = 0;
    let cMin = null;
    let cFrac = null;
    let cReset = 0;
    qEstRegisterModelCatalog(ctx.modelOptions || []);
    for (const m of ctx.modelOptions || []) {
      const lbl = String(m.label || '');
      const rem = m.quotaInfo?.remainingFraction;
      if (typeof rem !== 'number' || !Number.isFinite(rem)) continue;
      const f = clamp(rem, 0, 1);
      const pct = Math.round(f * 100);
      const rSec = pbTsToSec(m.quotaInfo?.resetTime);
      if (/claude|gpt|opus|sonnet/i.test(lbl)) {
        if (cFrac === null || f < cFrac) { cMin = pct; cFrac = f; cReset = rSec; }
      } else if (/gemini|orchestrator/i.test(lbl)) {
        if (gFrac === null || f < gFrac) { gMin = pct; gFrac = f; gReset = rSec; }
      }
    }
    if (gMin !== null) { hudState.geminiPct = gMin; hudState.geminiFrac = gFrac; hudState.geminiResetSec = gReset; }
    if (cMin !== null) { hudState.claudePct = cMin; hudState.claudeFrac = cFrac; hudState.claudeResetSec = cReset; }
  }

  function getStepsEntriesFromSlice(ts) {
    if (!ts) return [];
    const raw = ts.stepsInSlice;
    if (!raw) return [];
    if (raw instanceof Map) return [...raw.entries()].map(([k, v]) => [Number(k), v]).sort((a, b) => a[0] - b[0]);
    if (Array.isArray(raw)) return raw.map((v, i) => [i, v]);
    return Object.entries(raw).map(([k, v]) => [Number(k), v]).sort((a, b) => a[0] - b[0]);
  }

  function extractCompletedStepMetrics(step) {
    const meta = step?.metadata;
    if (!meta) return null;
    const u = meta.modelUsage;
    const outTok = Number(u?.outputTokens || 0);
    const thinkTok = Number(u?.thinkingOutputTokens || 0);
    const respTok = Number(u?.responseOutputTokens || 0);
    const createdNs = pbTsToNs(meta.createdAt);
    const viewableNs = pbTsToNs(meta.viewableAt);
    const endNs = pbTsToNs(meta.finishedGeneratingAt) || pbTsToNs(meta.completedAt);
    const totalSec = createdNs > 0n && endNs > createdNs ? Number(endNs - createdNs) / 1e9 : 0;
    const ttftSec = createdNs > 0n && viewableNs > createdNs && viewableNs <= endNs ? Number(viewableNs - createdNs) / 1e9 : 0;
    const streamSec = viewableNs > 0n && endNs > viewableNs ? Number(endNs - viewableNs) / 1e9 : 0;

    let tps = 0;
    if (outTok > 0 && totalSec >= 0.5) {
      if (streamSec >= 0.5 && outTok >= 15) {
        const sTps = outTok / streamSec;
        tps = sTps <= 350 ? sTps : outTok / totalSec;
      } else {
        tps = outTok / totalSec;
      }
      tps = clamp(tps, 0, 999);
    }
    return {
      outTok: Number.isFinite(outTok) && outTok > 0 ? Math.round(outTok) : 0,
      thinkTok: Number.isFinite(thinkTok) && thinkTok > 0 ? Math.round(thinkTok) : 0,
      respTok: Number.isFinite(respTok) && respTok > 0 ? Math.round(respTok) : 0,
      totalSec,
      ttftSec,
      streamSec,
      tps,
      hasUsage: outTok > 0,
    };
  }

  function hydrateLatestCompletedStep(entries) {
    for (let i = entries.length - 1; i >= 0; i--) {
      const [idx, s] = entries[i];
      if (s?.step?.case !== 'plannerResponse') continue;
      if (s.status !== 3) continue;
      const m = extractCompletedStepMetrics(s);
      if (m && m.hasUsage && m.tps > 0) {
        hudState.lastCompletedStepIdx = idx;
        hudState.lastTps = m.tps;
        hudState.tpsExact = true;
        hudState.lastTurnTokens = m.outTok;
        hudState.lastThinkingTokens = m.thinkTok;
        hudState.lastResponseTokens = m.respTok;
        hudState.lastTtftSec = m.ttftSec;
        hudState.lastDurationSec = m.totalSec;
        return true;
      }
    }
    return false;
  }

  function onAgentStateChange(sourceAsp = hudState.agentStateProvider, bindGen = hudState.aspBindGen) {
    if (state.destroyed || !hudState.enabled || !hudState.agentStateProvider) return;
    if (sourceAsp !== hudState.agentStateProvider || bindGen !== hudState.aspBindGen) return;
    let snap = null;
    try { snap = hudState.agentStateProvider.getState(); } catch { return; }
    if (!snap) return;

    const entries = getStepsEntriesFromSlice(snap.trajectorySlice);
    const cid = String(snap.conversationId || '');
    const cwu = snap.contextWindowUsage;
    const hasCwu = Boolean(cwu && typeof cwu.estimatedTokensUsed === 'number' && typeof cwu.maxContextTokens === 'number' && cwu.maxContextTokens > 0);

    if (cid && cid !== hudState.convId) {
      resetConversationTelemetry(cid);
      if (hasCwu) {
        hudState.contextUsed = cwu.estimatedTokensUsed;
        hudState.contextMax = cwu.maxContextTokens;
      }
      hydrateLatestCompletedStep(entries);
      if (qEstIngestLiveSteps(cid, entries)) recomputeQuotaEstimates(false);
      syncHudQuota(false);
      renderHud();
      return;
    }

    if (hasCwu) {
      hudState.contextUsed = cwu.estimatedTokensUsed;
      hudState.contextMax = cwu.maxContextTokens;
    } else if (!cwu && entries.length === 0) {
      hudState.contextUsed = 0;
      hudState.contextMax = 0;
    }

    if (cid && qEstIngestLiveSteps(cid, entries)) {
      recomputeQuotaEstimates(false);
    }

    let latestIdx = -1;
    let latestStep = null;
    for (let i = entries.length - 1; i >= 0; i--) {
      const [idx, s] = entries[i];
      if (s?.step?.case === 'plannerResponse') {
        latestIdx = idx;
        latestStep = s;
        break;
      }
    }

    const now = performance.now();
    const isRunning = snap.fullyIdle === false;

    if (latestStep) {
      const done = latestStep.status === 3 || Boolean(latestStep.metadata?.finishedGeneratingAt);
      if (!done) {
        const val = latestStep.step?.value || {};
        const thinkText = String(val.thinking || '');
        const respText = String(val.response || val.modifiedResponse || '');
        const thinkTok = estimateTokens(thinkText);
        const respTok = estimateTokens(respText);
        const curTok = thinkTok + respTok;

        if (!hudState.streaming || hudState.activeStepIdx !== latestIdx) {
          hudState.streaming = true;
          hudState.activeStepIdx = latestIdx;
          const createdNs = pbTsToNs(latestStep.metadata?.createdAt);
          const createdAgoMs = createdNs > 0n ? clamp(Date.now() - Number(createdNs / 1000000n), 0, 120000) : 0;
          hudState.streamStartMs = now - createdAgoMs;
          hudState.firstTokenMs = curTok > 0.5 ? now : 0;
          hudState.baseTokens = 0;
          hudState.lastMeasuredTokens = curTok;
          hudState.samples = curTok > 0 ? [{ ts: now, tok: curTok }] : [];
          hudState.liveTps = 0;
          hudState.tpsExact = false;
        }

        hudState.streamPhase = respText.length > 0 ? 'streaming' : (thinkText.length > 0 ? 'thinking' : 'waiting');

        if (curTok > hudState.lastMeasuredTokens + 0.2) {
          if (!hudState.firstTokenMs) {
            hudState.firstTokenMs = now;
            hudState.lastTtftSec = Math.max(0.05, (now - hudState.streamStartMs) / 1000);
          }
          hudState.lastMeasuredTokens = curTok;
          if (now - hudState.lastSampleTs >= 140 || hudState.samples.length < 2) {
            hudState.lastSampleTs = now;
            hudState.samples.push({ ts: now, tok: curTok });
            while (hudState.samples.length > 2 && now - hudState.samples[0].ts > 2000) {
              hudState.samples.shift();
            }
            const first = hudState.samples[0];
            const dtSec = (now - first.ts) / 1000;
            if (dtSec >= 0.25 && curTok > first.tok) {
              const instTps = clamp((curTok - first.tok) / dtSec, 0, 450);
              hudState.liveTps = hudState.liveTps > 0 ? hudState.liveTps * 0.62 + instTps * 0.38 : instTps;
            }
          }
          hudState.lastTurnTokens = Math.round(curTok);
          hudState.lastThinkingTokens = Math.round(thinkTok);
          hudState.lastResponseTokens = Math.round(respTok);
          hudState.lastDurationSec = Math.max(0.1, (now - hudState.streamStartMs) / 1000);
        }
        renderHud();
        return;
      }

      if (latestIdx !== hudState.lastCompletedStepIdx) {
        const m = extractCompletedStepMetrics(latestStep);
        const wasStreaming = hudState.streaming;
        hudState.streaming = false;
        hudState.streamPhase = '';
        hudState.activeStepIdx = -1;
        hudState.lastCompletedStepIdx = latestIdx;
        if (m && m.hasUsage) {
          hudState.lastTurnTokens = m.outTok;
          hudState.lastThinkingTokens = m.thinkTok;
          hudState.lastResponseTokens = m.respTok;
          if (m.ttftSec > 0) hudState.lastTtftSec = m.ttftSec;
          if (m.totalSec > 0) hudState.lastDurationSec = m.totalSec;
          if (m.tps > 0) {
            hudState.lastTps = m.tps;
            hudState.tpsExact = true;
          } else if (hudState.liveTps > 0) {
            hudState.lastTps = hudState.liveTps;
            hudState.tpsExact = false;
          }
        } else if (wasStreaming && hudState.liveTps > 0) {
          hudState.lastTps = hudState.liveTps;
          hudState.tpsExact = false;
        }
        hudState.liveTps = 0;
        hudState.samples = [];
        scheduleQuotaRefreshAfterTurn(1200);
        renderHud();
        return;
      }
    }

    if (!isRunning && hudState.streaming) {
      hudState.streaming = false;
      hudState.streamPhase = '';
      if (hudState.liveTps > 0 && !hudState.tpsExact) hudState.lastTps = hudState.liveTps;
      hudState.liveTps = 0;
      hudState.samples = [];
      scheduleQuotaRefreshAfterTurn(1200);
      renderHud();
    } else if (isRunning && !hudState.streaming && latestStep && latestStep.status !== 3) {
      renderHud();
    }
  }

  function bindAgentStateProvider(asp) {
    if (!asp || asp === hudState.agentStateProvider) return;
    if (hudState.aspUnsub) {
      try { hudState.aspUnsub(); } catch {}
      hudState.aspUnsub = null;
    }
    hudState.aspBindGen += 1;
    const gen = hudState.aspBindGen;
    hudState.agentStateProvider = asp;
    resetConversationTelemetry('');
    try {
      if (typeof asp.onDidChange === 'function') {
        const disp = asp.onDidChange(() => onAgentStateChange(asp, gen));
        hudState.aspUnsub = typeof disp === 'function' ? disp : () => { try { disp?.dispose?.(); } catch {} };
      }
    } catch {}
    onAgentStateChange(asp, gen);
  }

  function probeReactContextMenuCap() {
    const sample = document.querySelector('.bg-sidebar [data-testid="conversation-row-sidebar"], .bg-sidebar a[data-testid], #root > *');
    if (!sample) return false;
    return Object.keys(sample).some((k) => k.startsWith('__reactFiber$') || k.startsWith('__reactProps$'));
  }

  function getCapabilities() {
    return {
      quotaRpc: Boolean(hudState.cloudCodeService),
      aspEvents: Boolean(hudState.agentStateProvider),
      reactCtxMenu: probeReactContextMenuCap(),
      composerFooter: Boolean(findComposerToolbarAnchor()?.footer),
      webgl2: Boolean(state.renderer),
    };
  }

// >>> MODULE: src/features/hud.js
  // =========================================================================
  // 8C. NATIVE-STYLE LIQUID GLASS TELEMETRY HUD (Live TPS + Dual-Window Quota)
  // =========================================================================
  const HUD_REFRESH_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M13.25 8a5.25 5.25 0 1 1-1.35-3.52L13.5 6.1"/>' +
    '<path d="M13.5 2.75V6.1h-3.35"/>' +
    '</svg>';
  const HUD_RECAL_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="8" cy="8" r="4.8"/>' +
    '<path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2"/>' +
    '</svg>';

  function openHudCard({ pin = false } = {}) {
    clearTimeout(hudState.hoverOpenTimer);
    clearTimeout(hudState.hoverCloseTimer);
    if (pin) hudState.pinned = true;
    const wasOpen = hudState.expanded;
    hudState.expanded = true;
    syncCardTickTimer();
    if (!wasOpen) {
      syncActiveConversation({ force: true });
      syncHudQuota(true);
      if (Date.now() - (hudState.quotaUpdatedAt || 0) > 8000) {
        fetchNativeQuotaSummary({ forceRefresh: true });
      }
      recomputeQuotaEstimates(false);
      scheduleIdleUsageIndex({ force: false, delayMs: 350 });
    }
    renderHud();
    scanAndSync();
  }

  function closeHudCard() {
    clearTimeout(hudState.hoverOpenTimer);
    clearTimeout(hudState.hoverCloseTimer);
    if (!hudState.expanded && !hudState.pinned) return;
    hudState.expanded = false;
    hudState.pinned = false;
    syncCardTickTimer();
    if (hudState.pillEl) hudState.pillEl.setAttribute('data-open', '0');
    positionTelemetryHud();
    scanAndSync();
  }

  function scheduleHudHoverOpen() {
    clearTimeout(hudState.hoverCloseTimer);
    if (hudState.expanded) return;
    clearTimeout(hudState.hoverOpenTimer);
    hudState.hoverOpenTimer = setTimeout(() => {
      if (!state.destroyed && hudState.enabled) openHudCard({ pin: false });
    }, 110);
  }

  function scheduleHudHoverClose(delayMs = 240) {
    clearTimeout(hudState.hoverOpenTimer);
    if (hudState.pinned) return;
    clearTimeout(hudState.hoverCloseTimer);
    hudState.hoverCloseTimer = setTimeout(() => {
      if (!state.destroyed && !hudState.pinned) closeHudCard();
    }, delayMs);
  }

  function getHudSummary() {
    const ub = hudState.usageBuckets;
    return {
      enabled: hudState.enabled,
      expanded: hudState.expanded,
      streaming: hudState.streaming,
      streamPhase: hudState.streamPhase,
      tps: +(hudState.streaming ? hudState.liveTps : hudState.lastTps).toFixed(1),
      tpsExact: hudState.tpsExact,
      lastTurnTokens: hudState.lastTurnTokens,
      ttftSec: +hudState.lastTtftSec.toFixed(2),
      quotaSource: hudState.quotaSource,
      quotaUpdatedAt: hudState.quotaUpdatedAt,
      nativeRpcBound: Boolean(hudState.cloudCodeService),
      nativeTrajectoryBound: Boolean(hudState.agentStateProvider),
      convId: hudState.convId,
      gemini: ub?.gemini ? {
        h5: ub.gemini.h5,
        h5Frac: ub.gemini.h5Frac,
        wk: ub.gemini.wk,
        wkFrac: ub.gemini.wkFrac,
        h5Reset: formatResetCompact(ub.gemini.h5ResetSec, ub.gemini.h5ResetText),
        wkReset: formatResetCompact(ub.gemini.wkResetSec, ub.gemini.wkResetText),
      } : { h5: hudState.geminiPct, h5Frac: hudState.geminiFrac, wk: null, wkFrac: null },
      claude: ub?.claude ? {
        h5: ub.claude.h5,
        h5Frac: ub.claude.h5Frac,
        wk: ub.claude.wk,
        wkFrac: ub.claude.wkFrac,
        h5Reset: formatResetCompact(ub.claude.h5ResetSec, ub.claude.h5ResetText),
        wkReset: formatResetCompact(ub.claude.wkResetSec, ub.claude.wkResetText),
      } : { h5: hudState.claudePct, h5Frac: hudState.claudeFrac, wk: null, wkFrac: null },
      estimates: qEstState.estimates,
      estimatorMeta: getQuotaEstimatorDebugInfo(),
      contextUsed: hudState.contextUsed,
      contextMax: hudState.contextMax,
    };
  }

  function startHudQuotaPolling() {
    clearInterval(hudState.pollTimer);
    for (const tid of hudState.bootRetryTimers) clearTimeout(tid);
    hudState.bootRetryTimers = [];
    if (!hudState.enabled || state.destroyed) return;

    const staleBoot = !hudState.quotaUpdatedAt || Date.now() - hudState.quotaUpdatedAt > 30000;
    fetchNativeQuotaSummary({ forceRefresh: staleBoot, forceResolve: true });
    for (const delay of [1500, 4500]) {
      hudState.bootRetryTimers.push(setTimeout(() => {
        if (!state.destroyed && hudState.enabled && (hudState.quotaSource !== 'native-rpc' || !hudState.agentStateProvider)) {
          fetchNativeQuotaSummary({ forceRefresh: true, forceResolve: true });
        }
      }, delay));
    }

    hudState.pollTimer = setInterval(() => {
      if (state.destroyed || !hudState.enabled || document.hidden) return;
      fetchNativeQuotaSummary({ forceRefresh: true });
    }, HUD_QUOTA_POLL_MS);
  }

  function syncCardTickTimer() {
    clearInterval(hudState.cardTickTimer);
    hudState.cardTickTimer = 0;
    if (hudState.expanded && hudState.enabled && !state.destroyed) {
      hudState.cardTickTimer = setInterval(() => {
        if (!state.destroyed && hudState.enabled && hudState.expanded && !document.hidden) {
          renderHud();
        }
      }, 15000);
    }
  }

  function findComposerToolbarAnchor() {
    const box = document.querySelector('[data-testid="agent-input-box"]');
    if (!box) return null;
    const footer = box.querySelector('.agy-composer-footer');
    if (!footer) return null;
    const permBtn = footer.querySelector('[data-testid="permissions-selector-trigger"]');
    let rightGroup = permBtn ? permBtn.parentElement : null;
    while (rightGroup && rightGroup.parentElement !== footer) {
      rightGroup = rightGroup.parentElement;
    }
    if (!rightGroup) {
      const children = [...footer.children].filter((c) => c.id !== HUD_PILL_ID);
      rightGroup = children[children.length - 1] || null;
    }
    return { box, footer, rightGroup };
  }

  function ensureHudPillMounted() {
    if (!hudState.pillEl) return false;
    const anchor = findComposerToolbarAnchor();
    if (!anchor || !anchor.footer) return false;
    const { footer, rightGroup } = anchor;
    if (rightGroup && rightGroup.parentElement === footer) {
      if (hudState.pillEl.parentElement !== footer || hudState.pillEl.nextElementSibling !== rightGroup) {
        footer.insertBefore(hudState.pillEl, rightGroup);
      }
    } else if (hudState.pillEl.parentElement !== footer) {
      footer.appendChild(hudState.pillEl);
    }
    return true;
  }

  function positionTelemetryHud() {
    const pill = hudState.pillEl;
    if (!pill) return;
    const conv = document.querySelector('[data-testid="conversation-view"]');
    const comp = document.querySelector('[data-ag-lg-kind="composer"]') || document.querySelector('.surface-composer-card') || document.querySelector('[data-testid="agent-input-box"]');
    if (!hudState.enabled || !conv || !comp || hasBrowserHoleRisk(conv) || !ensureHudPillMounted()) {
      pill.style.display = 'none';
      if (hudState.cardEl) hudState.cardEl.style.display = 'none';
      return;
    }
    const footerR = pill.parentElement?.getBoundingClientRect();
    if (!footerR || footerR.width < 400) {
      pill.style.display = 'none';
      if (hudState.cardEl) hudState.cardEl.style.display = 'none';
      return;
    }
    pill.style.display = 'inline-flex';
    pill.setAttribute('data-compact', footerR.width < 600 ? '1' : '0');
    pill.setAttribute('data-open', hudState.expanded ? '1' : '0');

    if (hudState.cardEl && hudState.expanded) {
      const pr = pill.getBoundingClientRect();
      const compR = comp.getBoundingClientRect();
      hudState.cardEl.style.display = 'block';
      const cardW = hudState.cardEl.offsetWidth || 304;
      const idealLeft = pr.left + pr.width / 2 - cardW / 2;
      const minLeft = Math.max(12, compR.left);
      const maxLeft = Math.min(window.innerWidth - cardW - 12, compR.right - cardW);
      const leftPx = Math.round(
        maxLeft >= minLeft
          ? clamp(idealLeft, minLeft, maxLeft)
          : clamp(idealLeft, 12, Math.max(12, window.innerWidth - cardW - 12))
      );
      const bottomPx = Math.max(16, Math.round(window.innerHeight - compR.top + 10));
      hudState.cardEl.style.left = `${leftPx}px`;
      hudState.cardEl.style.right = 'auto';
      hudState.cardEl.style.bottom = `${bottomPx}px`;
      const ce = state.surfaces.get(hudState.cardEl);
      if (ce) ce.rectDirty = true;
    } else if (hudState.cardEl) {
      hudState.cardEl.style.display = 'none';
    }
  }

  function renderQuotaEstimateRow(est) {
    if (!est) return '';
    const hasEst = typeof est.estimatedFullTokens === 'number' && est.estimatedFullTokens > 0;
    const hasUsed = typeof est.observedTokens === 'number' && est.observedTokens > 0;
    if (!hasEst && !hasUsed && !est.deltaMode) return '';

    const confLabel = est.confidence === 'high' ? t('hudConfHigh') : (est.confidence === 'medium' ? t('hudConfMed') : t('hudConfLow'));
    const usedPrefix = est.deltaMode ? t('hudDeltaUsed') : t('hudUsedLabel');
    const tipParts = [];
    if (hasUsed) tipParts.push(`${usedPrefix} ${formatCompactK(est.observedTokens)} tok (${est.requests} reqs)`);
    if (est.deltaMode && typeof est.effUsedFraction === 'number') {
      tipParts.push(`Δ${(est.effUsedFraction * 100).toFixed(2)}%`);
    }
    if (hasEst) {
      const remPart = est.estimatedRemTokens != null ? ` · ${t('hudEstLeft')} ~${formatCompactK(est.estimatedRemTokens)}` : '';
      tipParts.push(`${est.basis === 'prior' ? t('hudEstPrior') : t('hudEstTotal')} ~${formatCompactK(est.estimatedFullTokens)} tok${remPart}`);
    }
    if (est.estimatedFullUsd != null) {
      const usdUsed = est.observedCostUsd != null ? `${formatUsdCompact(est.observedCostUsd)} / ` : '';
      tipParts.push(`${t('hudEstApiEq')} ${usdUsed}~${formatUsdCompact(est.estimatedFullUsd)}`);
    }
    if (hasEst) tipParts.push(`${confLabel} (${est.basis})`);
    if (est.externalBurn) tipParts.push(t('hudEstExtBurn'));
    const tip = tipParts.join(' · ');

    const leftTxt = hasUsed ? `${usedPrefix} ${formatCompactK(est.observedTokens)}` : (est.deltaMode ? `${usedPrefix} 0` : '');
    let rightHtml = '';
    if (hasEst) {
      const label = est.basis === 'prior' ? t('hudEstPrior') : t('hudEstTotal');
      rightHtml = `<span class="ag-lg-hud-qest-right"><span class="ag-lg-hud-conf" data-conf="${est.confidence}"></span>${escHtml(label)} ~${formatCompactK(est.estimatedFullTokens)}</span>`;
    } else {
      rightHtml = `<span class="ag-lg-hud-qest-right">${escHtml(est.deltaMode ? t('hudDeltaCalibrating') : t('hudCalibrating'))}</span>`;
    }
    return (
      `<div class="ag-lg-hud-qest" title="${escHtml(tip)}" aria-label="${escHtml(tip)}">` +
        `<span>${escHtml(leftTxt)}</span>` +
        rightHtml +
      `</div>`
    );
  }

  function renderQuotaGroupHtml(title, pool, fallbackH5, fallbackH5Frac, fallbackResetSec, isActive, grpEst = null) {
    const h5 = pool?.h5 ?? fallbackH5;
    const h5Frac = typeof pool?.h5Frac === 'number' ? pool.h5Frac : fallbackH5Frac;
    const wk = pool?.wk ?? null;
    const wkFrac = typeof pool?.wkFrac === 'number' ? pool.wkFrac : null;
    const h5Reset = formatResetCompact(pool?.h5ResetSec || fallbackResetSec, pool?.h5ResetText || '');
    const wkReset = formatResetCompact(pool?.wkResetSec || 0, pool?.wkResetText || '');
    const h5Txt = formatQuotaPct(h5Frac, h5, { decimals: true });
    const wkTxt = formatQuotaPct(wkFrac, wk, { decimals: true });
    const h5Title = h5Frac != null ? `5h remaining: ${(h5Frac * 100).toFixed(2)}%` : (h5 != null ? `5h remaining: ${h5}% (DOM)` : '');
    const wkTitle = wkFrac != null ? `Weekly remaining: ${(wkFrac * 100).toFixed(2)}%` : (wk != null ? `Weekly remaining: ${wk}% (DOM)` : '');
    const activeDot = isActive ? '<span class="ag-lg-hud-active-dot" title="Active model family"></span>' : '';

    const rowHtml = (tag, resetText, frac, pctInt, pctTxt, tip, estObj) => {
      const pctNum = typeof frac === 'number' ? frac * 100 : pctInt;
      const tone = quotaTone(pctNum);
      const barW = typeof frac === 'number' ? clamp(frac * 100, 0, 100).toFixed(2) : clamp(pctInt ?? 0, 0, 100);
      const resetTxt = resetText ? escHtml(t('hudResetsIn', { t: resetText })) : (pctNum != null ? t('hudActiveWin') : t('hudSyncing'));
      return (
        `<div class="ag-lg-hud-qwin"${tip ? ` title="${escHtml(tip)}"` : ''}>` +
          `<div class="ag-lg-hud-qrow">` +
            `<span class="ag-lg-hud-qwin-left"><span class="ag-lg-hud-winpill">${tag}</span><span class="ag-lg-hud-qreset">${resetTxt}</span></span>` +
            `<span class="ag-lg-hud-qpct" data-tone="${tone}">${pctTxt}</span>` +
          `</div>` +
          `<div class="ag-lg-hud-bar"><i data-tone="${tone}" style="width:${barW}%"></i></div>` +
          renderQuotaEstimateRow(estObj) +
        `</div>`
      );
    };

    return (
      `<div class="ag-lg-hud-qgroup">` +
        `<div class="ag-lg-hud-qhead"><span class="ag-lg-hud-qname">${activeDot}${escHtml(title)}</span></div>` +
        rowHtml('5h', h5Reset, h5Frac, h5, h5Txt, h5Title, grpEst?.h5 || null) +
        rowHtml('Weekly', wkReset, wkFrac, wk, wkTxt, wkTitle, grpEst?.wk || null) +
      `</div>`
    );
  }

  function renderHud() {
    if (state.destroyed || !hudState.enabled) return;
    const dark = isDarkTheme();
    const theme = dark ? 'dark' : 'light';
    if (!hudState.pillEl) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.id = HUD_PILL_ID;
      pill.className = 'text-secondary-foreground hover:bg-secondary rounded-full';
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.setAttribute('aria-label', t('hudAriaPill'));
      pill.addEventListener('pointerenter', () => scheduleHudHoverOpen());
      pill.addEventListener('pointerleave', () => scheduleHudHoverClose(320));
      pill.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (hudState.expanded && hudState.pinned) closeHudCard();
        else openHudCard({ pin: true });
      });
      hudState.pillEl = pill;
    }
    ensureHudPillMounted();
    const pill = hudState.pillEl;
    pill.setAttribute('data-theme', theme);
    pill.setAttribute('data-streaming', hudState.streaming ? '1' : '0');
    pill.setAttribute('data-open', hudState.expanded ? '1' : '0');

    const isClaudeActive = /claude|gpt|opus|sonnet/i.test(hudState.selectedModel);
    const ub = hudState.usageBuckets;
    const activePool = isClaudeActive ? ub?.claude : ub?.gemini;
    const activeH5 = activePool?.h5 ?? (isClaudeActive ? hudState.claudePct : hudState.geminiPct);
    const activeH5Frac = typeof activePool?.h5Frac === 'number'
      ? activePool.h5Frac
      : (isClaudeActive ? hudState.claudeFrac : hudState.geminiFrac);
    const activeWk = activePool?.wk ?? null;
    const activeWkFrac = typeof activePool?.wkFrac === 'number' ? activePool.wkFrac : null;
    const activeH5Num = typeof activeH5Frac === 'number' ? activeH5Frac * 100 : activeH5;
    const activeWkNum = typeof activeWkFrac === 'number' ? activeWkFrac * 100 : activeWk;
    const bottleneckPct = (activeH5Num != null && activeWkNum != null)
      ? Math.min(activeH5Num, activeWkNum)
      : (activeH5Num ?? activeWkNum);

    const tpsVal = hudState.streaming ? hudState.liveTps : hudState.lastTps;
    const tpsStr = hudState.streaming && tpsVal <= 0
      ? (hudState.streamPhase === 'thinking' ? t('hudThinking') : '… tok/s')
      : (tpsVal > 0 ? `${tpsVal.toFixed(1)} tok/s` : '-- tok/s');

    const isCompactPill = pill.getAttribute('data-compact') === '1';
    const h5Str = formatQuotaPct(activeH5Frac, activeH5, { decimals: !isCompactPill });
    const wkStr = formatQuotaPct(activeWkFrac, activeWk, { decimals: !isCompactPill });
    const h5FullStr = formatQuotaPct(activeH5Frac, activeH5, { decimals: true });
    const wkFullStr = formatQuotaPct(activeWkFrac, activeWk, { decimals: true });
    const tone = hudState.streaming ? 'ok' : quotaTone(bottleneckPct);
    const ctxPct = hudState.contextMax > 0 ? Math.min(100, Math.round((hudState.contextUsed / hudState.contextMax) * 100)) : null;

    const activeGroupLabel = isClaudeActive ? 'Claude & GPT' : 'Gemini Models';
    const h5ResetTip = formatResetCompact(activePool?.h5ResetSec || (isClaudeActive ? hudState.claudeResetSec : hudState.geminiResetSec), activePool?.h5ResetText || '');
    const wkResetTip = formatResetCompact(activePool?.wkResetSec || 0, activePool?.wkResetText || '');
    const ctxTip = ctxPct !== null
      ? ` · Context: ${formatCompactK(hudState.contextUsed)} / ${formatCompactK(hudState.contextMax)} (${ctxPct}%)`
      : '';
    pill.setAttribute(
      'title',
      `${activeGroupLabel} — 5h: ${h5FullStr}${h5ResetTip ? ` (${h5ResetTip})` : ''} · Weekly: ${wkFullStr}${wkResetTip ? ` (${wkResetTip})` : ''}${ctxTip}`
    );

    let pillBody = pill.querySelector('.ag-lg-hud-pill-body');
    if (!pillBody) {
      pillBody = document.createElement('span');
      pillBody.className = 'ag-lg-hud-pill-body';
      pill.appendChild(pillBody);
    }
    const ctxInlineHtml = ctxPct !== null
      ? `<span class="ag-lg-hud-ctx-inline"><span class="ag-lg-hud-qdot" aria-hidden="true">·</span><span class="ag-lg-hud-seg"><span class="ag-lg-hud-qtag">Ctx</span><span class="ag-lg-hud-val" data-tone="${contextTone(ctxPct)}">${ctxPct}%</span></span></span>`
      : '';
    const pillHtml =
      `<span class="ag-lg-hud-dot" data-tone="${tone}"></span>` +
      `<span class="ag-lg-hud-val">${tpsStr}</span>` +
      `<span class="ag-lg-hud-qdot" aria-hidden="true">·</span>` +
      `<span class="ag-lg-hud-seg"><span class="ag-lg-hud-qtag">5h</span><span class="ag-lg-hud-val" data-tone="${quotaTone(activeH5Num)}">${h5Str}</span></span>` +
      `<span class="ag-lg-hud-qdot" aria-hidden="true">·</span>` +
      `<span class="ag-lg-hud-seg"><span class="ag-lg-hud-qtag">7d</span><span class="ag-lg-hud-val" data-tone="${quotaTone(activeWkNum)}">${wkStr}</span></span>` +
      ctxInlineHtml;
    if (pillHtml !== hudState.lastPillHtml) {
      hudState.lastPillHtml = pillHtml;
      pillBody.innerHTML = pillHtml;
    }

    if (hudState.expanded) {
      if (!hudState.cardEl || !hudState.cardEl.isConnected) {
        const card = document.createElement('div');
        card.id = HUD_CARD_ID;
        card.setAttribute('role', 'dialog');
        card.setAttribute('aria-label', t('hudAriaCard'));
        card.addEventListener('pointerenter', () => { clearTimeout(hudState.hoverCloseTimer); });
        card.addEventListener('pointerleave', () => { scheduleHudHoverClose(180); });
        card.addEventListener('click', (ev) => {
          const recalBtn = ev.target?.closest?.('.ag-lg-hud-recal');
          if (recalBtn) {
            ev.stopPropagation();
            recalibrateCurrentAccountQuota();
            showToast(t('hudRecalToast'));
            return;
          }
          const btn = ev.target?.closest?.('.ag-lg-hud-refresh');
          if (!btn) return;
          ev.stopPropagation();
          try { getModelCtxFromFiber()?.ctx?.refreshModels?.(); } catch {}
          fetchNativeQuotaSummary({ forceRefresh: true, manual: true });
          scheduleIdleUsageIndex({ force: true, delayMs: 250 });
        });
        (document.body || document.documentElement).appendChild(card);
        hudState.cardEl = card;
      }
      const card = hudState.cardEl;
      card.setAttribute('data-theme', theme);
      let cardBody = card.querySelector('.ag-lg-hud-card-body');
      if (!cardBody) {
        cardBody = document.createElement('div');
        cardBody.className = 'ag-lg-hud-card-body';
        card.appendChild(cardBody);
      }

      const modelTitle = escHtml((hudState.selectedModel || 'Antigravity').replace(/\s+/g, ' '));
      const tierBadge = hudState.tierName ? `<span class="ag-lg-hud-badge">${escHtml(hudState.tierName)}</span>` : '';

      const tpsLabel = hudState.streaming
        ? (hudState.streamPhase === 'thinking' ? t('hudThinkingLabel') : t('hudLiveTps'))
        : (hudState.tpsExact ? t('hudLastTps') : t('hudEstTps'));
      const tpsDisplay = tpsVal > 0 ? tpsVal.toFixed(1) : '--';
      const outDisplay = hudState.lastTurnTokens > 0
        ? (hudState.tpsExact && !hudState.streaming ? String(hudState.lastTurnTokens) : `~${hudState.lastTurnTokens}`)
        : '--';
      const outTip = (hudState.lastThinkingTokens > 0 || hudState.lastResponseTokens > 0)
        ? `Think ${hudState.lastThinkingTokens} + Reply ${hudState.lastResponseTokens}`
        : '';
      const hasTtft = hudState.lastTtftSec > 0;
      const thirdLabel = hasTtft ? t('hudTtft') : t('hudDuration');
      const thirdVal = hasTtft
        ? `${hudState.lastTtftSec.toFixed(1)}s`
        : (hudState.lastDurationSec > 0 ? `${hudState.lastDurationSec.toFixed(1)}s` : '--');
      const thirdTip = hudState.lastDurationSec > 0
        ? `Total ${hudState.lastDurationSec.toFixed(1)}s${hasTtft ? ` · TTFT ${hudState.lastTtftSec.toFixed(2)}s` : ''}`
        : '';

      const extraHtml = Array.isArray(ub?.extraGroups) && ub.extraGroups.length > 0
        ? ub.extraGroups.map((g) => `<div class="ag-lg-hud-divider"></div>${renderQuotaGroupHtml(g.name, g, null, null, 0, false, null)}`).join('')
        : '';

      const ctxLeft = hudState.contextMax > 0
        ? `Ctx ${formatCompactK(hudState.contextUsed)} / ${formatCompactK(hudState.contextMax)} (${Math.round((hudState.contextUsed / hudState.contextMax) * 100)}%)`
        : (hudState.agentStateProvider ? t('hudNativeStream') : t('hudWaitingStream'));
      const syncRight = hudState.quotaInFlight
        ? t('hudSyncing')
        : (hudState.quotaUpdatedAt ? `${t('hudAuto')} · ${formatAgo(hudState.quotaUpdatedAt)}` : t('hudAuto'));

      const cardHtml =
        `<div class="ag-lg-hud-head">` +
          `<div class="ag-lg-hud-title"><span>${modelTitle}</span>${tierBadge}</div>` +
          `<div class="ag-lg-hud-head-acts">` +
            `<button type="button" class="ag-lg-hud-refresh ag-lg-hud-recal" title="${escHtml(t('hudRecalTip'))}" aria-label="${escHtml(t('hudRecalTip'))}">${HUD_RECAL_SVG}</button>` +
            `<button type="button" class="ag-lg-hud-refresh${hudState.quotaInFlight ? ' is-spinning' : ''}" title="${escHtml(t('hudRefreshTip'))}" aria-label="${escHtml(t('hudRefreshTip'))}">${HUD_REFRESH_SVG}</button>` +
          `</div>` +
        `</div>` +
        `<div class="ag-lg-hud-metrics">` +
          `<div><div class="ag-lg-hud-metric-k">${escHtml(tpsLabel)}</div><div class="ag-lg-hud-metric-v">${tpsDisplay}</div></div>` +
          `<div${outTip ? ` title="${escHtml(outTip)}"` : ''}><div class="ag-lg-hud-metric-k">${escHtml(t('hudOutput'))}</div><div class="ag-lg-hud-metric-v">${outDisplay}</div></div>` +
          `<div${thirdTip ? ` title="${escHtml(thirdTip)}"` : ''}><div class="ag-lg-hud-metric-k">${escHtml(thirdLabel)}</div><div class="ag-lg-hud-metric-v">${thirdVal}</div></div>` +
        `</div>` +
        renderQuotaGroupHtml('Gemini Models', ub?.gemini, hudState.geminiPct, hudState.geminiFrac, hudState.geminiResetSec, !isClaudeActive, qEstState.estimates.gemini) +
        `<div class="ag-lg-hud-divider"></div>` +
        renderQuotaGroupHtml('Claude & GPT', ub?.claude, hudState.claudePct, hudState.claudeFrac, hudState.claudeResetSec, isClaudeActive, qEstState.estimates.claude) +
        extraHtml +
        `<div class="ag-lg-hud-foot"><span>${escHtml(ctxLeft)}</span><span>${escHtml(syncRight)}</span></div>`;

      if (cardHtml !== hudState.lastCardHtml) {
        hudState.lastCardHtml = cardHtml;
        cardBody.innerHTML = cardHtml;
      }
    }

    positionTelemetryHud();
  }

  function destroyTelemetryHud() {
    clearTimeout(hudState.endTimer);
    clearTimeout(hudState.quotaDebounceTimer);
    clearTimeout(hudState.hoverOpenTimer);
    clearTimeout(hudState.hoverCloseTimer);
    clearInterval(hudState.pollTimer);
    clearInterval(hudState.cardTickTimer);
    hudState.pollTimer = 0;
    hudState.cardTickTimer = 0;
    hudState.pinned = false;
    hudState.expanded = false;
    for (const tid of hudState.bootRetryTimers) clearTimeout(tid);
    hudState.bootRetryTimers = [];
    clearAspRetryTimers();
    clearQuotaEstimatorRuntime();
    if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
    if (hudState.storeUnsub) { try { hudState.storeUnsub(); } catch {} hudState.storeUnsub = null; }
    hudState.agentStateProvider = null;
    hudState.boundConvEl = null;
    hudState.boundCtxEl = null;
    hudState.lastRouteKey = '';
    hudState.cloudCodeService = null;
    hudState.rpcClient = null;
    hudState.reduxStore = null;
    hudState.serviceRootEl = null;
    hudState.serviceRetryAt = 0;
    hudState.serviceBackoffIdx = 0;
    hudState.lastPillHtml = '';
    hudState.lastCardHtml = '';
    if (hudState.cardEl) {
      try { detachSurface(hudState.cardEl); } catch {}
      try { hudState.cardEl.remove(); } catch {}
      hudState.cardEl = null;
    }
    if (hudState.pillEl) {
      try { detachSurface(hudState.pillEl); } catch {}
      try { hudState.pillEl.remove(); } catch {}
      hudState.pillEl = null;
    }
  }

  function toggleHud(force, opts = {}) {
    const next = typeof force === 'boolean' ? force : !hudState.enabled;
    state.featuresEnabled.hud = next;
    hudState.enabled = next;
    if (opts.persist !== false) {
      savePrefs({ hudVisible: next, features: { ...state.featuresEnabled } });
    }
    if (!next) {
      destroyTelemetryHud();
    } else {
      syncHudQuota(true);
      startHudQuotaPolling();
      renderHud();
      scanAndSync();
    }
    return { hudVisible: hudState.enabled };
  }

  const onHudDismissPointer = (e) => {
    if (!hudState.expanded) return;
    if (hudState.cardEl?.contains(e.target) || hudState.pillEl?.contains(e.target)) return;
    closeHudCard();
  };

// >>> MODULE: src/features/ctx-menu.js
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

// >>> MODULE: src/core/api-and-boot.js
  // =========================================================================
  // 8. FEATURE REGISTRY, PUBLIC API, BENCHMARKS & INITIALIZATION
  // =========================================================================
  const features = {
    optics: {
      start() {
        state.featuresEnabled.optics = true;
        if (!state.renderer) {
          state.renderer = createWebGLRenderer();
          state.rendererMode = state.renderer ? 'webgl2' : 'fallback-2d';
        }
        ensureSvgDefs();
        for (const [el, entry] of state.surfaces.entries()) {
          entry.filterId = '';
          entry.shellDirty = true;
          applySurfaceOptics(el, entry);
        }
        syncSliderVisuals();
        wakeLoop();
      },
      stop() {
        state.featuresEnabled.optics = false;
        if (state.renderer) { state.renderer.dispose(); state.renderer = null; }
        state.rendererMode = 'disabled';
        for (const [el, entry] of state.surfaces.entries()) {
          entry.filterId = '';
          entry.shellDirty = false;
          applySurfaceOptics(el, entry);
        }
        syncSliderVisuals();
      },
      isActive() { return isFeatureEnabled('optics'); },
    },
    surfaces: {
      start() {
        state.featuresEnabled.surfaces = true;
        syncStandaloneAmbient();
        scanAndSync();
      },
      stop() {
        state.featuresEnabled.surfaces = false;
        syncStandaloneAmbient();
        scanAndSync();
      },
      isActive() { return isFeatureEnabled('surfaces'); },
    },
    panel: {
      start() {
        state.featuresEnabled.panel = true;
      },
      stop() {
        state.featuresEnabled.panel = false;
        toggleDemo(false, { persist: false });
      },
      isActive() { return isFeatureEnabled('panel'); },
    },
    ctxMenu: {
      start() {
        setCtxMenu(true, { persist: false });
      },
      stop() {
        setCtxMenu(false, { persist: false });
      },
      isActive() { return isFeatureEnabled('ctxMenu'); },
    },
    hud: {
      start() {
        toggleHud(true, { persist: false });
      },
      stop() {
        toggleHud(false, { persist: false });
      },
      isActive() { return isFeatureEnabled('hud') && hudState.enabled; },
    },
    accent: {
      start() {
        state.featuresEnabled.accent = true;
        syncStandaloneAmbient();
        invalidateAllShells();
        updateDemoMeta();
      },
      stop() {
        state.featuresEnabled.accent = false;
        syncStandaloneAmbient();
        invalidateAllShells();
        updateDemoMeta();
      },
      isActive() { return isFeatureEnabled('accent'); },
    },
  };

  function invalidateAllShells() {
    for (const [el, entry] of state.surfaces.entries()) {
      entry.shellDirty = true;
      applySurfaceOptics(el, entry);
    }
    if (state.slider) state.slider.shellDirty = true;
    wakeLoop();
  }

  function setAccent(preset, opts = {}) {
    const raw = String(preset || '').trim().toLowerCase();
    const resolved = ACCENT_ALIASES[raw] || raw;
    if (!ACCENT_PRESETS.includes(resolved)) {
      throw new Error(`Invalid accent preset: ${preset}. Use ${ACCENT_PRESETS.join(' | ')}`);
    }
    if (resolved === 'off') {
      state.featuresEnabled.accent = false;
    } else {
      state.accentPreset = resolved;
      state.featuresEnabled.accent = true;
    }
    if (opts.persist !== false) {
      savePrefs({
        accent: resolved,
        features: { ...state.featuresEnabled },
      });
    }
    syncStandaloneAmbient();
    invalidateAllShells();
    updateDemoMeta();
    if (opts.withToast) {
      const meta = getAccents().find((a) => a.id === resolved);
      showToast(t('toastAccentPrefix', { label: meta ? meta.label : resolved }));
    }
    return {
      accent: getActiveAccentKey(),
      accentPreset: state.accentPreset,
      features: getFeatureStates(),
    };
  }

  function setFeature(name, enabled, opts = {}) {
    if (!FEATURE_NAMES.includes(name)) {
      throw new Error(`Invalid feature: ${name}. Use ${FEATURE_NAMES.join(' | ')}`);
    }
    const next = Boolean(enabled);
    if (next) features[name].start();
    else features[name].stop();
    if (opts.persist !== false) {
      const patch = { features: { ...state.featuresEnabled } };
      if (name === 'hud') patch.hudVisible = next;
      if (name === 'ctxMenu') patch.ctxMenu = next;
      savePrefs(patch);
    }
    updateDemoMeta();
    return {
      feature: name,
      enabled: next,
      features: getFeatureStates(),
    };
  }

  function getFeatureStates() {
    const out = {};
    for (const k of FEATURE_NAMES) out[k] = features[k].isActive();
    return out;
  }

  function setLang(lang, opts = {}) {
    if (!['zh', 'en'].includes(lang)) throw new Error(`Invalid lang: ${lang}. Use zh | en`);
    state.lang = lang;
    if (opts.persist !== false) savePrefs({ lang });
    updateDemoMeta();
    if (hudState.enabled) {
      hudState.lastPillHtml = '';
      hudState.lastCardHtml = '';
      renderHud();
    }
    return { lang: state.lang };
  }

  function setAmbient(nextMode, opts = {}) {
    if (!['auto', 'on', 'off'].includes(nextMode)) {
      throw new Error(`Invalid ambient mode: ${nextMode}. Use auto | on | off`);
    }
    state.ambientMode = nextMode;
    if (opts.persist !== false) savePrefs({ ambient: nextMode });
    syncStandaloneAmbient();
    return getStatus();
  }

  function setMode(nextMode, opts = {}) {
    if (!['dispersion', 'refract', 'blur'].includes(nextMode)) {
      throw new Error(`Invalid mode: ${nextMode}`);
    }
    state.mode = nextMode;
    if (opts.persist !== false) savePrefs({ mode: nextMode });
    for (const [el, entry] of state.surfaces.entries()) {
      entry.filterId = '';
      entry.shellDirty = true;
      applySurfaceOptics(el, entry);
    }
    syncSliderVisuals();
    return getStatus();
  }

  function cycleMode(withToast = true) {
    const modes = getModes();
    const idx = modes.findIndex((m) => m.id === state.mode);
    const next = modes[(idx + 1) % modes.length];
    const st = setMode(next.id);
    if (withToast) showToast(t('toastModePrefix', { label: next.label }));
    return st;
  }

  function getStatus() {
    const holes = document.querySelectorAll('[data-has-browser-hole="true"]').length;
    const opticalSurfaces = [];
    let interactiveButtons = 0;
    for (const [el, entry] of state.surfaces.entries()) {
      if (!entry.opticalBackdrop) { interactiveButtons += 1; continue; }
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      opticalSurfaces.push({
        kind: entry.kind,
        rect: { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top) },
        filterId: entry.filterId,
        computedBackdropFilter: cs.backdropFilter || cs.webkitBackdropFilter || 'none',
        off: el.getAttribute('data-ag-lg-off') === '1',
      });
    }
    return {
      version: VERSION,
      enabled: state.enabled && !state.destroyed,
      lang: state.lang,
      features: getFeatureStates(),
      caps: getCapabilities(),
      ctxMenu: Boolean(state.ctxMenu),
      hostBridge: isHostBridgeConnected(),
      hostEditor: getHostEditorName() || null,
      mode: state.mode,
      accent: getActiveAccentKey(),
      accentPreset: state.accentPreset,
      holeActive: Boolean(state.holeActive),
      ambientMode: state.ambientMode,
      ambientActive: Boolean(state.ambientActive),
      prismDetected: isPrismActive(),
      rendererMode: state.rendererMode,
      gpuRenderer: state.renderer?.rendererInfo || 'none',
      theme: isDarkTheme() ? 'dark' : 'light',
      dpr: window.devicePixelRatio || 1,
      dprChanges: state.dprChanges,
      estHz: state.estHz,
      shellPacing: state.shellPacing,
      prewarmed: state.prewarmed,
      rafActive: Boolean(state.rafId),
      totalRafTicks: state.totalRafTicks,
      glDraws: state.glDraws,
      opticalSurfaceCount: opticalSurfaces.length,
      interactiveButtonCount: interactiveButtons,
      cachedFilters: state.filterCache.size,
      browserHolesDetected: holes,
      demoActive: Boolean(state.demoEl && state.demoEl.isConnected),
      hud: getHudSummary(),
      opticalSurfaces,
    };
  }

  function percentile(sorted, p) {
    if (!sorted.length) return 0;
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
  }

  function measureFrames(durationMs = 2500) {
    return new Promise((resolve) => {
      const dur = Math.max(500, Math.min(12000, durationMs));
      const deltas = [];
      const loafs = [];
      let po = null;
      try {
        po = new PerformanceObserver((list) => {
          for (const e of list.getEntries()) loafs.push(e.duration);
        });
        po.observe({ type: 'long-animation-frame', buffered: false });
      } catch {}

      const capture = { scriptMs: [], glDrawsStart: state.glDraws, ticksStart: state.totalRafTicks };
      state.benchCapture = capture;

      let prev = performance.now();
      const endAt = prev + dur;
      function tick(now) {
        const dt = now - prev;
        prev = now;
        if (dt > 0.2 && dt < 500) deltas.push(dt);
        if (now < endAt) requestAnimationFrame(tick);
        else {
          state.benchCapture = null;
          try { po?.disconnect(); } catch {}
          deltas.sort((a, b) => a - b);
          const n = deltas.length || 1;
          const avg = deltas.reduce((s, v) => s + v, 0) / n;
          const dropped = deltas.filter((d) => d > 20).length;
          const sm = capture.scriptMs.slice().sort((a, b) => a - b);
          const smAvg = sm.length ? sm.reduce((s, v) => s + v, 0) / sm.length : 0;
          resolve({
            source: VERSION,
            rendererMode: state.rendererMode,
            frames: deltas.length,
            avgMs: +avg.toFixed(2),
            estFps: avg > 0 ? +(1000 / avg).toFixed(1) : 0,
            p50Ms: +percentile(deltas, 0.50).toFixed(2),
            p95Ms: +percentile(deltas, 0.95).toFixed(2),
            p99Ms: +percentile(deltas, 0.99).toFixed(2),
            maxMs: +percentile(deltas, 1.00).toFixed(2),
            droppedFrames: dropped,
            droppedPct: +((dropped * 100) / n).toFixed(2),
            loafCount: loafs.length,
            loafMaxMs: loafs.length ? +Math.max(...loafs).toFixed(2) : 0,
            payloadTicks: state.totalRafTicks - capture.ticksStart,
            glDraws: state.glDraws - capture.glDrawsStart,
            scriptAvgMs: +smAvg.toFixed(3),
            scriptP95Ms: +percentile(sm, 0.95).toFixed(3),
            scriptMaxMs: +percentile(sm, 1.00).toFixed(3),
            rafActiveAfter: Boolean(state.rafId),
          });
        }
      }
      requestAnimationFrame(tick);
    });
  }

  function benchSweep(durationMs = 2500) {
    const composerEntry = [...state.surfaces.entries()].find(([, e]) => e.kind === 'composer');
    const demoEntry = [...state.surfaces.entries()].find(([, e]) => e.kind === 'demo');
    const target = composerEntry || demoEntry;
    if (!target) return measureFrames(durationMs);
    const [el, entry] = target;
    const rect = refreshRect(el, entry);
    const t0 = performance.now();
    const endAt = t0 + Math.max(800, Math.min(8000, durationMs));
    let sweepId = 0;

    state.pointer.active = true;
    entry.hovered = true;
    state.activeSurface = el;
    applySurfaceOptics(el, entry);

    function driveSweep(now) {
      if (now >= endAt || state.destroyed) {
        entry.hovered = false;
        state.pointer.active = false;
        state.activeSurface = null;
        applySurfaceOptics(el, entry);
        wakeLoop();
        return;
      }
      const p = (now - t0) / (endAt - t0);
      const x = rect.left + rect.width * (0.08 + 0.84 * (0.5 - 0.5 * Math.cos(p * Math.PI * 4)));
      const y = rect.top + rect.height * (0.12 + 0.15 * Math.sin(p * Math.PI * 6));
      state.pointer.x = x;
      state.pointer.y = y;
      entry.targetCursorX = x - rect.cx;
      entry.targetCursorY = y - rect.cy;
      wakeLoop();
      sweepId = requestAnimationFrame(driveSweep);
    }
    sweepId = requestAnimationFrame(driveSweep);
    return measureFrames(durationMs).finally(() => {
      if (sweepId) cancelAnimationFrame(sweepId);
    });
  }

  function setTestCursor(kind, normX, normY) {
    const pair = [...state.surfaces.entries()].find(([, e]) => e.kind === kind);
    if (!pair) return { found: false };
    const [el, entry] = pair;
    const r = refreshRect(el, entry);
    const cx = r.left + r.width * normX;
    const cy = r.top + r.height * normY;
    state.pointer.active = true;
    state.pointer.x = cx;
    state.pointer.y = cy;
    entry.hovered = true;
    state.activeSurface = el;
    entry.cursorX.x = entry.targetCursorX = cx - r.cx;
    entry.cursorY.x = entry.targetCursorY = cy - r.cy;
    entry.presence.x = entry.targetPresence = 1.0;
    entry.shellDirty = true;
    applySurfaceOptics(el, entry);
    const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
    if (isFeatureEnabled('optics')) {
      renderOpticalShell(entry.canvas, entry.ctx, {
        w: entry.w,
        h: entry.h,
        dpr,
        radius: entry.radius,
        bevel: entry.bevel,
        dark: isDarkTheme(),
        cursorX: entry.cursorX.x,
        cursorY: entry.cursorY.x,
        presence: 1.0,
        lightX: entry.lightX,
        lightY: entry.lightY,
        lightR: clamp(0.9 * Math.max(entry.w, entry.h), 36, 180),
        lightW: 0,
        strength: 1.0,
        frost: 0,
        rimWidth: 1.05,
      });
    }
    entry.shellDirty = false;
    entry.drawnCursorX = entry.cursorX.x;
    entry.drawnCursorY = entry.cursorY.x;
    entry.drawnPresence = 1.0;
    return { found: true, kind, x: Math.round(cx), y: Math.round(cy), rect: r };
  }

  function disable(opts = {}) {
    state.destroyed = true;
    state.enabled = false;
    if (!opts || opts.reloading !== true) {
      try { window.__AG_LG_DISABLED = true; } catch {}
    }
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
    if (state.rafScan) { cancelAnimationFrame(state.rafScan); state.rafScan = 0; }
    clearTimeout(state.scanDebounceTimer);
    state.scanDebounceTimer = 0;
    for (const anim of state.activeWaapis) { try { anim.cancel(); } catch {} }
    state.activeWaapis.clear();
    for (const fn of state.cleanupFns) { try { fn(); } catch {} }
    state.cleanupFns = [];
    try { state.mo?.disconnect(); } catch {}
    try { state.moHtml?.disconnect(); } catch {}
    clearTimeout(state.toastTimer);
    if (state.toastEl) { try { state.toastEl.remove(); } catch {} state.toastEl = null; }
    closeLiquidContextMenu();
    disposeHostBridge();
    destroyTelemetryHud();
    if (state.ambientEl) { try { state.ambientEl.remove(); } catch {} state.ambientEl = null; }
    try { document.getElementById(AMBIENT_ID)?.remove(); } catch {}
    try { document.documentElement.removeAttribute('data-ag-lg-ambient'); } catch {}
    try { document.documentElement.removeAttribute('data-ag-lg-accent'); } catch {}
    try { document.documentElement.removeAttribute('data-ag-lg-theme'); } catch {}
    try { document.documentElement.removeAttribute('data-ag-lg-hole'); } catch {}
    try { document.documentElement.removeAttribute('data-ag-lg-surfaces'); } catch {}
    state.ambientActive = false;
    state.holeActive = false;
    state.sidebarCapsule = { lastEl: null, lastRect: null };
    for (const el of [...state.surfaces.keys()]) detachSurface(el);
    if (state.demoEl) { try { state.demoEl.remove(); } catch {} state.demoEl = null; }
    state.slider = null;
    if (state.renderer) { state.renderer.dispose(); state.renderer = null; }
    for (const v of state.filterCache.values()) { try { v.el?.remove(); } catch {} }
    state.filterCache.clear();
    try { document.getElementById(STYLE_ID)?.remove(); } catch {}
    try { document.getElementById(SVG_ID)?.remove(); } catch {}
    try { delete window[NS]; } catch {}
    try { delete window[LEGACY_NS]; } catch {}
    return { disabled: true };
  }

  // =========================================================================
  // 9. GLOBAL LISTENERS, OBSERVERS & BOOTSTRAP
  // =========================================================================
  const onWinMove = (e) => {
    if (state.destroyed) return;
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
    state.pointer.active = true;
    let shouldWake = false;
    for (const [el, entry] of state.surfaces.entries()) {
      if (entry.hovered && !entry.pressed && entry.kind === 'btn' && !el.matches(':hover')) {
        entry.hovered = false;
        entry.targetMagX = 0;
        entry.targetMagY = 0;
        if (state.activeSurface === el) state.activeSurface = null;
        shouldWake = true;
      }
      if (!entry.rect || entry.w < 18) continue;
      const R = clamp(entry.h * 1.15, 52, 185);
      const d = roundedBoxSdf(e.clientX - entry.rect.cx, e.clientY - entry.rect.cy, entry.w * 0.5, entry.h * 0.5, entry.radius);
      if (d < R * 2.5 || entry.presence.x > 0.002) {
        shouldWake = true;
      }
    }
    if (shouldWake) wakeLoop();
  };
  const onWinLeave = () => {
    state.pointer.active = false;
    for (const [el, entry] of state.surfaces.entries()) {
      if (entry.hovered && !entry.pressed) {
        entry.hovered = false;
        entry.targetMagX = 0;
        entry.targetMagY = 0;
      }
    }
    state.activeSurface = null;
    wakeLoop();
  };

  let scrollScanTimer = 0;
  let hudPosRaf = 0;
  const scheduleHudPos = () => {
    if (hudPosRaf || state.destroyed) return;
    hudPosRaf = requestAnimationFrame(() => {
      hudPosRaf = 0;
      if (!state.destroyed && hudState.enabled) positionTelemetryHud();
    });
  };
  const onScroll = (e) => {
    const tgt = e?.target;
    if (ctxMenuRoot && !ctxMenuRoot.contains(tgt) && !(ctxSubMenuEl && ctxSubMenuEl.contains(tgt))) {
      closeLiquidContextMenu();
    }
    if (hudState.expanded) scheduleHudPos();
    const isGlobal = !tgt || tgt === window || tgt === document || tgt === document.documentElement || tgt === document.body;
    for (const [el, entry] of state.surfaces.entries()) {
      if (isGlobal || (typeof tgt.contains === 'function' && tgt.contains(el))) {
        entry.rectDirty = true;
      }
    }
    clearTimeout(scrollScanTimer);
    scrollScanTimer = setTimeout(() => { if (!state.destroyed) scheduleScan(false); }, 120);
  };
  function resampleDisplayHz(frames = 14) {
    if (state.destroyed) return { estHz: state.estHz, resampling: false };
    state.dtSamples = [];
    state.prevTickTs = 0;
    state.hzResampleFrames = clamp(Math.round(frames), 7, 30);
    wakeLoop();
    return { estHz: state.estHz, resampling: true, frames: state.hzResampleFrames };
  }

  function onDisplayMetricsChanged(countDprChange = false) {
    if (state.destroyed) return;
    const curDpr = window.devicePixelRatio || 1;
    if (countDprChange || Math.abs(curDpr - state.lastDpr) > 0.001) {
      state.dprChanges += 1;
    }
    state.lastDpr = curDpr;
    state.lastScreenPos = { x: window.screenX || 0, y: window.screenY || 0 };
    for (const [el, entry] of state.surfaces.entries()) {
      entry.rectDirty = true;
      entry.shellDirty = true;
      entry.filterId = '';
      applySurfaceOptics(el, entry);
    }
    if (state.slider) {
      state.slider.shellDirty = true;
      syncSliderVisuals();
    }
    if (hudState.enabled) scheduleHudPos();
    resampleDisplayHz(14);
  }

  let dprMql = null;
  let onDprChange = null;
  function bindDprWatcher() {
    if (dprMql && onDprChange) {
      try { dprMql.removeEventListener('change', onDprChange); } catch {}
    }
    dprMql = null;
    onDprChange = null;
    if (state.destroyed || typeof window.matchMedia !== 'function') return;
    const curDpr = window.devicePixelRatio || 1;
    state.lastDpr = curDpr;
    try {
      const mql = window.matchMedia(`(resolution: ${curDpr}dppx)`);
      const handler = () => {
        if (state.destroyed) return;
        onDisplayMetricsChanged(true);
        bindDprWatcher();
      };
      mql.addEventListener('change', handler);
      dprMql = mql;
      onDprChange = handler;
    } catch {}
  }

  const onResize = () => {
    if (ctxMenuRoot) closeLiquidContextMenu();
    if (hudState.enabled) scheduleHudPos();
    for (const entry of state.surfaces.values()) entry.rectDirty = true;
    const curDpr = window.devicePixelRatio || 1;
    const sx = window.screenX || 0;
    const sy = window.screenY || 0;
    const movedAcrossMonitor = Math.hypot(sx - state.lastScreenPos.x, sy - state.lastScreenPos.y) >= 300;
    if (Math.abs(curDpr - state.lastDpr) > 0.001 || movedAcrossMonitor) {
      onDisplayMetricsChanged(Math.abs(curDpr - state.lastDpr) > 0.001);
      bindDprWatcher();
    }
    clearTimeout(scrollScanTimer);
    scrollScanTimer = setTimeout(() => { if (!state.destroyed) scheduleScan(false); }, 120);
  };
  const onCompStart = () => { state.imeComposing = true; };
  const onCompEnd = () => { state.imeComposing = false; };
  const onVis = () => {
    if (document.hidden) {
      if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
      for (const entry of state.surfaces.values()) {
        entry.pressed = false;
        entry.keyPressed = false;
        clearTimeout(entry.keyTimer);
      }
    } else if (!state.destroyed) {
      const curDpr = window.devicePixelRatio || 1;
      if (Math.abs(curDpr - state.lastDpr) > 0.001) {
        onDisplayMetricsChanged(true);
        bindDprWatcher();
      }
      if (hudState.enabled) {
        syncActiveConversation();
        const age = Date.now() - (hudState.quotaUpdatedAt || 0);
        if (age >= 15000) fetchNativeQuotaSummary({ forceRefresh: true });
        else renderHud();
      }
    }
  };

  let activeKeyBtn = null;
  const releaseKeyBtn = (immediate = false) => {
    if (!activeKeyBtn) return;
    const cur = activeKeyBtn;
    activeKeyBtn = null;
    clearTimeout(cur.entry.keyTimer);
    const finish = () => {
      cur.entry.keyPressed = false;
      if (cur.entry.allowSwell) cur.entry.pressSp.v -= 1.0;
      wakeLoop();
    };
    const rem = immediate ? 0 : Math.max(0, 120 - (performance.now() - cur.since));
    if (rem > 4) cur.entry.keyTimer = setTimeout(finish, rem);
    else finish();
  };

  const onKeyDown = (e) => {
    if (state.destroyed || e.isComposing || e.keyCode === 229 || state.imeComposing) return;
    if (e.ctrlKey && e.altKey && !e.metaKey && e.code === 'KeyG') {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) {
        cycleMode(true);
      } else if (isFeatureEnabled('panel')) {
        const res = toggleDemo();
        showToast(res.demo ? t('toastPanelOpen') : t('toastPanelClose'));
      }
      return;
    }
    if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'Enter' || e.key === ' ')) {
      const tgt = e.target;
      if (!tgt || typeof tgt.closest !== 'function') return;
      if (tgt.matches?.('textarea, input, [contenteditable="true"]') || tgt.closest?.('[contenteditable="true"], [data-ag-lg-kind="composer"]')) return;
      const btnEl = tgt.closest('[data-ag-lg-kind="btn"]');
      if (!btnEl || (e.key === ' ' && btnEl.tagName === 'A') || btnEl.matches(':disabled, [aria-disabled="true"]')) return;
      const entry = state.surfaces.get(btnEl);
      if (!entry || !entry.allowSwell) return;
      releaseKeyBtn(true);
      entry.keyPressed = true;
      entry.lightX = 0;
      entry.lightY = 0;
      entry.hoverX.v += 0.75;
      entry.hoverY.v -= 0.45;
      activeKeyBtn = { entry, key: e.key, since: performance.now() };
      wakeLoop();
    }
  };
  const onKeyUp = (e) => {
    if (activeKeyBtn && e.key === activeKeyBtn.key) releaseKeyBtn(false);
  };
  const onWinFocus = () => {
    if (state.destroyed || !hudState.enabled) return;
    syncActiveConversation();
    if (Date.now() - (hudState.quotaUpdatedAt || 0) >= 15000) {
      fetchNativeQuotaSummary({ forceRefresh: true });
    }
  };
  const onRouteNav = () => {
    if (state.destroyed || !hudState.enabled) return;
    syncActiveConversation({ force: false, retry: true });
  };
  const onWinBlur = () => {
    closeLiquidContextMenu();
    releaseKeyBtn(true);
    state.pointer.active = false;
    for (const entry of state.surfaces.values()) {
      entry.hovered = false;
      entry.pressed = false;
      entry.targetMagX = 0;
      entry.targetMagY = 0;
    }
    state.activeSurface = null;
    wakeLoop();
  };
  const rmMql = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onRmChange = (ev) => { state.reducedMotion = Boolean(ev.matches); };
  if (rmMql?.addEventListener) rmMql.addEventListener('change', onRmChange);
  bindDprWatcher();

  function scheduleOneShotPrewarm() {
    if (state.prewarmed || state.destroyed || !isFeatureEnabled('optics') || state.mode === 'blur') return;
    const run = () => {
      if (state.prewarmed || state.destroyed || !isFeatureEnabled('optics') || state.mode === 'blur') return;
      const firstFilter = [...state.filterCache.values()][0]?.id;
      if (!firstFilter) return;
      const holes = document.querySelectorAll('[data-has-browser-hole="true"]');
      for (const h of holes) {
        const hr = h.getBoundingClientRect();
        if (hr.width > 1 && hr.height > 1 && hr.left < 36 && hr.top < 36) return;
      }
      const probe = document.createElement('div');
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = `position:fixed;left:2px;top:2px;width:4px;height:4px;opacity:0.015;pointer-events:none;z-index:-1;backdrop-filter:url(#${firstFilter});-webkit-backdrop-filter:url(#${firstFilter});`;
      (document.body || document.documentElement).appendChild(probe);
      let frames = 2;
      const step = () => {
        if (state.destroyed || --frames <= 0) {
          try { probe.remove(); } catch {}
          state.prewarmed = true;
          return;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(run, { timeout: 600 });
      state.cleanupFns.push(() => { try { window.cancelIdleCallback(id); } catch {} });
    } else {
      const tid = setTimeout(run, 250);
      state.cleanupFns.push(() => clearTimeout(tid));
    }
  }

  const onCtxKeyDown = (e) => {
    if (ctxMenuRoot && handleCtxMenuKeyDown(e)) return;
    if (e.key === 'Escape' && hudState.expanded) {
      closeHudCard();
    }
  };

  window.addEventListener('pointermove', onWinMove, { passive: true });
  window.addEventListener('pointerdown', onCtxDismissPointer, true);
  window.addEventListener('pointerdown', onHudDismissPointer, true);
  document.documentElement.addEventListener('pointerleave', onWinLeave, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true, capture: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('compositionstart', onCompStart, true);
  document.addEventListener('compositionend', onCompEnd, true);
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('contextmenu', onCtxMenu, true);
  window.addEventListener('keydown', onCtxKeyDown, true);
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, { capture: true, passive: true });
  window.addEventListener('blur', onWinBlur, { passive: true });
  window.addEventListener('focus', onWinFocus, { passive: true });
  window.addEventListener('popstate', onRouteNav, { passive: true });
  if (window.navigation?.addEventListener) {
    try { window.navigation.addEventListener('currententrychange', onRouteNav); } catch {}
  }
  state.cleanupFns.push(
    () => window.removeEventListener('pointermove', onWinMove),
    () => window.removeEventListener('pointerdown', onCtxDismissPointer, true),
    () => window.removeEventListener('pointerdown', onHudDismissPointer, true),
    () => document.documentElement.removeEventListener('pointerleave', onWinLeave),
    () => window.removeEventListener('scroll', onScroll, true),
    () => window.removeEventListener('resize', onResize),
    () => document.removeEventListener('compositionstart', onCompStart, true),
    () => document.removeEventListener('compositionend', onCompEnd, true),
    () => document.removeEventListener('visibilitychange', onVis),
    () => window.removeEventListener('contextmenu', onCtxMenu, true),
    () => window.removeEventListener('keydown', onCtxKeyDown, true),
    () => window.removeEventListener('keydown', onKeyDown, true),
    () => window.removeEventListener('keyup', onKeyUp, true),
    () => window.removeEventListener('blur', onWinBlur),
    () => window.removeEventListener('focus', onWinFocus),
    () => window.removeEventListener('popstate', onRouteNav),
    () => { if (window.navigation?.removeEventListener) { try { window.navigation.removeEventListener('currententrychange', onRouteNav); } catch {} } },
    () => { clearTimeout(scrollScanTimer); if (hudPosRaf) { cancelAnimationFrame(hudPosRaf); hudPosRaf = 0; } },
    () => { if (rmMql?.removeEventListener) rmMql.removeEventListener('change', onRmChange); },
    () => { if (dprMql && onDprChange) { try { dprMql.removeEventListener('change', onDprChange); } catch {} } dprMql = null; onDprChange = null; },
    () => releaseKeyBtn(true)
  );

  // Boot features according to saved preferences (HUD & menus remain completely independent of WebGL2!)
  injectStyle();
  if (isFeatureEnabled('optics')) {
    state.renderer = createWebGLRenderer();
    state.rendererMode = state.renderer ? 'webgl2' : 'fallback-2d';
    ensureSvgDefs();
  } else {
    state.renderer = null;
    state.rendererMode = 'disabled';
  }
  syncStandaloneAmbient();
  if (isFeatureEnabled('hud')) {
    syncHudQuota(true);
    startHudQuotaPolling();
    renderHud();
  }
  scanAndSync();
  scheduleOneShotPrewarm();
  if (isFeatureEnabled('panel') && initialPrefs.demoOpen === true) {
    toggleDemo(true, { persist: false });
  }

  const OWN_IDS = new Set([STYLE_ID, SVG_ID, DEMO_ID, TOAST_ID, AMBIENT_ID, CTX_MENU_ID, HUD_PILL_ID, HUD_CARD_ID]);
  function isOwnNode(node) {
    if (!node) return false;
    if (node.nodeType === 1) {
      if (OWN_IDS.has(node.id)) return true;
      const cl = node.classList;
      if (cl && (cl.contains('ag-lg-cv') || cl.contains('ag-lg-skin') || cl.contains('ag-lg-ctx-menu'))) return true;
    }
    if (hudState.pillEl && hudState.pillEl.contains(node)) return true;
    if (hudState.cardEl && hudState.cardEl.contains(node)) return true;
    if (state.toastEl && state.toastEl.contains(node)) return true;
    if (state.demoEl && state.demoEl.contains(node)) return true;
    if (ctxMenuRoot && ctxMenuRoot.contains(node)) return true;
    if (ctxSubMenuEl && ctxSubMenuEl.contains(node)) return true;
    return false;
  }

  function isOwnMutation(m) {
    if (isOwnNode(m.target)) return true;
    if (m.type === 'childList' && (m.addedNodes.length > 0 || m.removedNodes.length > 0)) {
      for (const n of m.addedNodes) { if (!isOwnNode(n)) return false; }
      for (const n of m.removedNodes) { if (!isOwnNode(n)) return false; }
      return true;
    }
    return false;
  }

  function mutHasPortalOrOverlay(muts) {
    const portalSel = '[role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"], [data-base-ui-portal], [data-radix-popper-content-wrapper], .agy-overlay, .agy-fastpick, .quick-input-widget, [data-has-browser-hole="true"]';
    for (const m of muts) {
      if (m.type === 'attributes') {
        if (m.attributeName === 'data-has-browser-hole') return true;
        const tgt = m.target;
        if (tgt?.nodeType === 1 && (tgt.matches?.(portalSel) || tgt.hasAttribute?.('data-nested'))) return true;
      } else if (m.type === 'childList') {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (n.matches?.(portalSel) || n.querySelector?.(portalSel)) return true;
        }
      }
    }
    return false;
  }

  state.mo = new MutationObserver((muts) => {
    if (muts.length === 0 || muts.every(isOwnMutation)) return;
    let hasSelectedChange = false;
    for (const m of muts) {
      if (m.type === 'attributes' && m.attributeName === 'data-selected') {
        hasSelectedChange = true;
        break;
      }
    }
    if (hasSelectedChange) {
      syncSidebarCapsule();
      if (hudState.enabled) syncActiveConversation({ force: false, retry: true });
    } else if (hudState.enabled) {
      syncActiveConversation({ force: false, retry: true });
    }
    const hasPortal = mutHasPortalOrOverlay(muts);
    scheduleScan(hasPortal);
    if (hasPortal && hudState.enabled && harvestViewUsageSubmenu()) {
      renderHud();
    }
  });
  state.mo.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'data-has-browser-hole', 'data-closed', 'data-closing', 'data-state', 'data-selected', 'data-open'],
  });

  function computeThemeSig() {
    const de = document.documentElement;
    return `${isDarkTheme() ? 'd' : 'l'}|${isPrismActive() ? '1' : '0'}|${de.style.getPropertyValue('--primary').trim()}|${de.getAttribute('data-theme') || ''}`;
  }
  state.lastThemeSig = computeThemeSig();

  state.moHtml = new MutationObserver(() => {
    const nextSig = computeThemeSig();
    if (nextSig === state.lastThemeSig) return;
    state.lastThemeSig = nextSig;
    syncStandaloneAmbient();
    if (hudState.enabled) renderHud();
    invalidateAllShells();
    updateDemoMeta();
  });
  const themeAttrFilter = ['data-theme', 'data-ag-prism', 'class', 'style'];
  state.moHtml.observe(document.documentElement, {
    attributes: true,
    attributeFilter: themeAttrFilter,
  });
  if (document.body) {
    state.moHtml.observe(document.body, {
      attributes: true,
      attributeFilter: themeAttrFilter,
    });
  }

  const api = {
    version: VERSION,
    getStatus,
    getCapabilities,
    getFeatures: getFeatureStates,
    setFeature,
    setLang,
    setMode,
    setAccent,
    setAmbient,
    setCtxMenu,
    cycleMode,
    toggleDemo,
    toggleHud,
    openHudCard,
    closeHudCard,
    refreshQuota: (force = true) => fetchNativeQuotaSummary({ forceRefresh: Boolean(force), manual: true }),
    recalibrateQuota: () => recalibrateCurrentAccountQuota(),
    getHudState: getHudSummary,
    showToast,
    getPrefs: loadPrefs,
    resetPrefs: () => { try { window.localStorage?.removeItem(PREFS_KEY); } catch {} return {}; },
    resampleDisplayHz,
    measureFrames,
    benchSweep,
    setTestCursor,
    rescan: scanAndSync,
    disable,
  };
  window[NS] = api;
  window[LEGACY_NS] = api;

  return getStatus();
})();
