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
