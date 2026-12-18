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
