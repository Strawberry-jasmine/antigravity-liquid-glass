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
