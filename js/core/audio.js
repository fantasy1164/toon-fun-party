// 聲音引擎：音樂與音效全部用 Web Audio 即時合成，不需要音檔。
let ctx = null;
let musicBus, sfxBus, voiceBus;
let noiseBuf = null;

export function getCtx() { return ctx; }
export function getVoiceBus() { return voiceBus; }

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0.9;
    // 限制器：音樂、音效、說話疊在一起時不要爆音
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 8;
    lim.attack.value = 0.004; lim.release.value = 0.2;
    master.connect(lim).connect(ctx.destination);
    musicBus = ctx.createGain(); musicBus.gain.value = musicBase(); musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
    voiceBus = ctx.createGain(); voiceBus.gain.value = 1; voiceBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // iOS 跳出系統視窗（例如傾斜權限）或來電時聲音會被中斷（interrupted），結束後要自己叫回來
    ctx.addEventListener('statechange', () => {
      if (ctx.state !== 'running' && !document.hidden) setTimeout(resumeAudio, 300);
    });
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

// 聲音被系統中斷後恢復（不是第一次解鎖）
export function resumeAudio() {
  if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
}
// 每次點螢幕都檢查一次：點擊當下 iOS 一定允許恢復
['touchend', 'pointerup'].forEach((t) => document.addEventListener(t, resumeAudio, { capture: true, passive: true }));

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {});
  else ctx.resume().catch(() => {});
});

// 音樂大小（家長頁：小、中、大）
const MUSIC_VOL = { low: 0.4, mid: 0.7, high: 1.1 };
let musicVol = 'mid';
let ducked = false;
function musicBase() { return MUSIC_VOL[musicVol] || MUSIC_VOL.mid; }
export function setMusicVolume(v) {
  musicVol = MUSIC_VOL[v] ? v : 'mid';
  if (ctx) musicBus.gain.setTargetAtTime(musicBase() * (ducked ? duckFactor() : 1), ctx.currentTime, 0.1);
}

// 說話時把音樂壓低一點（活動歌壓得最少，讓小孩還能跟著節奏）
// 11/21：沒列在這裡的曲風（水底 water、纜車 breeze）一律當背景音樂，不能算出 NaN（會讓 setTargetAtTime 丟錯、角色說不出話）
const DUCK = { song: 0.6, bg: 0.45, quiet: 0.55, water: 0.5, breeze: 0.45 };
function duckFactor() { return DUCK[music && TRACKS[music.name]?.style] ?? DUCK.bg; }
export function duck(on) {
  ducked = on;
  if (!ctx) return;
  musicBus.gain.setTargetAtTime(musicBase() * (on ? duckFactor() : 1), ctx.currentTime, 0.15);
}

// ---------- 基本合成 ----------
function tone(freq, t, dur, { type = 'sine', gain = 0.3, dest = sfxBus, to = null, attack = 0.01 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(t, dur, { freq = 2000, q = 1, gain = 0.3, type = 'bandpass', to = null, dest = sfxBus } = {}) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + Math.min(0.03, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfxBus === dest ? sfxBus : dest);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}

// ---------- 音效 ----------
const SFX = {
  water: (t) => { for (let i = 0; i < 6; i++) tone(700 + Math.random() * 900, t + i * 0.07, 0.08, { to: 300, gain: 0.08 }); },
  tap: (t) => tone(520, t, 0.12, { type: 'triangle', to: 880, gain: 0.25 }),
  pop: (t) => tone(900 + Math.random() * 500, t, 0.09, { to: 240, gain: 0.3 }),
  bubble: (t) => tone(400 + Math.random() * 500, t, 0.14, { to: 1300, gain: 0.14 }),
  squirt: (t) => { noise(t, 0.28, { freq: 900, to: 2600, q: 3, gain: 0.3 }); tone(300, t, 0.25, { to: 620, gain: 0.12 }); },
  scrub: (t) => noise(t, 0.1, { freq: 2600 + Math.random() * 1600, q: 1.6, gain: 0.2 }),
  rub: (t) => noise(t, 0.12, { freq: 900 + Math.random() * 500, q: 1.2, gain: 0.16 }),
  towel: (t) => { noise(t, 0.22, { freq: 600, q: 0.8, gain: 0.2 }); noise(t + 0.25, 0.22, { freq: 700, q: 0.8, gain: 0.2 }); },
  gargle: (t) => {
    for (let i = 0; i < 12; i++) tone(180 + Math.random() * 160, t + i * 0.09, 0.1, { to: 520, gain: 0.16 });
    noise(t + 1.15, 0.35, { freq: 1500, to: 500, q: 1, gain: 0.25 });
  },
  wrong: (t) => { tone(330, t, 0.16, { type: 'triangle', to: 250, gain: 0.22 }); tone(250, t + 0.16, 0.22, { type: 'triangle', to: 200, gain: 0.2 }); },
  sparkle: (t) => [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.07, 0.3, { type: 'triangle', gain: 0.16 })),
  fanfare: (t) => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.3, { type: 'triangle', gain: 0.25 }));
    [1047, 1319, 1568].forEach((f) => tone(f, t + 0.55, 0.8, { type: 'triangle', gain: 0.16 }));
  },
  stamp: (t) => { tone(140, t, 0.22, { type: 'sine', to: 60, gain: 0.6 }); noise(t, 0.12, { freq: 500, q: 0.8, gain: 0.35 }); },
  thunder: (t) => { noise(t, 2.2, { freq: 160, to: 60, q: 0.7, gain: 0.55, type: 'lowpass' }); noise(t, 0.3, { freq: 900, q: 0.5, gain: 0.25 }); },
  whoosh: (t) => noise(t, 0.4, { freq: 400, to: 3000, q: 0.7, gain: 0.2 }),
  snore: (t) => { noise(t, 0.9, { freq: 140, to: 260, q: 4, gain: 0.5 }); tone(700, t + 1.1, 0.6, { to: 500, gain: 0.05 }); },
  bye: (t) => [784, 659, 523].forEach((f, i) => tone(f, t + i * 0.25, 0.5, { type: 'sine', gain: 0.22 })),
  // 農場動物（簡單合成，搭配棉棉的說明）
  cluck: (t) => [0, 0.16, 0.3].forEach((d) => { tone(820, t + d, 0.09, { type: 'square', to: 520, gain: 0.08 }); noise(t + d, 0.06, { freq: 1800, q: 3, gain: 0.08 }); }),
  moo: (t) => { tone(150, t, 1.1, { type: 'sawtooth', to: 110, gain: 0.13, attack: 0.15 }); tone(300, t, 1.1, { type: 'sine', to: 220, gain: 0.08, attack: 0.15 }); },
  oink: (t) => [0, 0.22].forEach((d) => { tone(260, t + d, 0.16, { type: 'sawtooth', to: 180, gain: 0.1 }); noise(t + d, 0.16, { freq: 500, q: 2, gain: 0.18 }); }),
  sniff: (t) => [0, 0.1, 0.2].forEach((d) => noise(t + d, 0.07, { freq: 3200, q: 2, gain: 0.12 })),
  baa: (t) => { for (let i = 0; i < 6; i++) tone(440 + (i % 2) * 30, t + i * 0.07, 0.09, { type: 'sawtooth', gain: 0.07 }); },
  munch: (t) => [0, 0.14, 0.28, 0.42].forEach((d) => noise(t + d, 0.08, { freq: 1200, q: 1.5, gain: 0.2 })),
  roar: (t) => { tone(90, t, 0.9, { type: 'sawtooth', to: 70, gain: 0.16, attack: 0.08 }); noise(t, 0.9, { freq: 300, q: 1.2, gain: 0.25 }); },
  drum: (t) => [0, 0.22, 0.44].forEach((d) => { tone(110, t + d, 0.25, { type: 'sine', to: 50, gain: 0.5 }); noise(t + d, 0.08, { freq: 900, q: 1, gain: 0.2 }); }),
  boom: (t) => { noise(t, 0.6, { freq: 200, q: 0.8, gain: 0.5 }); [0, 0.1, 0.2, 0.35].forEach((d) => noise(t + 0.3 + d, 0.05, { freq: 4000, q: 2, gain: 0.12 })); },
  boing: (t) => tone(300, t, 0.35, { type: 'sine', to: 900, gain: 0.2 }),
  // 地震、劇場、診所、超市
  rumble: (t) => { noise(t, 3.2, { freq: 90, to: 50, q: 0.6, gain: 0.6, type: 'lowpass' }); for (let i = 0; i < 8; i++) noise(t + i * 0.35, 0.2, { freq: 300 + Math.random() * 300, q: 2, gain: 0.12 }); },
  horn: (t) => { tone(392, t, 0.22, { type: 'square', gain: 0.1 }); tone(392, t + 0.3, 0.3, { type: 'square', gain: 0.1 }); },
  trumpet: (t) => { tone(220, t, 0.7, { type: 'sawtooth', to: 440, gain: 0.12, attack: 0.08 }); tone(330, t + 0.1, 0.6, { type: 'sawtooth', to: 660, gain: 0.08, attack: 0.08 }); },
  applause: (t) => { for (let i = 0; i < 40; i++) noise(t + Math.random() * 1.6, 0.05, { freq: 1500 + Math.random() * 2500, q: 1.2, gain: 0.12 }); },
  beep: (t) => tone(1760, t, 0.12, { type: 'square', gain: 0.07 }),
  // 煙霧警報器：嗶嗶嗶三聲一組
  alarm: (t) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) tone(3100, t + k * 1.1 + i * 0.25, 0.16, { type: 'square', gain: 0.06 }); },
  // 消防車鳴笛：高低兩音交替
  // 警察的哨子（11/30）：嗶——嗶，短短兩聲，有一點顫音
  // 鳥叫（白耳畫眉）：兩三聲往上滑的口哨（12/13）
  bird: (t) => { [0, 0.16, 0.3].forEach((d, i) => tone(1800 + i * 260, t + d, 0.12, { to: 2600 + i * 300, gain: 0.12 })); },
  whistle: (t) => { for (let i = 0; i < 2; i++) { for (let k = 0; k < 6; k++) tone(k % 2 ? 2350 : 2500, t + i * 0.32 + k * 0.035, 0.04, { type: 'sine', gain: 0.07 }); } },
  // 警車警笛（11/30）：比消防車快的高低交替
  police: (t) => { for (let i = 0; i < 6; i++) { tone(1150, t + i * 0.3, 0.15, { type: 'square', gain: 0.035 }); tone(820, t + i * 0.3 + 0.15, 0.15, { type: 'square', gain: 0.035 }); } },
  siren: (t) => { for (let i = 0; i < 4; i++) { tone(960, t + i * 0.6, 0.3, { type: 'sawtooth', gain: 0.05 }); tone(720, t + i * 0.6 + 0.3, 0.3, { type: 'sawtooth', gain: 0.05 }); } },
  splash: (t) => noise(t, 0.5, { freq: 1800, to: 600, q: 0.7, gain: 0.35 }),
  shh: (t) => noise(t, 0.9, { freq: 4200, to: 3600, q: 1.2, gain: 0.25 }),
  ding: (t) => { tone(1319, t, 0.5, { type: 'sine', gain: 0.2 }); tone(1047, t + 0.25, 0.7, { type: 'sine', gain: 0.18 }); },
  heart: (t) => [0, 0.18, 0.8, 0.98].forEach((d, i) => tone(i % 2 ? 70 : 90, t + d, 0.16, { type: 'sine', to: 45, gain: 0.55 })),
  note: (t) => tone([523, 587, 659, 784, 880, 1047][Math.floor(Math.random() * 6)], t, 0.35, { type: 'triangle', gain: 0.22 }),
  coin: (t) => { tone(988, t, 0.08, { type: 'square', gain: 0.08 }); tone(1319, t + 0.08, 0.25, { type: 'square', gain: 0.08 }); },
  squeak: (t) => tone(1200, t, 0.18, { type: 'sine', to: 1800, gain: 0.15 }),
  // ---- 歡樂島的動物叫聲（11/17） ----
  neigh: (t) => { for (let i = 0; i < 8; i++) tone(620 - i * 30 + (i % 2) * 60, t + i * 0.06, 0.08, { type: 'sawtooth', gain: 0.07 }); tone(300, t + 0.5, 0.3, { type: 'sawtooth', to: 200, gain: 0.06 }); },
  hum: (t) => { tone(260, t, 0.6, { type: 'sine', to: 300, gain: 0.18, attack: 0.1 }); tone(520, t, 0.6, { type: 'triangle', to: 600, gain: 0.05, attack: 0.1 }); },
  growl: (t) => { tone(80, t, 0.8, { type: 'sawtooth', to: 65, gain: 0.12, attack: 0.1 }); noise(t, 0.8, { freq: 220, q: 2, gain: 0.18 }); },
  meow: (t) => tone(700, t, 0.45, { type: 'triangle', to: 950, gain: 0.14, attack: 0.05 }),
  monkey: (t) => [0, 0.16, 0.32, 0.5, 0.62].forEach((d, i) => tone(i < 3 ? 500 + i * 120 : 1100, t + d, 0.12, { type: 'triangle', to: i < 3 ? 700 + i * 120 : 1400, gain: 0.14 })),
  penguin: (t) => [0, 0.18, 0.36].forEach((d, i) => { tone(330 + i * 40, t + d, 0.16, { type: 'square', to: 280, gain: 0.08 }); noise(t + d, 0.14, { freq: 700, q: 3, gain: 0.1 }); }),
  // ---- 歡樂島海生館（11/19） ----
  clack: (t) => [0, 0.09, 0.18].forEach((d) => { noise(t + d, 0.04, { freq: 3200, q: 4, gain: 0.3 }); tone(1400, t + d, 0.03, { type: 'square', gain: 0.05 }); }),
  bark: (t) => [0, 0.32].forEach((d) => { tone(420, t + d, 0.18, { type: 'sawtooth', to: 260, gain: 0.09 }); noise(t + d, 0.16, { freq: 900, q: 2, gain: 0.14 }); }),
  // 白鯨的叫聲：高高的哨音、上下滑（海洋的金絲雀）
  whale: (t) => { tone(1100, t, 0.35, { type: 'sine', to: 1700, gain: 0.12, attack: 0.04 }); tone(1600, t + 0.36, 0.3, { type: 'sine', to: 1000, gain: 0.1, attack: 0.04 }); tone(1300, t + 0.7, 0.25, { type: 'triangle', to: 1900, gain: 0.07 }); },
  // 白鯨唱歌遊戲的三個音（低、中、高）
  note1: (t) => { tone(784, t, 0.5, { type: 'sine', to: 830, gain: 0.2, attack: 0.03 }); tone(1568, t, 0.4, { type: 'sine', gain: 0.04 }); },
  note2: (t) => { tone(1047, t, 0.5, { type: 'sine', to: 1100, gain: 0.2, attack: 0.03 }); tone(2093, t, 0.4, { type: 'sine', gain: 0.04 }); },
  note3: (t) => { tone(1319, t, 0.5, { type: 'sine', to: 1400, gain: 0.18, attack: 0.03 }); tone(2637, t, 0.4, { type: 'sine', gain: 0.03 }); },
  brush: (t) => noise(t, 0.25, { freq: 2600, q: 0.6, gain: 0.12 }),
  gondola: (t) => { tone(220, t, 0.5, { type: 'triangle', gain: 0.08 }); noise(t, 0.6, { freq: 500, q: 1.5, gain: 0.1 }); tone(1760, t + 0.4, 0.4, { type: 'sine', gain: 0.08 }); },
};

export function sfx(name) {
  if (!ctx || ctx.state !== 'running') return;
  SFX[name]?.(ctx.currentTime + 0.005);
}

// 持續的水聲
let water = null;
export function waterOn() {
  if (!ctx || water) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800;
  const g = ctx.createGain(); g.gain.value = 0.0001;
  g.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.2);
  s.connect(f).connect(g).connect(sfxBus);
  s.start();
  water = { s, g };
}
export function waterOff() {
  if (!water) return;
  const { s, g } = water;
  water = null;
  g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1);
  s.stop(ctx.currentTime + 0.6);
}

// 持續的雨聲
let rain = null;
export function rainOn(heavy = false) {
  if (!ctx || rain) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.4;
  const g = ctx.createGain(); g.gain.value = 0.0001;
  g.gain.linearRampToValueAtTime(heavy ? 0.12 : 0.07, ctx.currentTime + 1.5);
  s.connect(f).connect(g).connect(sfxBus);
  s.start();
  rain = { s, g };
}
export function rainOff() {
  if (!rain) return;
  const { s, g } = rain;
  rain = null;
  g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
  s.stop(ctx.currentTime + 1.5);
}

// ---------- 音樂 ----------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function hz(name) {
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  const semi = NOTE[m[1]] + (m[2] ? 1 : 0) + (parseInt(m[3], 10) + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}
const seq = (s) => s.trim().split(/\s+/);

// 每格是八分音符，'.' 是休止。旋律皆為本專案原創。
const TRACKS = {
  bath_day: {
    style: 'bg', bpm: 108, lead: 'triangle', leadGain: 0.2,
    melody: seq('E5 . G5 . A5 G5 E5 . D5 . E5 . C5 . . .  E5 . G5 . C6 A5 G5 . A5 . G5 E5 D5 . . .'),
    bass: seq('C3 . G3 . A2 . E3 . F2 . C3 . G2 . D3 .  C3 . G3 . A2 . E3 . F2 . G2 . C3 . . .'),
  },
  bath_night: {
    style: 'quiet', bpm: 70, lead: 'sine', leadGain: 0.16,
    melody: seq('E4 . G4 . A4 . G4 . D4 . E4 . C4 . . .  E4 . G4 . C5 . A4 . G4 . E4 . D4 . . .'),
    bass: seq('C3 . . . A2 . . . F2 . . . G2 . . .  C3 . . . A2 . . . F2 . . . C3 . . .'),
  },
  brush_song: {
    style: 'song', bpm: 132, lead: 'square', leadGain: 0.13,
    melody: seq('G4 G4 A4 G4 E5 . D5 . G4 G4 A4 G4 D5 . C5 .  E5 E5 D5 C5 A4 . C5 . D5 D5 E5 D5 C5 . . .'),
    bass: seq('C3 . C3 G3 C3 . G3 . G2 . G2 D3 G2 . D3 .  A2 . A2 E3 F2 . F2 . G2 . G2 D3 C3 . C3 .'),
  },
  living: {
    style: 'bg', bpm: 112, lead: 'triangle', leadGain: 0.18,
    melody: seq('G4 . A4 B4 D5 . B4 . A4 . G4 . E4 . . .  G4 . A4 B4 D5 . E5 . D5 . B4 . A4 . . .'),
    bass: seq('G2 . D3 . E2 . B2 . C3 . G2 . D3 . . .  G2 . D3 . C3 . G2 . D3 . A2 . D3 . . .'),
  },
  newyear: {
    style: 'bg', bpm: 120, lead: 'triangle', leadGain: 0.2,
    melody: seq('E5 G5 A5 . G5 E5 D5 .  E5 D5 C5 D5 E5 . . .  A4 C5 D5 . E5 G5 E5 D5  C5 D5 E5 . C5 . . .'),
    bass: seq('C3 . G2 . C3 . G2 .  A2 . E2 . A2 . E2 .  F2 . C3 . G2 . D3 .  C3 . G2 . C3 . . .'),
  },
  party: {
    style: 'song', bpm: 132, lead: 'square', leadGain: 0.13,
    melody: seq('C5 E5 G5 E5 C6 . G5 .  A5 F5 C5 F5 A5 . . .  G5 E5 C5 E5 G5 . C6 .  B5 G5 D5 G5 C6 . . .'),
    bass: seq('C3 . G2 . C3 . G2 .  F2 . C3 . F2 . C3 .  C3 . G2 . E3 . G2 .  G2 . D3 . C3 . . .'),
  },
  farm: {
    style: 'bg', bpm: 116, lead: 'triangle', leadGain: 0.18,
    melody: seq('G4 . G4 B4 D5 . B4 . C5 . A4 . G4 . . .  G4 . G4 B4 D5 . E5 . D5 B4 A4 . G4 . . .'),
    bass: seq('G2 . D3 . G2 . D3 . C3 . G2 . G2 . D3 .  G2 . D3 . C3 . E3 . D3 . D3 . G2 . . .'),
  },
  school: {
    style: 'bg', bpm: 112, lead: 'triangle', leadGain: 0.18,
    melody: seq('E5 . D5 C5 D5 . E5 . G5 . E5 . D5 . . .  C5 . D5 E5 G5 . A5 . G5 E5 D5 . C5 . . .'),
    bass: seq('C3 . G2 . A2 . E2 . F2 . C3 . G2 . . .  A2 . E2 . F2 . C3 . G2 . G2 . C3 . . .'),
  },
  car: {
    style: 'bg', bpm: 126, lead: 'square', leadGain: 0.13,
    melody: seq('C5 . C5 E5 G5 . G5 . A5 G5 E5 . C5 . . .  D5 . D5 F5 A5 . G5 . E5 D5 C5 . . . . .'),
    bass: seq('C3 . G2 . C3 . G2 . A2 . E2 . A2 . E2 .  D3 . A2 . G2 . D3 . C3 . G2 . C3 . . .'),
  },
  bedroom: {
    style: 'quiet', bpm: 84, lead: 'sine', leadGain: 0.16,
    melody: seq('E5 . D5 . C5 . D5 . E5 . E5 . E5 . . .  D5 . D5 . D5 . . . E5 . G5 . G5 . . .'),
    bass: seq('C3 . . . G2 . . . C3 . . . C3 . . .  G2 . . . G2 . . . C3 . . . C3 . . .'),
  },
  lullaby: {
    style: 'quiet', bpm: 60, lead: 'sine', leadGain: 0.13,
    melody: seq('G4 . . E4 G4 . . E4 G4 . A4 G4 F4 . E4 .  D4 . . . E4 . F4 . E4 . . . . . . .'),
    bass: seq('C3 . . . . . . . G2 . . . . . . .  G2 . . . . . . . C3 . . . . . . .'),
  },
  kitchen: {
    style: 'bg', bpm: 104, lead: 'triangle', leadGain: 0.18,
    melody: seq('C5 . E5 G5 . E5 C5 . D5 . F5 A5 . F5 D5 .  E5 . G5 C6 . G5 E5 . D5 . G5 . C5 . . .'),
    bass: seq('C3 . . G2 . . C3 . D3 . . A2 . . D3 .  C3 . . G2 . . A2 . G2 . . D3 . . C3 .'),
  },
  xmas: {
    style: 'bg', bpm: 118, lead: 'triangle', leadGain: 0.2,
    melody: seq('E5 . E5 G5 C5 . D5 . E5 . . . . . . .  F5 . F5 F5 E5 . E5 . D5 . D5 E5 D5 . G5 .'),
    bass: seq('C3 . G3 . C3 . G3 . A2 . E3 . A2 . E3 .  F2 . C3 . C3 . G3 . G2 . D3 . G2 . . .'),
  },
  lobby: {
    style: 'bg', bpm: 100, lead: 'triangle', leadGain: 0.18,
    melody: seq('C5 . E5 . G5 . E5 . A5 . G5 . E5 . . .  D5 . F5 . A5 . G5 . E5 . D5 . C5 . . .'),
    bass: seq('C3 . . G3 . . C3 . F2 . . C3 . . F2 .  D3 . . A2 . . G2 . C3 . . G2 . . C3 .'),
  },
  park: {
    style: 'bg', bpm: 116, lead: 'triangle', leadGain: 0.2,
    melody: seq('G4 . C5 . E5 . G5 . E5 . C5 . D5 . . .  F5 . E5 . D5 . C5 . A4 . B4 . C5 . . .  G4 . C5 . E5 . G5 . A5 . G5 . E5 . . .  F5 . D5 . B4 . G4 . C5 . . . . . . .'),
    bass: seq('C3 . G2 . C3 . G2 . A2 . E2 . G2 . D3 .  F2 . C3 . G2 . D3 . A2 . E2 . G2 . . .  C3 . G2 . C3 . G2 . F2 . C3 . A2 . E2 .  F2 . C3 . G2 . D3 . C3 . G2 . C3 . . .'),
  },
  // ---- 一起做 ----
  tidy: {
    style: 'song', bpm: 120, lead: 'square', leadGain: 0.13,
    melody: seq('C5 . E5 . G5 . E5 . F5 . A5 . G5 . . .  E5 . G5 . C6 . A5 . G5 . E5 . D5 . . .  C5 D5 E5 . E5 D5 C5 . D5 E5 F5 . F5 E5 D5 .  E5 . D5 . G4 . B4 . C5 . . . . . . .'),
    bass: seq('C3 . G2 . C3 . G2 . F2 . C3 . C3 . G2 .  C3 . G2 . A2 . E2 . G2 . G2 . G2 . . .  C3 . G2 . C3 . G2 . D3 . A2 . D3 . A2 .  G2 . D3 . G2 . D3 . C3 . G2 . C3 . . .'),
  },
  wash_song: {
    style: 'song', bpm: 120, lead: 'triangle', leadGain: 0.2,
    melody: seq('G4 A4 B4 . G4 A4 B4 . D5 C5 B4 A4 G4 . . .  B4 C5 D5 . B4 C5 D5 . G5 F#5 E5 D5 C5 . B4 .'),
    bass: seq('G2 . D3 . G2 . D3 . C3 . G2 . G2 . D3 .  G2 . D3 . G2 . D3 . C3 . D3 . G2 . . .'),
  },
  gym: {
    style: 'song', bpm: 132, lead: 'square', leadGain: 0.13,
    melody: seq('C5 . C5 . G5 . G5 . A5 G5 F5 E5 D5 . G4 .  C5 . C5 . G5 . G5 . A5 B5 C6 . G5 . . .  F5 . F5 . E5 . E5 . D5 E5 F5 D5 C5 . . .'),
    bass: seq('C3 . G2 . C3 . G2 . F2 . C3 . G2 . D3 .  C3 . G2 . C3 . E3 . F2 . G2 . C3 . . .  F2 . C3 . C3 . G2 . G2 . D3 . C3 . . .'),
  },
  meal: {
    style: 'quiet', bpm: 72, lead: 'sine', leadGain: 0.07,
    melody: seq('E5 . . G5 . . A5 . G5 . . . E5 . . .  D5 . . E5 . . G5 . E5 . . . . . . .'),
    bass: seq('C3 . . . . . . . A2 . . . . . . .  F2 . . . . . . . G2 . . . . . . .'),
  },
  study: {
    style: 'quiet', bpm: 66, lead: 'triangle', leadGain: 0.06,
    melody: seq('C5 . . . E5 . . . D5 . . . G4 . . .  A4 . . . C5 . . . B4 . . . . . . .'),
    bass: seq('C3 . . . . . . . G2 . . . . . . .  F2 . . . . . . . G2 . . . . . . .'),
  },
  // ---- 首頁派對 ----
  opening: {
    style: 'song', bpm: 132, lead: 'square', leadGain: 0.14,
    melody: seq('G4 . C5 . E5 . G5 . G5 . E5 G5 . . C6 .  A5 . G5 . E5 . C5 . D5 . E5 . D5 . . .  F5 . A5 . C6 . A5 . G5 . E5 . C5 . D5 .  E5 . D5 . C5 . G4 . C5 . E5 . C6 . . .'),
    bass: seq('C3 . G2 . C3 . G2 . C3 . G2 . E3 . C3 .  F2 . C3 . F2 . C3 . G2 . D3 . G2 . D3 .  F2 . C3 . F2 . C3 . C3 . G2 . A2 . E3 .  F2 . G2 . C3 . G2 . C3 . G2 . C3 . . .'),
  },
  // ---- 明星劇場、診所、超市、洗澡 ----
  stage: {
    style: 'bg', bpm: 104, lead: 'triangle', leadGain: 0.19,
    melody: seq('C5 . E5 G5 C6 . G5 . A5 . F5 . G5 . . .  E5 . G5 C6 E6 . D6 . C6 . A5 . G5 . . .  F5 . A5 . G5 . E5 . D5 . G5 . C5 . . .'),
    bass: seq('C3 . G2 . C3 . E3 . F2 . C3 . G2 . D3 .  C3 . G2 . A2 . E3 . F2 . C3 . G2 . . .  F2 . C3 . C3 . G2 . G2 . D3 . C3 . . .'),
  },
  concert: {
    style: 'song', bpm: 120, lead: 'square', leadGain: 0.13,
    melody: seq('E5 . E5 . G5 . E5 . D5 . C5 . D5 . G4 .  E5 . E5 . G5 . A5 . G5 . E5 . D5 . . .  C5 . C5 . E5 . C5 . B4 . A4 . B4 . G4 .  C5 . D5 . E5 . G5 . A5 . G5 . C6 . . .'),
    bass: seq('C3 . G2 . C3 . G2 . G2 . D3 . G2 . D3 .  C3 . G2 . A2 . E3 . F2 . C3 . G2 . . .  A2 . E3 . A2 . E3 . E2 . B2 . E2 . B2 .  F2 . C3 . G2 . D3 . F2 . G2 . C3 . . .'),
  },
  clinic: {
    style: 'quiet', bpm: 84, lead: 'sine', leadGain: 0.16,
    melody: seq('G4 . C5 . E5 . D5 . C5 . . . A4 . . .  F4 . A4 . C5 . B4 . G4 . . . . . . .'),
    bass: seq('C3 . . . G2 . . . A2 . . . F2 . . .  F2 . . . C3 . . . G2 . . . G2 . . .'),
  },
  market: {
    style: 'bg', bpm: 118, lead: 'triangle', leadGain: 0.2,
    melody: seq('C5 D5 E5 . C5 . G5 . F5 . E5 . D5 . . .  E5 F5 G5 . E5 . C6 . A5 . G5 . E5 . . .  F5 . A5 . E5 . G5 . D5 . F5 . C5 . . .'),
    bass: seq('C3 . G2 . C3 . G2 . G2 . D3 . G2 . D3 .  C3 . G2 . A2 . E3 . F2 . C3 . F2 . C3 .  F2 . C3 . C3 . G2 . G2 . D3 . C3 . . .'),
  },
  // ---- 遊樂園：像旋轉木馬的風琴 ----
  amuse: {
    style: 'song', bpm: 138, lead: 'square', leadGain: 0.12,
    melody: seq('G4 . C5 . E5 . G5 . . . E5 . G5 . C6 .  B5 . A5 . G5 . E5 . F5 . D5 . . . . .  F4 . B4 . D5 . F5 . . . D5 . F5 . B5 .  A5 . G5 . F5 . D5 . E5 . C5 . . . . .'),
    bass: seq('C3 . G3 . G3 . C3 . G3 . G3 . C3 . G3 .  A2 . E3 . E3 . F2 . C3 . G2 . D3 . D3 .  G2 . D3 . D3 . G2 . D3 . D3 . G2 . D3 .  F2 . C3 . G2 . D3 . C3 . G3 . C3 . . .'),
  },
  // ---- 消防局：勇敢的進行曲 ----
  fire: {
    style: 'song', bpm: 120, lead: 'square', leadGain: 0.11,
    melody: seq('C5 . C5 . G4 . C5 . E5 . . . C5 . . .  D5 . D5 . B4 . D5 . F5 . . . D5 . . .  E5 . G5 . E5 . C5 . D5 . E5 . F5 . D5 .  E5 . C5 . G4 . B4 . C5 . . . . . . .'),
    bass: seq('C3 . . . G2 . . . C3 . . . G2 . . .  G2 . . . D3 . . . G2 . . . D3 . . .  C3 . . . E3 . . . F2 . . . G2 . . .  C3 . . . G2 . . . C3 . . . . . . .'),
  },
  // ---- 警察局（11/30）：精神、有節奏的巡邏小進行曲（G 大調，跟消防局的 C 大調分開）----
  police: {
    style: 'bg', bpm: 116, lead: 'triangle', leadGain: 0.19,
    melody: seq('G4 . B4 . D5 . . B4  D5 . G5 . . . D5 .  E5 . D5 . B4 . G4 .  A4 . . . . . . .  B4 . D5 . G5 . . D5  E5 . G5 . A5 . . .  G5 . E5 . D5 . B4 .  G4 . . . . . . .'),
    bass: seq('G2 . D3 . G2 . D3 .  G2 . D3 . G2 . D3 .  C3 . G3 . C3 . G3 .  D3 . A2 . D3 . A2 .  G2 . D3 . G2 . D3 .  C3 . G3 . C3 . G3 .  D3 . A2 . D3 . A2 .  G2 . D3 . G2 . . .'),
  },
  // ---- 登山：輕快的郊遊歌 ----
  hike: {
    style: 'song', bpm: 108, lead: 'triangle', leadGain: 0.16,
    melody: seq('E5 . D5 . C5 . D5 . E5 . E5 . E5 . . .  D5 . D5 . D5 . . . E5 . G5 . G5 . . .  E5 . D5 . C5 . D5 . E5 . E5 . E5 . C5 .  D5 . D5 . E5 . D5 . C5 . . . . . . .'),
    bass: seq('C3 . G3 . C3 . G3 . C3 . G3 . C3 . G3 .  G2 . D3 . G2 . D3 . C3 . G3 . C3 . G3 .  C3 . G3 . C3 . G3 . A2 . E3 . A2 . E3 .  G2 . D3 . G2 . D3 . C3 . G3 . C3 . . .'),
  },
  // ---- 歡樂島動物園：輕快的探險歌（木琴感） ----
  zoo: {
    style: 'bg', bpm: 120, lead: 'triangle', leadGain: 0.19,
    melody: seq('C5 . E5 G5 A5 . G5 .  E5 . C5 . D5 . . .  E5 . G5 A5 C6 . A5 .  G5 . E5 . G5 . . .  F5 . A5 . G5 . E5 .  D5 . E5 C5 D5 . . .  C5 . E5 G5 A5 . G5 E5  D5 . B4 . C5 . . .'),
    bass: seq('C3 . G3 . F2 . C3 .  A2 . E3 . G2 . D3 .  C3 . G3 . F2 . C3 .  C3 . G2 . C3 . . .  F2 . C3 . C3 . G2 .  G2 . D3 . G2 . D3 .  C3 . G3 . F2 . C3 .  G2 . D3 . C3 . . .'),
  },
  // ---- 郵輪：搖搖晃晃的海上華爾滋感 ----
  sea: {
    style: 'bg', bpm: 104, lead: 'sine', leadGain: 0.2,
    melody: seq('E5 . . G5 . . A5 . G5 . E5 .  D5 . . E5 . . C5 . . . . .  E5 . . G5 . . C6 . A5 . G5 .  A5 . . G5 . . E5 . . . . .'),
    bass: seq('C3 . G3 . C3 . A2 . E3 . A2 .  F2 . C3 . F2 . G2 . D3 . G2 .  C3 . G3 . C3 . A2 . E3 . A2 .  F2 . C3 . G2 . C3 . . . . .'),
  },
  // ---- 歡樂島海生館：水底的感覺（慢、像泡泡一樣的鐵琴、迴音、偶爾冒泡泡）11/19 ----
  aqua: {
    style: 'water', bpm: 76, lead: 'sine', leadGain: 0.18, echo: true, bubbles: true,
    melody: seq('E5 . G5 . B5 . . .  A5 . G5 . E5 . . .  D5 . E5 . G5 . A5 .  B5 . . . . . . .  C6 . B5 . G5 . . .  A5 . G5 . E5 . D5 .  E5 . . . G5 . E5 .  D5 . . . . . . .'),
    bass: seq('E2 . . . B2 . . .  C3 . . . G2 . . .  D3 . . . A2 . . .  E2 . . . B2 . . .  A2 . . . E3 . . .  C3 . . . G2 . . .  E2 . . . B2 . . .  B2 . . . . . . .'),
  },
  // ---- 纜車：輕輕搖、慢慢往上的感覺（風、高高的鈴聲）11/19 ----
  cable: {
    style: 'breeze', bpm: 92, lead: 'triangle', leadGain: 0.18,
    melody: seq('C5 . D5 . E5 . G5 . . . E5 . G5 . A5 .  C6 . . . A5 . G5 . E5 . . . D5 . . .  F5 . G5 . A5 . C6 . . . A5 . G5 . E5 .  D5 . E5 . C5 . . . . . . . . . . .'),
    bass: seq('C3 . . . G2 . . . A2 . . . E2 . . .  F2 . . . C3 . . . G2 . . . G2 . . .  F2 . . . C3 . . . A2 . . . E2 . . .  G2 . . . C3 . . . C3 . . . . . . .'),
  },
  // ---- 溪頭大學池（12/13）：竹林裡的笛子（五聲音階、慢慢的、有風） ----
  xitou: {
    style: 'breeze', bpm: 84, lead: 'sine', leadGain: 0.2,
    melody: seq('E5 . G5 . A5 . . .  G5 . E5 . D5 . . .  C5 . D5 . E5 . G5 .  E5 . . . . . . .  A5 . C6 . A5 . G5 .  E5 . G5 . A5 . . .  G5 . E5 . D5 . C5 .  D5 . . . . . . .'),
    bass: seq('A2 . . . E3 . . .  C3 . . . G2 . . .  A2 . . . E3 . . .  C3 . . . G2 . . .  F2 . . . C3 . . .  A2 . . . E3 . . .  C3 . . . G2 . . .  G2 . . . D3 . . .'),
  },
  bath: {
    style: 'song', bpm: 112, lead: 'triangle', leadGain: 0.2,
    melody: seq('G4 . B4 D5 G5 . D5 . E5 . C5 . B4 . . .  A4 . C5 E5 A5 . E5 . D5 . B4 . G4 . . .'),
    bass: seq('G2 . D3 . G2 . D3 . C3 . G2 . G2 . D3 .  A2 . E3 . A2 . E3 . D3 . A2 . G2 . . .'),
  },
};

let music = null;

// ---------- 編曲 ----------
// 每首曲子有 style：song＝活動歌（鼓最明顯）、bg＝場景背景音樂（輕鼓）、quiet＝安靜（不打鼓）
// 一格是八分音符；每半小節（4 格）用那時的低音當根音鋪一個和弦（根音＋五度＋八度，不會跟旋律打架）
const STYLE = {
  song: { pad: 0.07, bass: 0.26, lead: 1.15, octave: 0.32, kick: 0.85, clap: 0.32, hat: 0.07 },
  bg: { pad: 0.06, bass: 0.24, lead: 1.05, octave: 0.25, kick: 0.55, clap: 0.14, hat: 0.045 },
  quiet: { pad: 0.07, bass: 0.2, lead: 1.0, octave: 0.18, kick: 0, clap: 0, hat: 0 },
  // 水底：不打鼓、鋪底厚一點、低音軟
  water: { pad: 0.09, bass: 0.17, lead: 1.0, octave: 0.3, kick: 0, clap: 0, hat: 0 },
  // 微風：沒有大鼓，只有很輕的沙鈴
  breeze: { pad: 0.07, bass: 0.2, lead: 1.0, octave: 0.32, kick: 0, clap: 0, hat: 0.03 },
};

function osc(c, dest, freq, t, dur, { type = 'sine', gain = 0.2, attack = 0.01, release = null, lp = 0 } = {}) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  if (release == null) {
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  } else {
    // 鋪底：持續到最後才淡出
    g.gain.setValueAtTime(gain, t + Math.max(attack, dur - release));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  let node = o;
  if (lp) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.5;
    o.connect(f); node = f;
  }
  node.connect(g).connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
}
function hiss(c, nb, dest, t, dur, { freq = 2000, q = 1, gain = 0.2, type = 'bandpass' } = {}) {
  const s = c.createBufferSource();
  s.buffer = nb; s.loop = true;
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(dest);
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}
function kick(c, dest, t, gain) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(160, t);
  o.frequency.exponentialRampToValueAtTime(48, t + 0.13);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g).connect(dest);
  o.start(t); o.stop(t + 0.25);
  // 小喇叭聽得到的「咚」：一點中頻
  osc(c, dest, 330, t, 0.05, { type: 'triangle', gain: gain * 0.25, attack: 0.002 });
}
function clap(c, nb, dest, t, gain) {
  [0, 0.011, 0.022].forEach((d) => hiss(c, nb, dest, t + d, 0.03, { freq: 1500, q: 0.9, gain }));
  hiss(c, nb, dest, t + 0.03, 0.14, { freq: 1300, q: 0.7, gain: gain * 0.6 });
}

// 排一格（八分音符）的所有聲音
function scheduleStep(c, nb, dest, tr, i, t, stepDur) {
  const st = STYLE[tr.style] || STYLE.bg;
  const n = tr.melody[i % tr.melody.length];
  const b = tr.bass[i % tr.bass.length];
  // 旋律：主音色（方波過濾得柔一點）＋高八度的亮音
  if (n !== '.') {
    const f = hz(n);
    const lp = tr.lead === 'square' ? 2600 : 0;
    osc(c, dest, f, t, stepDur * 1.8, { type: tr.lead, gain: tr.leadGain * st.lead, lp });
    osc(c, dest, f * 2, t, stepDur * 1.2, { type: 'sine', gain: tr.leadGain * st.octave });
    // 迴音：三格後再小聲響一次（水底的空間感）
    if (tr.echo) osc(c, dest, f * 2, t + stepDur * 3, stepDur * 1.6, { type: 'sine', gain: tr.leadGain * 0.22, attack: 0.02 });
  }
  // 偶爾冒幾個泡泡（往上滑的小音）
  if (tr.bubbles && i % 8 === 6 && (i * 7919) % 5 < 2) {
    [0, 0.11, 0.2].forEach((d, k) => osc(c, dest, 500 + ((i + k * 3) % 5) * 90, t + d, 0.12, { type: 'sine', gain: 0.05 }));
  }
  // 低音：三角波＋高八度，iPad 小喇叭也聽得到
  if (b !== '.') {
    const f = hz(b);
    osc(c, dest, f, t, stepDur * 1.9, { type: 'triangle', gain: st.bass });
    osc(c, dest, f * 2, t, stepDur * 1.6, { type: 'sine', gain: st.bass * 0.45 });
  }
  // 和弦鋪底：每半小節一次
  if (i % 4 === 0 && b !== '.') {
    let root = hz(b);
    while (root < 220) root *= 2;
    const len = stepDur * 4;
    [1, 1.5, 2].forEach((m, k) => osc(c, dest, root * m, t, len, { type: 'triangle', gain: st.pad * (k === 0 ? 1 : 0.7), attack: 0.06, release: 0.12, lp: 1800 }));
  }
  // 鼓：大鼓在每拍一、三，拍手在二、四，沙鈴在反拍
  const pos = i % 8;
  if (st.kick && (pos === 0 || pos === 4)) kick(c, dest, t, st.kick);
  if (st.clap && (pos === 2 || pos === 6)) clap(c, nb, dest, t, st.clap);
  if (st.hat && pos % 2 === 1) hiss(c, nb, dest, t, 0.045, { freq: 8000, q: 0.8, gain: st.hat, type: 'highpass' });
}

export function playMusic(name) {
  if (!ctx) return;
  if (music?.name === name) return;
  stopMusic();
  const tr = TRACKS[name];
  if (!tr) return;
  const bus = ctx.createGain();
  bus.gain.value = 0.0001;
  bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.8);
  bus.connect(musicBus);
  const stepDur = 60 / tr.bpm / 2;
  const m = { name, bus, step: 0, next: ctx.currentTime + 0.1, start: ctx.currentTime + 0.1, beat: 60 / tr.bpm, timer: null };
  const tick = () => {
    // 背景分頁或休眠回來時，不要一口氣補排一堆音
    if (m.next < ctx.currentTime - 0.2) m.next = ctx.currentTime + 0.05;
    while (m.next < ctx.currentTime + 0.25) {
      scheduleStep(ctx, noiseBuf, bus, tr, m.step, m.next, stepDur);
      m.step++;
      m.next += stepDur;
    }
  };
  m.timer = setInterval(tick, 80);
  tick();
  music = m;
  if (ducked) duck(true);
}

// 目前音樂播到第幾拍（演唱會對拍子用）
export function musicBeat() {
  if (!ctx || !music) return null;
  return { beat: (ctx.currentTime - music.start) / music.beat, beatSec: music.beat, name: music.name };
}

// 離線算出一段音樂（試聽、測音量用）：回傳 Float32Array
export async function renderMusic(name, sec = 15, { vol = 'mid', sampleRate = 44100 } = {}) {
  const tr = TRACKS[name];
  const c = new OfflineAudioContext(1, Math.ceil(sec * sampleRate), sampleRate);
  const nb = c.createBuffer(1, sampleRate * 2, sampleRate);
  const d = nb.getChannelData(0);
  for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
  const master = c.createGain(); master.gain.value = 0.9;
  const lim = c.createDynamicsCompressor();
  lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 8; lim.attack.value = 0.004; lim.release.value = 0.2;
  master.connect(lim).connect(c.destination);
  const bus = c.createGain(); bus.gain.value = MUSIC_VOL[vol]; bus.connect(master);
  const stepDur = 60 / tr.bpm / 2;
  for (let i = 0, t = 0.05; t < sec - 0.3; i++, t += stepDur) scheduleStep(c, nb, bus, tr, i, t, stepDur);
  const buf = await c.startRendering();
  return buf.getChannelData(0);
}

// 單次播放一段旋律：notes = [[音, 拍], ...]，回傳總秒數
export function playTune(notes, bpm = 100, { lead = 'triangle', gain = 0.22 } = {}) {
  if (!ctx) return 0;
  const beat = 60 / bpm;
  let t = ctx.currentTime + 0.1;
  for (const [n, b] of notes) {
    if (n !== '.') {
      tone(hz(n), t, beat * b * 0.95, { type: lead, gain, dest: musicBus });
      tone(hz(n) / 2, t, beat * b * 0.95, { type: 'sine', gain: gain * 0.6, dest: musicBus });
    }
    t += beat * b;
  }
  return t - ctx.currentTime;
}
// 生日快樂歌的旋律（公有領域）
export const BIRTHDAY_SONG = [
  ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
  ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
  ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
  ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
];

// 調整目前背景音樂的音量（0~1），sec 秒內慢慢變過去
export function musicLevel(v, sec = 1) {
  if (!music || !ctx) return;
  music.bus.gain.cancelScheduledValues(ctx.currentTime);
  music.bus.gain.setTargetAtTime(Math.max(0.0001, v), ctx.currentTime, Math.max(0.05, sec / 3));
}

export function stopMusic() {
  if (!music) return;
  const m = music;
  music = null;
  clearInterval(m.timer);
  m.bus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
  setTimeout(() => m.bus.disconnect(), 1500);
}
