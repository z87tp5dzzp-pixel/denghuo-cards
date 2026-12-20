// 《燈火未眠・點燈卡牌版》劇本、事件、命運牌、道具、秘密牌、深夜敲門、停電之夜與 CG 目錄
window.DH_DISTRICTS = [
  { id: 'lamphouse',  name: '燈屋大廳',   x: 45, y: 39, icon: '🏮', desc: '爐火永不熄滅的歸處，長桌與二樓練習室所在。' },
  { id: 'guiding',    name: '疏導室',     x: 55, y: 24, icon: '🕯', desc: '高塔之上的靜室與研究部檔案室，僅嚮導可進行疏導。' },
  { id: 'seawall',    name: '海堤高牆',   x: 73, y: 50, icon: '🌊', desc: '面向黑海的防線，哨兵們日夜巡邏守望日常。' },
  { id: 'south_alley',name: '南巷',       x: 24, y: 56, icon: '🍷', desc: '燈火微醺的市井巷弄、香料舖與舊港酒吧。' },
  { id: 'clinic',     name: '城南診所',   x: 42, y: 80, icon: '🌿', desc: '瀰漫草藥味的靜謐診所，艾利歐的據點。' },
  { id: 'greenhouse', name: '溫室花房',   x: 68, y: 77, icon: '🥀', desc: '玻璃穹頂下的四季花房，鄰近沉靜的士兵墓園。' },
  { id: 'outskirts',  name: '城外與暗巷', x: 78, y: 24, icon: '🔥', desc: '迷霧籠罩的牆外舊燈塔與地下機關工坊。' },
];

window.DH_FATE_CARDS = {
  vigil: {
    id: 'vigil', name: '【守夜】', sub: '高危守護・燃燈巡防',
    art: 'assets/cards/card_vigil.webp',
    desc: '七日內必須完成一場高危守夜或巡防任務以粉碎此牌。若讓負荷過高，留意身旁男角的強行介入。',
    color: '#c8322b',
    badge: '守夜'
  },
  purify: {
    id: 'purify', name: '【疏導】', sub: '手腕共鳴・嚮導專屬',
    art: 'assets/cards/card_purify.webp',
    desc: '七日內必須與一位【嚮導】完成手腕火焰共鳴疏導以粉碎此牌。哨兵無法進行疏導。',
    color: '#d95b5b',
    badge: '疏導'
  },
  jealousy: {
    id: 'jealousy', name: '【修羅場】', sub: '雙人拉扯・醋意升溫',
    art: 'assets/cards/card_jealousy.webp',
    desc: '七日內必須同時指派【兩位男角】進入同一場事件，在暗流湧動的吃醋與試探中粉碎此牌。',
    color: '#b8325a',
    badge: '修羅場'
  },
  indulge: {
    id: 'indulge', name: '【沉淪】', sub: '失控之夜・親密越界',
    art: 'assets/cards/card_indulge.webp',
    desc: '七日內必須與心動的男角（單人或雙人皆可）共度打破克制的親密之夜，粉碎此牌並點亮專屬色。',
    color: '#9e1c34',
    badge: '沉淪'
  },
};

window.DH_ITEMS = {
  warm_milk: { id: 'warm_milk', name: '熱牛奶',   icon: '🥛', bonusStat: 'guide',   diceBonus: 1, desc: '溫熱安神，檢定 +1 骰；送給洛恩、亞諾、澤恩格外合心意。' },
  ointment:  { id: 'ointment',  name: '南巷藥膏', icon: '🧴', bonusStat: 'guard',   diceBonus: 1, desc: '清涼止痛，檢定 +1 骰並降少許不適；艾利歐、索爾喜愛。' },
  matches:   { id: 'matches',   name: '火柴盒',   icon: '🔥', bonusStat: 'insight', diceBonus: 2, desc: '微弱火光驅散暗影，檢定 +2 骰；奧瑞恩、塞拉斯、卡西恩喜愛。' },
  vinyl:     { id: 'vinyl',     name: '舊唱片',   icon: '💿', bonusStat: 'charm',   diceBonus: 2, desc: '留聲機的慢板圓舞曲，檢定 +2 骰；塞西爾、諾亞、雷納喜愛。' },
  bandage:   { id: 'bandage',   name: '繃帶',     icon: '🩹', bonusStat: 'combat',  diceBonus: 1, desc: '乾淨的醫用紗布，檢定 +1 骰；凱爾、維克斯喜愛。' },
  cookies:   { id: 'cookies',   name: '手工餅乾', icon: '🍪', bonusStat: 'charm',   diceBonus: 1, desc: '剛出爐的焦糖甜香，檢定 +1 骰；利奧、伊凡喜愛。' },
  spice:     { id: 'spice',     name: '香料瓶',   icon: '🫙', bonusStat: 'guide',   diceBonus: 2, desc: '柑橘與白茶安神香，檢定 +2 骰；艾許、希歐喜愛。' },
};

// 隱藏秘密事件牌（驚喜掉落，放入手牌可直接在事件中使用或點選觸發隱藏劇情！）
window.DH_SECRETS = {
  secret_spare_key: {
    id: 'secret_spare_key', name: '秘密・熄燈後的備用鑰匙', icon: '🗝',
    desc: '不知是誰悄悄塞進妳大衣口袋的黃銅鑰匙。點擊「使用」可立刻開啟隱藏的熄燈密會。',
    cg: 'cg_t400_lightsout_flame.webp',
    effect: { affinityAll: 6, guard: 5, loadDelta: -8 },
    story: [
      { speaker: '旁白', text: '熄燈鐘響過半小時，妳拿著這把微溫的黃銅鑰匙，推開了燈屋二樓盡頭那扇平常上鎖的露台門。' },
      { speaker: '旁白', text: '露台欄杆上掛著一盞紅芯小燈，旁邊放著一張沒有署名的字條：「如果今晚睡不著，就來吹吹風。不用當英雄，只要當亞思。」' },
      { speaker: '亞思', text: '指腹摩挲著右手腕內側那朵微微發燙的火焰刺青，妳靠在欄杆邊看著整座城裡零星亮著的窗火——那些還在熟睡的日常，真好。' },
    ]
  },
  secret_red_seal: {
    id: 'secret_red_seal', name: '秘密・檔案室的紅漆封條', icon: '📜',
    desc: '夾在舊紀錄裡的暗紅封條。點擊「使用」可解鎖關於手腕火焰刺青的深層記憶與真相線索。',
    cg: 'cg_t400_tattoo_touch.webp',
    effect: { setFlag: 'a1_arno_truth', unlockLead: 'arno', affinityTarget: 'arno', affinityVal: 18, supplies: 3 },
    story: [
      { speaker: '旁白', text: '妳撕開紅漆封條，泛黃的紙頁上記錄著十年前那場幾乎燒毀南巷的大火，以及那個在雪夜裡為妳點燃第一盞燈的名字——亞諾。' },
      { lead: 'arno', expr: 'serious', text: '「妳還是找到了……對不起，亞思。當年把火焰烙印轉移到妳手腕上以保住妳性命的人，是我。」' },
      { lead: 'arno', expr: 'soft', text: '「現在真相已經攤在妳面前了。如果妳還願意原諒我……以後的每一次疏導，我都想親手替妳分擔。」' },
    ]
  },
  secret_twin_glasses: {
    id: 'secret_twin_glasses', name: '秘密・雙人份的紅酒杯', icon: '🥂',
    desc: '兩只並排放在吧檯暗格的高腳杯。點擊「使用」立即觸發隱藏的雙男角醋意共處事件！',
    cg: 'cg_m1_03_two_lamps.webp',
    effect: { triggerTwinSurprise: true },
    story: [
      { speaker: '旁白', text: '妳剛把兩只高腳杯擺上燈屋長桌，門廊兩端幾乎同時響起了腳步聲——兩個顯然都以為今晚只有自己被邀請的男人，在燈光下撞個正著。' },
    ]
  },
  secret_seawall_ember: {
    id: 'secret_seawall_ember', name: '秘密・海堤下的舊火種', icon: '✨',
    desc: '一顆在海風裡依然溫熱的紅焰火種。點擊「使用」可瞬間安撫負荷並獲得大量物資與守護值。',
    cg: 'cg_p03d_tattoo_lamp.webp',
    effect: { loadDelta: -18, guard: 10, supplies: 4 },
    story: [
      { speaker: '旁白', text: '妳將舊火種貼近右手腕的火焰刺青，微弱卻穩定的暖意順著血脈蔓延開來，像整座海堤上所有未眠的燈火在齊聲回應妳。' },
      { speaker: '亞思', text: '「……還沒到熄滅的時候呢。」妳輕聲笑了笑，收緊外套走回燈火通明的街道。' },
    ]
  },
  secret_seventeen_lamps: {
    id: 'secret_seventeen_lamps', name: '秘密・長桌的祕密邀約', icon: '🏮',
    desc: '燈屋眾人偷偷寫下的聯名便條。點擊「使用」開啟溫暖又帶點醋意的多人長桌夜話！',
    cg: 'cg_x_main_lamphouse.webp',
    effect: { affinityAll: 10, guard: 8, loadDelta: -10 },
    story: [
      { speaker: '旁白', text: '推開燈屋大門時，長桌上整齊擺著十幾只熱氣騰騰的杯子與剛烤好的派。平時總在各處執勤的男主們難得擠在同一張桌邊，眼神卻全不約而同落在妳身上。' },
      { lead: 'rowan', expr: 'smile', text: '「今天不准談任務也不准談負荷，亞思——今晚妳只要坐在長桌主位，收下我們每個人的心意就好。」' },
      { lead: 'kael', expr: 'soft', text: '「……還有，下次再想一個人跑去海堤扛危險，長桌上這些人可都會一起攔著妳。」' },
    ]
  },
};

// 動態雙人化學反應（當兩位特定男角被同時派進修羅場／多人事件時觸發專屬彩蛋對話！）
window.DH_PAIR_CHEMISTRY = {
  'kael+rowan':   { title: '兩把椅子與一盞燈', lines: [
    { lead: 'kael', expr: 'serious', text: '「洛恩，她的手腕已經在發燙了，今晚她該留在燈屋休息，不是再陪你熬夜。」' },
    { lead: 'rowan', expr: 'smile', text: '「凱爾，能替她降負荷的可是嚮導——不過你要是想一起留下來守著她，我可以把廚房另一把椅子搬進來。」' }
  ]},
  'elio+rowan':   { title: '藥香與爐火', lines: [
    { lead: 'elio', expr: 'soft', text: '「洛恩的熱湯雖然有效，但亞思現在更需要我幫她擦藥與做深度疏導。」' },
    { lead: 'rowan', expr: 'blush', text: '「艾利歐，你靠她太近了……那這樣，一人牽她一隻手，誰也別搶？」' }
  ]},
  'cecil+noa':    { title: '規程與賭局', lines: [
    { lead: 'cecil', expr: 'serious', text: '「諾亞，把你那杯不合規程的烈酒拿遠點。今晚亞思的疏導由我接管。」' },
    { lead: 'noa', expr: 'smile', text: '「哎呀，規程官大人吃醋的樣子真稀奇——亞思，妳自己挑吧，想看他破戒，還是跟我兩個人一起瘋？」' }
  ]},
  'ash+leo':      { title: '金眸與暖陽', lines: [
    { lead: 'ash', expr: 'serious', text: '「利奧，你身上焦糖味太重了，蓋掉我留在她外套上的氣味了。」' },
    { lead: 'leo', expr: 'blush', text: '「什麼叫你留的氣味啦！亞思明明也拉著我的袖子啊——對吧亞思？」' }
  ]},
  'arno+orion':   { title: '星圖與舊檔', lines: [
    { lead: 'orion', expr: 'soft', text: '「星象顯示今晚亞思的靈魂很不安穩。亞諾，你我聯手的話，能讓她睡得最沉。」' },
    { lead: 'arno', expr: 'blush', text: '「……只要能讓她不再做噩夢，我願意把右邊的位置分你一半。」' }
  ]},
  'ash+theo':     { title: '氣味爭奪戰', lines: [
    { lead: 'theo', expr: 'smile', text: '「我剛在亞思手腕點了檸檬白茶香膏，艾許你別又湊過去聞得那麼近呀。」' },
    { lead: 'ash', expr: 'blush', text: '「誰叫她今天特別好聞……希歐，你調的這瓶，確實讓人想咬一口。」' }
  ]},
  'rainer+noa':   { title: '舞台與吧檯', lines: [
    { lead: 'rainer', expr: 'smile', text: '「這支夜半圓舞曲缺一位伴奏，諾亞，不如由你倒酒、由我領舞？」' },
    { lead: 'noa', expr: 'soft', text: '「行啊，不過跳完這支舞，亞思的唇可要輪到我來吻。」' }
  ]},
  'kael+vex':     { title: '牆內與牆外', lines: [
    { lead: 'vex', expr: 'smile', text: '「堂堂哨兵隊長，也怕我把人拐到牆外燈塔去嗎？」' },
    { lead: 'kael', expr: 'serious', text: '「你可以試試看。只要亞思還想守護這座城的日常，我就絕不會把她讓給你。」' }
  ]},
  'cassian+rowan':{ title: '鎖與爐火', lines: [
    { lead: 'cassian', expr: 'soft', text: '「門我已經從裡面鎖好了。今晚不會有任何緊急通報打斷我們。」' },
    { lead: 'rowan', expr: 'blush', text: '「卡西恩，你這招也太犯規了……亞思，妳臉都紅了，先喝口溫水吧。」' }
  ]},
  'elio+sol':     { title: '草藥與花房', lines: [
    { lead: 'sol', expr: 'soft', text: '「溫室裡新開的夜來香很適合安眠，艾利歐，這株剪給亞思吧。」' },
    { lead: 'elio', expr: 'smile', text: '「謝謝索爾。不過待會兒替她按揉手腕的工作，還是交給身為醫生的我。」' }
  ]},
};

// 序章互動劇本
window.DH_PROLOGUE = [
  { cg: 'cg_x_main_lamphouse.webp', speaker: '旁白', text: '這座靠海的灰白高牆之城裡，整個世界在妳眼裡幾乎只剩下黑、白，以及唯獨不肯熄滅的紅。' },
  { cg: 'cg_p02_tattoo.webp', speaker: '旁白', text: '紅色的提燈、紅色的爐火——還有妳右手腕內側那朵總是微微發燙的火焰刺青。' },
  { cg: 'cg_p03b_dawn_wall.webp', speaker: '亞思', text: '妳是哨兵亞思・卡菲希爾。妳並不抽象地熱愛「活著」，妳只是喜歡這座城裡那些在日常裡笑著的人們，所以想替他們守住那個日常。' },
  { cg: 'cg_p03d_tattoo_lamp.webp', speaker: '亞思', text: '只是每當精神負荷逼近極限，心底那根繃得太緊的弦總會悄悄低語——如果哪天確定自己能死在戰場上護住他們，大概會輕輕鬆一口氣吧。「啊，終於呀……太好了。」' },
  { cg: 'cg_t400_wrist_flame_morning.webp', lead: 'rowan', expr: 'serious', text: '「亞思，妳又在盯著右手腕發呆了。」洛恩按住妳冰涼的手背，桌面上不知何時靜靜浮現了一張帶著紅焰邊紋的命運牌。' },
  { cg: 'cg_t400_wrist_flame_morning.webp', lead: 'kael', expr: 'base', text: '「每隔七日，燈火就會降下一張必須完成的命運牌——【守夜】、【疏導】、【修羅場】或【沉淪】。四十九天之內，別讓燈熄滅，也別一個人把命燒乾。」' },
  { cg: 'cg_t400_wrist_flame_morning.webp', speaker: '提示', text: '記住這座城的鐵則：只有【嚮導】能透過手腕共鳴替妳疏導、降低精神負荷；而當妳與某位男角真正成為戀人時，他獨一無二的【專屬顏色】將永遠染進妳的黑白世界。' },
];

// 核心事件庫（涵蓋七大區域、四種命運牌、11位可解鎖男角、亞諾真相線、12+多人修羅場與分支試探）
window.DH_EVENTS = [
  // === 1. 【守夜】系列 ===
  {
    id: 'ev_seawall_patrol', title: '海堤高牆・黑霧巡夜', district: 'seawall',
    fateMatch: 'vigil', stat: 'combat', difficulty: 3, duration: 2,
    tag: '守夜', slots: ['yasi', 'lead1', 'fate', 'item'],
    desc: '海霧帶著異動迫近高牆。派哨兵或夥伴並肩守夜，護住牆內沉睡的街燈。可投入【守夜】牌粉碎。',
    pulseCheck: {
      prompt: '趁換氣的空檔，妳感覺到身旁夥伴的手指擦過妳發燙的右腕……',
      choices: [
        { label: '握緊他的手，讓他聽見妳的心跳', bonus: { aff: 10, load: -4 }, reply: '他明顯一怔，反手將妳冰涼的指尖徹底裹進掌心，低聲道：「別放開，我在。」' },
        { label: '笑著說「若今晚倒在這裡也算值了」', bonus: { aff: 8, guard: 6, secretChance: 'secret_seawall_ember' }, reply: '他的眼神瞬間沉了下來，猛地把妳拉向身後：「不准說這種話——妳想都別想一個人留在這裡。」' },
      ]
    },
    success: { guard: 12, supplies: 2, load: 8, aff: 12, cg: 'cg_p03b_dawn_wall.webp', text: '紅燈在狂風中屹立不滅。你們聯手擊退霧中異響，黎明前的街區安然無恙，只是妳的負荷又沉了幾分。' },
    fail:    { guard: -4, supplies: 1, load: 14, aff: 6, text: '黑霧比預想更猛烈，妳硬撐著擋下衝擊，右腕的火焰刺青灼痛不止。' }
  },
  {
    id: 'ev_night_watch_alley', title: '南巷守夜・巡查異響', district: 'south_alley',
    fateMatch: 'vigil', stat: 'guard', difficulty: 3, duration: 2,
    tag: '守夜', slots: ['yasi', 'lead1', 'fate', 'item'],
    desc: '南巷深處傳來不安的騷動。為了讓麵包店與民宅明天照常開門，妳決定親自去守住這條街。',
    pulseCheck: {
      prompt: '巷尾的燈籠忽明忽滅，他替妳撥開肩上的灰塵，呼吸近在咫尺……',
      choices: [
        { label: '試探他的脈搏：「你緊張了？」', bonus: { aff: 10, supplies: 2 }, reply: '他耳根微微發熱，卻沒躲開妳的指尖：「緊張的不是異響，是妳總往前衝。」' },
        { label: '邀他並肩走完最後一段長巷', bonus: { aff: 8, guard: 8 }, reply: '兩人並肩走過安靜的紅燈籠下，彷彿這座城裡真的沒有明天要打的仗。' },
      ]
    },
    success: { guard: 14, supplies: 3, load: 6, aff: 12, cg: 'cg_t400_south_alley_tattoo.webp', text: '異動被悄無聲息地平息。巷口老奶奶隔著窗向你們道謝——這就是妳想守護的日常。' },
    fail:    { guard: -2, supplies: 1, load: 12, aff: 6, text: '雖然趕跑了暗影，但妳為了護住路人耗盡了精神力，指尖微微發抖。' }
  },
  {
    id: 'ev_outskirts_beacon', title: '城外舊燈塔・孤焰點燃', district: 'outskirts',
    fateMatch: 'vigil', stat: 'combat', difficulty: 4, duration: 3,
    tag: '守夜', slots: ['yasi', 'lead1', 'fate', 'item'],
    unlocksLead: 'vex',
    desc: '牆外迷霧裡的舊燈塔閃爍著不尋常的紅光。前往查探，或許能遇見盤踞牆外的危險哨兵「維克斯」。',
    success: { guard: 15, supplies: 3, load: 10, aff: 14, cg: 'cg_p03d_tattoo_lamp.webp', text: '妳在舊燈塔下遇見了桀驁不馴的牆外哨兵維克斯。他盯著妳手腕上的紅焰冷笑一聲，卻在撤離時替妳清光了身後的威脅。' },
    fail:    { guard: 2, supplies: 1, load: 14, aff: 8, text: '迷霧裡險象環生，維克斯不情願地拉了妳一把，嘴裡吐槽著城裡的哨兵真不要命。' }
  },

  // === 2. 【疏導】系列（嚴格限定嚮導！） ===
  {
    id: 'ev_guiding_sanctum', title: '疏導室・手腕火焰共鳴', district: 'guiding',
    fateMatch: 'purify', stat: 'guide', difficulty: 2, duration: 2,
    guideOnly: true, triggerPurifyMinigame: true,
    tag: '疏導', slots: ['yasi', 'lead1', 'fate', 'item'],
    desc: '靜室點起微弱紅燭。【僅限指派嚮導】與妳進行手腕火焰共鳴，降低精神負荷並粉碎【疏導】牌！',
    success: { guard: 6, supplies: 1, load: -18, aff: 14, cg: 'cg_t400_tattoo_touch.webp', text: '他的掌心覆上妳發燙的右腕，精神觸絲如溫水漫過灼痛的邊緣，世界終於安靜下來。' },
    fail:    { guard: 2, supplies: 0, load: -8, aff: 8, text: '共鳴一度有些紊亂，但他依然溫柔地將妳抱進懷裡，替妳分攤了一部分焦躁。' }
  },
  {
    id: 'ev_clinic_therapy', title: '城南診所・草藥深層安撫', district: 'clinic',
    fateMatch: 'purify', stat: 'guide', difficulty: 2, duration: 2,
    guideOnly: true, triggerPurifyMinigame: true,
    tag: '疏導', slots: ['yasi', 'lead1', 'fate', 'item'],
    desc: '診所拉上遮光簾，瀰漫著清涼藥草香。【僅限指派嚮導】替妳撫平過載的精神圖景。',
    success: { guard: 5, supplies: 2, load: -20, aff: 14, cg: 'cg_t400_wrist_flame_morning.webp', text: '伴隨草藥香氣與嚮導低沉溫柔的安撫，緊繃的神經一寸寸放鬆，負荷大幅下降。' },
    fail:    { guard: 2, supplies: 1, load: -10, aff: 8, text: '妳的負荷比想像中頑固，但靠在他肩頭休息片刻後，呼吸終於平穩了些。' }
  },
  {
    id: 'ev_lamphouse_hearth_purify', title: '燈屋爐火・深夜私密疏導', district: 'lamphouse',
    fateMatch: 'purify', stat: 'guide', difficulty: 3, duration: 2,
    guideOnly: true, triggerPurifyMinigame: true,
    tag: '疏導', slots: ['yasi', 'lead1', 'fate', 'item'],
    desc: '眾人睡去後的燈屋長桌邊，爐火噼啪作響。【僅限指派嚮導】進行親密貼近的共鳴疏導。',
    pulseCheck: {
      prompt: '他的額頭抵著妳的額頭，呼吸交纏得太近，妳的指尖正停在他喉結下方……',
      choices: [
        { label: '輕輕按住他的脈搏，低聲叫他的名字', bonus: { aff: 12, load: -6, secretChance: 'secret_spare_key' }, reply: '他的脈搏猛地跳快了一拍，指尖收緊扣住妳的後腰：「亞思，別在疏導的時候這樣挑逗我……」' },
        { label: '卸下所有防備，安靜靠進他懷裡', bonus: { aff: 10, load: -10 }, reply: '他像捧著易碎的燈火般將妳圈緊，輕吻妳的髮頂：「好好睡吧，今晚我守著妳。」' },
      ]
    },
    success: { guard: 8, supplies: 1, load: -22, aff: 16, cg: 'cg_t400_lightsout_flame.webp', text: '爐火映紅了彼此的眼底。那場親密得幾乎越界的疏導，把妳從崩潰邊緣穩穩拉了回來。' },
    fail:    { guard: 3, supplies: 0, load: -10, aff: 10, text: '爐火搖曳間，他的呼吸也因妳而亂了節奏，最後只能緊緊抱著妳度過這段躁動。' }
  },

  // === 3. 【修羅場】多人拉扯系列（雙男角！） ===
  {
    id: 'ev_jealousy_longtable', title: '燈屋長桌・誰坐妳身旁', district: 'lamphouse',
    fateMatch: 'jealousy', stat: 'charm', difficulty: 3, duration: 2,
    requireTwoLeads: true,
    tag: '修羅場', slots: ['yasi', 'lead1', 'lead2', 'fate', 'item'],
    desc: '兩位男角同時端著熱茶與外套走向妳的座位！指派【兩位男角】入場，享受火花四濺的吃醋拉扯並粉碎【修羅場】牌！',
    pulseCheck: {
      prompt: '左右兩側同時伸來兩隻手——一個要幫妳披外套，一個要檢查妳發燙的手腕……',
      choices: [
        { label: '兩隻手都牽住：「今晚誰都不准走。」', bonus: { aff: 14, load: -4, secretChance: 'secret_twin_glasses' }, reply: '兩個人同時僵住半秒，對視一眼後眼底同時燃起不服輸的暗火，反而靠得更近了。' },
        { label: '故意湊近左邊的人耳語，看右邊吃醋', bonus: { aff: 12, guard: 6 }, reply: '右邊那位果然立刻扣住妳的手腕把妳拉回自己那側，醋意濃得整張長桌都聞得到。' },
      ]
    },
    success: { guard: 8, supplies: 2, load: 2, aff: 16, cg: 'cg_m1_03_two_lamps.webp', text: '燈影搖曳間，兩位男角各不相讓地替妳披衣、倒茶、牽手。這場甜蜜又危險的修羅場，讓兩人都對妳更加移不開眼。' },
    fail:    { guard: 4, supplies: 1, load: 6, aff: 10, text: '兩人差點為了誰送妳回房吵起來，最後妳只好各安撫一句，心口跳得飛快。' }
  },
  {
    id: 'ev_jealousy_bar', title: '南巷酒吧・霓虹下的爭寵', district: 'south_alley',
    fateMatch: 'jealousy', stat: 'charm', difficulty: 3, duration: 2,
    requireTwoLeads: true,
    tag: '修羅場', slots: ['yasi', 'lead1', 'lead2', 'fate', 'item'],
    desc: '微醺的舊港酒吧包廂裡，兩位男角不約而同找來接妳。派【兩位男角】同場，觸發暗潮湧動的雙人互動！',
    pulseCheck: {
      prompt: '酒意微薰，兩道炙熱的視線同時鎖定在妳微微泛紅的鎖骨與手腕上……',
      choices: [
        { label: '笑著把同一只酒杯遞給他們輪流喝', bonus: { aff: 15, secretChance: 'secret_twin_glasses' }, reply: '指尖在杯壁上相觸，沒有人退讓，空氣裡瞬間燒起幾乎失控的曖昧張力。' },
        { label: '靠在其中一人肩頭，伸手勾住另一人的領帶', bonus: { aff: 14, supplies: 2 }, reply: '「亞思，妳是在玩火嗎？」兩道低沉的聲音幾乎同時在耳邊響起。' },
      ]
    },
    success: { guard: 6, supplies: 3, load: 0, aff: 18, cg: 'cg_end_harem_table.webp', text: '酒吧打烊後，他們一左一右把妳護在中間送回燈屋。誰也不肯先鬆開牽著妳的那隻手。' },
    fail:    { guard: 3, supplies: 1, load: 5, aff: 10, text: '酒杯碰撞間醋意四溢，但兩人都默契地把所有溫柔留給了微醺的妳。' }
  },
  {
    id: 'ev_jealousy_greenhouse', title: '溫室夜雨・共撐一把傘', district: 'greenhouse',
    fateMatch: 'jealousy', stat: 'insight', difficulty: 3, duration: 2,
    requireTwoLeads: true,
    tag: '修羅場', slots: ['yasi', 'lead1', 'lead2', 'fate', 'item'],
    desc: '暴雨突至，玻璃溫室裡只剩一條乾燥的毛毯與兩位趕來接妳的男人。派【兩位男角】同處一室！',
    success: { guard: 8, supplies: 2, load: -4, aff: 16, cg: 'cg_t400_lightsout_flame.webp', text: '雨聲敲打著玻璃穹頂。他們一左一右替妳擦去髮梢的雨水，誰也不肯讓出離妳最近的那寸溫度。' },
    fail:    { guard: 4, supplies: 1, load: 4, aff: 10, text: '三個人擠在溫室長椅上躲雨，沉默裡全是壓抑不住的心跳與試探。' }
  },

  // === 4. 【沉淪】18禁親密破防與點亮專屬色系列 ===
  {
    id: 'ev_indulge_bedroom', title: '燈屋閣樓・熄燈後的越界', district: 'lamphouse',
    fateMatch: 'indulge', stat: 'charm', difficulty: 3, duration: 2,
    allowOptionalSecondLead: true, triggersRomance: true,
    tag: '沉淪', slots: ['yasi', 'lead1', 'lead2', 'fate', 'item'],
    desc: '房門反鎖，紅燭微晃。可派【單人】深入突破防線並點亮他的專屬顏色，或派【雙人】共度徹底失控的多人之夜！',
    pulseCheck: {
      prompt: '熄燈前的最後一秒，他（們）扣住妳發燙的手腕，在妳耳邊啞聲確認妳是不是清醒的……',
      choices: [
        { label: '主動仰起頭吻上去，把理智一起燒掉', bonus: { aff: 18, load: -6 }, reply: '那一瞬間，所有克制徹底崩塌。妳被緊緊按進滾燙的懷抱裡，世界開始染上濃烈的色彩。' },
        { label: '拉住他的衣領低語：「留下來，讓我記住活著的溫度。」', bonus: { aff: 20, guard: 6, secretChance: 'secret_seventeen_lamps' }, reply: '他的呼吸狠狠一滯，眼底翻湧著心疼與滾燙的佔有欲，將妳吻得幾乎喘不過氣。' },
      ]
    },
    success: { guard: 10, supplies: 1, load: -6, aff: 22, text: '紅燭燃盡，交疊的體溫與失控的呼吸填滿了整座閣樓。在彼此最赤裸的靠近裡，妳第一次真切地感覺到——明天似乎還值得睜開眼。' },
    fail:    { guard: 4, supplies: 0, load: 4, aff: 12, text: '雖然在最後關頭被一陣急促的敲門聲打斷，但唇齒間殘留的灼熱已足以讓彼此再也回不到原點。' }
  },
  {
    id: 'ev_indulge_seawall_room', title: '海堤哨所・暴雨鎖門之夜', district: 'seawall',
    fateMatch: 'indulge', stat: 'charm', difficulty: 3, duration: 2,
    allowOptionalSecondLead: true, triggersRomance: true,
    tag: '沉淪', slots: ['yasi', 'lead1', 'lead2', 'fate', 'item'],
    desc: '狂風暴雨封死了下牆的石階，小小的暖爐哨所裡只有潮濕的外套與急促的體溫。可【單人】或【雙人】粉碎【沉淪】牌！',
    success: { guard: 10, supplies: 2, load: -4, aff: 22, text: '窗外是呼嘯的黑海，屋內是被徹底點燃的體溫與綿長深吻。妳手腕的紅焰在彼此交纏的掌心裡燒得發亮。' },
    fail:    { guard: 5, supplies: 1, load: 4, aff: 12, text: '潮濕的衣襟緊貼著彼此，他壓抑著喘息把額頭抵在妳肩窩，低聲說下次絕不會再放過妳。' }
  },

  // === 5. 探索邂逅與解鎖其餘 11 位男角 & 亞諾真相 ===
  {
    id: 'ev_meet_orion_zane', title: '海堤觀星台・星火與狙擊鏡', district: 'seawall',
    fateMatch: null, stat: 'insight', difficulty: 2, duration: 2,
    unlocksLeads: ['orion', 'zane'],
    tag: '邂逅', slots: ['yasi', 'lead1', 'item'],
    desc: '東海堤的高台上常駐著兩位神出鬼沒的守護者——觀星嚮導「奧瑞恩」與東牆狙擊哨兵「澤恩」。',
    success: { guard: 8, supplies: 2, load: -2, aff: 10, cg: 'cg_p03b_dawn_wall.webp', text: '妳在海風中結識了奧瑞恩與澤恩。兩人一個遞上溫熱星茶、一個替妳校準視野，正式加入妳的點燈陣容！' },
    fail:    { guard: 4, supplies: 1, load: 4, aff: 6, text: '雖然海霧太濃，兩人還是主動現身送妳下牆，並留下了聯絡信物。' }
  },
  {
    id: 'ev_meet_noa_theo', title: '南巷市集・微醺與柑橘香', district: 'south_alley',
    fateMatch: null, stat: 'charm', difficulty: 2, duration: 2,
    unlocksLeads: ['noa', 'theo'],
    tag: '邂逅', slots: ['yasi', 'lead1', 'item'],
    desc: '穿過熱鬧的南巷，舊港酒吧的調酒師嚮導「諾亞」與香料舖調香師嚮導「希歐」正等著妳光臨。',
    success: { guard: 6, supplies: 3, load: -4, aff: 10, grantItem: 'spice', text: '諾亞笑著調了杯無酒精熱蜜酒，希歐替妳在手腕點上檸檬安神香。兩位魅力十足的嚮導正式加入手牌！' },
    fail:    { guard: 3, supplies: 2, load: 0, aff: 6, grantItem: 'cookies', text: '街市人聲鼎沸，諾亞與希歐笑著把妳拉進遮雨棚避開人群，並約好下次再見。' }
  },
  {
    id: 'ev_meet_rainer_ivan', title: '燈屋二樓與工具間・舞步與木香', district: 'lamphouse',
    fateMatch: null, stat: 'guard', difficulty: 2, duration: 2,
    unlocksLeads: ['rainer', 'ivan'],
    tag: '邂逅', slots: ['yasi', 'lead1', 'item'],
    desc: '燈屋二樓傳來留聲機樂聲，工具間裡則飄出木屑清香——去見見舞者嚮導「雷納」與修繕技師哨兵「伊凡」。',
    success: { guard: 8, supplies: 3, load: -4, aff: 10, grantItem: 'vinyl', text: '雷納邀妳旋了一圈華爾滋，伊凡默默把妳磨鈍的短刃修得鋥亮。兩人正式成為妳最可靠的夥伴！' },
    fail:    { guard: 4, supplies: 2, load: 0, aff: 6, grantItem: 'bandage', text: '雖然忙得團團轉，雷納與伊凡還是各自塞給妳一份貼心小禮，正式加入陣容。' }
  },
  {
    id: 'ev_meet_silas_arno', title: '禮拜堂與檔案室・雪塵與舊頁', district: 'guiding',
    fateMatch: null, stat: 'insight', difficulty: 2, duration: 2,
    unlocksLeads: ['silas', 'arno'],
    tag: '邂逅', slots: ['yasi', 'lead1', 'item'],
    desc: '高塔旁的靜謐禮拜堂與地下檔案室裡，審判哨兵「塞拉斯」與神秘研究員嚮導「亞諾」正在翻閱舊紀錄。',
    success: { guard: 8, supplies: 2, load: 0, aff: 10, grantItem: 'matches', text: '塞拉斯為妳拂去肩頭霜雪，而檔案室裡的亞諾望見妳手腕刺青時神色一震——兩位男角加入手牌！（提醒：需先解開亞諾真相才能與他展開親密與疏導）' },
    fail:    { guard: 4, supplies: 1, load: 4, aff: 6, text: '塞拉斯護送妳離開微涼的長廊，亞諾則在門縫裡留下一張寫著檔案編號的便條。' }
  },
  {
    id: 'ev_meet_sol_cassian', title: '玻璃溫室與地下工坊・花語與密鎖', district: 'greenhouse',
    fateMatch: null, stat: 'insight', difficulty: 2, duration: 2,
    unlocksLeads: ['sol', 'cassian'],
    tag: '邂逅', slots: ['yasi', 'lead1', 'item'],
    desc: '溫室穹頂下守花的哨兵「索爾」，以及擅長解鎖機關的地下室嚮導「卡西恩」，似乎都在暗中照看著燈屋。',
    success: { guard: 8, supplies: 3, load: -4, aff: 10, grantItem: 'ointment', text: '索爾遞給妳一枝新鮮橄欖，卡西恩交給妳一把燈屋暗門備用鑰匙。兩位男角正式加入陣容！' },
    fail:    { guard: 4, supplies: 2, load: 0, aff: 6, text: '在溫室花香與鐘錶滴答聲中，索爾與卡西恩默默記住了妳的腳步，正式加入手牌。' }
  },
  {
    id: 'ev_arno_truth', title: '檔案室深處・火焰刺青的真相', district: 'guiding',
    fateMatch: null, stat: 'insight', difficulty: 3, duration: 3,
    requiresLeadUnlocked: 'arno', setsFlag: 'a1_arno_truth',
    tag: '真相', slots: ['yasi', 'lead1', 'item'],
    desc: '亞諾始終對妳保持距離的原因，似乎就藏在十年前那場大火的密封檔案裡。揭開真相後，將徹底解鎖亞諾的疏導與戀愛線！',
    pulseCheck: {
      prompt: '亞諾的手按在泛黃的卷宗上微微發抖，不敢直視妳的眼睛……',
      choices: [
        { label: '握住他冰涼的手腕：「無論過去發生什麼，我都想聽你親口說。」', bonus: { aff: 18, load: -6 }, reply: '他眼眶微紅，終於崩潰般反手緊緊抱住妳：「對不起，亞思……謝謝妳還願意看著我。」' },
        { label: '把右手腕的火焰刺青貼上他的掌心', bonus: { aff: 16, guard: 8 }, reply: '熟悉的共鳴瞬間湧開，壓在他心底十年的罪惡感終於在妳的溫度裡融化。' },
      ]
    },
    success: { guard: 10, supplies: 2, load: -8, aff: 20, cg: 'cg_t400_tattoo_touch.webp', text: '十年前雪夜的真相徹底水落石出——那朵火焰刺青是亞諾為了讓妳活下來而留下的印記。從此刻起，亞諾不再躲避，正式解鎖疏導與戀愛路線！' },
    fail:    { guard: 4, supplies: 1, load: 4, aff: 10, text: '檔案室被反鎖了一半，但亞諾在門後輕聲道出了真相的開端，你們之間的隔閡終於鬆動。' }
  },

  // === 6. 日常補給與連鎖驚喜事件 ===
  {
    id: 'ev_south_market_supply', title: '南巷晨市・採買日常小物', district: 'south_alley',
    fateMatch: null, stat: 'charm', difficulty: 2, duration: 2,
    tag: '補給', slots: ['yasi', 'lead1', 'item'],
    desc: '趁著清晨難得的平靜去南巷採買物資與小禮物，順便和夥伴體驗這座城最珍貴的煙火氣。',
    success: { guard: 6, supplies: 4, load: -2, aff: 10, grantRandomItem: true, text: '提著剛出爐的點心與實用禮物滿載而歸。巷弄裡孩子的笑聲讓妳緊繃的肩膀鬆了下來。' },
    fail:    { guard: 2, supplies: 2, load: 2, aff: 6, grantRandomItem: true, text: '雖然碰上突發小插曲沒買齊，但店員還是熱情地多塞了一份小禮物給妳。' }
  },
  {
    id: 'ev_clinic_herb_sort', title: '城南診所・整理安神藥櫃', district: 'clinic',
    fateMatch: null, stat: 'insight', difficulty: 2, duration: 2,
    tag: '補給', slots: ['yasi', 'lead1', 'item'],
    desc: '協助診所整理新送來的草藥與繃帶，收穫實用道具並加深與同行夥伴的默契。',
    success: { guard: 6, supplies: 3, load: -2, aff: 10, grantRandomItem: true, text: '藥櫃整理得井井有條，妳順手收好了幾份能派上用場的常備禮物。' },
    fail:    { guard: 2, supplies: 2, load: 2, aff: 6, text: '差點弄混兩瓶安神露，兩個人手忙腳亂間反而笑成一團。' }
  },
  {
    id: 'ev_greenhouse_tea', title: '溫室午後・玻璃穹頂下的茶會', district: 'greenhouse',
    fateMatch: null, stat: 'charm', difficulty: 2, duration: 2,
    allowOptionalSecondLead: true,
    tag: '日常', slots: ['yasi', 'lead1', 'lead2', 'item'],
    desc: '難得放晴的午後，在溫室花房裡泡一壺花茶。可帶一位或兩位男角同行，享受珍貴的喘息時光。',
    success: { guard: 10, supplies: 2, load: -4, aff: 12, grantRandomItem: true, text: '陽光穿過玻璃灑在花瓣上。看著身旁安心笑著的人，妳想：為了守住這樣的午後，再撐一會兒也無妨。' },
    fail:    { guard: 4, supplies: 1, load: 0, aff: 8, text: '茶壺不小心燒過頭了，但滿室花香依然沖淡了不少連日來的疲倦。' }
  },
];

// === 驚喜機制 A：「停電之夜」專屬高張力事件 ===
window.DH_BLACKOUT_EVENTS = [
  {
    id: 'ev_blackout_lamphouse', title: '🌑停電之夜・摸黑貼近的呼吸', district: 'lamphouse',
    fateMatch: 'indulge', stat: 'charm', difficulty: 3, duration: 1, blackoutOnly: true,
    allowOptionalSecondLead: true, triggersRomance: true,
    tag: '停電限定', slots: ['yasi', 'lead1', 'lead2', 'fate', 'item'],
    desc: '全城突然陷入漆黑，只剩妳手腕的紅焰微微發亮。黑暗放大了每一次心跳與觸碰——可藉此粉碎【沉淪】牌或獲得秘密事件牌！',
    pulseCheck: {
      prompt: '黑暗中他憑著紅焰微光準確扣住妳的腰，溫熱的唇擦過妳的耳廓……',
      choices: [
        { label: '在黑暗裡放縱一次，伸手勾住他的頸項', bonus: { aff: 20, load: -8, secretChance: 'secret_spare_key' }, reply: '沒有燈光的束縛，他的吻比平常更深、更失控，彷彿要把妳揉進骨血裡。' },
        { label: '貼著他的胸口輕問：「你怕黑嗎？」', bonus: { aff: 16, guard: 8, secretChance: 'secret_seawall_ember' }, reply: '「我不怕黑，我只怕睜開眼時，妳手腕上的光熄了。」' },
      ]
    },
    success: { guard: 12, supplies: 2, load: -10, aff: 20, cg: 'cg_t400_lightsout_flame.webp', text: '停電之夜成了全城最私密的掩護。在唯有紅焰微光的暗室裡，你們共享了一場永難忘懷的心跳共振。' },
    fail:    { guard: 6, supplies: 1, load: 2, aff: 12, text: '黑暗裡碰撞出幾分慌亂，卻也意外聽見了平時絕不會說出口的真心話。' }
  },
  {
    id: 'ev_blackout_seawall', title: '🌑停電之夜・紅燈孤守海堤', district: 'seawall',
    fateMatch: 'vigil', stat: 'combat', difficulty: 3, duration: 1, blackoutOnly: true,
    tag: '停電限定', slots: ['yasi', 'lead1', 'fate', 'item'],
    desc: '停電瞬間海堤探照燈全滅！唯有妳提著紅燈與夥伴衝上高牆穩住防線。可粉碎【守夜】牌並贏得豐厚回報！',
    success: { guard: 18, supplies: 4, load: 4, aff: 16, cg: 'cg_m1_03_two_lamps.webp', text: '在漆黑海風中，你們成為高牆上唯一不滅的兩盞紅燈，直到電力恢復的那一刻，全城響起輕輕的歡呼。' },
    fail:    { guard: 4, supplies: 2, load: 10, aff: 8, text: '摸黑巡防吃盡苦頭，但他始終寸步不離地護在妳身側。' }
  },
];

// === 驚喜機制 B：「深夜敲門」突發事件庫（結束今日時隨機驚喜觸發！） ===
window.DH_MIDNIGHT_KNOCKS = [
  {
    id: 'knock_solo_warm', kind: 'solo',
    title: '🚪 深夜敲門・門縫裡的微溫',
    intro: '熄燈後已經過了午夜，妳正準備吹熄床頭小燈，房門卻突然響起三聲輕輕的叩門聲——',
    openText: (lead) => ({
      lead: lead.id, expr: 'soft',
      text: '門外站著的竟是' + lead.name + '，手裡端著一杯還冒著熱氣的溫飲。「看見妳門縫還透著光……我知道妳還沒睡。今晚讓我進來陪妳坐十分鐘，好嗎？」'
    }),
    choices: [
      { label: '側身讓他進來，反手鎖上門', effect: { aff: 14, load: -6, secretChance: 'secret_spare_key' }, reply: (lead) => lead.name + '眼底瞬間亮起溫柔的暗火，輕輕反手握住妳發燙的手腕，陪妳低語到後半夜。' },
      { label: '在門廊吻一下他的臉頰再道晚安', effect: { aff: 10, guard: 5 }, reply: (lead) => lead.name + '愣在原地，耳根迅速泛紅，小聲說了句「明早見」才戀戀不捨地離開。' },
    ]
  },
  {
    id: 'knock_solo_confess', kind: 'solo',
    title: '🚪 深夜敲門・壓抑不住的失眠',
    intro: '雨點打在窗欞上，門外傳來略顯急促的敲門聲，彷彿門外的人已經在走廊徘徊了很久——',
    openText: (lead) => ({
      lead: lead.id, expr: 'blush',
      text: '門剛打開一條縫，' + lead.name + '便微喘著扶住門框，眼底藏著克制不住的眷戀。「抱歉這麼晚吵妳……我只是突然很想確認，妳還好好的在這裡。」'
    }),
    choices: [
      { label: '拉住他的衣領，把他拽進微暗的房裡', effect: { aff: 16, load: -4 }, reply: (lead) => lead.name + '順勢將妳抵在門背上，滾燙的額頭抵著妳，呼吸交纏得幾乎讓人融化。' },
      { label: '把右手腕貼在他心口讓他安心', effect: { aff: 12, load: -8 }, reply: (lead) => '「嗯……心跳很穩。」' + lead.name + '閉上眼長長呼出一口氣，緊緊抱了妳一會兒。' },
    ]
  },
  {
    id: 'knock_twin_collision', kind: 'duo',
    title: '🚪 深夜敲門・門口的修羅場撞車！',
    intro: '午夜剛過，門外幾乎同時響起兩道腳步聲，接著是壓低的爭執聲與一聲清脆的敲門——',
    openText: (l1, l2) => ({
      lead: l1.id, lead2: l2.id, expr: 'serious', expr2: 'blush',
      text: '門一打開，' + l1.name + '和' + l2.name + '正僵持在走廊上！一個拿著宵夜、一個拿著披肩，同時看向妳：「妳明明說今晚有點冷——他怎麼也在這裡？」'
    }),
    choices: [
      { label: '笑著把兩個人一起拉進房間：「正好，長夜漫漫。」', effect: { aff: 14, load: -6, secretChance: 'secret_twin_glasses' }, reply: (l1, l2) => l1.name + '與' + l2.name + '對視一眼，誰也不願先退一步，最後竟真的各坐床沿一側，陪妳聊到天快亮。' },
      { label: '收下兩人的心意，各自給一個晚安擁抱', effect: { aff: 10, guard: 6, supplies: 1 }, reply: (l1, l2) => '兩個男人雖然嘴上還在互相較勁，被妳抱住的那一刻卻同時軟了語氣。' },
    ]
  },
];

// === CG 畫廊目錄（對應全部 30 張 CG） ===
window.DH_CG_GALLERY = [
  // 17 張男角專屬接吻 CG
  ...window.DH_LEADS.map(l => ({
    id: l.kissCg, title: l.name + '・專屬色之吻（' + l.colorName + '）', cat: 'kiss', lead: l.id, src: 'assets/cg/' + l.kissCg
  })),
  // 4 張刺青 CG
  { id: 'cg_t400_wrist_flame_morning.webp', title: '晨光下的手腕火焰', cat: 'tattoo', src: 'assets/cg/cg_t400_wrist_flame_morning.webp' },
  { id: 'cg_t400_tattoo_touch.webp',        title: '指尖觸碰火焰刺青', cat: 'tattoo', src: 'assets/cg/cg_t400_tattoo_touch.webp' },
  { id: 'cg_t400_south_alley_tattoo.webp',  title: '南巷燈火與紅焰',   cat: 'tattoo', src: 'assets/cg/cg_t400_south_alley_tattoo.webp' },
  { id: 'cg_t400_lightsout_flame.webp',     title: '熄燈後的孤焰共鳴', cat: 'tattoo', src: 'assets/cg/cg_t400_lightsout_flame.webp' },
  // 9 張主線／多人／結局 CG
  { id: 'cg_x_main_lamphouse.webp',  title: '燈火未眠・燈屋',         cat: 'main', src: 'assets/cg/cg_x_main_lamphouse.webp' },
  { id: 'cg_m1_03_two_lamps.webp',   title: '兩盞未眠之燈',           cat: 'main', src: 'assets/cg/cg_m1_03_two_lamps.webp' },
  { id: 'cg_p02_tattoo.webp',        title: '右腕的火種',             cat: 'main', src: 'assets/cg/cg_p02_tattoo.webp' },
  { id: 'cg_p03d_tattoo_lamp.webp',  title: '以焰點燈',               cat: 'main', src: 'assets/cg/cg_p03d_tattoo_lamp.webp' },
  { id: 'cg_p03b_dawn_wall.webp',    title: '黎明前的海堤高牆',       cat: 'main', src: 'assets/cg/cg_p03b_dawn_wall.webp' },
  { id: 'cg_end_harem_table.webp',   title: '長桌上的眾人',           cat: 'main', src: 'assets/cg/cg_end_harem_table.webp' },
  { id: 'cg_end_multi_full.webp',    title: '長桌與十七種顏色（全員）', cat: 'main', src: 'assets/cg/cg_end_multi_full.webp' },
  { id: 'cg_end_burnout.webp',       title: '燃盡之終（過載結局）',   cat: 'main', src: 'assets/cg/cg_end_burnout.webp' },
  { id: 'cg_end_no_hand.webp',       title: '熄燈之夜（命運牌失敗）', cat: 'main', src: 'assets/cg/cg_end_no_hand.webp' },
];
