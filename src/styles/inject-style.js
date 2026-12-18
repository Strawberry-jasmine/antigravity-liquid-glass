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

