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

