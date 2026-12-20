// 《燈火未眠・點燈卡牌版》UI 互動控制器（iPhone 橫向滿版優先）
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const E = window.DH_ENGINE;
  const A = window.DH_AUDIO;

  const STAT_LABELS = { combat: '戰鬥', guide: '疏導', insight: '洞察', guard: '守護', charm: '魅力' };
  let handFilter = 'all';
  let currentEventCtx = null;
  let storyQueue = [];
  let storyDoneCb = null;
  let selectedTableLead = 'rowan';
  let purifyState = null;

  function spriteSrc(leadId, expr = 'base') {
    const suffix = expr && expr !== 'base' ? '_' + expr : '';
    return 'assets/sprites/' + leadId + suffix + '.webp';
  }

  function showToast(msg) {
    const el = $('#mini-toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 3800);
  }

  function openModal(id) { $('#' + id).classList.remove('hidden'); }
  function closeModal(id) { $('#' + id).classList.add('hidden'); }

  function checkOrientation() {
    const isPortrait = window.innerHeight > window.innerWidth;
    if (isPortrait && !sessionStorage.getItem('dh_portrait_dismissed')) {
      $('#portrait-banner').classList.remove('hidden');
    } else {
      $('#portrait-banner').classList.add('hidden');
    }
  }

  // ==================== 主畫面與渲染 ====================
  function renderAll() {
    const st = E.getState();
    if (!st) return;

    $('#hud-day').textContent = '第 ' + st.day + ' / ' + st.maxDays + ' 日';
    const fateDef = window.DH_FATE_CARDS[st.fate.type];
    $('#hud-fate-name').textContent = fateDef.name;
    $('#hud-fate-left').textContent = '剩 ' + st.fate.daysLeft + ' 日';
    $('#hud-blackout').classList.toggle('hidden', !st.blackout);

    $('#hud-load-val').textContent = st.load;
    $('#hud-load-fill').style.width = st.load + '%';
    $('#hud-load-wrap').classList.toggle('danger', st.load >= 65);
    $('#hud-guard').textContent = st.guard;
    $('#hud-supplies').textContent = st.supplies;

    const lovers = E.getLovers();
    $('#hud-colors').textContent = lovers.length + '/17';
    const colorPill = $('#hud-colors-pill');
    if (lovers.length > 0) {
      const lastColor = lovers[lovers.length - 1].colorHex;
      colorPill.style.borderColor = lastColor;
      colorPill.style.boxShadow = '0 0 10px ' + lastColor + '88';
    } else {
      colorPill.style.borderColor = '';
      colorPill.style.boxShadow = '';
    }

    const stage = $('#map-stage');
    stage.classList.toggle('high-load', st.load >= 65);
    stage.classList.toggle('blackout', !!st.blackout);

    $('#fate-float-img').src = fateDef.art;
    $('#fate-float-title').textContent = fateDef.name;
    $('#fate-float-count').textContent = '剩 ' + st.fate.daysLeft + ' 日・已破 ' + st.fate.brokenCount + '/7';

    renderMapPins();
    renderHandTray();

    if (st.endingReached) {
      showEnding(st.endingReached);
    }
  }

  function renderMapPins() {
    const st = E.getState();
    const wrap = $('#map-pins');
    wrap.innerHTML = '';

    const byDist = {};
    st.activeEvents.forEach(a => {
      const def = E.findEventDef(a.eventId);
      if (!def) return;
      (byDist[def.district] = byDist[def.district] || []).push({ act: a, def });
    });

    window.DH_DISTRICTS.forEach(d => {
      const node = document.createElement('div');
      node.className = 'district-node';
      node.style.left = d.x + '%';
      node.style.top = d.y + '%';

      const list = byDist[d.id] || [];
      if (list.length) {
        const grp = document.createElement('div');
        grp.className = 'ev-pin-group';
        list.forEach(({ act, def }) => {
          const isMatch = def.fateMatch && def.fateMatch === st.fate.type;
          const btn = document.createElement('button');
          btn.className = 'ev-pin' +
            (isMatch ? ' match-fate' : '') +
            (act.isBlackout ? ' is-blackout' : '') +
            (def.setsFlag ? ' is-truth' : '');
          btn.dataset.evId = def.id;
          const prefix = act.isBlackout ? '🌑' : isMatch ? '🔥消卡・' : def.setsFlag ? '🔍' : def.guideOnly ? '🕯' : '✦';
          const rem = Math.max(1, act.expiresDay - st.day + 1);
          btn.innerHTML = prefix + def.tag + ' <span class="pin-exp">' + rem + '日</span>';
          btn.title = def.title;
          btn.onclick = () => { A.sfx('click'); openEventModal(act.uid); };
          grp.appendChild(btn);
        });
        node.appendChild(grp);
      }

      const lbl = document.createElement('div');
      lbl.className = 'district-lbl';
      lbl.textContent = d.icon + ' ' + d.name;
      node.appendChild(lbl);
      wrap.appendChild(node);
    });
  }

  function renderHandTray() {
    const st = E.getState();
    const wrap = $('#hand-cards');
    wrap.innerHTML = '';

    $('#secret-badge').classList.toggle('hidden', st.secrets.length === 0);

    if (handFilter === 'all' || handFilter === 'secret') {
      st.secrets.forEach(secId => {
        const sec = window.DH_SECRETS[secId];
        if (!sec) return;
        const card = document.createElement('div');
        card.className = 'h-card secret-card';
        card.innerHTML = '<div class="hc-icon">' + sec.icon + '</div><div class="hc-name">秘密牌</div><div class="hc-sub">' + sec.name.replace('秘密・', '') + '</div>';
        card.onclick = () => {
          A.sfx('flame');
          const res = E.useSecretCard(secId);
          if (res) {
            playStory(res.pages, { banner: '🗝 ' + res.sec.name }, () => renderAll());
          }
        };
        wrap.appendChild(card);
      });
    }

    if (handFilter === 'all' || handFilter === 'guide' || handFilter === 'sentinel') {
      E.getUnlockedLeads().forEach(l => {
        if (handFilter === 'guide' && l.role !== 'guide') return;
        if (handFilter === 'sentinel' && l.role !== 'sentinel') return;
        const ls = st.leads[l.id];
        const card = document.createElement('div');
        card.className = 'h-card' + (ls.usedToday ? ' used' : '') + (ls.lover ? ' lover' : '');
        if (ls.lover) {
          card.style.borderColor = l.colorHex;
          card.style.boxShadow = '0 0 10px ' + l.colorHex + '99';
        }
        const roleTxt = l.role === 'guide' ? '嚮導' : '哨兵';
        card.innerHTML =
          '<img class="hc-img" src="' + spriteSrc(l.id, ls.lover ? 'smile' : 'base') + '" alt="' + l.name + '" />' +
          '<div class="hc-grad"></div>' +
          '<span class="hc-badge ' + l.role + '">' + roleTxt + '</span>' +
          '<span class="hc-heart">♥' + ls.affinity + '</span>' +
          '<div class="hc-foot">' +
            '<div class="hc-name">' + l.name + '</div>' +
            '<div class="hc-sub">' + (ls.lover ? '✦' + l.colorName : (ls.usedToday ? '今日已出勤' : l.title)) + '</div>' +
          '</div>';
        card.onclick = () => {
          A.sfx('card');
          selectedTableLead = l.id;
          openLongTable();
        };
        wrap.appendChild(card);
      });
    }

    if (handFilter === 'all' || handFilter === 'item') {
      const counts = {};
      st.items.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      Object.entries(counts).forEach(([id, cnt]) => {
        const it = window.DH_ITEMS[id];
        if (!it) return;
        const card = document.createElement('div');
        card.className = 'h-card item-card';
        card.innerHTML = '<div class="hc-icon">' + it.icon + '</div><div class="hc-name">' + it.name + ' ×' + cnt + '</div><div class="hc-sub">+' + it.diceBonus + '骰 / 可送禮</div>';
        card.onclick = () => {
          A.sfx('click');
          showInfo(it.icon + ' ' + it.name, '<p>' + it.desc + '</p><p>可在【事件檢定】中投入加骰，或前往【長桌互動】贈送給心儀的男角！</p>');
        };
        wrap.appendChild(card);
      });
    }
  }

  // ==================== 事件放卡與燃燈加注博弈 ====================
  function openEventModal(activeUid) {
    const st = E.getState();
    const act = st.activeEvents.find(e => e.uid === activeUid);
    if (!act) return;
    const def = E.findEventDef(act.eventId);

    currentEventCtx = {
      activeUid,
      def,
      assign: { yasi: true, lead1: null, lead2: null, useFate: def.fateMatch === st.fate.type, item: null },
      activeSlot: 'lead1',
      rolled: false,
      rolls: [],
      successes: 0,
      burned: false,
    };

    $('#ev-tag').textContent = def.tag;
    $('#ev-title').textContent = def.title;
    $('#ev-desc').textContent = def.desc;
    const rules = [];
    if (def.guideOnly) rules.push('⚠ 嚴格規定：僅限指派【嚮導】進行疏導降負荷！');
    if (def.requireTwoLeads) rules.push('🔥 修羅場：必須同時指派【兩位男角】！');
    if (def.fateMatch === st.fate.type) rules.push('✦ 與當前命運牌 ' + window.DH_FATE_CARDS[st.fate.type].name + ' 契合，檢定成功即可粉碎！');
    $('#ev-rules-hint').textContent = rules.join('　');

    $('#ev-stat-name').textContent = STAT_LABELS[def.stat] || def.stat;
    $('#ev-diff').textContent = def.difficulty;
    $('#dice-tray').innerHTML = '<span class="dice-placeholder">指派卡牌後點擊開始檢定</span>';
    $('#dice-result-msg').textContent = '';
    $('#btn-roll-dice').classList.remove('hidden');
    $('#btn-lamp-burn').classList.add('hidden');
    $('#btn-commit-event').classList.add('hidden');

    renderEventSlots();
    renderEventPicker();
    updateDicePreview();
    openModal('event-modal');
  }

  function renderEventSlots() {
    const { def, assign, activeSlot } = currentEventCtx;
    const st = E.getState();
    const wrap = $('#ev-slots');
    wrap.innerHTML = '';

    const slotList = [
      { key: 'yasi', label: '亞思', fixed: true, value: '亞思（必上）' },
      { key: 'lead1', label: def.guideOnly ? '主嚮導*' : '主男角*', value: assign.lead1 ? window.DH_LEAD_MAP[assign.lead1].name : '點此指派' },
    ];
    if (def.slots.includes('lead2')) {
      slotList.push({
        key: 'lead2',
        label: def.requireTwoLeads ? '第二男角*' : '第二男角(可選)',
        value: assign.lead2 ? window.DH_LEAD_MAP[assign.lead2].name : '點此指派'
      });
    }
    if (def.slots.includes('fate') && def.fateMatch === st.fate.type) {
      slotList.push({
        key: 'fate',
        label: '命運牌位',
        value: assign.useFate ? window.DH_FATE_CARDS[st.fate.type].name : '不投入'
      });
    }
    if (def.slots.includes('item')) {
      slotList.push({
        key: 'item',
        label: '道具援護',
        value: assign.item ? window.DH_ITEMS[assign.item].icon + window.DH_ITEMS[assign.item].name : '可選道具'
      });
    }

    slotList.forEach(sl => {
      const box = document.createElement('div');
      const isFilled = sl.fixed || (sl.key === 'fate' ? assign.useFate : !!assign[sl.key]);
      box.className = 'slot-box' + (activeSlot === sl.key ? ' active' : '') + (isFilled ? ' filled' : '');
      box.dataset.slot = sl.key;
      box.innerHTML = '<div class="sl-lbl">' + sl.label + '</div><div class="sl-name">' + sl.value + '</div>';
      if (!sl.fixed && !currentEventCtx.rolled) {
        box.onclick = () => {
          A.sfx('click');
          if (sl.key === 'fate') {
            assign.useFate = !assign.useFate;
            renderEventSlots();
            updateDicePreview();
            return;
          }
          currentEventCtx.activeSlot = sl.key;
          renderEventSlots();
          renderEventPicker();
        };
      }
      wrap.appendChild(box);
    });
  }

  function renderEventPicker() {
    const { def, assign, activeSlot } = currentEventCtx;
    const st = E.getState();
    const wrap = $('#ev-picker-cards');
    wrap.innerHTML = '';

    if (activeSlot === 'lead1' || activeSlot === 'lead2') {
      $('#ev-picker-title').textContent = '選擇要指派到【' + (activeSlot === 'lead1' ? '主男角' : '第二男角') + '】的卡牌：';
      const unlocked = E.getUnlockedLeads();
      unlocked.forEach(l => {
        const ls = st.leads[l.id];
        let disabled = ls.usedToday || (activeSlot === 'lead1' && assign.lead2 === l.id) || (activeSlot === 'lead2' && assign.lead1 === l.id);
        let reason = ls.usedToday ? '今日已出勤' : '';
        if (!disabled && def.guideOnly && activeSlot === 'lead1') {
          const chk = E.canLeadPurify(l.id);
          if (!chk.ok) { disabled = true; reason = chk.reason; }
        }
        const chip = document.createElement('button');
        chip.className = 'pick-chip' + (disabled ? ' disabled' : '');
        chip.dataset.leadId = l.id;
        chip.innerHTML = l.name + ' <small>(' + (l.role === 'guide' ? '嚮' : '哨') + '・' + STAT_LABELS[def.stat] + l.stats[def.stat] + ')</small>';
        chip.title = reason || l.title;
        chip.onclick = () => {
          if (disabled) { if (reason) showToast(reason); return; }
          A.sfx('card');
          assign[activeSlot] = l.id;
          if (activeSlot === 'lead1' && def.requireTwoLeads && !assign.lead2) {
            currentEventCtx.activeSlot = 'lead2';
          }
          renderEventSlots();
          renderEventPicker();
          updateDicePreview();
        };
        wrap.appendChild(chip);
      });
    } else if (activeSlot === 'item') {
      $('#ev-picker-title').textContent = '選擇要投入加骰的道具卡：';
      const unique = [...new Set(st.items)];
      if (!unique.length) {
        wrap.innerHTML = '<span class="dice-placeholder">目前手牌沒有可用道具</span>';
        return;
      }
      unique.forEach(id => {
        const it = window.DH_ITEMS[id];
        const chip = document.createElement('button');
        chip.className = 'pick-chip';
        chip.innerHTML = it.icon + ' ' + it.name + ' (+' + it.diceBonus + '骰)';
        chip.onclick = () => {
          A.sfx('card');
          assign.item = (assign.item === id) ? null : id;
          renderEventSlots();
          updateDicePreview();
        };
        wrap.appendChild(chip);
      });
    }
  }

  function updateDicePreview() {
    const { def, assign } = currentEventCtx;
    const count = E.computeDicePool(def, assign);
    $('#ev-dice-count').textContent = count;
  }

  function doDiceRoll() {
    const ctx = currentEventCtx;
    if (!ctx) return;
    if (!ctx.assign.lead1) { showToast('請先指派至少一位男角！'); return; }
    if (ctx.def.requireTwoLeads && !ctx.assign.lead2) { showToast('修羅場事件必須指派兩位男角！'); return; }
    if (ctx.def.guideOnly) {
      const chk = E.canLeadPurify(ctx.assign.lead1);
      if (!chk.ok) { showToast(chk.reason); return; }
    }

    A.sfx('dice');
    const pool = E.computeDicePool(ctx.def, ctx.assign);
    const { rolls, successes } = E.rollDice(pool);
    ctx.rolled = true;
    ctx.rolls = rolls;
    ctx.successes = successes;

    renderDiceTray();
    $('#btn-roll-dice').classList.add('hidden');
    $('#btn-commit-event').classList.remove('hidden');

    const st = E.getState();
    if (!ctx.burned && st.load < 88) {
      $('#btn-lamp-burn').classList.remove('hidden');
    }
  }

  function doLampBurn() {
    const ctx = currentEventCtx;
    if (!ctx || ctx.burned) return;
    const st = E.getState();
    ctx.burned = true;
    st.load = Math.min(99, st.load + 12);
    A.sfx('flame');
    const extra = E.rollDice(2);
    ctx.rolls = ctx.rolls.concat(extra.rolls);
    ctx.successes += extra.successes;
    $('#btn-lamp-burn').classList.add('hidden');
    renderDiceTray();
    showToast('🔥 燃燒手腕紅焰！追加 2 顆骰子（精神負荷 +12）');
  }

  function renderDiceTray() {
    const ctx = currentEventCtx;
    const tray = $('#dice-tray');
    tray.innerHTML = '';
    ctx.rolls.forEach(r => {
      const d = document.createElement('div');
      d.className = 'die' + (r >= 4 ? ' win' : '');
      d.textContent = r;
      tray.appendChild(d);
    });
    const ok = ctx.successes >= ctx.def.difficulty;
    $('#dice-result-msg').textContent = ok
      ? '✦ 檢定成功！（' + ctx.successes + ' / ' + ctx.def.difficulty + ' 顆成功）'
      : '✖ 檢定失利（' + ctx.successes + ' / ' + ctx.def.difficulty + ' 顆成功）——可選擇燃燈加注或直接推進';
  }

  function commitCurrentEvent() {
    const ctx = currentEventCtx;
    if (!ctx) return;
    closeModal('event-modal');

    const rollSuccess = ctx.successes >= ctx.def.difficulty;

    if (ctx.def.triggerPurifyMinigame && ctx.assign.lead1) {
      openPurifyMinigame(ctx.assign.lead1, (purifyBonus) => {
        proceedAfterPurify(ctx, rollSuccess, purifyBonus);
      });
    } else {
      proceedAfterPurify(ctx, rollSuccess, 0);
    }
  }

  function proceedAfterPurify(ctx, rollSuccess, purifyBonus) {
    const assigned = [ctx.assign.lead1, ctx.assign.lead2].filter(Boolean);
    const intervention = E.checkForcedIntervention(ctx.def, assigned);

    const runEventResolution = (pulseBonus = null) => {
      const res = E.resolveEvent(ctx.activeUid, ctx.assign, rollSuccess, purifyBonus, pulseBonus);
      if (!res) { renderAll(); return; }

      if (res.fateShattered) A.sfx('shatter');
      if (res.newlyAwakenedLovers.length) A.sfx('color');

      const rewards = [];
      if (res.fateShattered) rewards.push('🔥 命運牌已粉碎！');
      if (purifyBonus > 0) rewards.push('🕯 共鳴額外降負荷 -' + purifyBonus);
      if (res.newlyUnlockedLeads.length) rewards.push('✨ 新加入：' + res.newlyUnlockedLeads.map(l => l.name).join('、'));
      if (res.newlyAwakenedLovers.length) rewards.push('🎨 覺醒專屬色：' + res.newlyAwakenedLovers.map(l => l.name + '(' + l.colorName + ')').join('、'));
      if (res.secretDropped) rewards.push('🗝 獲得秘密牌：' + res.secretDropped.name);
      if (res.itemGranted) rewards.push('🎁 獲得：' + res.itemGranted.icon + res.itemGranted.name);

      const banner = res.newlyAwakenedLovers.length
        ? '🎨 十七色覺醒・' + res.newlyAwakenedLovers[0].colorName
        : res.fateShattered
          ? '🔥 命運牌粉碎成功！'
          : res.pairChem
            ? '⚡ 雙人修羅場・' + res.pairChem.title
            : null;

      playStory(res.storyPages, { banner, rewardBar: rewards.join(' ｜ ') }, () => renderAll());
    };

    const maybePulseCheck = () => {
      if (ctx.def.pulseCheck) {
        const pc = ctx.def.pulseCheck;
        const l1 = ctx.assign.lead1;
        const l2 = ctx.assign.lead2;
        playStory([{
          lead: l1, lead2: l2, expr: 'soft', expr2: l2 ? 'serious' : null,
          speaker: '手腕脈搏・真心試探',
          text: pc.prompt,
          choices: pc.choices.map(ch => ({
            label: ch.label,
            onPick: () => {
              A.sfx('heartbeat');
              playStory([{
                lead: l1, lead2: l2, expr: 'blush', expr2: l2 ? 'blush' : null,
                speaker: l1 ? window.DH_LEAD_MAP[l1].name : '旁白',
                text: ch.reply,
              }], { banner: '💓 心跳回應' }, () => runEventResolution(ch.bonus));
            }
          }))
        }], { banner: '💓 脈搏試探' });
      } else {
        runEventResolution(null);
      }
    };

    if (intervention) {
      A.sfx('alert');
      const l1 = intervention.leads[0];
      const l2 = intervention.leads[1];
      if (intervention.mode === 'duo' && l2) {
        playStory([{
          lead: l1.id, lead2: l2.id, expr: 'serious', expr2: 'serious',
          speaker: l1.name + ' ＆ ' + l2.name,
          text: '【高負荷警報】妳手腕上的火焰驟然燒紅，門竟被同時推開——' + l1.name + '與' + l2.name + '異口同聲喝止了妳！「亞思，妳的負荷都高成這樣了，還想一個人硬撐到死嗎？」',
          choices: [
            {
              label: '抓住' + l1.name + '的袖口：「帶我離開這裡……」',
              onPick: () => {
                E.getState().leads[l1.id].affinity = Math.min(100, E.getState().leads[l1.id].affinity + 12);
                if (l1.role === 'guide') E.getState().load = Math.max(0, E.getState().load - 12);
                maybePulseCheck();
              }
            },
            {
              label: '靠進' + l2.name + '懷裡：「別生氣，我還好好的。」',
              onPick: () => {
                E.getState().leads[l2.id].affinity = Math.min(100, E.getState().leads[l2.id].affinity + 12);
                if (l2.role === 'guide') E.getState().load = Math.max(0, E.getState().load - 12);
                maybePulseCheck();
              }
            },
            {
              label: '同時牽住兩人的手：「那你們兩個一起陪我走完。」',
              onPick: () => {
                E.getState().leads[l1.id].affinity = Math.min(100, E.getState().leads[l1.id].affinity + 10);
                E.getState().leads[l2.id].affinity = Math.min(100, E.getState().leads[l2.id].affinity + 10);
                maybePulseCheck();
              }
            }
          ]
        }], { banner: '⚡ 雙男角強行介入・修羅場！' });
      } else {
        playStory([{
          lead: l1.id, expr: 'serious',
          speaker: l1.name,
          text: l1.interveneLine,
        }], { banner: '⚡ 高負荷・' + l1.name + ' 強行介入！' }, () => {
          E.getState().leads[l1.id].affinity = Math.min(100, E.getState().leads[l1.id].affinity + 8);
          if (l1.role === 'guide') E.getState().load = Math.max(0, E.getState().load - 10);
          maybePulseCheck();
        });
      }
    } else {
      maybePulseCheck();
    }
  }

  // ==================== 手腕火焰共鳴疏導小遊戲 ====================
  function openPurifyMinigame(guideId, onDone) {
    const guide = window.DH_LEAD_MAP[guideId];
    A.playBgm('purify');
    $('#purify-sprite').src = spriteSrc(guideId, 'soft');
    $('#purify-title').textContent = '與 ' + guide.name + ' 進行手腕共鳴';
    $('#purify-whisper').textContent = guide.purifyWhisper || '「跟著我的呼吸，把負荷交給我……」';
    $('#purify-progress').textContent = '進度：0 / 3';
    $('#purify-score').textContent = '額外降負荷：-0';
    $('#btn-finish-purify').classList.add('hidden');
    $('#btn-auto-purify').classList.remove('hidden');
    $('#btn-sync-tap').disabled = false;

    let step = 0;
    let bonus = 0;
    let scale = 1.0;
    let dir = -1;
    let rafId = null;

    const pulseEl = $('#ring-pulse');
    function tick() {
      scale += dir * 0.016;
      if (scale <= 0.48) { scale = 0.48; dir = 1; }
      if (scale >= 1.05) { scale = 1.05; dir = -1; }
      pulseEl.style.transform = 'scale(' + scale.toFixed(3) + ')';
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    function finish(finalBonus) {
      cancelAnimationFrame(rafId);
      $('#btn-sync-tap').disabled = true;
      $('#btn-auto-purify').classList.add('hidden');
      $('#btn-finish-purify').classList.remove('hidden');
      $('#purify-sprite').src = spriteSrc(guideId, 'blush');
      $('#purify-progress').textContent = '共鳴完成！';
      $('#purify-score').textContent = '額外降負荷：-' + finalBonus;
      purifyState = { finalBonus, onDone };
    }

    $('#btn-sync-tap').onclick = () => {
      A.sfx('flame');
      step += 1;
      const dist = Math.abs(scale - 0.58);
      const gain = dist < 0.10 ? 10 : dist < 0.22 ? 6 : 4;
      bonus += gain;
      $('#purify-sprite').src = spriteSrc(guideId, dist < 0.12 ? 'blush' : 'soft');
      $('#purify-progress').textContent = '進度：' + step + ' / 3' + (dist < 0.10 ? '（完美共鳴！）' : '');
      $('#purify-score').textContent = '額外降負荷：-' + bonus;
      if (step >= 3) finish(bonus);
    };

    $('#btn-auto-purify').onclick = () => {
      A.sfx('flame');
      finish(18);
    };

    $('#btn-finish-purify').onclick = () => {
      A.playBgm('main');
      closeModal('purify-modal');
      if (purifyState && purifyState.onDone) purifyState.onDone(purifyState.finalBonus);
    };

    openModal('purify-modal');
  }

  // ==================== 視覺小說劇情彈窗 ====================
  function playStory(pages, opts = {}, onDone = null) {
    storyQueue = [...pages];
    storyDoneCb = onDone;

    const banner = $('#story-banner');
    if (opts.banner) {
      banner.textContent = opts.banner;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
    $('#story-reward-bar').textContent = opts.rewardBar || '';

    openModal('story-modal');
    showNextStoryPage();
  }

  function showNextStoryPage() {
    if (!storyQueue.length) {
      closeModal('story-modal');
      if (storyDoneCb) { const cb = storyDoneCb; storyDoneCb = null; cb(); }
      return;
    }
    const p = storyQueue.shift();
    const cgEl = $('#story-cg');
    if (p.cg) {
      cgEl.src = 'assets/cg/' + p.cg;
      cgEl.classList.remove('hidden');
      E.unlockCg(p.cg);
    } else {
      cgEl.classList.add('hidden');
    }

    const spL = $('#story-sp-left');
    const spR = $('#story-sp-right');
    if (p.lead && (!p.cg || !p.isColorAwakening)) {
      spL.src = spriteSrc(p.lead, p.expr || 'base');
      spL.classList.remove('hidden');
    } else {
      spL.classList.add('hidden');
    }

    if (p.lead2) {
      spR.src = spriteSrc(p.lead2, p.expr2 || 'base');
      spR.classList.remove('hidden');
    } else {
      spR.classList.add('hidden');
    }

    const spkEl = $('#story-speaker');
    const leadObj = p.lead ? window.DH_LEAD_MAP[p.lead] : null;
    spkEl.textContent = p.speaker || (leadObj ? leadObj.name : '旁白');
    const st = E.getState();
    if (leadObj && st && st.leads[leadObj.id]?.lover) {
      spkEl.style.background = leadObj.colorHex;
      spkEl.style.color = (leadObj.id === 'silas' || leadObj.id === 'theo' || leadObj.id === 'kael') ? '#141216' : '#fff';
    } else {
      spkEl.style.background = '';
      spkEl.style.color = '';
    }

    $('#story-text').textContent = p.text;

    const chBox = $('#story-choices');
    const nextBtn = $('#btn-story-next');
    if (p.choices && p.choices.length) {
      chBox.innerHTML = '';
      p.choices.forEach(ch => {
        const b = document.createElement('button');
        b.className = 'story-choice-btn';
        b.textContent = '▸ ' + ch.label;
        b.onclick = () => {
          A.sfx('click');
          chBox.classList.add('hidden');
          closeModal('story-modal');
          ch.onPick();
        };
        chBox.appendChild(b);
      });
      chBox.classList.remove('hidden');
      nextBtn.classList.add('hidden');
    } else {
      chBox.classList.add('hidden');
      nextBtn.classList.remove('hidden');
    }
  }

  // ==================== 燈屋長桌互動、送禮與十七色覺醒環 ====================
  function openLongTable() {
    renderColorRing();
    renderTableRoster();
    renderTableLead(selectedTableLead);
    openModal('table-modal');
  }

  function renderColorRing() {
    const st = E.getState();
    const svg = $('#color-ring-svg');
    const cx = 60, cy = 60, r = 46;
    let html = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2" />';
    let lit = 0;
    window.DH_LEADS.forEach((l, i) => {
      const ang = (i / 17) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      const isLover = st.leads[l.id]?.lover;
      if (isLover) lit++;
      const fill = isLover ? l.colorHex : '#322d36';
      const stroke = isLover ? '#ffffff' : 'rgba(255,255,255,0.2)';
      html += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (isLover ? 5.5 : 4) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"><title>' + l.name + '（' + l.colorName + '）</title></circle>';
    });
    html += '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#c8322b" opacity="0.9" />';
    svg.innerHTML = html;
    $('#ring-count-lbl').textContent = lit + ' / 17';
  }

  function renderTableRoster() {
    const st = E.getState();
    const wrap = $('#table-roster');
    wrap.innerHTML = '';
    window.DH_LEADS.forEach(l => {
      const ls = st.leads[l.id];
      const btn = document.createElement('button');
      btn.className = 'roster-btn' + (selectedTableLead === l.id ? ' active' : '') + (!ls.unlocked ? ' locked' : '');
      const dotColor = ls.lover ? l.colorHex : (ls.unlocked ? '#888' : '#333');
      btn.innerHTML = '<span>' + (ls.unlocked ? l.name : '？？？') + '</span><span class="r-dot" style="background:' + dotColor + '"></span>';
      btn.onclick = () => {
        if (!ls.unlocked) {
          const dist = window.DH_DISTRICTS.find(d => d.id === l.district);
          showToast('尚未解鎖此男角——可前往【' + (dist ? dist.name : '王城各區') + '】探索邂逅！');
          return;
        }
        A.sfx('click');
        selectedTableLead = l.id;
        renderTableRoster();
        renderTableLead(l.id);
      };
      wrap.appendChild(btn);
    });
  }

  function renderTableLead(leadId) {
    const st = E.getState();
    const l = window.DH_LEAD_MAP[leadId];
    const ls = st.leads[leadId];
    if (!l || !ls) return;

    $('#table-sprite').src = spriteSrc(l.id, ls.lover ? 'smile' : 'base');
    $('#table-lead-name').textContent = l.name + '・' + l.title;
    $('#table-lead-role').textContent = l.role === 'guide' ? '嚮導（可疏導）' : '哨兵（不可疏導）';

    const colBadge = $('#table-lead-color');
    if (ls.lover) {
      colBadge.textContent = '✦ 已覺醒・' + l.colorName;
      colBadge.style.background = l.colorHex;
      colBadge.style.color = (l.id === 'silas' || l.id === 'theo' || l.id === 'kael') ? '#141216' : '#fff';
    } else if (l.id === 'arno' && !st.flags.a1_arno_truth) {
      colBadge.textContent = '🔒 需先揭開檔案室真相';
      colBadge.style.background = '';
      colBadge.style.color = '#ffaba5';
    } else {
      colBadge.textContent = '♥ 好感 ' + ls.affinity + ' / 60（戀人解鎖色）';
      colBadge.style.background = '';
      colBadge.style.color = '';
    }

    $('#table-lead-bio').textContent = l.bio;
    $('#table-lead-stats').innerHTML = Object.entries(l.stats)
      .map(([k, v]) => '<span>' + STAT_LABELS[k] + ' <b>' + v + '</b></span>').join('');

    $('#table-chat-bubble').textContent = l.chats[0].text;
    const chatWrap = $('#table-chat-btns');
    chatWrap.innerHTML = '';
    l.chats.forEach(c => {
      const b = document.createElement('button');
      b.className = 'chat-topic-btn';
      b.textContent = c.label;
      b.onclick = () => {
        A.sfx('click');
        $('#table-sprite').src = spriteSrc(l.id, c.expr);
        $('#table-chat-bubble').textContent = c.text;
      };
      chatWrap.appendChild(b);
    });

    const giftWrap = $('#table-gift-btns');
    giftWrap.innerHTML = '';
    const uniqueItems = [...new Set(st.items)];
    if (!uniqueItems.length) {
      giftWrap.innerHTML = '<span class="small-hint">目前手牌沒有禮物道具</span>';
    } else {
      uniqueItems.forEach(itId => {
        const it = window.DH_ITEMS[itId];
        const b = document.createElement('button');
        b.className = 'chat-topic-btn';
        b.dataset.giftId = itId;
        b.textContent = it.icon + it.name;
        b.onclick = () => {
          A.sfx('flame');
          const res = E.giveGift(l.id, itId);
          if (!res) return;
          $('#table-sprite').src = spriteSrc(l.id, res.reaction.expr || 'smile');
          $('#table-chat-bubble').textContent = res.reaction.text + '（好感 +' + res.gain + (res.isFav ? '・最愛！' : '') + '）';
          if (res.secretDropped) showToast('🗝 意外獲得秘密牌：' + res.secretDropped.name + '！');
          if (res.awakened) {
            A.sfx('color');
            showToast('🎨 專屬色覺醒！與' + l.name + '成為戀人，世界染上【' + l.colorName + '】！');
          }
          renderColorRing();
          renderTableRoster();
          renderTableLead(l.id);
          renderAll();
        };
        giftWrap.appendChild(b);
      });
    }
  }

  // ==================== CG 畫廊 ====================
  let galCat = 'all';
  function openGallery() {
    renderGallery();
    openModal('gallery-modal');
  }

  function renderGallery() {
    const unlocked = new Set(E.loadGalleryUnlocks());
    const previewAll = $('#gal-preview-all').checked;
    $('#gal-count').textContent = '(' + unlocked.size + ' / ' + window.DH_CG_GALLERY.length + ')';

    const grid = $('#gal-grid');
    grid.innerHTML = '';
    window.DH_CG_GALLERY.forEach(item => {
      if (galCat !== 'all' && item.cat !== galCat) return;
      const isOpen = previewAll || unlocked.has(item.id);
      const card = document.createElement('div');
      card.className = 'gal-item' + (isOpen ? '' : ' locked');
      card.innerHTML = '<img src="' + item.src + '" alt="' + item.title + '" loading="lazy" /><div class="gal-cap">' + (isOpen ? item.title : '？？？尚未解鎖') + '</div>';
      card.onclick = () => {
        if (!isOpen) { showToast('尚未解鎖此 CG（可勾選右上角「鑑賞模式」預覽）'); return; }
        A.sfx('click');
        $('#lightbox-img').src = item.src;
        $('#lightbox-cap').textContent = item.title;
        openModal('lightbox-modal');
      };
      grid.appendChild(card);
    });
  }

  // ==================== 存檔與讀檔 ====================
  function openSaveModal() {
    const wrap = $('#save-slots');
    wrap.innerHTML = '';
    const metas = E.getSlotsMeta();
    metas.forEach((m, idx) => {
      const slot = idx + 1;
      const row = document.createElement('div');
      row.className = 'save-row';
      row.innerHTML =
        '<div><b>欄位 ' + slot + '</b><div class="small-hint">' + (m ? '第 ' + m.day + ' 日・' + m.lovers + '/17色・' + m.savedAt : '（空白存檔槽）') + '</div></div>' +
        '<div style="display:flex;gap:6px;">' +
          '<button class="btn-crimson" data-save="' + slot + '">儲存</button>' +
          '<button class="btn-outline" data-load="' + slot + '" ' + (m ? '' : 'disabled') + '>讀取</button>' +
        '</div>';
      wrap.appendChild(row);
    });
    wrap.querySelectorAll('[data-save]').forEach(b => {
      b.onclick = () => { A.sfx('click'); E.saveSlot(Number(b.dataset.save)); showToast('已儲存至欄位 ' + b.dataset.save); openSaveModal(); };
    });
    wrap.querySelectorAll('[data-load]').forEach(b => {
      b.onclick = () => {
        if (E.loadSlot(Number(b.dataset.load))) {
          A.sfx('flame'); closeModal('save-modal'); renderAll(); showToast('已讀取欄位 ' + b.dataset.load);
        }
      };
    });
    openModal('save-modal');
  }

  // ==================== 結束今日 & 深夜敲門 & 停電之夜 ====================
  function handleEndDay() {
    A.sfx('click');
    const res = E.endDay();
    if (res.ending) {
      renderAll();
      showEnding(res.ending);
      return;
    }
    if (res.blackout) {
      A.sfx('alert');
      showToast('🌑 停電之夜降臨！地圖上出現了停電限定高張力事件！');
    }
    if (res.midnightKnock) {
      const mk = res.midnightKnock;
      A.sfx('knock');
      const openData = mk.tmpl.kind === 'duo'
        ? mk.tmpl.openText(mk.lead1, mk.lead2)
        : mk.tmpl.openText(mk.lead1);

      playStory([
        { speaker: '深夜', text: mk.tmpl.intro },
        {
          lead: openData.lead, lead2: openData.lead2, expr: openData.expr, expr2: openData.expr2,
          speaker: mk.lead2 ? (mk.lead1.name + ' ＆ ' + mk.lead2.name) : mk.lead1.name,
          text: openData.text,
          choices: mk.tmpl.choices.map((ch, idx) => ({
            label: ch.label,
            onPick: () => {
              const out = E.applyKnockChoice(mk, idx);
              A.sfx('heartbeat');
              playStory([{
                lead: openData.lead, lead2: openData.lead2, expr: 'blush', expr2: openData.lead2 ? 'blush' : null,
                speaker: mk.lead2 ? (mk.lead1.name + ' ＆ ' + mk.lead2.name) : mk.lead1.name,
                text: out.replyText,
              }], {
                banner: mk.tmpl.title,
                rewardBar: out.secDrop ? '🗝 獲得秘密牌：' + out.secDrop.name : '💓 深夜心意升溫'
              }, () => renderAll());
            }
          }))
        }
      ], { banner: mk.tmpl.title });
    } else {
      renderAll();
    }
  }

  // ==================== 多重結局 ====================
  function showEnding(kind) {
    A.playBgm('ending');
    const lovers = E.getLovers();
    const selBox = $('#end-selector');
    selBox.innerHTML = '';
    selBox.classList.add('hidden');

    if (kind === 'burnout') {
      $('#end-badge').textContent = '壞結局・過載';
      $('#end-title').textContent = '《燃盡之終》';
      $('#end-cg').src = 'assets/cg/cg_end_burnout.webp';
      $('#end-body').textContent = '妳的精神負荷突破了最後一道防線。手腕上的火焰刺青燒得刺眼，在意識沉入無聲的黑暗前，妳想著——至少大家明天還能醒在安穩的日常裡吧。「啊，終於呀……太好了。」';
    } else if (kind === 'fate_fail') {
      $('#end-badge').textContent = '壞結局・熄燈';
      $('#end-title').textContent = '《七日熄燈之夜》';
      $('#end-cg').src = 'assets/cg/cg_end_no_hand.webp';
      $('#end-body').textContent = '七日期限已到，桌上的命運牌未能粉碎。燈屋的紅燈在海風中輕輕搖曳了最後一下，隨即徹底熄滅。';
    } else {
      const showRainbow = () => {
        $('#end-badge').textContent = '真結局・多人共處';
        $('#end-title').textContent = '《長桌與十七種顏色》';
        $('#end-cg').src = 'assets/cg/cg_end_multi_full.webp';
        E.unlockCg('cg_end_multi_full.webp');
        const names = lovers.length ? lovers.map(l => l.name + '（' + l.colorName + '）').join('、') : '燈屋的夥伴們';
        $('#end-body').textContent = '四十九日的守夜終於迎來晨光。妳不再是一個人默默準備好死在戰場上的孤燈——長桌邊坐滿了牽掛著妳的男人們（已點亮 ' + lovers.length + '/17 色：' + names + '）。從此以後，這座黑白之城染上了專屬於妳與他們的繽紛色彩。';
      };
      const showSolo = (lead) => {
        $('#end-badge').textContent = '戀人結局・' + lead.colorName;
        $('#end-title').textContent = '《與' + lead.name + '的' + lead.colorName + '色晨光》';
        $('#end-cg').src = 'assets/cg/' + lead.kissCg;
        $('#end-body').textContent = lead.epilogue;
      };

      if (lovers.length >= 1) {
        selBox.classList.remove('hidden');
        const rb = document.createElement('button');
        rb.className = 'chat-topic-btn';
        rb.textContent = '🌈 多人長桌結局';
        rb.onclick = showRainbow;
        selBox.appendChild(rb);
        lovers.forEach(l => {
          const b = document.createElement('button');
          b.className = 'chat-topic-btn';
          b.textContent = '♥ ' + l.name;
          b.style.borderColor = l.colorHex;
          b.onclick = () => showSolo(l);
          selBox.appendChild(b);
        });
        if (lovers.length === 1) showSolo(lovers[0]);
        else showRainbow();
      } else {
        showRainbow();
      }
    }
    openModal('ending-modal');
  }

  function showInfo(title, html) {
    $('#info-title').textContent = title;
    $('#info-body').innerHTML = html;
    openModal('info-modal');
  }

  function startNewGameFlow() {
    E.newGame();
    A.playBgm('main');
    $('#title-screen').classList.add('hidden');
    $('#game-screen').classList.remove('hidden');
    renderAll();
    playStory(window.DH_PROLOGUE, { banner: '序章・未眠之燈' }, () => {
      E.getState().flags.prologueDone = true;
      E.autoSave();
      renderAll();
      showToast('點選地圖上的 🔥消卡 圖釘，開始妳的第一場點燈佈局！');
    });
  }

  function init() {
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    $('#btn-dismiss-portrait').onclick = () => {
      sessionStorage.setItem('dh_portrait_dismissed', '1');
      $('#portrait-banner').classList.add('hidden');
    };

    if (E.hasAutoSave()) $('#btn-continue').classList.remove('hidden');

    $('#btn-new-game').onclick = () => { A.sfx('flame'); startNewGameFlow(); };
    $('#btn-continue').onclick = () => {
      if (E.loadSlot('auto')) {
        A.sfx('click'); A.playBgm('main');
        $('#title-screen').classList.add('hidden');
        $('#game-screen').classList.remove('hidden');
        renderAll();
      }
    };
    $('#btn-title-gallery').onclick = () => { A.sfx('click'); openGallery(); };
    $('#btn-title-help').onclick = () => {
      A.sfx('click');
      showInfo('《燈火未眠・點燈卡牌版》玩法說明',
        '<p><b>1. 七日命運牌：</b>每 7 天必須粉碎 1 張命運牌（【守夜】【疏導】【修羅場】【沉淪】），49 天內破滿 7 張牌或撐到終局即可迎來結局。</p>' +
        '<p><b>2. 嚮導與哨兵鐵則：</b>唯有<b>【嚮導】</b>能替亞思進行手腕火焰共鳴疏導、降低精神負荷；哨兵可並肩作戰、約會與相愛，但無法降負荷。</p>' +
        '<p><b>3. 燃燈加注博弈：</b>擲骰檢定若差一點，可選擇「🔥燃燒負荷加骰」以負荷換取額外 2 顆骰子！</p>' +
        '<p><b>4. 十七種專屬色：</b>原本黑白紅的世界裡，每與一位男角成為戀人，他獨一無二的顏色便會永遠綻放在卡面與十七色覺醒環上。全體 17 位男角皆可攻略，支援單人與多人修羅場！</p>'
      );
    };

    $('#hud-fate-btn').onclick = $('#fate-float').onclick = () => {
      const f = window.DH_FATE_CARDS[E.getState().fate.type];
      showInfo('當前命運牌：' + f.name, '<p>' + f.desc + '</p><p>剩餘天數：<b>' + E.getState().fate.daysLeft + ' 日</b>｜累計粉碎：<b>' + E.getState().fate.brokenCount + ' / 7</b></p>');
    };
    $('#btn-longtable').onclick = () => { A.sfx('click'); openLongTable(); };
    $('#btn-gallery').onclick = () => { A.sfx('click'); openGallery(); };
    $('#btn-save').onclick = () => { A.sfx('click'); openSaveModal(); };
    $('#btn-audio').onclick = () => {
      const m = A.toggleMute();
      $('#btn-audio').textContent = m ? '🔇' : '🔊';
    };
    $('#btn-end-day').onclick = handleEndDay;

    $$('.filter-pill').forEach(b => {
      b.onclick = () => {
        A.sfx('click');
        handFilter = b.dataset.filter;
        $$('.filter-pill').forEach(x => x.classList.toggle('active', x === b));
        renderHandTray();
      };
    });

    $('#btn-roll-dice').onclick = doDiceRoll;
    $('#btn-lamp-burn').onclick = doLampBurn;
    $('#btn-commit-event').onclick = commitCurrentEvent;
    $('#btn-story-next').onclick = () => { A.sfx('click'); showNextStoryPage(); };

    $$('.gal-tab').forEach(t => {
      t.onclick = () => {
        A.sfx('click');
        galCat = t.dataset.cat;
        $$('.gal-tab').forEach(x => x.classList.toggle('active', x === t));
        renderGallery();
      };
    });
    $('#gal-preview-all').onchange = renderGallery;

    $('#btn-end-restart').onclick = () => { closeModal('ending-modal'); startNewGameFlow(); };
    $('#btn-end-gallery').onclick = () => { closeModal('ending-modal'); openGallery(); };

    $$('[data-close]').forEach(b => {
      b.onclick = () => { A.sfx('click'); closeModal(b.dataset.close); };
    });
  }

  window.DH_UI = { renderAll, openLongTable, openGallery, showEnding };

  document.addEventListener('DOMContentLoaded', init);
})();
