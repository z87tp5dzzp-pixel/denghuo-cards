// 《燈火未眠・點燈卡牌版》BGM 播放器 + Web Audio 觸控音效合成器
window.DH_AUDIO = (function () {
  let ctx = null;
  let bgmEl = null;
  let currentTrack = null;
  let muted = false;

  const TRACKS = {
    main:    'assets/bgm/bgm_main.mp3',
    purify:  'assets/bgm/bgm_purify.mp3',
    tension: 'assets/bgm/bgm_tension.mp3',
    ending:  'assets/bgm/bgm_ending.mp3',
  };

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playBgm(key) {
    if (!TRACKS[key]) return;
    if (currentTrack === key && bgmEl && !bgmEl.paused) return;
    currentTrack = key;
    if (!bgmEl) {
      bgmEl = new Audio();
      bgmEl.loop = true;
      bgmEl.volume = 0.28;
    }
    bgmEl.src = TRACKS[key];
    if (!muted) bgmEl.play().catch(() => {});
  }

  function toggleMute() {
    muted = !muted;
    if (bgmEl) {
      if (muted) bgmEl.pause();
      else bgmEl.play().catch(() => {});
    }
    return muted;
  }

  function isMuted() { return muted; }

  function tone(freq, dur, type = 'sine', gainVal = 0.12, delay = 0) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function sfx(name) {
    if (muted) return;
    try {
      switch (name) {
        case 'click':
          tone(520, 0.06, 'triangle', 0.08);
          break;
        case 'card':
          tone(340, 0.08, 'sine', 0.09);
          tone(480, 0.09, 'triangle', 0.07, 0.04);
          break;
        case 'dice':
          for (let i = 0; i < 4; i++) tone(220 + Math.random() * 240, 0.05, 'square', 0.05, i * 0.05);
          break;
        case 'shatter':
          tone(680, 0.18, 'sawtooth', 0.08);
          tone(440, 0.25, 'triangle', 0.10, 0.07);
          tone(880, 0.35, 'sine', 0.10, 0.14);
          break;
        case 'flame':
          tone(392, 0.22, 'sine', 0.11);
          tone(523.25, 0.28, 'sine', 0.10, 0.08);
          tone(659.25, 0.35, 'sine', 0.09, 0.16);
          break;
        case 'heartbeat':
          tone(90, 0.14, 'sine', 0.18);
          tone(75, 0.16, 'sine', 0.14, 0.18);
          break;
        case 'knock':
          tone(140, 0.07, 'triangle', 0.18, 0);
          tone(135, 0.07, 'triangle', 0.18, 0.22);
          tone(130, 0.08, 'triangle', 0.18, 0.44);
          break;
        case 'color':
          [392, 493.88, 587.33, 783.99].forEach((f, i) => tone(f, 0.45, 'sine', 0.09, i * 0.09));
          break;
        case 'alert':
          tone(220, 0.20, 'sawtooth', 0.09);
          tone(185, 0.28, 'sawtooth', 0.09, 0.16);
          break;
      }
    } catch (_) {}
  }

  return { playBgm, toggleMute, isMuted, sfx };
})();
