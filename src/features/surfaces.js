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
