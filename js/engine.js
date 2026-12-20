// 《燈火未眠・點燈卡牌版》核心遊戲引擎
window.DH_ENGINE = (function () {
  const SAVE_KEY = 'dh_cards_save_v1';
  const GALLERY_KEY = 'dh_cards_gallery_v1';

  let state = null;

  function loadGalleryUnlocks() {
    try {
      const raw = localStorage.getItem(GALLERY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) { return []; }
  }

  function unlockCg(cgFile) {
    if (!cgFile) return;
    const list = loadGalleryUnlocks();
    if (!list.includes(cgFile)) {
      list.push(cgFile);
      try { localStorage.setItem(GALLERY_KEY, JSON.stringify(list)); } catch (_) {}
    }
  }

  function newGame() {
    const leadsState = {};
    window.DH_LEADS.forEach(l => {
      leadsState[l.id] = {
        unlocked: l.unlockDay <= 1, // 初期核心燈屋成員 6 位：kael, rowan, elio, cecil, ash, leo
        affinity: l.unlockDay <= 1 ? 15 : 0,
        lover: false,
        usedToday: false,
        giftedToday: false,
      };
    });

    state = {
      day: 1,
      maxDays: 49,
      load: 22,       // 精神負荷 0-100（>=65 觸發高負荷脈動與男主強行介入，>=100 過載結局）
      guard: 20,      // 日常守護值
      supplies: 6,    // 物資補給
      fate: {
        type: 'vigil',
        daysLeft: 7,
        brokenCount: 0,
        history: [],
      },
      blackout: false, // 是否處於「停電之夜」特殊氛圍回合
      flags: {
        prologueDone: false,
        a1_arno_truth: false,
      },
      leads: leadsState,
      items: ['warm_milk', 'bandage', 'matches', 'cookies'],
      secrets: [], // 獲得的隱藏秘密事件牌 ID 列表
      activeEvents: [], // 當前地圖上的事件實例 { uid, eventId, expiresDay, isBlackout }
      completedOnce: {}, // 一次性邂逅/真相事件紀錄
      log: ['第 1 日・燈屋的紅燈亮起，第一張七日命運牌落在了長桌上。'],
      endingReached: null,
    };

    spawnDailyEvents(true);
    autoSave();
    return state;
  }

  function getState() { return state; }

  function addLog(msg) {
    if (!state) return;
    state.log.unshift('第 ' + state.day + ' 日：' + msg);
    if (state.log.length > 40) state.log.pop();
  }

  function getUnlockedLeads() {
    return window.DH_LEADS.filter(l => state.leads[l.id] && state.leads[l.id].unlocked);
  }

  function getLovers() {
    return window.DH_LEADS.filter(l => state.leads[l.id] && state.leads[l.id].lover);
  }

  function canLeadPurify(leadId) {
    const l = window.DH_LEAD_MAP[leadId];
    if (!l) return { ok: false, reason: '找不到角色。' };
    if (l.role !== 'guide') return { ok: false, reason: l.name + '是【哨兵】，無法進行精神疏導！只有【嚮導】能替亞思降負荷。' };
    if (l.id === 'arno' && !state.flags.a1_arno_truth) {
      return { ok: false, reason: '亞諾仍藏著十年前的秘密，必須先完成「檔案室深處・火焰刺青的真相」才能由他進行疏導！' };
    }
    return { ok: true };
  }

  function canLeadRomance(leadId) {
    const l = window.DH_LEAD_MAP[leadId];
    if (!l) return { ok: false, reason: '找不到角色。' };
    if (l.id === 'arno' && !state.flags.a1_arno_truth) {
      return { ok: false, reason: '尚未揭開亞諾的真相（a1_arno_truth），暫時無法進入他的戀人階段！' };
    }
    return { ok: true };
  }

  function unlockLead(leadId) {
    if (state.leads[leadId] && !state.leads[leadId].unlocked) {
      state.leads[leadId].unlocked = true;
      state.leads[leadId].affinity = Math.max(state.leads[leadId].affinity, 12);
      const l = window.DH_LEAD_MAP[leadId];
      addLog('✨ ' + l.name + '（' + (l.role === 'guide' ? '嚮導' : '哨兵') + '）加入了妳的手牌！');
      return true;
    }
    return false;
  }

  function grantSecret(secretId) {
    if (!window.DH_SECRETS[secretId]) return false;
    if (!state.secrets.includes(secretId)) {
      state.secrets.push(secretId);
      addLog('🗝 獲得隱藏秘密事件牌：【' + window.DH_SECRETS[secretId].name + '】！');
      return true;
    }
    return false;
  }

  function grantRandomItem() {
    const keys = Object.keys(window.DH_ITEMS);
    const pick = keys[Math.floor(Math.random() * keys.length)];
    state.items.push(pick);
    return window.DH_ITEMS[pick];
  }

  function spawnDailyEvents(isInitial = false) {
    // 清除過期事件
    state.activeEvents = state.activeEvents.filter(ev => ev.expiresDay >= state.day);

    const existingIds = new Set(state.activeEvents.map(e => e.eventId));
    const pool = window.DH_EVENTS.filter(ev => {
      if (existingIds.has(ev.id)) return false;
      if (ev.unlocksLead && state.leads[ev.unlocksLead]?.unlocked) return false;
      if (ev.unlocksLeads && ev.unlocksLeads.every(id => state.leads[id]?.unlocked)) return false;
      if (ev.setsFlag && state.flags[ev.setsFlag]) return false;
      if (ev.requiresLeadUnlocked && !state.leads[ev.requiresLeadUnlocked]?.unlocked) return false;
      return true;
    });

    const addEv = (ev, isBlackout = false) => {
      if (!ev || existingIds.has(ev.id)) return;
      existingIds.add(ev.id);
      state.activeEvents.push({
        uid: 'ev_' + state.day + '_' + Math.random().toString(36).slice(2, 7),
        eventId: ev.id,
        expiresDay: state.day + (ev.duration || 2),
        isBlackout,
      });
    };

    // 1. 強制保證地圖上隨時至少有 2 個可粉碎當前命運牌的 🔥消卡 事件（絕不卡死！）
    const curFate = state.fate.type;
    const compatNow = state.activeEvents.filter(a => {
      const def = findEventDef(a.eventId);
      return def && def.fateMatch === curFate;
    });
    if (compatNow.length < 2) {
      const compatPool = pool.filter(e => e.fateMatch === curFate);
      compatPool.sort(() => Math.random() - 0.5);
      for (const ev of compatPool) {
        if (state.activeEvents.filter(a => findEventDef(a.eventId)?.fateMatch === curFate).length >= 2) break;
        addEv(ev);
      }
    }

    // 2. 若處於「停電之夜」，必然生成停電限定高張力事件
    if (state.blackout) {
      window.DH_BLACKOUT_EVENTS.forEach(bev => addEv(bev, true));
    }

    // 3. 優先投放 1 個邂逅／真相事件（讓玩家探索並解鎖全部 17 位男角與亞諾真相）
    const discoveryPool = pool.filter(e => e.unlocksLead || e.unlocksLeads || e.setsFlag);
    if (discoveryPool.length && state.activeEvents.length < 6) {
      const pick = discoveryPool[Math.floor(Math.random() * discoveryPool.length)];
      addEv(pick);
    }

    // 4. 補滿至 5~6 個事件，確保至少有 1 個疏導事件可供隨時降負荷
    const hasPurify = state.activeEvents.some(a => findEventDef(a.eventId)?.guideOnly);
    if (!hasPurify) {
      const pEv = pool.find(e => e.guideOnly);
      if (pEv) addEv(pEv);
    }

    const restPool = pool.filter(e => !existingIds.has(e.id)).sort(() => Math.random() - 0.5);
    while (state.activeEvents.length < (isInitial ? 5 : 6) && restPool.length) {
      addEv(restPool.shift());
    }
  }

  function findEventDef(eventId) {
    return window.DH_EVENTS.find(e => e.id === eventId) ||
           window.DH_BLACKOUT_EVENTS.find(e => e.id === eventId);
  }

  // 計算檢定骰池（亞思基礎 2 骰 + 男角對應屬性 + 第二男角半數屬性 + 道具加成 + 命運牌共鳴 +1）
  function computeDicePool(eventDef, assign) {
    let dice = 2; // 亞思基礎 2 骰
    if (assign.lead1) {
      const l1 = window.DH_LEAD_MAP[assign.lead1];
      dice += (l1.stats[eventDef.stat] || 2);
    }
    if (assign.lead2) {
      const l2 = window.DH_LEAD_MAP[assign.lead2];
      dice += Math.max(1, Math.ceil((l2.stats[eventDef.stat] || 2) / 2));
    }
    if (assign.item && window.DH_ITEMS[assign.item]) {
      dice += window.DH_ITEMS[assign.item].diceBonus;
    }
    if (assign.useFate && eventDef.fateMatch === state.fate.type) {
      dice += 1;
    }
    return Math.max(1, Math.min(12, dice));
  }

  function rollDice(count) {
    const rolls = [];
    for (let i = 0; i < count; i++) rolls.push(1 + Math.floor(Math.random() * 6));
    const successes = rolls.filter(r => r >= 4).length;
    return { rolls, successes };
  }

  // 檢查是否觸發高負荷強行介入（負荷 >= 65 或高危守夜）
  function checkForcedIntervention(eventDef, assignedIds) {
    const isHighRisk = state.load >= 65 || (eventDef.fateMatch === 'vigil' && state.load >= 55);
    if (!isHighRisk) return null;

    // 找出已解鎖、未被指派、好感 >= 20 的男角（亞諾未揭真相除外）
    const candidates = window.DH_LEADS
      .filter(l => {
        const ls = state.leads[l.id];
        if (!ls || !ls.unlocked || assignedIds.includes(l.id)) return false;
        if (l.id === 'arno' && !state.flags.a1_arno_truth) return false;
        return ls.affinity >= 18;
      })
      .sort((a, b) => state.leads[b.id].affinity - state.leads[a.id].affinity);

    if (candidates.length === 0) return null;
    if (candidates.length >= 2 && state.load >= 70) {
      // 雙男角同時破門強行介入 -> 觸發即時修羅場！
      return { mode: 'duo', leads: [candidates[0], candidates[1]] };
    }
    return { mode: 'solo', leads: [candidates[0]] };
  }

  // 結算事件（含粉碎命運牌、解鎖男角、解鎖戀人專屬色、雙人化學反應、秘密牌掉落）
  function resolveEvent(activeUid, assign, rollSuccess, purifyBonus = 0, pulseChoiceBonus = null) {
    const idx = state.activeEvents.findIndex(e => e.uid === activeUid);
    if (idx === -1) return null;
    const act = state.activeEvents[idx];
    const def = findEventDef(act.eventId);
    state.activeEvents.splice(idx, 1);

    const out = rollSuccess ? def.success : def.fail;
    const result = {
      def,
      rollSuccess,
      storyPages: [],
      newlyUnlockedLeads: [],
      newlyAwakenedLovers: [],
      fateShattered: false,
      secretDropped: null,
      itemGranted: null,
      pairChem: null,
      cg: out.cg || null,
    };

    // 消耗道具
    if (assign.item) {
      const iIdx = state.items.indexOf(assign.item);
      if (iIdx >= 0) state.items.splice(iIdx, 1);
    }

    // 標記今日已行動
    const leadIds = [assign.lead1, assign.lead2].filter(Boolean);
    leadIds.forEach(id => { if (state.leads[id]) state.leads[id].usedToday = true; });

    // 數值套用（嚴格規則：只有嚮導疏導才能靠事件大幅降負荷，哨兵約會絕不降負荷！）
    let loadDelta = out.load || 0;
    if (def.guideOnly && assign.lead1 && window.DH_LEAD_MAP[assign.lead1].role === 'guide') {
      loadDelta -= purifyBonus;
    } else if (!def.guideOnly && loadDelta < 0) {
      // 非疏導事件若全為哨兵，確保不因約會而異常降負荷
      const hasGuide = leadIds.some(id => window.DH_LEAD_MAP[id]?.role === 'guide');
      if (!hasGuide) loadDelta = 0;
    }

    state.load = Math.max(0, Math.min(100, state.load + loadDelta));
    state.guard = Math.max(0, state.guard + (out.guard || 0));
    state.supplies = Math.max(0, state.supplies + (out.supplies || 0));

    // 檢查雙人化學反應
    if (leadIds.length === 2) {
      const k1 = leadIds[0] + '+' + leadIds[1];
      const k2 = leadIds[1] + '+' + leadIds[0];
      const chem = window.DH_PAIR_CHEMISTRY[k1] || window.DH_PAIR_CHEMISTRY[k2];
      if (chem) {
        result.pairChem = chem;
        chem.lines.forEach(ln => result.storyPages.push({ lead: ln.lead, expr: ln.expr, text: ln.text, cg: result.cg }));
      }
    }

    // 主結算劇情頁
    const primaryLead = assign.lead1 ? window.DH_LEAD_MAP[assign.lead1] : null;
    const secondLead = assign.lead2 ? window.DH_LEAD_MAP[assign.lead2] : null;
    result.storyPages.push({
      lead: primaryLead ? primaryLead.id : null,
      lead2: secondLead ? secondLead.id : null,
      expr: rollSuccess ? (def.triggersRomance ? 'blush' : 'smile') : 'serious',
      expr2: secondLead ? (rollSuccess ? 'blush' : 'serious') : null,
      cg: result.cg,
      speaker: primaryLead ? primaryLead.name : '旁白',
      text: out.text,
    });

    // 若有脈搏／真心試探抉擇獎勵
    if (pulseChoiceBonus) {
      if (pulseChoiceBonus.aff) {
        leadIds.forEach(id => { state.leads[id].affinity = Math.min(100, state.leads[id].affinity + pulseChoiceBonus.aff); });
      }
      if (pulseChoiceBonus.guard) state.guard += pulseChoiceBonus.guard;
      if (pulseChoiceBonus.supplies) state.supplies += pulseChoiceBonus.supplies;
      if (pulseChoiceBonus.load && (pulseChoiceBonus.load > 0 || leadIds.some(id => window.DH_LEAD_MAP[id]?.role === 'guide'))) {
        state.load = Math.max(0, Math.min(100, state.load + pulseChoiceBonus.load));
      }
      if (pulseChoiceBonus.secretChance && grantSecret(pulseChoiceBonus.secretChance)) {
        result.secretDropped = window.DH_SECRETS[pulseChoiceBonus.secretChance];
      }
    }

    // 增加好感並檢查戀人覺醒（專屬色綻放 + 解鎖接吻 CG！）
    leadIds.forEach(id => {
      const ls = state.leads[id];
      ls.affinity = Math.min(100, ls.affinity + (out.aff || 10));
      const lObj = window.DH_LEAD_MAP[id];
      const canRom = canLeadRomance(id).ok;
      // 成為戀人條件：在【沉淪】事件成功且好感 >= 35，或好感達到 >= 60！
      if (!ls.lover && canRom && ((def.triggersRomance && rollSuccess && ls.affinity >= 32) || ls.affinity >= 60)) {
        ls.lover = true;
        result.newlyAwakenedLovers.push(lObj);
        unlockCg(lObj.kissCg);
        result.cg = lObj.kissCg;
        result.storyPages.push({
          lead: lObj.id,
          expr: 'blush',
          cg: lObj.kissCg,
          isColorAwakening: true,
          awakenedLead: lObj,
          speaker: lObj.name,
          text: lObj.loverLine,
        });
        addLog('🎨 【專屬色覺醒】與' + lObj.name + '成為戀人！世界染上了【' + lObj.colorName + '】！');
      }
    });

    // 解鎖新男角與旗標
    if (def.unlocksLead && unlockLead(def.unlocksLead)) result.newlyUnlockedLeads.push(window.DH_LEAD_MAP[def.unlocksLead]);
    if (def.unlocksLeads) {
      def.unlocksLeads.forEach(id => {
        if (unlockLead(id)) result.newlyUnlockedLeads.push(window.DH_LEAD_MAP[id]);
      });
    }
    if (def.setsFlag) {
      state.flags[def.setsFlag] = true;
      if (def.setsFlag === 'a1_arno_truth') {
        addLog('🔍 揭開了十年前的檔案室真相，亞諾的疏導與戀愛線已解鎖！');
      }
    }

    // 物品獎勵
    if (out.grantItem && window.DH_ITEMS[out.grantItem]) {
      state.items.push(out.grantItem);
      result.itemGranted = window.DH_ITEMS[out.grantItem];
    } else if (out.grantRandomItem) {
      result.itemGranted = grantRandomItem();
    }

    // 粉碎命運牌！
    if (assign.useFate && def.fateMatch === state.fate.type && rollSuccess) {
      result.fateShattered = true;
      state.fate.brokenCount += 1;
      state.fate.history.push(state.fate.type);
      addLog('🔥 成功粉碎命運牌 ' + window.DH_FATE_CARDS[state.fate.type].name + '！（累計 ' + state.fate.brokenCount + ' / 7）');
      drawNextFateCard();
    }

    if (result.cg) unlockCg(result.cg);

    // 檢查負荷過載結局
    if (state.load >= 100) {
      state.endingReached = 'burnout';
      unlockCg('cg_end_burnout.webp');
    }

    autoSave();
    return result;
  }

  function drawNextFateCard() {
    const order = ['vigil', 'purify', 'jealousy', 'indulge'];
    const pool = order.filter(t => t !== state.fate.type);
    const next = pool[Math.floor(Math.random() * pool.length)];
    state.fate.type = next;
    state.fate.daysLeft = 7;
    spawnDailyEvents(false);
  }

  // 長桌送禮
  function giveGift(leadId, itemId) {
    const idx = state.items.indexOf(itemId);
    if (idx === -1) return null;
    const ls = state.leads[leadId];
    const lead = window.DH_LEAD_MAP[leadId];
    if (!ls || !lead) return null;

    state.items.splice(idx, 1);
    const isFav = lead.favGift === itemId;
    const gain = isFav ? 14 : 7;
    ls.affinity = Math.min(100, ls.affinity + gain);
    ls.giftedToday = true;

    const reaction = (lead.giftLines && lead.giftLines[itemId]) || lead.giftLines.default;
    let secretDropped = null;
    if (isFav && leadId === 'arno' && !state.flags.a1_arno_truth && grantSecret('secret_red_seal')) {
      secretDropped = window.DH_SECRETS.secret_red_seal;
    } else if (isFav && Math.random() < 0.35) {
      const sKeys = Object.keys(window.DH_SECRETS).filter(k => !state.secrets.includes(k));
      if (sKeys.length && grantSecret(sKeys[0])) secretDropped = window.DH_SECRETS[sKeys[0]];
    }

    let awakened = null;
    if (!ls.lover && canLeadRomance(leadId).ok && ls.affinity >= 60) {
      ls.lover = true;
      awakened = lead;
      unlockCg(lead.kissCg);
      addLog('🎨 【專屬色覺醒】與' + lead.name + '成為戀人！世界染上了【' + lead.colorName + '】！');
    }

    addLog('🎁 送給' + lead.name + '【' + window.DH_ITEMS[itemId].name + '】，好感 +' + gain + (isFav ? '（正中喜好！）' : ''));
    autoSave();
    return { lead, gain, isFav, reaction, secretDropped, awakened };
  }

  // 使用手牌中的秘密事件牌
  function useSecretCard(secretId) {
    const idx = state.secrets.indexOf(secretId);
    if (idx === -1) return null;
    const sec = window.DH_SECRETS[secretId];
    state.secrets.splice(idx, 1);

    const ef = sec.effect || {};
    if (ef.setFlag) state.flags[ef.setFlag] = true;
    if (ef.unlockLead) unlockLead(ef.unlockLead);
    if (ef.affinityTarget && state.leads[ef.affinityTarget]) {
      state.leads[ef.affinityTarget].affinity = Math.min(100, state.leads[ef.affinityTarget].affinity + (ef.affinityVal || 15));
    }
    if (ef.affinityAll) {
      getUnlockedLeads().forEach(l => {
        state.leads[l.id].affinity = Math.min(100, state.leads[l.id].affinity + ef.affinityAll);
      });
    }
    if (ef.guard) state.guard += ef.guard;
    if (ef.supplies) state.supplies += ef.supplies;
    if (ef.loadDelta) state.load = Math.max(0, Math.min(100, state.load + ef.loadDelta));
    if (sec.cg) unlockCg(sec.cg);

    const pages = [...sec.story];
    if (ef.triggerTwinSurprise) {
      const unlocked = getUnlockedLeads();
      if (unlocked.length >= 2) {
        const l1 = unlocked[0], l2 = unlocked[1];
        pages.push({
          lead: l1.id, lead2: l2.id, expr: 'serious', expr2: 'blush', cg: sec.cg,
          speaker: l1.name + ' ＆ ' + l2.name,
          text: '「等一下，亞思——這兩只酒杯該不會是同時替我們兩個倒的吧？」兩雙眼睛同時亮得驚人，這夜註定誰也別想早睡。'
        });
        state.leads[l1.id].affinity = Math.min(100, state.leads[l1.id].affinity + 12);
        state.leads[l2.id].affinity = Math.min(100, state.leads[l2.id].affinity + 12);
      }
    }

    addLog('🗝 觸發隱藏秘密事件：【' + sec.name + '】！');
    autoSave();
    return { sec, pages };
  }

  // 結束今日 -> 推進天數、扣減命運牌倒數、重置男角行動、檢查「停電之夜」與「深夜敲門」驚喜！
  function endDay() {
    state.day += 1;
    state.fate.daysLeft -= 1;
    // 每日自然累積一點精神負荷（哨兵宿命）
    state.load = Math.min(100, state.load + 4);

    // 重置男角每日狀態
    Object.values(state.leads).forEach(ls => { ls.usedToday = false; ls.giftedToday = false; });

    // 檢查是否達 100 負荷或 7 日命運牌失敗或 49 日終局
    if (state.load >= 100) {
      state.endingReached = 'burnout';
      unlockCg('cg_end_burnout.webp');
      autoSave();
      return { ending: 'burnout' };
    }
    if (state.fate.daysLeft <= 0) {
      state.endingReached = 'fate_fail';
      unlockCg('cg_end_no_hand.webp');
      autoSave();
      return { ending: 'fate_fail' };
    }
    if (state.day > state.maxDays || state.fate.brokenCount >= 7) {
      state.endingReached = 'finale';
      autoSave();
      return { ending: 'finale' };
    }

    // 驚喜機制 A：「停電之夜」（約每 5~6 天或隨機 22% 觸發，第 4 天起開啟）
    state.blackout = state.day >= 3 && (state.day % 6 === 0 || Math.random() < 0.22);
    if (state.blackout) {
      addLog('🌑 【停電之夜】全城陷入黑暗，唯有紅燈與手腕火焰在暗影裡閃爍！');
    }

    // 隨機小補給
    if (state.day % 3 === 0) grantRandomItem();

    spawnDailyEvents(false);

    // 驚喜機制 B：「深夜敲門」（約 38% 機率於換日時觸發！）
    let midnightKnock = null;
    if (state.day >= 2 && Math.random() < 0.38) {
      const unlocked = getUnlockedLeads().filter(l => !(l.id === 'arno' && !state.flags.a1_arno_truth));
      if (unlocked.length >= 2) {
        const tmpl = window.DH_MIDNIGHT_KNOCKS[Math.floor(Math.random() * window.DH_MIDNIGHT_KNOCKS.length)];
        const shuffled = [...unlocked].sort(() => Math.random() - 0.5);
        midnightKnock = {
          tmpl,
          lead1: shuffled[0],
          lead2: tmpl.kind === 'duo' ? shuffled[1] : null,
        };
      }
    }

    autoSave();
    return { ending: null, blackout: state.blackout, midnightKnock };
  }

  function applyKnockChoice(knock, choiceIdx) {
    const ch = knock.tmpl.choices[choiceIdx];
    const ef = ch.effect || {};
    const targets = [knock.lead1, knock.lead2].filter(Boolean);
    targets.forEach(l => {
      if (ef.aff) state.leads[l.id].affinity = Math.min(100, state.leads[l.id].affinity + ef.aff);
    });
    if (ef.guard) state.guard += ef.guard;
    if (ef.supplies) state.supplies += ef.supplies;
    if (ef.load) {
      const hasGuide = targets.some(l => l.role === 'guide');
      if (ef.load > 0 || hasGuide) state.load = Math.max(0, Math.min(100, state.load + ef.load));
    }
    let secDrop = null;
    if (ef.secretChance && grantSecret(ef.secretChance)) secDrop = window.DH_SECRETS[ef.secretChance];
    const replyText = knock.tmpl.kind === 'duo' ? ch.reply(knock.lead1, knock.lead2) : ch.reply(knock.lead1);
    autoSave();
    return { replyText, secDrop };
  }

  function autoSave() {
    try { localStorage.setItem(SAVE_KEY + '_auto', JSON.stringify(state)); } catch (_) {}
  }

  function saveSlot(slotIdx) {
    try {
      const payload = { savedAt: new Date().toLocaleString('zh-TW'), day: state.day, lovers: getLovers().length, state };
      localStorage.setItem(SAVE_KEY + '_slot_' + slotIdx, JSON.stringify(payload));
      return true;
    } catch (_) { return false; }
  }

  function loadSlot(slotIdx) {
    try {
      const raw = slotIdx === 'auto'
        ? localStorage.getItem(SAVE_KEY + '_auto')
        : localStorage.getItem(SAVE_KEY + '_slot_' + slotIdx);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      state = slotIdx === 'auto' ? parsed : parsed.state;
      return true;
    } catch (_) { return false; }
  }

  function getSlotsMeta() {
    return [1, 2, 3].map(i => {
      try {
        const raw = localStorage.getItem(SAVE_KEY + '_slot_' + i);
        if (!raw) return null;
        const p = JSON.parse(raw);
        return { slot: i, savedAt: p.savedAt, day: p.day, lovers: p.lovers };
      } catch (_) { return null; }
    });
  }

  function hasAutoSave() {
    return !!localStorage.getItem(SAVE_KEY + '_auto');
  }

  return {
    newGame, getState, getUnlockedLeads, getLovers, findEventDef,
    canLeadPurify, canLeadRomance, unlockLead, grantSecret,
    computeDicePool, rollDice, checkForcedIntervention, resolveEvent,
    giveGift, useSecretCard, endDay, applyKnockChoice,
    loadGalleryUnlocks, unlockCg,
    autoSave, saveSlot, loadSlot, getSlotsMeta, hasAutoSave,
  };
})();
