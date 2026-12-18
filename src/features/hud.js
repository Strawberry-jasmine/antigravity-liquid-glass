  // =========================================================================
  // 8C. NATIVE-STYLE LIQUID GLASS TELEMETRY HUD (Live TPS + Dual-Window Quota)
  // =========================================================================
  const HUD_REFRESH_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M13.25 8a5.25 5.25 0 1 1-1.35-3.52L13.5 6.1"/>' +
    '<path d="M13.5 2.75V6.1h-3.35"/>' +
    '</svg>';
  const HUD_RECAL_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="8" cy="8" r="4.8"/>' +
    '<path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2"/>' +
    '</svg>';

  function openHudCard({ pin = false } = {}) {
    clearTimeout(hudState.hoverOpenTimer);
    clearTimeout(hudState.hoverCloseTimer);
    if (pin) hudState.pinned = true;
    const wasOpen = hudState.expanded;
    hudState.expanded = true;
    syncCardTickTimer();
    if (!wasOpen) {
      syncActiveConversation({ force: true });
      syncHudQuota(true);
      if (Date.now() - (hudState.quotaUpdatedAt || 0) > 8000) {
        fetchNativeQuotaSummary({ forceRefresh: true });
      }
      recomputeQuotaEstimates(false);
      scheduleIdleUsageIndex({ force: false, delayMs: 350 });
    }
    renderHud();
    scanAndSync();
  }

  function closeHudCard() {
    clearTimeout(hudState.hoverOpenTimer);
    clearTimeout(hudState.hoverCloseTimer);
    if (!hudState.expanded && !hudState.pinned) return;
    hudState.expanded = false;
    hudState.pinned = false;
    syncCardTickTimer();
    if (hudState.pillEl) hudState.pillEl.setAttribute('data-open', '0');
    positionTelemetryHud();
    scanAndSync();
  }

  function scheduleHudHoverOpen() {
    clearTimeout(hudState.hoverCloseTimer);
    if (hudState.expanded) return;
    clearTimeout(hudState.hoverOpenTimer);
    hudState.hoverOpenTimer = setTimeout(() => {
      if (!state.destroyed && hudState.enabled) openHudCard({ pin: false });
    }, 110);
  }

  function scheduleHudHoverClose(delayMs = 240) {
    clearTimeout(hudState.hoverOpenTimer);
    if (hudState.pinned) return;
    clearTimeout(hudState.hoverCloseTimer);
    hudState.hoverCloseTimer = setTimeout(() => {
      if (!state.destroyed && !hudState.pinned) closeHudCard();
    }, delayMs);
  }

  function getHudSummary() {
    const ub = hudState.usageBuckets;
    return {
      enabled: hudState.enabled,
      expanded: hudState.expanded,
      streaming: hudState.streaming,
      streamPhase: hudState.streamPhase,
      tps: +(hudState.streaming ? hudState.liveTps : hudState.lastTps).toFixed(1),
      tpsExact: hudState.tpsExact,
      lastTurnTokens: hudState.lastTurnTokens,
      ttftSec: +hudState.lastTtftSec.toFixed(2),
      quotaSource: hudState.quotaSource,
      quotaUpdatedAt: hudState.quotaUpdatedAt,
      nativeRpcBound: Boolean(hudState.cloudCodeService),
      nativeTrajectoryBound: Boolean(hudState.agentStateProvider),
      convId: hudState.convId,
      gemini: ub?.gemini ? {
        h5: ub.gemini.h5,
        h5Frac: ub.gemini.h5Frac,
        wk: ub.gemini.wk,
        wkFrac: ub.gemini.wkFrac,
        h5Reset: formatResetCompact(ub.gemini.h5ResetSec, ub.gemini.h5ResetText),
        wkReset: formatResetCompact(ub.gemini.wkResetSec, ub.gemini.wkResetText),
      } : { h5: hudState.geminiPct, h5Frac: hudState.geminiFrac, wk: null, wkFrac: null },
      claude: ub?.claude ? {
        h5: ub.claude.h5,
        h5Frac: ub.claude.h5Frac,
        wk: ub.claude.wk,
        wkFrac: ub.claude.wkFrac,
        h5Reset: formatResetCompact(ub.claude.h5ResetSec, ub.claude.h5ResetText),
        wkReset: formatResetCompact(ub.claude.wkResetSec, ub.claude.wkResetText),
      } : { h5: hudState.claudePct, h5Frac: hudState.claudeFrac, wk: null, wkFrac: null },
      estimates: qEstState.estimates,
      estimatorMeta: getQuotaEstimatorDebugInfo(),
      contextUsed: hudState.contextUsed,
      contextMax: hudState.contextMax,
    };
  }

  function startHudQuotaPolling() {
    clearInterval(hudState.pollTimer);
    for (const tid of hudState.bootRetryTimers) clearTimeout(tid);
    hudState.bootRetryTimers = [];
    if (!hudState.enabled || state.destroyed) return;

    const staleBoot = !hudState.quotaUpdatedAt || Date.now() - hudState.quotaUpdatedAt > 30000;
    fetchNativeQuotaSummary({ forceRefresh: staleBoot, forceResolve: true });
    for (const delay of [1500, 4500]) {
      hudState.bootRetryTimers.push(setTimeout(() => {
        if (!state.destroyed && hudState.enabled && (hudState.quotaSource !== 'native-rpc' || !hudState.agentStateProvider)) {
          fetchNativeQuotaSummary({ forceRefresh: true, forceResolve: true });
        }
      }, delay));
    }

    hudState.pollTimer = setInterval(() => {
      if (state.destroyed || !hudState.enabled || document.hidden) return;
      fetchNativeQuotaSummary({ forceRefresh: true });
    }, HUD_QUOTA_POLL_MS);
  }

  function syncCardTickTimer() {
    clearInterval(hudState.cardTickTimer);
    hudState.cardTickTimer = 0;
    if (hudState.expanded && hudState.enabled && !state.destroyed) {
      hudState.cardTickTimer = setInterval(() => {
        if (!state.destroyed && hudState.enabled && hudState.expanded && !document.hidden) {
          renderHud();
        }
      }, 15000);
    }
  }

  function findComposerToolbarAnchor() {
    const box = document.querySelector('[data-testid="agent-input-box"]');
    if (!box) return null;
    const footer = box.querySelector('.agy-composer-footer');
    if (!footer) return null;
    const permBtn = footer.querySelector('[data-testid="permissions-selector-trigger"]');
    let rightGroup = permBtn ? permBtn.parentElement : null;
    while (rightGroup && rightGroup.parentElement !== footer) {
      rightGroup = rightGroup.parentElement;
    }
    if (!rightGroup) {
      const children = [...footer.children].filter((c) => c.id !== HUD_PILL_ID);
      rightGroup = children[children.length - 1] || null;
    }
    return { box, footer, rightGroup };
  }

  function ensureHudPillMounted() {
    if (!hudState.pillEl) return false;
    const anchor = findComposerToolbarAnchor();
    if (!anchor || !anchor.footer) return false;
    const { footer, rightGroup } = anchor;
    if (rightGroup && rightGroup.parentElement === footer) {
      if (hudState.pillEl.parentElement !== footer || hudState.pillEl.nextElementSibling !== rightGroup) {
        footer.insertBefore(hudState.pillEl, rightGroup);
      }
    } else if (hudState.pillEl.parentElement !== footer) {
      footer.appendChild(hudState.pillEl);
    }
    return true;
  }

  function positionTelemetryHud() {
    const pill = hudState.pillEl;
    if (!pill) return;
    const conv = document.querySelector('[data-testid="conversation-view"]');
    const comp = document.querySelector('[data-ag-lg-kind="composer"]') || document.querySelector('.surface-composer-card') || document.querySelector('[data-testid="agent-input-box"]');
    if (!hudState.enabled || !conv || !comp || hasBrowserHoleRisk(conv) || !ensureHudPillMounted()) {
      pill.style.display = 'none';
      if (hudState.cardEl) hudState.cardEl.style.display = 'none';
      return;
    }
    const footerR = pill.parentElement?.getBoundingClientRect();
    if (!footerR || footerR.width < 400) {
      pill.style.display = 'none';
      if (hudState.cardEl) hudState.cardEl.style.display = 'none';
      return;
    }
    pill.style.display = 'inline-flex';
    pill.setAttribute('data-compact', footerR.width < 600 ? '1' : '0');
    pill.setAttribute('data-open', hudState.expanded ? '1' : '0');

    if (hudState.cardEl && hudState.expanded) {
      const pr = pill.getBoundingClientRect();
      const compR = comp.getBoundingClientRect();
      hudState.cardEl.style.display = 'block';
      const cardW = hudState.cardEl.offsetWidth || 304;
      const idealLeft = pr.left + pr.width / 2 - cardW / 2;
      const minLeft = Math.max(12, compR.left);
      const maxLeft = Math.min(window.innerWidth - cardW - 12, compR.right - cardW);
      const leftPx = Math.round(
        maxLeft >= minLeft
          ? clamp(idealLeft, minLeft, maxLeft)
          : clamp(idealLeft, 12, Math.max(12, window.innerWidth - cardW - 12))
      );
      const bottomPx = Math.max(16, Math.round(window.innerHeight - compR.top + 10));
      hudState.cardEl.style.left = `${leftPx}px`;
      hudState.cardEl.style.right = 'auto';
      hudState.cardEl.style.bottom = `${bottomPx}px`;
      const ce = state.surfaces.get(hudState.cardEl);
      if (ce) ce.rectDirty = true;
    } else if (hudState.cardEl) {
      hudState.cardEl.style.display = 'none';
    }
  }

  function renderQuotaEstimateRow(est) {
    if (!est) return '';
    const hasEst = typeof est.estimatedFullTokens === 'number' && est.estimatedFullTokens > 0;
    const hasUsed = typeof est.observedTokens === 'number' && est.observedTokens > 0;
    if (!hasEst && !hasUsed && !est.deltaMode) return '';

    const confLabel = est.confidence === 'high' ? t('hudConfHigh') : (est.confidence === 'medium' ? t('hudConfMed') : t('hudConfLow'));
    const usedPrefix = est.deltaMode ? t('hudDeltaUsed') : t('hudUsedLabel');
    const tipParts = [];
    if (hasUsed) tipParts.push(`${usedPrefix} ${formatCompactK(est.observedTokens)} tok (${est.requests} reqs)`);
    if (est.deltaMode && typeof est.effUsedFraction === 'number') {
      tipParts.push(`Δ${(est.effUsedFraction * 100).toFixed(2)}%`);
    }
    if (hasEst) {
      const remPart = est.estimatedRemTokens != null ? ` · ${t('hudEstLeft')} ~${formatCompactK(est.estimatedRemTokens)}` : '';
      tipParts.push(`${est.basis === 'prior' ? t('hudEstPrior') : t('hudEstTotal')} ~${formatCompactK(est.estimatedFullTokens)} tok${remPart}`);
    }
    if (est.estimatedFullUsd != null) {
      const usdUsed = est.observedCostUsd != null ? `${formatUsdCompact(est.observedCostUsd)} / ` : '';
      tipParts.push(`${t('hudEstApiEq')} ${usdUsed}~${formatUsdCompact(est.estimatedFullUsd)}`);
    }
    if (hasEst) tipParts.push(`${confLabel} (${est.basis})`);
    if (est.externalBurn) tipParts.push(t('hudEstExtBurn'));
    const tip = tipParts.join(' · ');

    const leftTxt = hasUsed ? `${usedPrefix} ${formatCompactK(est.observedTokens)}` : (est.deltaMode ? `${usedPrefix} 0` : '');
    let rightHtml = '';
    if (hasEst) {
      const label = est.basis === 'prior' ? t('hudEstPrior') : t('hudEstTotal');
      rightHtml = `<span class="ag-lg-hud-qest-right"><span class="ag-lg-hud-conf" data-conf="${est.confidence}"></span>${escHtml(label)} ~${formatCompactK(est.estimatedFullTokens)}</span>`;
    } else {
      rightHtml = `<span class="ag-lg-hud-qest-right">${escHtml(est.deltaMode ? t('hudDeltaCalibrating') : t('hudCalibrating'))}</span>`;
    }
    return (
      `<div class="ag-lg-hud-qest" title="${escHtml(tip)}" aria-label="${escHtml(tip)}">` +
        `<span>${escHtml(leftTxt)}</span>` +
        rightHtml +
      `</div>`
    );
  }

  function renderQuotaGroupHtml(title, pool, fallbackH5, fallbackH5Frac, fallbackResetSec, isActive, grpEst = null) {
    const h5 = pool?.h5 ?? fallbackH5;
    const h5Frac = typeof pool?.h5Frac === 'number' ? pool.h5Frac : fallbackH5Frac;
    const wk = pool?.wk ?? null;
    const wkFrac = typeof pool?.wkFrac === 'number' ? pool.wkFrac : null;
    const h5Reset = formatResetCompact(pool?.h5ResetSec || fallbackResetSec, pool?.h5ResetText || '');
    const wkReset = formatResetCompact(pool?.wkResetSec || 0, pool?.wkResetText || '');
    const h5Txt = formatQuotaPct(h5Frac, h5, { decimals: true });
    const wkTxt = formatQuotaPct(wkFrac, wk, { decimals: true });
    const h5Title = h5Frac != null ? `5h remaining: ${(h5Frac * 100).toFixed(2)}%` : (h5 != null ? `5h remaining: ${h5}% (DOM)` : '');
    const wkTitle = wkFrac != null ? `Weekly remaining: ${(wkFrac * 100).toFixed(2)}%` : (wk != null ? `Weekly remaining: ${wk}% (DOM)` : '');
    const activeDot = isActive ? '<span class="ag-lg-hud-active-dot" title="Active model family"></span>' : '';

    const rowHtml = (tag, resetText, frac, pctInt, pctTxt, tip, estObj) => {
      const pctNum = typeof frac === 'number' ? frac * 100 : pctInt;
      const tone = quotaTone(pctNum);
      const barW = typeof frac === 'number' ? clamp(frac * 100, 0, 100).toFixed(2) : clamp(pctInt ?? 0, 0, 100);
      const resetTxt = resetText ? escHtml(t('hudResetsIn', { t: resetText })) : (pctNum != null ? t('hudActiveWin') : t('hudSyncing'));
      return (
        `<div class="ag-lg-hud-qwin"${tip ? ` title="${escHtml(tip)}"` : ''}>` +
          `<div class="ag-lg-hud-qrow">` +
            `<span class="ag-lg-hud-qwin-left"><span class="ag-lg-hud-winpill">${tag}</span><span class="ag-lg-hud-qreset">${resetTxt}</span></span>` +
            `<span class="ag-lg-hud-qpct" data-tone="${tone}">${pctTxt}</span>` +
          `</div>` +
          `<div class="ag-lg-hud-bar"><i data-tone="${tone}" style="width:${barW}%"></i></div>` +
          renderQuotaEstimateRow(estObj) +
        `</div>`
      );
    };

    return (
      `<div class="ag-lg-hud-qgroup">` +
        `<div class="ag-lg-hud-qhead"><span class="ag-lg-hud-qname">${activeDot}${escHtml(title)}</span></div>` +
        rowHtml('5h', h5Reset, h5Frac, h5, h5Txt, h5Title, grpEst?.h5 || null) +
        rowHtml('Weekly', wkReset, wkFrac, wk, wkTxt, wkTitle, grpEst?.wk || null) +
      `</div>`
    );
  }

  function renderHud() {
    if (state.destroyed || !hudState.enabled) return;
    const dark = isDarkTheme();
    const theme = dark ? 'dark' : 'light';
    if (!hudState.pillEl) {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.id = HUD_PILL_ID;
      pill.className = 'text-secondary-foreground hover:bg-secondary rounded-full';
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.setAttribute('aria-label', t('hudAriaPill'));
      pill.addEventListener('pointerenter', () => scheduleHudHoverOpen());
      pill.addEventListener('pointerleave', () => scheduleHudHoverClose(320));
      pill.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (hudState.expanded && hudState.pinned) closeHudCard();
        else openHudCard({ pin: true });
      });
      hudState.pillEl = pill;
    }
    ensureHudPillMounted();
    const pill = hudState.pillEl;
    pill.setAttribute('data-theme', theme);
    pill.setAttribute('data-streaming', hudState.streaming ? '1' : '0');
    pill.setAttribute('data-open', hudState.expanded ? '1' : '0');

    const isClaudeActive = /claude|gpt|opus|sonnet/i.test(hudState.selectedModel);
    const ub = hudState.usageBuckets;
    const activePool = isClaudeActive ? ub?.claude : ub?.gemini;
    const activeH5 = activePool?.h5 ?? (isClaudeActive ? hudState.claudePct : hudState.geminiPct);
    const activeH5Frac = typeof activePool?.h5Frac === 'number'
      ? activePool.h5Frac
      : (isClaudeActive ? hudState.claudeFrac : hudState.geminiFrac);
    const activeWk = activePool?.wk ?? null;
    const activeWkFrac = typeof activePool?.wkFrac === 'number' ? activePool.wkFrac : null;
    const activeH5Num = typeof activeH5Frac === 'number' ? activeH5Frac * 100 : activeH5;
    const activeWkNum = typeof activeWkFrac === 'number' ? activeWkFrac * 100 : activeWk;
    const bottleneckPct = (activeH5Num != null && activeWkNum != null)
      ? Math.min(activeH5Num, activeWkNum)
      : (activeH5Num ?? activeWkNum);

    const tpsVal = hudState.streaming ? hudState.liveTps : hudState.lastTps;
    const tpsStr = hudState.streaming && tpsVal <= 0
      ? (hudState.streamPhase === 'thinking' ? t('hudThinking') : '… tok/s')
      : (tpsVal > 0 ? `${tpsVal.toFixed(1)} tok/s` : '-- tok/s');

    const isCompactPill = pill.getAttribute('data-compact') === '1';
    const h5Str = formatQuotaPct(activeH5Frac, activeH5, { decimals: !isCompactPill });
    const wkStr = formatQuotaPct(activeWkFrac, activeWk, { decimals: !isCompactPill });
    const h5FullStr = formatQuotaPct(activeH5Frac, activeH5, { decimals: true });
    const wkFullStr = formatQuotaPct(activeWkFrac, activeWk, { decimals: true });
    const tone = hudState.streaming ? 'ok' : quotaTone(bottleneckPct);
    const ctxPct = hudState.contextMax > 0 ? Math.min(100, Math.round((hudState.contextUsed / hudState.contextMax) * 100)) : null;

    const activeGroupLabel = isClaudeActive ? 'Claude & GPT' : 'Gemini Models';
    const h5ResetTip = formatResetCompact(activePool?.h5ResetSec || (isClaudeActive ? hudState.claudeResetSec : hudState.geminiResetSec), activePool?.h5ResetText || '');
    const wkResetTip = formatResetCompact(activePool?.wkResetSec || 0, activePool?.wkResetText || '');
    const ctxTip = ctxPct !== null
      ? ` · Context: ${formatCompactK(hudState.contextUsed)} / ${formatCompactK(hudState.contextMax)} (${ctxPct}%)`
      : '';
    pill.setAttribute(
      'title',
      `${activeGroupLabel} — 5h: ${h5FullStr}${h5ResetTip ? ` (${h5ResetTip})` : ''} · Weekly: ${wkFullStr}${wkResetTip ? ` (${wkResetTip})` : ''}${ctxTip}`
    );

    let pillBody = pill.querySelector('.ag-lg-hud-pill-body');
    if (!pillBody) {
      pillBody = document.createElement('span');
      pillBody.className = 'ag-lg-hud-pill-body';
      pill.appendChild(pillBody);
    }
    const ctxInlineHtml = ctxPct !== null
      ? `<span class="ag-lg-hud-ctx-inline"><span class="ag-lg-hud-qdot" aria-hidden="true">·</span><span class="ag-lg-hud-seg"><span class="ag-lg-hud-qtag">Ctx</span><span class="ag-lg-hud-val" data-tone="${contextTone(ctxPct)}">${ctxPct}%</span></span></span>`
      : '';
    const pillHtml =
      `<span class="ag-lg-hud-dot" data-tone="${tone}"></span>` +
      `<span class="ag-lg-hud-val">${tpsStr}</span>` +
      `<span class="ag-lg-hud-qdot" aria-hidden="true">·</span>` +
      `<span class="ag-lg-hud-seg"><span class="ag-lg-hud-qtag">5h</span><span class="ag-lg-hud-val" data-tone="${quotaTone(activeH5Num)}">${h5Str}</span></span>` +
      `<span class="ag-lg-hud-qdot" aria-hidden="true">·</span>` +
      `<span class="ag-lg-hud-seg"><span class="ag-lg-hud-qtag">7d</span><span class="ag-lg-hud-val" data-tone="${quotaTone(activeWkNum)}">${wkStr}</span></span>` +
      ctxInlineHtml;
    if (pillHtml !== hudState.lastPillHtml) {
      hudState.lastPillHtml = pillHtml;
      pillBody.innerHTML = pillHtml;
    }

    if (hudState.expanded) {
      if (!hudState.cardEl || !hudState.cardEl.isConnected) {
        const card = document.createElement('div');
        card.id = HUD_CARD_ID;
        card.setAttribute('role', 'dialog');
        card.setAttribute('aria-label', t('hudAriaCard'));
        card.addEventListener('pointerenter', () => { clearTimeout(hudState.hoverCloseTimer); });
        card.addEventListener('pointerleave', () => { scheduleHudHoverClose(180); });
        card.addEventListener('click', (ev) => {
          const recalBtn = ev.target?.closest?.('.ag-lg-hud-recal');
          if (recalBtn) {
            ev.stopPropagation();
            recalibrateCurrentAccountQuota();
            showToast(t('hudRecalToast'));
            return;
          }
          const btn = ev.target?.closest?.('.ag-lg-hud-refresh');
          if (!btn) return;
          ev.stopPropagation();
          try { getModelCtxFromFiber()?.ctx?.refreshModels?.(); } catch {}
          fetchNativeQuotaSummary({ forceRefresh: true, manual: true });
          scheduleIdleUsageIndex({ force: true, delayMs: 250 });
        });
        (document.body || document.documentElement).appendChild(card);
        hudState.cardEl = card;
      }
      const card = hudState.cardEl;
      card.setAttribute('data-theme', theme);
      let cardBody = card.querySelector('.ag-lg-hud-card-body');
      if (!cardBody) {
        cardBody = document.createElement('div');
        cardBody.className = 'ag-lg-hud-card-body';
        card.appendChild(cardBody);
      }

      const modelTitle = escHtml((hudState.selectedModel || 'Antigravity').replace(/\s+/g, ' '));
      const tierBadge = hudState.tierName ? `<span class="ag-lg-hud-badge">${escHtml(hudState.tierName)}</span>` : '';

      const tpsLabel = hudState.streaming
        ? (hudState.streamPhase === 'thinking' ? t('hudThinkingLabel') : t('hudLiveTps'))
        : (hudState.tpsExact ? t('hudLastTps') : t('hudEstTps'));
      const tpsDisplay = tpsVal > 0 ? tpsVal.toFixed(1) : '--';
      const outDisplay = hudState.lastTurnTokens > 0
        ? (hudState.tpsExact && !hudState.streaming ? String(hudState.lastTurnTokens) : `~${hudState.lastTurnTokens}`)
        : '--';
      const outTip = (hudState.lastThinkingTokens > 0 || hudState.lastResponseTokens > 0)
        ? `Think ${hudState.lastThinkingTokens} + Reply ${hudState.lastResponseTokens}`
        : '';
      const hasTtft = hudState.lastTtftSec > 0;
      const thirdLabel = hasTtft ? t('hudTtft') : t('hudDuration');
      const thirdVal = hasTtft
        ? `${hudState.lastTtftSec.toFixed(1)}s`
        : (hudState.lastDurationSec > 0 ? `${hudState.lastDurationSec.toFixed(1)}s` : '--');
      const thirdTip = hudState.lastDurationSec > 0
        ? `Total ${hudState.lastDurationSec.toFixed(1)}s${hasTtft ? ` · TTFT ${hudState.lastTtftSec.toFixed(2)}s` : ''}`
        : '';

      const extraHtml = Array.isArray(ub?.extraGroups) && ub.extraGroups.length > 0
        ? ub.extraGroups.map((g) => `<div class="ag-lg-hud-divider"></div>${renderQuotaGroupHtml(g.name, g, null, null, 0, false, null)}`).join('')
        : '';

      const ctxLeft = hudState.contextMax > 0
        ? `Ctx ${formatCompactK(hudState.contextUsed)} / ${formatCompactK(hudState.contextMax)} (${Math.round((hudState.contextUsed / hudState.contextMax) * 100)}%)`
        : (hudState.agentStateProvider ? t('hudNativeStream') : t('hudWaitingStream'));
      const syncRight = hudState.quotaInFlight
        ? t('hudSyncing')
        : (hudState.quotaUpdatedAt ? `${t('hudAuto')} · ${formatAgo(hudState.quotaUpdatedAt)}` : t('hudAuto'));

      const cardHtml =
        `<div class="ag-lg-hud-head">` +
          `<div class="ag-lg-hud-title"><span>${modelTitle}</span>${tierBadge}</div>` +
          `<div class="ag-lg-hud-head-acts">` +
            `<button type="button" class="ag-lg-hud-refresh ag-lg-hud-recal" title="${escHtml(t('hudRecalTip'))}" aria-label="${escHtml(t('hudRecalTip'))}">${HUD_RECAL_SVG}</button>` +
            `<button type="button" class="ag-lg-hud-refresh${hudState.quotaInFlight ? ' is-spinning' : ''}" title="${escHtml(t('hudRefreshTip'))}" aria-label="${escHtml(t('hudRefreshTip'))}">${HUD_REFRESH_SVG}</button>` +
          `</div>` +
        `</div>` +
        `<div class="ag-lg-hud-metrics">` +
          `<div><div class="ag-lg-hud-metric-k">${escHtml(tpsLabel)}</div><div class="ag-lg-hud-metric-v">${tpsDisplay}</div></div>` +
          `<div${outTip ? ` title="${escHtml(outTip)}"` : ''}><div class="ag-lg-hud-metric-k">${escHtml(t('hudOutput'))}</div><div class="ag-lg-hud-metric-v">${outDisplay}</div></div>` +
          `<div${thirdTip ? ` title="${escHtml(thirdTip)}"` : ''}><div class="ag-lg-hud-metric-k">${escHtml(thirdLabel)}</div><div class="ag-lg-hud-metric-v">${thirdVal}</div></div>` +
        `</div>` +
        renderQuotaGroupHtml('Gemini Models', ub?.gemini, hudState.geminiPct, hudState.geminiFrac, hudState.geminiResetSec, !isClaudeActive, qEstState.estimates.gemini) +
        `<div class="ag-lg-hud-divider"></div>` +
        renderQuotaGroupHtml('Claude & GPT', ub?.claude, hudState.claudePct, hudState.claudeFrac, hudState.claudeResetSec, isClaudeActive, qEstState.estimates.claude) +
        extraHtml +
        `<div class="ag-lg-hud-foot"><span>${escHtml(ctxLeft)}</span><span>${escHtml(syncRight)}</span></div>`;

      if (cardHtml !== hudState.lastCardHtml) {
        hudState.lastCardHtml = cardHtml;
        cardBody.innerHTML = cardHtml;
      }
    }

    positionTelemetryHud();
  }

  function destroyTelemetryHud() {
    clearTimeout(hudState.endTimer);
    clearTimeout(hudState.quotaDebounceTimer);
    clearTimeout(hudState.hoverOpenTimer);
    clearTimeout(hudState.hoverCloseTimer);
    clearInterval(hudState.pollTimer);
    clearInterval(hudState.cardTickTimer);
    hudState.pollTimer = 0;
    hudState.cardTickTimer = 0;
    hudState.pinned = false;
    hudState.expanded = false;
    for (const tid of hudState.bootRetryTimers) clearTimeout(tid);
    hudState.bootRetryTimers = [];
    clearAspRetryTimers();
    clearQuotaEstimatorRuntime();
    if (hudState.aspUnsub) { try { hudState.aspUnsub(); } catch {} hudState.aspUnsub = null; }
    if (hudState.storeUnsub) { try { hudState.storeUnsub(); } catch {} hudState.storeUnsub = null; }
    hudState.agentStateProvider = null;
    hudState.boundConvEl = null;
    hudState.boundCtxEl = null;
    hudState.lastRouteKey = '';
    hudState.cloudCodeService = null;
    hudState.rpcClient = null;
    hudState.reduxStore = null;
    hudState.serviceRootEl = null;
    hudState.serviceRetryAt = 0;
    hudState.serviceBackoffIdx = 0;
    hudState.lastPillHtml = '';
    hudState.lastCardHtml = '';
    if (hudState.cardEl) {
      try { detachSurface(hudState.cardEl); } catch {}
      try { hudState.cardEl.remove(); } catch {}
      hudState.cardEl = null;
    }
    if (hudState.pillEl) {
      try { detachSurface(hudState.pillEl); } catch {}
      try { hudState.pillEl.remove(); } catch {}
      hudState.pillEl = null;
    }
  }

  function toggleHud(force, opts = {}) {
    const next = typeof force === 'boolean' ? force : !hudState.enabled;
    state.featuresEnabled.hud = next;
    hudState.enabled = next;
    if (opts.persist !== false) {
      savePrefs({ hudVisible: next, features: { ...state.featuresEnabled } });
    }
    if (!next) {
      destroyTelemetryHud();
    } else {
      syncHudQuota(true);
      startHudQuotaPolling();
      renderHud();
      scanAndSync();
    }
    return { hudVisible: hudState.enabled };
  }

  const onHudDismissPointer = (e) => {
    if (!hudState.expanded) return;
    if (hudState.cardEl?.contains(e.target) || hudState.pillEl?.contains(e.target)) return;
    closeHudCard();
  };
