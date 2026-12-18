  // =========================================================================
  // HOST BRIDGE: Antigravity Native Services (Quota RPC, Redux Store, Trajectory ASP)
  // =========================================================================
  const HUD_QUOTA_POLL_MS = 60000;
  const HUD_QUOTA_COOLDOWN_MS = 4000;

  const hudState = {
    enabled: isFeatureEnabled('hud'),
    expanded: false,
    pinned: false,
    hoverOpenTimer: 0,
    hoverCloseTimer: 0,
    pillEl: null,
    cardEl: null,
    cloudCodeService: null,
    rpcClient: null,
    reduxStore: null,
    storeUnsub: null,
    agentStateProvider: null,
    aspUnsub: null,
    aspBindGen: 0,
    aspRetryTimers: [],
    boundConvEl: null,
    boundCtxEl: null,
    lastRouteKey: '',
    serviceRootEl: null,
    serviceRetryAt: 0,
    serviceBackoffIdx: 0,
    convId: '',
    authSignature: '',
    accountKey: '',
    accountGen: 0,
    cachedAccountKey: '',
    streaming: false,
    streamPhase: '',
    activeStepIdx: -1,
    lastCompletedStepIdx: -1,
    streamStartMs: 0,
    firstTokenMs: 0,
    baseTokens: 0,
    lastMeasuredTokens: 0,
    lastSampleTs: 0,
    samples: [],
    liveTps: 0,
    lastTps: 0,
    tpsExact: false,
    lastTurnTokens: 0,
    lastThinkingTokens: 0,
    lastResponseTokens: 0,
    lastTtftSec: 0,
    lastDurationSec: 0,
    contextUsed: 0,
    contextMax: 0,
    endTimer: 0,
    tierName: '',
    selectedModel: '',
    geminiPct: null,
    geminiFrac: null,
    geminiResetSec: 0,
    claudePct: null,
    claudeFrac: null,
    claudeResetSec: 0,
    usageBuckets: null,
    usageSig: '',
    quotaSource: 'none',
    quotaInFlight: false,
    quotaInFlightPromise: null,
    quotaUpdatedAt: 0,
    lastQuotaAttemptTs: 0,
    lastQuotaReadTs: 0,
    pollTimer: 0,
    cardTickTimer: 0,
    quotaDebounceTimer: 0,
    bootRetryTimers: [],
    lastPillHtml: '',
    lastCardHtml: '',
  };

  function hydrateQuotaCache() {
    try {
      const raw = window.localStorage?.getItem(QUOTA_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && cached.ts && Date.now() - cached.ts < 6 * 3600 * 1000) {
          hudState.usageBuckets = cached;
          hudState.quotaUpdatedAt = cached.ts;
          hudState.quotaSource = 'cache';
          hudState.cachedAccountKey = String(cached.accountKey || '');
        }
      }
    } catch {}
  }
  hydrateQuotaCache();

  function getModelCtxFromFiber() {
    const box = document.querySelector('[data-testid="agent-input-box"]');
    if (!box) return null;
    const mb = Array.from(box.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-haspopup') === 'menu' && (b.innerText || '').trim().length > 2
    );
    if (!mb) return null;
    const fk = Object.keys(mb).find((k) => k.startsWith('__reactFiber$'));
    let f = fk ? mb[fk] : null;
    for (let up = 0; up < 35 && f; up++) {
      const v = f.memoizedProps?.value;
      if (v && typeof v === 'object' && Array.isArray(v.modelOptions) && v.userStatus) {
        return { ctx: v, modelBtnText: (mb.innerText || '').replace(/\s+/g, ' ').trim() };
      }
      f = f.return;
    }
    return null;
  }

  function getAccountKeyFromState(st) {
    if (!st || typeof st !== 'object') return '';
    const email = st.userStatus?.email || st.authState?.context?.email || '';
    const uid = st.authState?.context?.userId || st.authState?.context?.accountId || '';
    return String(email || uid || '').trim().toLowerCase();
  }

  function clearQuotaStateAndCache(nextAccountKey = '') {
    hudState.accountGen += 1;
    clearQuotaEstimatorRuntime();
    hudState.usageBuckets = null;
    hudState.usageSig = '';
    hudState.quotaUpdatedAt = 0;
    hudState.geminiPct = null;
    hudState.geminiFrac = null;
    hudState.geminiResetSec = 0;
    hudState.claudePct = null;
    hudState.claudeFrac = null;
    hudState.claudeResetSec = 0;
    hudState.quotaSource = 'none';
    hudState.accountKey = nextAccountKey;
    hudState.cachedAccountKey = nextAccountKey;
    qEstLoadAccountStores(qEstAccountHash());
    try { window.localStorage?.removeItem(QUOTA_CACHE_KEY); } catch {}
  }

  function getActiveRouteConvId() {
    const m = String(window.location?.pathname || '').match(/\/c\/([a-f0-9-]{16,})/i);
    if (m) return m[1];
    const sel = document.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]');
    const cid = sel?.getAttribute('data-cascade-id');
    return cid ? String(cid).trim() : '';
  }

  function clearAspRetryTimers() {
    for (const tid of hudState.aspRetryTimers) clearTimeout(tid);
    hudState.aspRetryTimers = [];
  }

  function resetConversationTelemetry(nextConvId = '') {
    clearTimeout(hudState.quotaDebounceTimer);
    hudState.quotaDebounceTimer = 0;
    hudState.convId = nextConvId;
    hudState.streaming = false;
    hudState.streamPhase = '';
    hudState.activeStepIdx = -1;
    hudState.lastCompletedStepIdx = -1;
    hudState.streamStartMs = 0;
    hudState.firstTokenMs = 0;
    hudState.baseTokens = 0;
    hudState.lastMeasuredTokens = 0;
    hudState.lastSampleTs = 0;
    hudState.samples = [];
    hudState.liveTps = 0;
    hudState.lastTps = 0;
    hudState.tpsExact = false;
    hudState.lastTurnTokens = 0;
    hudState.lastThinkingTokens = 0;
    hudState.lastResponseTokens = 0;
    hudState.lastTtftSec = 0;
    hudState.lastDurationSec = 0;
    hudState.contextUsed = 0;
    hudState.contextMax = 0;
  }

  function resolveActiveAspFromDom() {
    const ctxEl = document.querySelector('[data-testid="context-usage-indicator"]');
    const boxEl = document.querySelector('[data-testid="agent-input-box"]');
    const convEl = document.querySelector('[data-testid="conversation-view"]');
    const seeds = [ctxEl, boxEl?.querySelector('button[aria-haspopup="menu"]'), boxEl, convEl].filter(Boolean);

    let asp = null;
    let selectedModelObj = null;
    for (const el of seeds) {
      const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      let f = fk ? el[fk] : null;
      for (let depth = 0; depth < 90 && f; depth++) {
        const v = f.memoizedProps?.value;
        if (v && typeof v === 'object' && v.cascadeContext?.state?.agentStateProvider) {
          asp = v.cascadeContext.state.agentStateProvider;
          selectedModelObj = v.cascadeContext.state.selectedModel || null;
          break;
        }
        f = f.return;
      }
      if (asp) break;
    }
    return { asp, selectedModelObj, ctxEl, convEl };
  }

  function syncActiveConversation({ force = false, retry = true } = {}) {
    if (state.destroyed || !hudState.enabled) return false;
    const routeKey = `${window.location?.pathname || ''}|${getActiveRouteConvId()}`;
    const routeChanged = routeKey !== hudState.lastRouteKey;
    const domDisconnected =
      (hudState.boundConvEl && !hudState.boundConvEl.isConnected) ||
      (hudState.boundCtxEl && !hudState.boundCtxEl.isConnected) ||
      (!hudState.boundCtxEl && Boolean(document.querySelector('[data-testid="context-usage-indicator"]')));

    if (!force && !routeChanged && !domDisconnected && hudState.agentStateProvider) {
      return false;
    }
    hudState.lastRouteKey = routeKey;

    const { asp, selectedModelObj, ctxEl, convEl } = resolveActiveAspFromDom();
    hudState.boundConvEl = convEl || null;
    hudState.boundCtxEl = ctxEl || null;

    if (selectedModelObj?.label) {
      hudState.selectedModel = String(selectedModelObj.label);
    }

    const expectedCid = getActiveRouteConvId();
    let aspCid = '';
    if (asp) {
      try { aspCid = String(asp.getState()?.conversationId || ''); } catch {}
    }

    if (asp && asp !== hudState.agentStateProvider) {
      clearAspRetryTimers();
      bindAgentStateProvider(asp);
      if (Date.now() - (hudState.quotaUpdatedAt || 0) > 20000) {
        fetchNativeQuotaSummary({ forceRefresh: true });
      }
      return true;
    }

    // Route changed before React committed the new conversation's ASP -> clear stale state & bounded retry
    if (routeChanged && expectedCid && expectedCid !== hudState.convId) {
      if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
      hudState.agentStateProvider = null;
      hudState.aspBindGen += 1;
      resetConversationTelemetry(expectedCid);
      renderHud();
      if (retry) {
        clearAspRetryTimers();
        const gen = hudState.aspBindGen;
        for (const ms of [60, 220, 600]) {
          hudState.aspRetryTimers.push(setTimeout(() => {
            if (!state.destroyed && hudState.enabled && gen === hudState.aspBindGen) {
              syncActiveConversation({ force: true, retry: false });
            }
          }, ms));
        }
      }
      return true;
    }

    if (!asp && hudState.agentStateProvider && !convEl) {
      if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
      hudState.agentStateProvider = null;
      hudState.aspBindGen += 1;
      resetConversationTelemetry('');
      renderHud();
      return true;
    }

    if (asp && asp === hudState.agentStateProvider && aspCid && aspCid !== hudState.convId) {
      onAgentStateChange(asp, hudState.aspBindGen);
      return true;
    }
    return false;
  }

  function resolveNativeServices({ force = false } = {}) {
    if (hudState.serviceRootEl && !hudState.serviceRootEl.isConnected) {
      hudState.serviceRootEl = null;
      hudState.serviceBackoffIdx = 0;
      hudState.serviceRetryAt = 0;
      hudState.cloudCodeService = null;
      hudState.rpcClient = null;
      if (hudState.storeUnsub) { try { hudState.storeUnsub(); } catch {} hudState.storeUnsub = null; }
      hudState.reduxStore = null;
      if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
      hudState.agentStateProvider = null;
      hudState.aspBindGen += 1;
    }

    // Always keep foreground conversation's ASP fresh (cheap O(1) when route/DOM unchanged)
    syncActiveConversation({ force });

    let ccs = hudState.cloudCodeService;
    let store = hudState.reduxStore;
    let rpc = hudState.rpcClient;
    let asp = hudState.agentStateProvider;

    if (!force && ccs && store && rpc && asp) {
      return { ccs, store, rpc, asp };
    }
    const now = Date.now();
    if (!force && hudState.serviceRetryAt && now < hudState.serviceRetryAt) {
      return { ccs, store, rpc, asp };
    }

    const seeds = [
      document.querySelector('[data-testid="context-usage-indicator"]'),
      document.querySelector('[data-testid="agent-input-box"] button[aria-haspopup="menu"]'),
      document.querySelector('[data-testid="agent-input-box"]'),
      document.querySelector('[data-testid="conversation-view"]'),
      document.getElementById('root')?.firstElementChild,
      document.body?.firstElementChild,
    ].filter(Boolean);

    let selectedModelObj = null;

    for (const el of seeds) {
      const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      let f = fk ? el[fk] : null;
      for (let depth = 0; depth < 420 && f; depth++) {
        const v = f.memoizedProps?.value;
        if (v && typeof v === 'object') {
          if (!asp && v.cascadeContext?.state?.agentStateProvider) {
            asp = v.cascadeContext.state.agentStateProvider;
            selectedModelObj = v.cascadeContext.state.selectedModel || null;
          }
          if (!ccs && v.core?.cloudCodeService && typeof v.core.cloudCodeService.retrieveUserQuotaSummary === 'function') {
            ccs = v.core.cloudCodeService;
          }
          if (!rpc && typeof v.getCascadeTrajectory === 'function' && typeof v.searchConversations === 'function') {
            rpc = v;
          }
          if (!store && v.store && typeof v.store.getState === 'function' && typeof v.store.subscribe === 'function') {
            try {
              const st = v.store.getState();
              if (st && typeof st === 'object' && 'modelQuotaApi' in st) {
                store = v.store;
              }
            } catch {}
          }
        }
        if (ccs && store && rpc && asp) break;
        f = f.return;
      }
      if (ccs && store && rpc && asp) break;
    }

    hudState.serviceRootEl = document.getElementById('root')?.firstElementChild || seeds[0] || null;

    if (ccs && ccs !== hudState.cloudCodeService) {
      hudState.cloudCodeService = ccs;
    }
    if (rpc && rpc !== hudState.rpcClient) {
      hudState.rpcClient = rpc;
    }
    if (store && store !== hudState.reduxStore) {
      if (hudState.storeUnsub) { try { hudState.storeUnsub(); } catch {} hudState.storeUnsub = null; }
      hudState.reduxStore = store;
      try {
        const st = store.getState();
        const curKey = getAccountKeyFromState(st);
        if (curKey) {
          if (hudState.cachedAccountKey && hudState.cachedAccountKey !== curKey) {
            clearQuotaStateAndCache(curKey);
          } else {
            hudState.accountKey = curKey;
            hudState.cachedAccountKey = curKey;
            qEstLoadAccountStores(qEstAccountHash());
          }
        }
        hudState.storeUnsub = store.subscribe(() => onReduxStoreChange());
      } catch {}
    }
    if (asp && asp !== hudState.agentStateProvider) {
      bindAgentStateProvider(asp);
    }
    if (selectedModelObj?.label && !hudState.selectedModel) {
      hudState.selectedModel = String(selectedModelObj.label);
    }

    if (ccs && store && rpc && asp) {
      hudState.serviceBackoffIdx = 0;
      hudState.serviceRetryAt = 0;
    } else {
      const delays = [15000, 60000, 300000];
      const delay = delays[Math.min(hudState.serviceBackoffIdx, delays.length - 1)];
      hudState.serviceRetryAt = Date.now() + delay;
      hudState.serviceBackoffIdx = Math.min(hudState.serviceBackoffIdx + 1, delays.length - 1);
    }
    return { ccs, store, rpc, asp };
  }

  function classifyBucketWindow(bucket, nowMs = Date.now()) {
    const w = String(bucket?.window || '').trim().toLowerCase();
    const idName = `${bucket?.bucketId || ''} ${bucket?.displayName || ''}`.toLowerCase();
    if (w === '5h' || /(?:^|[-_\s])5h(?:$|[-_\s])|five[-_\s]?hour/.test(w) || /(?:^|[-_\s])5h(?:$|[-_\s])|five[-_\s]?hour/.test(idName)) {
      return '5h';
    }
    if (w === 'weekly' || w === '7d' || /week/.test(w) || /week/.test(idName)) {
      return 'weekly';
    }
    const resetSec = pbTsToSec(bucket?.resetTime);
    if (resetSec > 0 && resetSec * 1000 <= nowMs + 6 * 3600 * 1000) return '5h';
    return 'weekly';
  }

  function extractBucketMetrics(bucket, nowMs = Date.now()) {
    if (!bucket || typeof bucket !== 'object') return null;
    const resetSec = pbTsToSec(bucket.resetTime);
    let frac = null;
    if (bucket.disabled === true) {
      frac = 0;
    } else if (bucket.remaining?.case === 'remainingFraction' && Number.isFinite(Number(bucket.remaining.value))) {
      frac = clamp(Number(bucket.remaining.value), 0, 1);
    } else if (Number.isFinite(Number(bucket.remainingFraction))) {
      frac = clamp(Number(bucket.remainingFraction), 0, 1);
    } else if (resetSec > 0 && resetSec * 1000 > nowMs) {
      frac = 0;
    }
    if (frac === null) return null;
    return {
      frac,
      pct: Math.round(frac * 100),
      pct1: +(frac * 100).toFixed(1),
      resetSec,
      disabled: Boolean(bucket.disabled),
      desc: String(bucket.description || ''),
    };
  }

  function normalizeQuotaGroups(groups, source = 'native-rpc', ts = Date.now()) {
    if (!Array.isArray(groups) || groups.length === 0) return null;
    qEstRegisterGroupHints(groups);
    const out = { gemini: null, claude: null, extraGroups: [], ts, source };
    const ensurePool = (key) => {
      if (!out[key]) out[key] = { h5: null, h5Frac: null, h5Pct1: null, h5ResetSec: 0, h5ResetText: '', wk: null, wkFrac: null, wkPct1: null, wkResetSec: 0, wkResetText: '' };
      return out[key];
    };
    const assignBucket = (pool, win, m) => {
      if (win === '5h') {
        if (pool.h5 === null || m.frac < (pool.h5Frac ?? 2)) {
          pool.h5 = m.pct;
          pool.h5Frac = m.frac;
          pool.h5Pct1 = m.pct1;
          pool.h5ResetSec = m.resetSec;
          pool.h5ResetText = '';
        }
      } else {
        if (pool.wk === null || m.frac < (pool.wkFrac ?? 2)) {
          pool.wk = m.pct;
          pool.wkFrac = m.frac;
          pool.wkPct1 = m.pct1;
          pool.wkResetSec = m.resetSec;
          pool.wkResetText = '';
        }
      }
    };

    for (const grp of groups) {
      const gName = String(grp?.displayName || '');
      const buckets = Array.isArray(grp?.buckets) ? grp.buckets : [];
      if (!buckets.length) continue;
      const is3pGroup = /claude|gpt|opus|sonnet|third|3p/i.test(gName) || buckets.some((b) => /^3p[-_]/i.test(String(b?.bucketId || '')));
      const isGeminiGroup = !is3pGroup && /gemini|orchestrator/i.test(gName);
      if (is3pGroup || isGeminiGroup) {
        const pool = ensurePool(is3pGroup ? 'claude' : 'gemini');
        for (const b of buckets) {
          const m = extractBucketMetrics(b, ts);
          if (!m) continue;
          assignBucket(pool, classifyBucketWindow(b, ts), m);
        }
      } else {
        const extra = { name: gName || 'Other', h5: null, h5Frac: null, h5Pct1: null, h5ResetSec: 0, wk: null, wkFrac: null, wkPct1: null, wkResetSec: 0 };
        for (const b of buckets) {
          const m = extractBucketMetrics(b, ts);
          if (!m) continue;
          assignBucket(extra, classifyBucketWindow(b, ts), m);
        }
        if (extra.h5 !== null || extra.wk !== null) out.extraGroups.push(extra);
      }
    }
    if (!out.gemini && !out.claude && !out.extraGroups.length) return null;
    return out;
  }

  function applyNormalizedQuota(normalized) {
    if (!normalized) return false;
    const sig = JSON.stringify({
      g: normalized.gemini,
      c: normalized.claude,
      e: normalized.extraGroups,
    });
    hudState.usageBuckets = normalized;
    hudState.quotaUpdatedAt = normalized.ts || Date.now();
    hudState.quotaSource = normalized.source || 'native-rpc';
    if (normalized.gemini?.h5 != null) {
      hudState.geminiPct = normalized.gemini.h5;
      if (typeof normalized.gemini.h5Frac === 'number') hudState.geminiFrac = normalized.gemini.h5Frac;
      if (normalized.gemini.h5ResetSec) hudState.geminiResetSec = normalized.gemini.h5ResetSec;
    }
    if (normalized.claude?.h5 != null) {
      hudState.claudePct = normalized.claude.h5;
      if (typeof normalized.claude.h5Frac === 'number') hudState.claudeFrac = normalized.claude.h5Frac;
      if (normalized.claude.h5ResetSec) hudState.claudeResetSec = normalized.claude.h5ResetSec;
    }
    const cachePayload = hudState.accountKey ? { ...normalized, accountKey: hudState.accountKey } : normalized;
    try { window.localStorage?.setItem(QUOTA_CACHE_KEY, JSON.stringify(cachePayload)); } catch {}
    if (hudState.accountKey) hudState.cachedAccountKey = hudState.accountKey;
    recomputeQuotaEstimates(normalized.source === 'native-rpc' || normalized.source === 'redux');
    scheduleIdleUsageIndex({ force: false, delayMs: 2500 });
    const changed = sig !== hudState.usageSig;
    hudState.usageSig = sig;
    return changed;
  }

  async function fetchNativeQuotaSummary({ forceRefresh = false, manual = false, forceResolve = false } = {}) {
    if (state.destroyed || !hudState.enabled) return false;
    if (hudState.quotaInFlightPromise) return hudState.quotaInFlightPromise;
    const now = Date.now();
    if (!manual && now - hudState.lastQuotaAttemptTs < HUD_QUOTA_COOLDOWN_MS) return false;

    const { ccs, store } = resolveNativeServices({ force: Boolean(manual || forceResolve) });
    if (store) {
      try {
        const st = store.getState();
        if (st?.authState?.state === 'signedOut') return false;
        const curKey = getAccountKeyFromState(st);
        if (curKey) {
          hudState.accountKey = curKey;
          qEstLoadAccountStores(qEstAccountHash());
        }
        const plan = st?.userStatus?.planStatus?.planInfo?.planName || st?.userStatus?.userTier?.name || '';
        if (plan) hudState.tierName = plan;
      } catch {}
    }
    if (!ccs || typeof ccs.retrieveUserQuotaSummary !== 'function') return false;

    const reqAcctGen = hudState.accountGen;
    hudState.quotaInFlight = true;
    hudState.lastQuotaAttemptTs = now;
    if (manual && hudState.expanded) renderHud();

    const p = (async () => {
      try {
        const res = await ccs.retrieveUserQuotaSummary(Boolean(forceRefresh));
        if (state.destroyed || reqAcctGen !== hudState.accountGen) return false;
        const groups = res?.response?.groups || res?.groups;
        const norm = normalizeQuotaGroups(groups, 'native-rpc', Date.now());
        if (norm) {
          applyNormalizedQuota(norm);
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        hudState.quotaInFlight = false;
        hudState.quotaInFlightPromise = null;
        if (!state.destroyed && hudState.enabled) renderHud();
      }
    })();
    hudState.quotaInFlightPromise = p;
    return p;
  }

  function scheduleQuotaRefreshAfterTurn(delayMs = 1000) {
    clearTimeout(hudState.quotaDebounceTimer);
    hudState.quotaDebounceTimer = setTimeout(() => {
      if (!state.destroyed && hudState.enabled && !document.hidden) {
        fetchNativeQuotaSummary({ forceRefresh: true });
      }
    }, delayMs);
  }

  function onReduxStoreChange() {
    if (state.destroyed || !hudState.enabled || !hudState.reduxStore) return;
    try {
      const st = hudState.reduxStore.getState();
      if (!st) return;
      const curKey = getAccountKeyFromState(st);
      const authSig = `${st.authState?.state || ''}|${st.authState?.context?.authSuccessCount ?? ''}|${curKey}`;
      if (hudState.authSignature && authSig !== hudState.authSignature) {
        hudState.authSignature = authSig;
        hudState.serviceBackoffIdx = 0;
        hudState.serviceRetryAt = 0;
        clearQuotaStateAndCache(curKey);
        renderHud();
        if (st.authState?.state === 'signedIn') {
          setTimeout(() => fetchNativeQuotaSummary({ forceRefresh: true, manual: true, forceResolve: true }), 450);
        }
      } else if (!hudState.authSignature) {
        hudState.authSignature = authSig;
        if (curKey) {
          if (hudState.cachedAccountKey && hudState.cachedAccountKey !== curKey) {
            clearQuotaStateAndCache(curKey);
            renderHud();
            if (st.authState?.state === 'signedIn') {
              setTimeout(() => fetchNativeQuotaSummary({ forceRefresh: true, manual: true }), 300);
            }
          } else {
            hudState.accountKey = curKey;
          }
        }
      }

      const plan = st.userStatus?.planStatus?.planInfo?.planName || st.userStatus?.userTier?.name || '';
      if (plan && plan !== hudState.tierName) hudState.tierName = plan;

      const qEntry = st.modelQuotaApi?.queries?.all;
      if (qEntry?.status === 'fulfilled' && Array.isArray(qEntry.data?.groups) && qEntry.fulfilledTimeStamp) {
        if (qEntry.fulfilledTimeStamp > (hudState.quotaUpdatedAt || 0) + 500) {
          const norm = normalizeQuotaGroups(qEntry.data.groups, 'redux', qEntry.fulfilledTimeStamp);
          if (norm) {
            applyNormalizedQuota(norm);
            renderHud();
          }
        }
      }
    } catch {}
  }

  function harvestViewUsageSubmenu() {
    const menus = document.querySelectorAll('[role="menu"][data-nested], [data-base-ui-portal] [role="menu"]');
    for (const m of menus) {
      const txt = m.innerText || '';
      if (!/Weekly limit|5h limit/i.test(txt)) continue;
      const parseSection = (pattern) => {
        const idx = txt.search(pattern);
        if (idx === -1) return null;
        const slice = txt.slice(idx, idx + 240);
        const wkMatch = slice.match(/Weekly limit[\s\S]{0,40}?(\d+)%\s*left(?:\s*(Resets in [^\n]+))?/i);
        const h5Match = slice.match(/5h limit[\s\S]{0,40}?(\d+)%\s*left(?:\s*(Resets in [^\n]+))?/i);
        if (!wkMatch && !h5Match) return null;
        return {
          wk: wkMatch ? Number(wkMatch[1]) : null,
          wkResetText: wkMatch?.[2]?.trim() || '',
          wkResetSec: 0,
          h5: h5Match ? Number(h5Match[1]) : null,
          h5ResetText: h5Match?.[2]?.trim() || '',
          h5ResetSec: 0,
        };
      };
      const gemini = parseSection(/Gemini Models/i);
      const claude = parseSection(/Claude(?:\s+and\s+GPT)?\s+models/i);
      if (gemini || claude) {
        if (hudState.quotaSource === 'native-rpc' && Date.now() - hudState.quotaUpdatedAt < 15000) return false;
        return applyNormalizedQuota({ gemini, claude, extraGroups: [], ts: Date.now(), source: 'dom' });
      }
    }
    return false;
  }

  function syncHudQuota(force = false) {
    const now = Date.now();
    if (!force && now - hudState.lastQuotaReadTs < 2500) return;
    hudState.lastQuotaReadTs = now;
    resolveNativeServices({ force });
    const res = getModelCtxFromFiber();
    if (!res) return;
    const { ctx, modelBtnText } = res;
    hudState.selectedModel = modelBtnText || ctx.selectedModel?.label || '';
    const plan = ctx.userStatus?.planStatus?.planInfo?.planName || ctx.userStatus?.userTier?.name || '';
    if (plan) hudState.tierName = plan;
    let gMin = null;
    let gFrac = null;
    let gReset = 0;
    let cMin = null;
    let cFrac = null;
    let cReset = 0;
    qEstRegisterModelCatalog(ctx.modelOptions || []);
    for (const m of ctx.modelOptions || []) {
      const lbl = String(m.label || '');
      const rem = m.quotaInfo?.remainingFraction;
      if (typeof rem !== 'number' || !Number.isFinite(rem)) continue;
      const f = clamp(rem, 0, 1);
      const pct = Math.round(f * 100);
      const rSec = pbTsToSec(m.quotaInfo?.resetTime);
      if (/claude|gpt|opus|sonnet/i.test(lbl)) {
        if (cFrac === null || f < cFrac) { cMin = pct; cFrac = f; cReset = rSec; }
      } else if (/gemini|orchestrator/i.test(lbl)) {
        if (gFrac === null || f < gFrac) { gMin = pct; gFrac = f; gReset = rSec; }
      }
    }
    if (gMin !== null) { hudState.geminiPct = gMin; hudState.geminiFrac = gFrac; hudState.geminiResetSec = gReset; }
    if (cMin !== null) { hudState.claudePct = cMin; hudState.claudeFrac = cFrac; hudState.claudeResetSec = cReset; }
  }

  function getStepsEntriesFromSlice(ts) {
    if (!ts) return [];
    const raw = ts.stepsInSlice;
    if (!raw) return [];
    if (raw instanceof Map) return [...raw.entries()].map(([k, v]) => [Number(k), v]).sort((a, b) => a[0] - b[0]);
    if (Array.isArray(raw)) return raw.map((v, i) => [i, v]);
    return Object.entries(raw).map(([k, v]) => [Number(k), v]).sort((a, b) => a[0] - b[0]);
  }

  function extractCompletedStepMetrics(step) {
    const meta = step?.metadata;
    if (!meta) return null;
    const u = meta.modelUsage;
    const outTok = Number(u?.outputTokens || 0);
    const thinkTok = Number(u?.thinkingOutputTokens || 0);
    const respTok = Number(u?.responseOutputTokens || 0);
    const createdNs = pbTsToNs(meta.createdAt);
    const viewableNs = pbTsToNs(meta.viewableAt);
    const endNs = pbTsToNs(meta.finishedGeneratingAt) || pbTsToNs(meta.completedAt);
    const totalSec = createdNs > 0n && endNs > createdNs ? Number(endNs - createdNs) / 1e9 : 0;
    const ttftSec = createdNs > 0n && viewableNs > createdNs && viewableNs <= endNs ? Number(viewableNs - createdNs) / 1e9 : 0;
    const streamSec = viewableNs > 0n && endNs > viewableNs ? Number(endNs - viewableNs) / 1e9 : 0;

    let tps = 0;
    if (outTok > 0 && totalSec >= 0.5) {
      if (streamSec >= 0.5 && outTok >= 15) {
        const sTps = outTok / streamSec;
        tps = sTps <= 350 ? sTps : outTok / totalSec;
      } else {
        tps = outTok / totalSec;
      }
      tps = clamp(tps, 0, 999);
    }
    return {
      outTok: Number.isFinite(outTok) && outTok > 0 ? Math.round(outTok) : 0,
      thinkTok: Number.isFinite(thinkTok) && thinkTok > 0 ? Math.round(thinkTok) : 0,
      respTok: Number.isFinite(respTok) && respTok > 0 ? Math.round(respTok) : 0,
      totalSec,
      ttftSec,
      streamSec,
      tps,
      hasUsage: outTok > 0,
    };
  }

  function hydrateLatestCompletedStep(entries) {
    for (let i = entries.length - 1; i >= 0; i--) {
      const [idx, s] = entries[i];
      if (s?.step?.case !== 'plannerResponse') continue;
      if (s.status !== 3) continue;
      const m = extractCompletedStepMetrics(s);
      if (m && m.hasUsage && m.tps > 0) {
        hudState.lastCompletedStepIdx = idx;
        hudState.lastTps = m.tps;
        hudState.tpsExact = true;
        hudState.lastTurnTokens = m.outTok;
        hudState.lastThinkingTokens = m.thinkTok;
        hudState.lastResponseTokens = m.respTok;
        hudState.lastTtftSec = m.ttftSec;
        hudState.lastDurationSec = m.totalSec;
        return true;
      }
    }
    return false;
  }

  function onAgentStateChange(sourceAsp = hudState.agentStateProvider, bindGen = hudState.aspBindGen) {
    if (state.destroyed || !hudState.enabled || !hudState.agentStateProvider) return;
    if (sourceAsp !== hudState.agentStateProvider || bindGen !== hudState.aspBindGen) return;
    let snap = null;
    try { snap = hudState.agentStateProvider.getState(); } catch { return; }
    if (!snap) return;

    const entries = getStepsEntriesFromSlice(snap.trajectorySlice);
    const cid = String(snap.conversationId || '');
    const cwu = snap.contextWindowUsage;
    const hasCwu = Boolean(cwu && typeof cwu.estimatedTokensUsed === 'number' && typeof cwu.maxContextTokens === 'number' && cwu.maxContextTokens > 0);

    if (cid && cid !== hudState.convId) {
      resetConversationTelemetry(cid);
      if (hasCwu) {
        hudState.contextUsed = cwu.estimatedTokensUsed;
        hudState.contextMax = cwu.maxContextTokens;
      }
      hydrateLatestCompletedStep(entries);
      if (qEstIngestLiveSteps(cid, entries)) recomputeQuotaEstimates(false);
      syncHudQuota(false);
      renderHud();
      return;
    }

    if (hasCwu) {
      hudState.contextUsed = cwu.estimatedTokensUsed;
      hudState.contextMax = cwu.maxContextTokens;
    } else if (!cwu && entries.length === 0) {
      hudState.contextUsed = 0;
      hudState.contextMax = 0;
    }

    if (cid && qEstIngestLiveSteps(cid, entries)) {
      recomputeQuotaEstimates(false);
    }

    let latestIdx = -1;
    let latestStep = null;
    for (let i = entries.length - 1; i >= 0; i--) {
      const [idx, s] = entries[i];
      if (s?.step?.case === 'plannerResponse') {
        latestIdx = idx;
        latestStep = s;
        break;
      }
    }

    const now = performance.now();
    const isRunning = snap.fullyIdle === false;

    if (latestStep) {
      const done = latestStep.status === 3 || Boolean(latestStep.metadata?.finishedGeneratingAt);
      if (!done) {
        const val = latestStep.step?.value || {};
        const thinkText = String(val.thinking || '');
        const respText = String(val.response || val.modifiedResponse || '');
        const thinkTok = estimateTokens(thinkText);
        const respTok = estimateTokens(respText);
        const curTok = thinkTok + respTok;

        if (!hudState.streaming || hudState.activeStepIdx !== latestIdx) {
          hudState.streaming = true;
          hudState.activeStepIdx = latestIdx;
          const createdNs = pbTsToNs(latestStep.metadata?.createdAt);
          const createdAgoMs = createdNs > 0n ? clamp(Date.now() - Number(createdNs / 1000000n), 0, 120000) : 0;
          hudState.streamStartMs = now - createdAgoMs;
          hudState.firstTokenMs = curTok > 0.5 ? now : 0;
          hudState.baseTokens = 0;
          hudState.lastMeasuredTokens = curTok;
          hudState.samples = curTok > 0 ? [{ ts: now, tok: curTok }] : [];
          hudState.liveTps = 0;
          hudState.tpsExact = false;
        }

        hudState.streamPhase = respText.length > 0 ? 'streaming' : (thinkText.length > 0 ? 'thinking' : 'waiting');

        if (curTok > hudState.lastMeasuredTokens + 0.2) {
          if (!hudState.firstTokenMs) {
            hudState.firstTokenMs = now;
            hudState.lastTtftSec = Math.max(0.05, (now - hudState.streamStartMs) / 1000);
          }
          hudState.lastMeasuredTokens = curTok;
          if (now - hudState.lastSampleTs >= 140 || hudState.samples.length < 2) {
            hudState.lastSampleTs = now;
            hudState.samples.push({ ts: now, tok: curTok });
            while (hudState.samples.length > 2 && now - hudState.samples[0].ts > 2000) {
              hudState.samples.shift();
            }
            const first = hudState.samples[0];
            const dtSec = (now - first.ts) / 1000;
            if (dtSec >= 0.25 && curTok > first.tok) {
              const instTps = clamp((curTok - first.tok) / dtSec, 0, 450);
              hudState.liveTps = hudState.liveTps > 0 ? hudState.liveTps * 0.62 + instTps * 0.38 : instTps;
            }
          }
          hudState.lastTurnTokens = Math.round(curTok);
          hudState.lastThinkingTokens = Math.round(thinkTok);
          hudState.lastResponseTokens = Math.round(respTok);
          hudState.lastDurationSec = Math.max(0.1, (now - hudState.streamStartMs) / 1000);
        }
        renderHud();
        return;
      }

      if (latestIdx !== hudState.lastCompletedStepIdx) {
        const m = extractCompletedStepMetrics(latestStep);
        const wasStreaming = hudState.streaming;
        hudState.streaming = false;
        hudState.streamPhase = '';
        hudState.activeStepIdx = -1;
        hudState.lastCompletedStepIdx = latestIdx;
        if (m && m.hasUsage) {
          hudState.lastTurnTokens = m.outTok;
          hudState.lastThinkingTokens = m.thinkTok;
          hudState.lastResponseTokens = m.respTok;
          if (m.ttftSec > 0) hudState.lastTtftSec = m.ttftSec;
          if (m.totalSec > 0) hudState.lastDurationSec = m.totalSec;
          if (m.tps > 0) {
            hudState.lastTps = m.tps;
            hudState.tpsExact = true;
          } else if (hudState.liveTps > 0) {
            hudState.lastTps = hudState.liveTps;
            hudState.tpsExact = false;
          }
        } else if (wasStreaming && hudState.liveTps > 0) {
          hudState.lastTps = hudState.liveTps;
          hudState.tpsExact = false;
        }
        hudState.liveTps = 0;
        hudState.samples = [];
        scheduleQuotaRefreshAfterTurn(1200);
        renderHud();
        return;
      }
    }

    if (!isRunning && hudState.streaming) {
      hudState.streaming = false;
      hudState.streamPhase = '';
      if (hudState.liveTps > 0 && !hudState.tpsExact) hudState.lastTps = hudState.liveTps;
      hudState.liveTps = 0;
      hudState.samples = [];
      scheduleQuotaRefreshAfterTurn(1200);
      renderHud();
    } else if (isRunning && !hudState.streaming && latestStep && latestStep.status !== 3) {
      renderHud();
    }
  }

  function bindAgentStateProvider(asp) {
    if (!asp || asp === hudState.agentStateProvider) return;
    if (hudState.aspUnsub) {
      try { hudState.aspUnsub(); } catch {}
      hudState.aspUnsub = null;
    }
    hudState.aspBindGen += 1;
    const gen = hudState.aspBindGen;
    hudState.agentStateProvider = asp;
    resetConversationTelemetry('');
    try {
      if (typeof asp.onDidChange === 'function') {
        const disp = asp.onDidChange(() => onAgentStateChange(asp, gen));
        hudState.aspUnsub = typeof disp === 'function' ? disp : () => { try { disp?.dispose?.(); } catch {} };
      }
    } catch {}
    onAgentStateChange(asp, gen);
  }

  function probeReactContextMenuCap() {
    const sample = document.querySelector('.bg-sidebar [data-testid="conversation-row-sidebar"], .bg-sidebar a[data-testid], #root > *');
    if (!sample) return false;
    return Object.keys(sample).some((k) => k.startsWith('__reactFiber$') || k.startsWith('__reactProps$'));
  }

  function getCapabilities() {
    return {
      quotaRpc: Boolean(hudState.cloudCodeService),
      aspEvents: Boolean(hudState.agentStateProvider),
      reactCtxMenu: probeReactContextMenuCap(),
      composerFooter: Boolean(findComposerToolbarAnchor()?.footer),
      webgl2: Boolean(state.renderer),
    };
  }
