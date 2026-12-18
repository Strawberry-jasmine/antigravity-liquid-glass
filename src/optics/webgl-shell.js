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

