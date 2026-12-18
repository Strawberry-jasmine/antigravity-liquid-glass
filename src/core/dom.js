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
