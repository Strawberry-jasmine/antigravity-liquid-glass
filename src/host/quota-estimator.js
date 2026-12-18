  // =========================================================================
  // MULTI-ACCOUNT USAGE LEDGER & HYBRID QUOTA CAPACITY ESTIMATOR (v2)
  // Modeled on antigrative-dashboard (liveFloor + ownership isolation) and
  // antigravity-dashboard (per-account storage + baseline delta calibration + recalibrate)
  // =========================================================================
  const QEST_WINDOW_SEC = { '5h': 18000, weekly: 604800 };
  const QEST_BUCKET_SEC = 300; // 5-minute buckets
  const QEST_MAX_ACCOUNTS = 12;
  const QEST_MAX_SEEN_REQS = 1400;
  const QEST_MAX_SPANS = 48;
  const QEST_MAX_LEDGER_BYTES = 110 * 1024;
  const QEST_MAX_SAMPLES = 32;
  const QEST_MIN_SAMPLE_STEP = 0.005;
  const QEST_RESET_SHIFT_MIN = 2;
  const QEST_BOUNCE_DELTA = 0.03;
  const QEST_REVERT_TOL = 0.01;
  const QEST_EXT_BURN_DELTA = 0.01;
  const QEST_PRICED_COVERAGE_MIN = 0.95;
  const QEST_SHIFT_HIGH = 1.45;
  const QEST_SHIFT_LOW = 0.68;

  const QEST_WIN_CFG = {
    weekly: {
      coldMinUsed: 0.02,
      coldMinReqs: 5,
      soloMinUsed: 0.05,
      warmMinUsed: 0.01,
      deltaHighU: 0.03,
      deltaHighReqs: 3,
      deltaMedU: 0.015,
      deltaMedReqs: 2,
      deltaLowU: 0.01,
      deltaLowReqs: 1,
      priorShrinkU0: 0.025,
      slopeMinSpan: 0.02,
      slopeMinPairDu: 0.01,
      priorUpdateMinUsed: 0.08,
      priorUpdateMinReqs: 10,
    },
    '5h': {
      coldMinUsed: 0.03,
      coldMinReqs: 5,
      soloMinUsed: 0.05,
      warmMinUsed: 0.015,
      deltaHighU: 0.03,
      deltaHighReqs: 3,
      deltaMedU: 0.015,
      deltaMedReqs: 2,
      deltaLowU: 0.01,
      deltaLowReqs: 1,
      priorShrinkU0: 0.04,
      slopeMinSpan: 0.03,
      slopeMinPairDu: 0.01,
      priorUpdateMinUsed: 0.10,
      priorUpdateMinReqs: 10,
    },
  };

  // Reference public API pricing (USD per 1M tokens) & quota weights
  const QEST_PRICING_RULES = [
    { re: /gemini[\s_-]*4[\s_-]*neon|orchestrator\s*\(\s*neon\s*\)/i, family: 'gemini', w: 0.5, r: { in: 3.0, out: 15.0, cr: 0.15, cw: 0 } },
    { re: /gemini[\s_-]*4[\s_-]*hydrogen|orchestrator\s*\(\s*hydrogen\s*\)/i, family: 'gemini', w: 0.5, r: { in: 1.5, out: 7.5, cr: 0.075, cw: 0 } },
    { re: /gemini[\s_-]*4[\s_-]*(carbon|argon)|orchestrator\s*\(\s*(carbon|argon)\s*\)/i, family: 'gemini', w: 1.0, r: { in: 4.0, out: 20.0, cr: 0.2, cw: 0 } },
    { re: /gemini[\s_-]*3[.\s_-]*[68][\s_-]*flash/i, family: 'gemini', w: 1.0, r: { in: 0.75, out: 3.75, cr: 0.075, cw: 0 } },
    { re: /gemini[\s_-]*3[.\s_-]*5[\s_-]*flash[\s_-]*lite/i, family: 'gemini', w: 1.0, r: { in: 0.3, out: 2.5, cr: 0.03, cw: 0 } },
    { re: /gemini[\s_-]*3[.\s_-]*1[\s_-]*flash[\s_-]*lite/i, family: 'gemini', w: 1.0, r: { in: 0.25, out: 1.5, cr: 0.025, cw: 0 } },
    { re: /gemini[\s_-]*3(?:[.\s_-]*[018])?[\s_-]*pro|gemini[\s_-]*pro/i, family: 'gemini', w: 1.0, r: { in: 2.0, out: 12.0, cr: 0.2, cw: 0 } },
    { re: /gemini[\s_-]*3[\s_-]*flash/i, family: 'gemini', w: 1.0, r: { in: 0.5, out: 3.0, cr: 0.05, cw: 0 } },
    { re: /gemini[\s_-]*2[.\s_-]*5[\s_-]*pro/i, family: 'gemini', w: 1.0, r: { in: 1.25, out: 10.0, cr: 0.125, cw: 0 } },
    { re: /gemini[\s_-]*2[.\s_-]*5[\s_-]*flash[\s_-]*lite/i, family: 'gemini', w: 1.0, r: { in: 0.1, out: 0.4, cr: 0.01, cw: 0 } },
    { re: /gemini[\s_-]*2[.\s_-]*5[\s_-]*flash/i, family: 'gemini', w: 1.0, r: { in: 0.3, out: 2.5, cr: 0.03, cw: 0 } },
    { re: /claude[\s_-]*opus[\s_-]*5[.\s_-]*5/i, family: 'claude', w: 1.0, r: { in: 4.0, out: 20.0, cr: 0.2, cw: 5.0 } },
    { re: /claude[\s_-]*sonnet[\s_-]*5[.\s_-]*5/i, family: 'claude', w: 1.0, r: { in: 2.0, out: 10.0, cr: 0.1, cw: 2.5 } },
    { re: /claude[\s_-]*opus[\s_-]*4[.\s_-]*[56]/i, family: 'claude', w: 1.0, r: { in: 5.0, out: 25.0, cr: 0.5, cw: 6.25 } },
    { re: /claude[\s_-]*opus[\s_-]*4(?![.\s_-]*[56])/i, family: 'claude', w: 1.0, r: { in: 15.0, out: 75.0, cr: 1.5, cw: 18.75 } },
    { re: /claude[\s_-]*sonnet/i, family: 'claude', w: 1.0, r: { in: 3.0, out: 15.0, cr: 0.3, cw: 3.75 } },
    { re: /claude[\s_-]*haiku/i, family: 'claude', w: 1.0, r: { in: 1.0, out: 5.0, cr: 0.1, cw: 1.25 } },
    { re: /gpt[\s_-]*oss[\s_-]*120b/i, family: 'claude', w: 1.0, r: { in: 0.15, out: 0.6, cr: 0.075, cw: 0 } },
  ];

  const QEST_ENUM_FALLBACK = {
    1525: 'Gemini 4 Hydrogen (High)',
    1526: 'Gemini 4 Hydrogen (Medium)',
    1527: 'Gemini 4 Hydrogen (Low)',
    1528: 'Gemini 4 Hydrogen (XHigh)',
    1530: 'Gemini 4 Hydrogen (High)',
    1532: 'Gemini 4 Neon (High)',
    1533: 'Gemini 4 Neon (Medium)',
    1534: 'Gemini 4 Neon (Low)',
    1535: 'Gemini 4 Neon (XHigh)',
    1537: 'Orchestrator (Neon)',
    1667: 'Orchestrator (Carbon)',
    1427: 'Gemini 4 Carbon (High)',
    1437: 'Gemini 4 Carbon (Medium)',
    1438: 'Gemini 4 Carbon (Low)',
    1417: 'Gemini 4 Argon (High)',
    1418: 'Gemini 4 Argon (Medium)',
    1419: 'Gemini 4 Argon (Low)',
    1400: 'Claude Opus 5.5 (Low)',
    1401: 'Claude Opus 5.5 (Medium)',
    1402: 'Claude Opus 5.5 (High)',
    1403: 'Claude Sonnet 5.5 (Low)',
    1404: 'Claude Sonnet 5.5 (Medium)',
    1405: 'Claude Sonnet 5.5 (High)',
  };

  const qEstState = {
    loaded: false,
    accountHash: '',
    modelNameById: new Map(),
    groupModelHints: { gemini: [], claude: [] },
    // Multi-account stores persisted under v2 keys (never overwrite Account A when switching to Account B)
    ledgerStore: { v: 2, accounts: {}, reqOwners: {} }, // accounts[acctHash] = { floor, lastSeen, spans: [[s,e]], b: [[b5m,grp,tok,usdMicros,pricedTok,reqs]] }; reqOwners[reqHash16] = [acctHash, atSec]
    calStore: { v: 2, accounts: {} }, // accounts[acctHash] = { wins: { "gemini:5h": entry } }
    estimates: { gemini: { h5: null, wk: null }, claude: { h5: null, wk: null } },
    indexing: false,
    lastIndexTs: 0,
    idleHandle: 0,
    saveTimer: 0,
    dirtyLedger: false,
    dirtyCal: false,
  };

  function qEstAccountHash() {
    return hudState.accountKey ? fnv1a64Hex(hudState.accountKey) : '';
  }

  function qEstEnsureLoaded() {
    if (qEstState.loaded) return;
    qEstState.loaded = true;
    // Remove legacy v1 single-slot contaminated stores cleanly
    try { window.localStorage?.removeItem('ag_lg_usage_ledger_v1'); } catch {}
    try { window.localStorage?.removeItem('ag_lg_quota_cal_v1'); } catch {}

    try {
      const raw = window.localStorage?.getItem(USAGE_LEDGER_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.v === 2 && p.accounts && typeof p.accounts === 'object') {
          qEstState.ledgerStore = {
            v: 2,
            accounts: p.accounts,
            reqOwners: p.reqOwners && typeof p.reqOwners === 'object' ? p.reqOwners : {},
          };
        }
      }
    } catch {}

    try {
      const raw = window.localStorage?.getItem(QUOTA_CAL_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && p.v === 2 && p.accounts && typeof p.accounts === 'object') {
          qEstState.calStore = { v: 2, accounts: p.accounts };
        }
      }
    } catch {}
  }

  function qEstTouchAccount(acctHash, nowSec = Math.floor(Date.now() / 1000)) {
    qEstEnsureLoaded();
    if (!acctHash) return null;
    const accounts = qEstState.ledgerStore.accounts;
    let rec = accounts[acctHash];
    if (!rec || typeof rec !== 'object') {
      rec = { floor: nowSec, lastSeen: nowSec, spans: [[nowSec, nowSec]], b: [] };
      accounts[acctHash] = rec;
      qEstState.dirtyLedger = true;
    } else {
      rec.lastSeen = nowSec;
      if (!Array.isArray(rec.b)) rec.b = [];
      if (!Array.isArray(rec.spans)) rec.spans = [];
      const lastSpan = rec.spans[rec.spans.length - 1];
      if (lastSpan && nowSec - lastSpan[1] <= 30 * 60) {
        lastSpan[1] = Math.max(lastSpan[1], nowSec);
      } else {
        rec.spans.push([nowSec, nowSec]);
        if (rec.spans.length > QEST_MAX_SPANS) rec.spans = rec.spans.slice(-QEST_MAX_SPANS);
      }
    }
    const calAccounts = qEstState.calStore.accounts;
    if (!calAccounts[acctHash] || typeof calAccounts[acctHash] !== 'object') {
      calAccounts[acctHash] = { wins: {} };
      qEstState.dirtyCal = true;
    } else if (!calAccounts[acctHash].wins || typeof calAccounts[acctHash].wins !== 'object') {
      calAccounts[acctHash].wins = {};
    }
    return rec;
  }

  function qEstLoadAccountStores(acctHash) {
    qEstEnsureLoaded();
    if (!acctHash) {
      qEstState.accountHash = '';
      qEstState.estimates = { gemini: { h5: null, wk: null }, claude: { h5: null, wk: null } };
      return;
    }
    const changed = qEstState.accountHash !== acctHash;
    qEstState.accountHash = acctHash;
    qEstTouchAccount(acctHash);
    if (changed) {
      qEstState.lastIndexTs = 0;
      qEstScheduleSave();
    }
  }

  function qEstIsForeignTimestamp(acctHash, atSec) {
    const accounts = qEstState.ledgerStore.accounts || {};
    for (const [other, rec] of Object.entries(accounts)) {
      if (other === acctHash || !rec || !Array.isArray(rec.spans)) continue;
      for (const sp of rec.spans) {
        if (atSec >= sp[0] && atSec <= sp[1]) return true;
      }
    }
    return false;
  }

  function qEstPruneStores(nowSec = Math.floor(Date.now() / 1000)) {
    const cutoff = nowSec - 8 * 86400;
    const accounts = qEstState.ledgerStore.accounts || {};
    const acctEntries = Object.entries(accounts);
    if (acctEntries.length > QEST_MAX_ACCOUNTS) {
      acctEntries.sort((a, b) => (b[1]?.lastSeen || 0) - (a[1]?.lastSeen || 0));
      for (let i = QEST_MAX_ACCOUNTS; i < acctEntries.length; i++) {
        delete accounts[acctEntries[i][0]];
        delete qEstState.calStore.accounts[acctEntries[i][0]];
      }
    }
    for (const rec of Object.values(accounts)) {
      if (!rec) continue;
      if (Array.isArray(rec.b)) {
        rec.b = rec.b.filter((row) => Array.isArray(row) && row[0] >= cutoff && row[2] > 0);
      }
      if (Array.isArray(rec.spans)) {
        rec.spans = rec.spans.filter((sp) => Array.isArray(sp) && sp[1] >= cutoff).slice(-QEST_MAX_SPANS);
      }
    }
    const reqOwners = qEstState.ledgerStore.reqOwners || {};
    const ownerEntries = Object.entries(reqOwners);
    for (const [rk, val] of ownerEntries) {
      if (!Array.isArray(val) || (val[1] || 0) < cutoff) delete reqOwners[rk];
    }
    const remainingOwners = Object.entries(reqOwners);
    if (remainingOwners.length > QEST_MAX_SEEN_REQS) {
      remainingOwners.sort((a, b) => (b[1]?.[1] || 0) - (a[1]?.[1] || 0));
      for (let i = QEST_MAX_SEEN_REQS; i < remainingOwners.length; i++) {
        delete reqOwners[remainingOwners[i][0]];
      }
    }
  }

  function qEstScheduleSave() {
    if (state.destroyed || !qEstState.loaded) return;
    if (qEstState.saveTimer) return;
    qEstState.saveTimer = setTimeout(() => {
      qEstState.saveTimer = 0;
      if (state.destroyed) return;
      const runSave = () => {
        if (state.destroyed) return;
        if (qEstState.dirtyLedger) {
          qEstPruneStores();
          try {
            let str = JSON.stringify(qEstState.ledgerStore);
            if (str.length > QEST_MAX_LEDGER_BYTES) {
              const reqOwners = qEstState.ledgerStore.reqOwners;
              const keys = Object.keys(reqOwners).sort((a, b) => (reqOwners[a]?.[1] || 0) - (reqOwners[b]?.[1] || 0));
              while (str.length > QEST_MAX_LEDGER_BYTES && keys.length > 200) {
                for (let k = 0; k < 100 && keys.length > 200; k++) delete reqOwners[keys.shift()];
                str = JSON.stringify(qEstState.ledgerStore);
              }
            }
            window.localStorage?.setItem(USAGE_LEDGER_KEY, str);
            qEstState.dirtyLedger = false;
          } catch {}
        }
        if (qEstState.dirtyCal) {
          try {
            window.localStorage?.setItem(QUOTA_CAL_KEY, JSON.stringify(qEstState.calStore));
            qEstState.dirtyCal = false;
          } catch {}
        }
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runSave, { timeout: 2500 });
      } else {
        runSave();
      }
    }, 1500);
  }

  function qEstRegisterModelCatalog(list) {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      const label = String(item?.displayName || item?.label || item?.name || '').trim();
      const id = item?.model ?? item?.modelOrAlias?.value ?? item?.id;
      if (label && id !== undefined && id !== null && id !== '') {
        qEstState.modelNameById.set(String(id), label);
      }
    }
  }

  function qEstRegisterGroupHints(groups) {
    if (!Array.isArray(groups)) return;
    const gHints = [];
    const cHints = [];
    for (const grp of groups) {
      const desc = String(grp?.description || '');
      const gName = String(grp?.displayName || '');
      const m = desc.match(/Models within this group:\s*([^\n.]+)/i);
      const names = m ? m[1].split(',').map((s) => s.trim().toLowerCase()).filter(Boolean) : [];
      const is3p = /claude|gpt|opus|sonnet|third|3p/i.test(gName);
      const isGem = !is3p && /gemini|orchestrator/i.test(gName);
      if (is3p) cHints.push(...names);
      else if (isGem) gHints.push(...names);
    }
    if (gHints.length) qEstState.groupModelHints.gemini = gHints;
    if (cHints.length) qEstState.groupModelHints.claude = cHints;
  }

  function qEstResolveModelInfo(rawModel) {
    let label = '';
    if (typeof rawModel === 'number' || (typeof rawModel === 'string' && /^\d+$/.test(rawModel.trim()))) {
      const key = String(rawModel).trim();
      label = qEstState.modelNameById.get(key) || QEST_ENUM_FALLBACK[Number(key)] || '';
    } else if (typeof rawModel === 'string') {
      label = rawModel.trim();
    }
    const low = label.toLowerCase();
    let family = null;
    if (low) {
      if (qEstState.groupModelHints.claude.some((h) => low.includes(h) || h.includes(low))) family = 'claude';
      else if (qEstState.groupModelHints.gemini.some((h) => low.includes(h) || h.includes(low))) family = 'gemini';
    }
    for (const rule of QEST_PRICING_RULES) {
      if (label && rule.re.test(label)) {
        return { family: family || rule.family, weight: rule.w, rates: rule.r, priced: true, label };
      }
    }
    if (!family && label) {
      if (/claude|opus|sonnet|haiku|gpt|openai/i.test(label)) family = 'claude';
      else if (/gemini|neon|carbon|argon|hydrogen|orchestrator/i.test(label)) family = 'gemini';
    }
    return { family, weight: 1.0, rates: null, priced: false, label };
  }

  function qEstComputeUsageCost(usage, rawModel) {
    if (!usage || typeof usage !== 'object') return null;
    const uncached = Math.max(0, Number(usage.inputTokens || 0));
    const cacheRead = Math.max(0, Number(usage.cacheReadTokens || 0));
    const cacheWrite = Math.max(0, Number(usage.cacheWriteTokens || 0));
    const output = Math.max(0, Number(usage.outputTokens || 0));
    const total = uncached + cacheRead + cacheWrite + output;
    if (!Number.isFinite(total) || total <= 0) return null;

    const info = qEstResolveModelInfo(rawModel ?? usage.model);
    if (!info.family) return null;

    let usdMicros = 0;
    let pricedTok = 0;
    if (info.priced && info.rates) {
      const r = info.rates;
      const usd = ((uncached * r.in + cacheRead * r.cr + cacheWrite * r.cw + output * r.out) / 1e6) * info.weight;
      if (Number.isFinite(usd) && usd > 0) {
        usdMicros = Math.round(usd * 1e6);
        pricedTok = Math.round(total);
      }
    }
    return {
      grpCode: info.family === 'claude' ? 1 : 0,
      tok: Math.round(total),
      usdMicros,
      pricedTok,
    };
  }

  // Record a single live-observed request strictly under the currently authenticated account.
  // Rejects pre-floor historical records and requests already owned by another account.
  function qEstRecordOwnedRequest(acctHash, reqHash, atSec, calc) {
    const rec = qEstTouchAccount(acctHash);
    if (!rec) return false;
    // Never attribute historical requests predating this account's live floor
    if (atSec < rec.floor - 30) return false;
    const owners = qEstState.ledgerStore.reqOwners;
    const existing = owners[reqHash];
    if (existing) return false; // Already counted for this account or owned by a foreign account
    if (qEstIsForeignTimestamp(acctHash, atSec) && !rec.spans.some((sp) => atSec >= sp[0] - 60 && atSec <= sp[1] + 60)) {
      return false;
    }

    owners[reqHash] = [acctHash, atSec];
    const b5m = Math.floor(atSec / QEST_BUCKET_SEC) * QEST_BUCKET_SEC;
    let row = null;
    for (let i = rec.b.length - 1; i >= 0; i--) {
      if (rec.b[i][0] === b5m && rec.b[i][1] === calc.grpCode) {
        row = rec.b[i];
        break;
      }
    }
    if (!row) {
      row = [b5m, calc.grpCode, 0, 0, 0, 0];
      rec.b.push(row);
    }
    row[2] += calc.tok;
    row[3] += calc.usdMicros;
    row[4] += calc.pricedTok;
    row[5] += 1;
    qEstState.dirtyLedger = true;
    return true;
  }

  function qEstIngestLiveSteps(convId, entries) {
    const acctHash = qEstAccountHash();
    if (!acctHash || !convId || !Array.isArray(entries) || !entries.length) return false;
    qEstLoadAccountStores(acctHash);
    let added = false;

    for (let i = 0; i < entries.length; i++) {
      const [idx, s] = entries[i];
      if (!s || s.status !== 3) continue;
      const u = s.metadata?.modelUsage;
      if (!u) continue;
      const atSec = pbTsToSec(s.metadata?.createdAt);
      if (!atSec) continue;
      const calc = qEstComputeUsageCost(u, s.metadata?.generatorModel || u.model || hudState.selectedModel);
      if (!calc) continue;
      const reqHash = fnv1a64Hex(u.responseId ? `r:${u.responseId}` : `s:${convId}:${idx}:${atSec}`);
      if (qEstRecordOwnedRequest(acctHash, reqHash, atSec, calc)) {
        added = true;
      }
    }
    if (added) qEstScheduleSave();
    return added;
  }

  function qEstIngestTrajectoryLiveOnly(acctHash, traj, cascadeId) {
    const gmList = Array.isArray(traj?.generatorMetadata) ? traj.generatorMetadata : [];
    const steps = Array.isArray(traj?.steps) ? traj.steps : [];
    let added = false;

    for (let i = 0; i < gmList.length; i++) {
      const g = gmList[i];
      const cm = g?.metadata?.case === 'chatModel' ? g.metadata.value : g?.chatModel;
      const u = cm?.usage;
      if (!u) continue;
      let atSec = pbTsToSec(cm?.chatStartMetadata?.createdAt);
      if (!atSec && Array.isArray(g.stepIndices)) {
        for (const sIdx of g.stepIndices) {
          const tSec = pbTsToSec(steps[sIdx]?.metadata?.createdAt);
          if (tSec > 0 && (!atSec || tSec < atSec)) atSec = tSec;
        }
      }
      if (!atSec) continue;
      const calc = qEstComputeUsageCost(u, cm?.modelDisplayName || cm?.responseModel || cm?.model || u.model);
      if (!calc) continue;
      const reqHash = fnv1a64Hex(
        u.responseId
          ? `r:${u.responseId}`
          : u.messageId
            ? `m:${u.messageId}`
            : `f:${cascadeId}:${Array.isArray(g.stepIndices) ? g.stepIndices.join(',') : i}:${atSec}`
      );
      if (qEstRecordOwnedRequest(acctHash, reqHash, atSec, calc)) added = true;
    }
    return added;
  }

  function qEstMedian(arr) {
    if (!arr.length) return null;
    const s = arr.slice().sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function qEstTheilSenSlope(samples, livePt, cfg, key) {
    const pts = [];
    for (const s of samples) {
      if (s && s.u > 0 && s[key] > 0 && !s.ext) pts.push(s);
    }
    if (livePt && livePt.u > 0 && livePt[key] > 0) {
      const last = pts[pts.length - 1];
      if (!last || livePt.u > last.u + 1e-6) pts.push(livePt);
    }
    if (pts.length < 3) return null;
    if (pts[pts.length - 1].u - pts[0].u < cfg.slopeMinSpan) return null;
    const slopes = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const du = pts[j].u - pts[i].u;
        const dv = pts[j][key] - pts[i][key];
        if (du >= cfg.slopeMinPairDu && dv > 0) slopes.push(dv / du);
      }
    }
    return slopes.length >= 2 ? qEstMedian(slopes) : null;
  }

  function qEstThinSamples(samples) {
    if (samples.length <= QEST_MAX_SAMPLES) return samples;
    const out = [samples[0]];
    const inner = QEST_MAX_SAMPLES - 2;
    const lastIdx = samples.length - 1;
    for (let i = 1; i <= inner; i++) {
      const idx = Math.round((i * lastIdx) / (inner + 1));
      const item = samples[idx];
      if (item && item !== out[out.length - 1]) out.push(item);
    }
    out.push(samples[lastIdx]);
    return out;
  }

  function qEstFreshCalEntry(resetMin, baseObj = null) {
    return {
      rm: resetMin,
      base: baseObj, // { atSec, usedFrac, rm } when tracking began mid-cycle
      pTok: null,
      pUsd: null,
      pbTok: null,
      pbUsd: null,
      mid: false,
      pb: null,
      aTok: 0,
      aUsd: 0,
      aU: 0,
      aR: 0,
      ext: false,
      s: [],
    };
  }

  function qEstAggregateAccountWindow(acctHash, grpCode, startSec, endSec) {
    const rec = qEstState.ledgerStore.accounts?.[acctHash];
    if (!rec || !Array.isArray(rec.b)) {
      return { tok: 0, usd: 0, pricedTok: 0, reqs: 0 };
    }
    let tok = 0;
    let usdMicros = 0;
    let pricedTok = 0;
    let reqs = 0;
    for (const row of rec.b) {
      if (row[1] !== grpCode) continue;
      if (row[0] + QEST_BUCKET_SEC < startSec || row[0] > endSec) continue;
      tok += row[2];
      usdMicros += row[3];
      pricedTok += row[4];
      reqs += row[5];
    }
    return { tok, usd: usdMicros / 1e6, pricedTok, reqs };
  }

  function qEstEstimateSingle(grpName, winName, frac, resetSec, allowUpdate) {
    if (typeof frac !== 'number' || !Number.isFinite(frac)) return null;
    const acctHash = qEstAccountHash();
    if (!acctHash) return null;
    qEstLoadAccountStores(acctHash);

    const rem = clamp(frac, 0, 1);
    const usedFrac = Math.max(0, 1 - rem);
    const dur = QEST_WINDOW_SEC[winName] || 18000;
    const nowSec = Math.floor(Date.now() / 1000);
    const endSec = resetSec > 0 ? Math.min(nowSec, resetSec) : nowSec;
    const startSec = resetSec > 0 ? resetSec - dur : nowSec - dur;
    const resetMin = resetSec > 0 ? Math.round(resetSec / 60) : null;
    const grpCode = grpName === 'claude' ? 1 : 0;
    const key = `${grpName}:${winName}`;
    const cfg = QEST_WIN_CFG[winName] || QEST_WIN_CFG['5h'];
    const acctRec = qEstTouchAccount(acctHash, nowSec);
    const wins = qEstState.calStore.accounts[acctHash].wins;

    let entry = wins[key];
    let mutated = false;

    if (!entry && allowUpdate) {
      // If this account already has >0.5% used before our liveFloor started (mid-cycle entry),
      // anchor an automatic baseline so we NEVER divide partial live tokens by full-cycle usedFrac!
      const startedMidCycle = usedFrac >= 0.005 && acctRec.floor > startSec + 60;
      const baseObj = startedMidCycle
        ? { atSec: nowSec, usedFrac: +usedFrac.toFixed(5), rm: resetMin }
        : null;
      entry = qEstFreshCalEntry(resetMin, baseObj);
      wins[key] = entry;
      mutated = true;
    }

    // 1. Scheduled cycle reset detection -> clears mid-cycle baseline! New cycle is 100% pure single-account.
    if (entry && allowUpdate) {
      if (resetMin !== null && entry.rm !== null && Math.abs(entry.rm - resetMin) > QEST_RESET_SHIFT_MIN) {
        entry.pbTok = entry.pTok;
        entry.pbUsd = entry.pUsd;
        entry.rm = resetMin;
        entry.base = null;
        entry.mid = false;
        entry.pb = null;
        entry.aTok = 0;
        entry.aUsd = 0;
        entry.aU = 0;
        entry.aR = 0;
        entry.ext = false;
        entry.s = [];
        mutated = true;
      } else if (entry.rm === null && resetMin !== null) {
        entry.rm = resetMin;
        entry.pbTok = entry.pTok;
        entry.pbUsd = entry.pUsd;
        mutated = true;
      }
      // If window returned to 100% remaining (idle), drop stale mid-cycle baseline
      if (usedFrac <= 0.001 && entry.base) {
        entry.base = null;
        mutated = true;
      }
    }

    // Idle 100% remaining -> show cross-cycle prior reference if available
    if (usedFrac <= 1e-5) {
      if (mutated) { qEstState.dirtyCal = true; qEstScheduleSave(); }
      if (entry && entry.pTok > 0) {
        return {
          observedTokens: 0,
          observedCostUsd: 0,
          requests: 0,
          usedFraction: 0,
          deltaMode: false,
          estimatedFullTokens: Math.round(entry.pTok),
          estimatedRemTokens: Math.round(entry.pTok),
          estimatedFullUsd: entry.pUsd > 0 ? +entry.pUsd.toFixed(2) : null,
          estimatedRemUsd: entry.pUsd > 0 ? +entry.pUsd.toFixed(2) : null,
          confidence: 'medium',
          basis: 'prior',
          externalBurn: false,
        };
      }
      return null;
    }

    const activeBase = entry?.base &&
      (resetMin === null || entry.base.rm === null || Math.abs(entry.base.rm - resetMin) <= QEST_RESET_SHIFT_MIN) &&
      usedFrac + 0.02 >= entry.base.usedFrac
      ? entry.base
      : null;

    // Effective start is max(windowStart, baseline.atSec) so we only count live owned tokens since baseline
    const effStartSec = activeBase ? Math.max(startSec, activeBase.atSec - 30) : startSec;
    const agg = qEstAggregateAccountWindow(acctHash, grpCode, effStartSec, endSec);
    const baseUsed = activeBase ? activeBase.usedFrac : 0;
    const rawEffUsed = Math.max(0, usedFrac - baseUsed);
    const pricedCoverage = agg.tok > 0 ? agg.pricedTok / agg.tok : 0;
    const costEligible = agg.usd > 0 && pricedCoverage >= QEST_PRICED_COVERAGE_MIN;

    if (entry && allowUpdate) {
      // 2. Mid-cycle bounce/top-up detection (>3% drop in effective usedFraction)
      const prevS = entry.s[entry.s.length - 1] || null;
      const curSnap = {
        u: +rawEffUsed.toFixed(5),
        t: Math.round(agg.tok),
        ...(costEligible ? { c: +agg.usd.toFixed(6) } : {}),
        r: agg.reqs,
      };
      if (prevS) {
        if (entry.pb) {
          if (rawEffUsed >= prevS.u - QEST_REVERT_TOL) {
            entry.pb = null;
            mutated = true;
          } else if (rawEffUsed < entry.pb.u - 1e-6 || rawEffUsed > entry.pb.u + 1e-6) {
            const anchor = rawEffUsed < entry.pb.u ? curSnap : entry.pb;
            entry.pbTok = entry.pTok;
            entry.pbUsd = entry.pUsd;
            entry.mid = true;
            entry.pb = null;
            entry.aTok = anchor.t;
            entry.aUsd = anchor.c || 0;
            entry.aU = anchor.u;
            entry.aR = anchor.r;
            entry.ext = false;
            entry.s = [anchor];
            mutated = true;
          }
        } else if (rawEffUsed < prevS.u - QEST_BOUNCE_DELTA) {
          entry.pb = curSnap;
          mutated = true;
        }
      }

      // 3. Monotonic sampling + external burn detection
      if (!entry.pb && rawEffUsed > 0) {
        const last = entry.s[entry.s.length - 1] || null;
        if (!last && agg.tok > 0) {
          entry.s.push(curSnap);
          mutated = true;
        } else if (last && curSnap.u >= last.u + QEST_MIN_SAMPLE_STEP) {
          const isExt = (curSnap.u - last.u >= QEST_EXT_BURN_DELTA) && (curSnap.t <= last.t);
          if (isExt) {
            entry.ext = true;
            curSnap.ext = 1;
          }
          if (curSnap.t > last.t || isExt) {
            entry.s.push(curSnap);
            if (entry.s.length > QEST_MAX_SAMPLES) entry.s = qEstThinSamples(entry.s);
            mutated = true;
          }
        }
      }
    }

    const effTok = entry?.mid ? Math.max(0, agg.tok - (entry.aTok || 0)) : agg.tok;
    const effUsd = entry?.mid ? Math.max(0, agg.usd - (entry.aUsd || 0)) : agg.usd;
    const effUsed = entry?.mid ? Math.max(0, rawEffUsed - (entry.aU || 0)) : rawEffUsed;
    const effReqs = entry?.mid ? Math.max(0, agg.reqs - (entry.aR || 0)) : agg.reqs;
    const deltaMode = Boolean(activeBase);

    const livePt = { u: rawEffUsed, t: agg.tok, ...(costEligible ? { c: agg.usd } : {}), r: agg.reqs };
    const samples = entry?.s || [];

    const runSpace = (valKey, effVal, priorVal) => {
      const ratioEst = effVal > 0 && effUsed > 0 ? effVal / effUsed : null;
      const slopeEst = qEstTheilSenSlope(samples, livePt, cfg, valKey);
      let obs = null;
      let basis = deltaMode ? 'delta' : 'current';
      if (entry?.mid) {
        obs = slopeEst ?? ratioEst;
        basis = slopeEst !== null ? 'slope' : (deltaMode ? 'delta' : 'current');
      } else if (slopeEst !== null && ratioEst !== null) {
        const div = ratioEst / slopeEst;
        if (div < 0.65 || div > 1.5) {
          obs = slopeEst;
          basis = 'slope';
        } else {
          obs = 0.6 * ratioEst + 0.4 * slopeEst;
          basis = 'blended';
        }
      } else {
        obs = slopeEst ?? ratioEst;
        basis = slopeEst !== null ? 'slope' : (deltaMode ? 'delta' : 'current');
      }

      const hasPrior = priorVal > 0;
      const deltaReady = deltaMode && (
        (effUsed >= cfg.deltaLowU && effReqs >= cfg.deltaLowReqs)
      );
      const fullReady = !deltaMode && (
        effUsed >= cfg.soloMinUsed || (effUsed >= cfg.coldMinUsed && effReqs >= cfg.coldMinReqs)
      );
      const warmReady = hasPrior && effUsed >= cfg.warmMinUsed && (effVal > 0 || slopeEst !== null);
      if (obs === null || (!deltaReady && !fullReady && !warmReady)) {
        return { est: null, obs, basis: 'calibrating' };
      }

      let est = obs;
      if (hasPrior) {
        const rPrior = obs / priorVal;
        if (rPrior > QEST_SHIFT_HIGH || rPrior < QEST_SHIFT_LOW) {
          est = obs;
        } else {
          const w = effUsed / (effUsed + cfg.priorShrinkU0);
          est = w * obs + (1 - w) * priorVal;
          basis = 'blended';
        }
      }
      return { est, obs, basis };
    };

    const tokRes = runSpace('t', effTok, entry?.pbTok || 0);
    const usdRes = costEligible ? runSpace('c', effUsd, entry?.pbUsd || 0) : { est: null, obs: null, basis: 'calibrating' };

    // Update cross-cycle prior only when this account reaches strong confidence
    if (entry && allowUpdate && !entry.ext && effUsed >= cfg.priorUpdateMinUsed && effReqs >= cfg.priorUpdateMinReqs) {
      if (tokRes.obs > 0) {
        const nextPTok = entry.pTok > 0 ? Math.round(0.30 * tokRes.obs + 0.70 * entry.pTok) : Math.round(tokRes.obs);
        if (nextPTok !== entry.pTok) { entry.pTok = nextPTok; mutated = true; }
      }
      if (usdRes.obs > 0) {
        const nextPUsd = entry.pUsd > 0 ? +(0.30 * usdRes.obs + 0.70 * entry.pUsd).toFixed(4) : +usdRes.obs.toFixed(4);
        if (nextPUsd !== entry.pUsd) { entry.pUsd = nextPUsd; mutated = true; }
      }
    }

    if (mutated) {
      qEstState.dirtyCal = true;
      qEstScheduleSave();
    }

    const winUsdPerTok = costEligible && agg.tok > 0 ? agg.usd / agg.tok : null;
    let estimatedFullTokens = null;
    let estimatedFullUsd = null;
    let basis = 'calibrating';

    if (usdRes.est > 0 && winUsdPerTok > 0) {
      estimatedFullUsd = +usdRes.est.toFixed(2);
      estimatedFullTokens = Math.round(usdRes.est / winUsdPerTok);
      basis = usdRes.basis;
    } else if (tokRes.est > 0) {
      estimatedFullTokens = Math.round(tokRes.est);
      basis = tokRes.basis;
    } else if (entry?.pTok > 0) {
      estimatedFullTokens = Math.round(entry.pTok);
      estimatedFullUsd = entry.pUsd > 0 ? +entry.pUsd.toFixed(2) : null;
      basis = 'prior';
    }

    const externalBurn = Boolean(entry?.ext);
    let confidence = 'low';
    if (estimatedFullTokens !== null) {
      if (externalBurn || basis === 'prior') {
        confidence = 'low';
      } else if (deltaMode) {
        if (effUsed >= cfg.deltaHighU && effReqs >= cfg.deltaHighReqs) confidence = 'high';
        else if (effUsed >= cfg.deltaMedU && effReqs >= cfg.deltaMedReqs) confidence = 'medium';
        else confidence = 'low';
      } else if (effUsed >= 0.08 && effReqs >= 10) {
        confidence = 'high';
      } else if (effUsed >= cfg.coldMinUsed && effReqs >= cfg.coldMinReqs) {
        confidence = 'medium';
      }
    }

    const estimatedRemTokens = estimatedFullTokens !== null ? Math.max(0, Math.round(estimatedFullTokens * rem)) : null;
    const estimatedRemUsd = estimatedFullUsd !== null ? +Math.max(0, estimatedFullUsd * rem).toFixed(2) : null;

    return {
      observedTokens: Math.round(agg.tok),
      observedCostUsd: costEligible ? +agg.usd.toFixed(2) : null,
      requests: agg.reqs,
      usedFraction: +usedFrac.toFixed(5),
      effUsedFraction: +effUsed.toFixed(5),
      deltaMode,
      estimatedFullTokens,
      estimatedRemTokens,
      estimatedFullUsd,
      estimatedRemUsd,
      confidence,
      basis,
      externalBurn,
    };
  }

  function recomputeQuotaEstimates(allowUpdate = true) {
    const ub = hudState.usageBuckets;
    if (!ub || !qEstAccountHash()) {
      qEstState.estimates = { gemini: { h5: null, wk: null }, claude: { h5: null, wk: null } };
      return;
    }
    qEstState.estimates = {
      gemini: {
        h5: ub.gemini ? qEstEstimateSingle('gemini', '5h', ub.gemini.h5Frac, ub.gemini.h5ResetSec, allowUpdate) : null,
        wk: ub.gemini ? qEstEstimateSingle('gemini', 'weekly', ub.gemini.wkFrac, ub.gemini.wkResetSec, allowUpdate) : null,
      },
      claude: {
        h5: ub.claude ? qEstEstimateSingle('claude', '5h', ub.claude.h5Frac, ub.claude.h5ResetSec, allowUpdate) : null,
        wk: ub.claude ? qEstEstimateSingle('claude', 'weekly', ub.claude.wkFrac, ub.claude.wkResetSec, allowUpdate) : null,
      },
    };
  }

  // One-click baseline recalibration for the CURRENT authenticated account only
  function recalibrateCurrentAccountQuota() {
    const acctHash = qEstAccountHash();
    if (!acctHash) return { ok: false, reason: 'no-account' };
    qEstLoadAccountStores(acctHash);
    const nowSec = Math.floor(Date.now() / 1000);
    const ub = hudState.usageBuckets;
    const acctRec = qEstTouchAccount(acctHash, nowSec);
    acctRec.floor = nowSec;
    acctRec.b = [];
    const wins = {};
    const seedWin = (grp, win, frac, resetSec) => {
      if (typeof frac !== 'number' || !Number.isFinite(frac)) return;
      const usedFrac = Math.max(0, 1 - clamp(frac, 0, 1));
      const rm = resetSec > 0 ? Math.round(resetSec / 60) : null;
      const base = usedFrac >= 0.002 ? { atSec: nowSec, usedFrac: +usedFrac.toFixed(5), rm } : null;
      wins[`${grp}:${win}`] = qEstFreshCalEntry(rm, base);
    };
    if (ub?.gemini) {
      seedWin('gemini', '5h', ub.gemini.h5Frac, ub.gemini.h5ResetSec);
      seedWin('gemini', 'weekly', ub.gemini.wkFrac, ub.gemini.wkResetSec);
    }
    if (ub?.claude) {
      seedWin('claude', '5h', ub.claude.h5Frac, ub.claude.h5ResetSec);
      seedWin('claude', 'weekly', ub.claude.wkFrac, ub.claude.wkResetSec);
    }
    qEstState.calStore.accounts[acctHash] = { wins };
    qEstState.dirtyLedger = true;
    qEstState.dirtyCal = true;
    qEstScheduleSave();
    recomputeQuotaEstimates(false);
    renderHud();
    return { ok: true, accountHash: acctHash.slice(0, 8), recalibratedAt: new Date(nowSec * 1000).toISOString() };
  }

  // Lightweight live-only background sync: ONLY scans conversations modified AFTER this account's liveFloor
  // (captures background/parallel chats run under the current account without EVER pulling pre-floor multi-account history)
  async function runIdleUsageIndexing(expectedGen) {
    if (state.destroyed || !hudState.enabled || qEstState.indexing) return;
    const acctHash = qEstAccountHash();
    const rpc = hudState.rpcClient;
    if (!acctHash || !rpc || typeof rpc.searchConversations !== 'function' || typeof rpc.getCascadeTrajectory !== 'function') return;
    if (hudState.streaming || state.imeComposing || document.hidden) return;

    qEstLoadAccountStores(acctHash);
    const acctRec = qEstTouchAccount(acctHash);
    if (!acctRec) return;

    qEstState.indexing = true;
    qEstState.lastIndexTs = Date.now();
    try {
      if (qEstState.modelNameById.size === 0 && typeof rpc.listAvailableModels === 'function') {
        try {
          const mRes = await rpc.listAvailableModels({});
          const list = mRes?.models || mRes?.modelConfigs || Object.values(mRes || {}).find(Array.isArray) || [];
          qEstRegisterModelCatalog(list);
        } catch {}
      }
      if (state.destroyed || expectedGen !== hudState.accountGen) return;

      const sRes = await rpc.searchConversations({ query: '' });
      if (state.destroyed || expectedGen !== hudState.accountGen) return;
      const results = Array.isArray(sRes?.results) ? sRes.results : [];
      const floorSec = acctRec.floor;

      // Strictly filter to conversations modified AFTER this account's liveFloor (max 8 recent active convs)
      const recentActive = [];
      for (const item of results) {
        const cid = String(item?.cascadeId || '');
        if (!cid) continue;
        const mSec = pbTsToSec(item?.lastModifiedTime);
        if (!mSec || mSec < floorSec) continue;
        recentActive.push(cid);
        if (recentActive.length >= 8) break;
      }

      let addedAny = false;
      for (const cid of recentActive) {
        if (state.destroyed || expectedGen !== hudState.accountGen || hudState.streaming || state.imeComposing || document.hidden) break;
        await new Promise((resolve) => {
          if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(() => resolve(), { timeout: 900 });
          } else {
            setTimeout(resolve, 120);
          }
        });
        if (state.destroyed || expectedGen !== hudState.accountGen || hudState.streaming || state.imeComposing) break;
        try {
          const trRes = await rpc.getCascadeTrajectory({ cascadeId: cid });
          if (state.destroyed || expectedGen !== hudState.accountGen) break;
          const traj = trRes?.trajectory || trRes?.response?.trajectory || trRes;
          if (qEstIngestTrajectoryLiveOnly(acctHash, traj, cid)) addedAny = true;
        } catch {}
        await new Promise((r) => setTimeout(r, 100));
      }

      if (addedAny && !state.destroyed && expectedGen === hudState.accountGen) {
        qEstScheduleSave();
        recomputeQuotaEstimates(true);
        if (hudState.expanded) renderHud();
      }
    } catch {
    } finally {
      qEstState.indexing = false;
    }
  }

  function scheduleIdleUsageIndex({ force = false, delayMs = 2400 } = {}) {
    if (state.destroyed || !hudState.enabled || !qEstAccountHash()) return;
    if (!force && Date.now() - qEstState.lastIndexTs < 45000) return;
    if (qEstState.idleHandle) return;
    const gen = hudState.accountGen;
    qEstState.idleHandle = setTimeout(() => {
      qEstState.idleHandle = 0;
      if (state.destroyed || !hudState.enabled || gen !== hudState.accountGen) return;
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => { runIdleUsageIndexing(gen); }, { timeout: 2500 });
      } else {
        runIdleUsageIndexing(gen);
      }
    }, delayMs);
  }

  function clearQuotaEstimatorRuntime() {
    clearTimeout(qEstState.idleHandle);
    clearTimeout(qEstState.saveTimer);
    qEstState.idleHandle = 0;
    qEstState.saveTimer = 0;
    qEstState.indexing = false;
  }

  function getQuotaEstimatorDebugInfo() {
    qEstEnsureLoaded();
    const acctHash = qEstAccountHash();
    const acctKeys = Object.keys(qEstState.ledgerStore.accounts || {});
    const cur = acctHash ? qEstState.ledgerStore.accounts[acctHash] : null;
    const calWins = acctHash ? qEstState.calStore.accounts?.[acctHash]?.wins || {} : {};
    return {
      accountHash: acctHash ? acctHash.slice(0, 8) : '',
      storedAccounts: acctKeys.length,
      liveFloorSec: cur?.floor || 0,
      bucketCount: cur?.b?.length || 0,
      reqOwnersCount: Object.keys(qEstState.ledgerStore.reqOwners || {}).length,
      baselines: Object.fromEntries(Object.entries(calWins).map(([k, v]) => [k, v?.base || null])),
    };
  }
