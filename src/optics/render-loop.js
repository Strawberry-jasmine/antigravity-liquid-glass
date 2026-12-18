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

