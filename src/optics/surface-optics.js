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
