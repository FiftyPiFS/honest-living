/* Sound: all of it is made up on the spot, there are no recordings. */
import { VOICE } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { LIFE } from './life.js';
import { settings } from './settings.js';
import { G, anim } from './state.js';

let ac,
  speaker,
  master,
  mus,
  noiseB,
  sound = settings.sound,
  tune = 'market',
  beat = 0,
  nextT = 0;
function audio() {
  if (ac) return;
  try {
    ac = new (window.AudioContext || webkitAudioContext)();
  } catch (e) {
    return;
  }
  speaker = ac.createGain();
  speaker.connect(ac.destination);
  master = ac.createGain();
  master.connect(speaker);
  mus = ac.createGain();
  mus.connect(speaker);
  levels();
  noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = noiseB.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  nextT = ac.currentTime + 0.1;
  setInterval(sched, 60);
}
function tone(f, t, d, g, type = 'sine', out = master, f2, lp) {
  const o = ac.createOscillator(),
    a = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + 0.008);
  a.gain.exponentialRampToValueAtTime(0.0006, t + d);
  let n = o;
  if (lp) {
    const q = ac.createBiquadFilter();
    q.type = 'lowpass';
    q.frequency.value = lp;
    o.connect(q);
    n = q;
  }
  n.connect(a);
  a.connect(out);
  o.start(t);
  o.stop(t + d + 0.02);
}
function nz(t, d, g, f, type = 'bandpass', out = master, q = 1) {
  const s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    a = ac.createGain();
  s.buffer = noiseB;
  s.loop = true;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  a.gain.setValueAtTime(g, t);
  a.gain.exponentialRampToValueAtTime(0.0005, t + d);
  s.connect(b);
  b.connect(a);
  a.connect(out);
  s.start(t, Math.random() * 0.8);
  s.stop(t + d + 0.02);
}
const mid = n => 440 * 2 ** ((n - 69) / 12);
// D minor, tip-toeing: eight bars of walking bass, vibes on the off-beats, a clarinet that knows something
const BASS = [
  38, 41, 45, 44, 43, 46, 50, 49, 48, 45, 41, 40, 45, 43, 40, 37, 38, 45, 50, 48, 46, 45, 43, 41, 40, 43, 46, 40, 45,
  44, 43, 37,
];
const CH = [
  [65, 69, 72],
  [65, 70, 74],
  [64, 70, 72],
  [67, 70, 73],
  [65, 69, 76],
  [65, 69, 74],
  [64, 67, 74],
  [67, 70, 73],
];
const MEL = {
  0: 74,
  3: 77,
  4: 76,
  6: 74,
  7: 73,
  9: 74,
  18: 81,
  20: 80,
  21: 79,
  23: 77,
  25: 74,
  34: 74,
  35: 76,
  36: 77,
  38: 79,
  41: 81,
  44: 77,
  50: 74,
  52: 73,
  54: 70,
  57: 69,
};
function sched() {
  if (!ac || !sound || ac.state !== 'running') return;
  if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
  while (nextT < ac.currentTime + 0.22) {
    const b8 = beat % 64,
      sw = beat % 2 ? 0.07 : 0,
      t = nextT + sw,
      bar = b8 >> 3,
      calmT = 'edge lit end rock'.includes(tune);
    if (tune === 'train') {
      nz(t, 0.09, beat % 4 === 0 ? 0.16 : beat % 4 === 3 ? 0.1 : 0.045, beat % 4 ? 900 : 380, 'bandpass', mus);
      if (beat % 2 === 0) {
        const n = [38, 45, 41, 45, 38, 45, 43, 40, 36, 43, 40, 43, 37, 45, 43, 40][(b8 >> 1) % 16];
        tone(mid(n), t, 0.3, 0.42, 'triangle', mus, 0, 700);
      }
      if (beat % 128 >= 64 && MEL[b8]) tone(mid(MEL[b8] + 12), t, 0.6, 0.08, 'triangle', mus, 0, 1800);
      if (b8 === 60 && Math.random() < 0.5) for (const f of [622, 740, 932]) tone(f, t, 0.9, 0.05, 'triangle', mus);
      beat++;
      nextT += 0.19 / Math.max(0.45, anim.speed);
      continue;
    }
    if (tune === 'ship') {
      const k = beat % 48,
        br = Math.floor(k / 6),
        h = [
          [53, 69, 72, 77],
          [50, 65, 69, 74],
          [58, 65, 70, 74],
          [48, 64, 67, 72],
          [53, 69, 72, 77],
          [57, 64, 69, 72],
          [58, 65, 70, 74],
          [48, 64, 70, 72],
        ][br];
      if (k % 6 === 0) tone(mid(h[0] - 12), t, 0.7, 0.34, 'triangle', mus, 0, 700);
      if (k % 6 === 2 || k % 6 === 4) for (const n of h.slice(1)) tone(mid(n), t, 0.4, 0.05, 'triangle', mus, 0, 1500);
      if (beat % 96 >= 48 || k % 2 === 0) {
        const n = [
          81, 0, 84, 0, 81, 77, 79, 0, 77, 0, 74, 0, 74, 0, 77, 0, 81, 0, 79, 0, 0, 0, 76, 0, 81, 0, 84, 0, 86, 84, 88,
          0, 84, 0, 81, 0, 82, 0, 81, 0, 77, 0, 79, 0, 0, 0, 72, 0,
        ][k];
        if (n) {
          tone(mid(n), t, 0.55, 0.075, 'square', mus, 0, 1500);
          tone(mid(n), t, 0.7, 0.05, 'sine', mus);
        }
      }
      beat++;
      nextT += 0.2;
      continue;
    }
    if (calmT) {
      if (b8 % 8 === 0)
        CH[bar].forEach((n, i) => {
          const o = tune === 'lit' ? [62, 66, 69][i] + [0, 5, 7, 0, 9 - 12, 5, 7, 0][bar] : n;
          tone(mid(o - (i ? 0 : 12)), t, 3.4, 0.1, 'triangle', mus, 0, 900);
        });
      if (b8 % 4 === 2 || (tune === 'lit' && b8 % 2 === 0)) {
        const c =
          tune === 'lit'
            ? [74, 78, 81, 86][(b8 >> 1) % 4] + [0, 5, 7, 0, -3, 5, 7, 0][bar]
            : CH[bar][(b8 >> 2) % 3] + 12;
        tone(mid(c), t, 1.8, 0.08, 'sine', mus);
      }
      if (Math.random() < 0.12) nz(t, 1.6, 0.025, 420, 'bandpass', mus, 0.6);
    } else {
      if (beat % 2 === 0) {
        const n = BASS[b8 >> 1];
        tone(mid(n), t, 0.42, 0.5, 'triangle', mus, 0, 700);
        tone(mid(n + 12), t, 0.06, 0.1, 'square', mus, 0, 1200);
      }
      if (b8 % 4 === 2) nz(t, 0.12, 0.1, 5200, 'highpass', mus);
      if (beat % 2) nz(t, 0.05, 0.045, 7500, 'highpass', mus);
      if (b8 % 8 === 3 || b8 % 8 === 6) CH[bar].forEach(n => tone(mid(n), t, 0.9, 0.055, 'sine', mus));
    }
    if (tune !== 'lit' && beat % 128 >= 64 && MEL[b8]) {
      const f = mid(MEL[b8] - (calmT ? 0 : 0));
      tone(f, t, 0.5, 0.07, 'square', mus, 0, 1100);
      tone(f, t, 0.5, 0.06, 'sine', mus);
    }
    if (tune === 'rock' && b8 % 8 === 5) tone(mid(CH[bar][(b8 >> 3) % 3] + 24), t, 2.4, 0.06, 'sine', mus);
    if (G.f.wet && G.room === 'falls' && beat % 2 === 0) nz(t, 1.4, 0.22, 520, 'lowpass', mus);
    beat++;
    nextT += tune === 'market' ? 0.27 : 0.34;
  }
}
const music = n => {
  if (ROOMS[n]) tune = (n === 'edge' && G.f.lit) || (n === 'falls' && G.f.wet) ? 'lit' : ROOMS[n].tune || n;
  else {
    tune = n;
    beat = 0;
  }
};
// sound is never worth stopping the game for
const quietly = f => {
    if (ac && sound)
      try {
        f();
      } catch (e) {
        console.warn(e);
      }
  },
  sfx = n => quietly(() => effect(n)),
  babble = (who, text) => quietly(() => voice(who, text));
function effect(n) {
  const t = ac.currentTime;
  ({
    pat: () => nz(t, 0.1, 0.16, 420, 'lowpass'),
    plop: () => {
      tone(190, t, 0.11, 0.13, 'sine', master, 420);
      nz(t + 0.03, 0.09, 0.07, 1400);
    },
    tick: () => tone(1240, t, 0.07, 0.05, 'triangle'),
    step: () => nz(t, 0.07, 0.09, 240 + Math.random() * 90, 'lowpass'),
    get: () => [62, 69, 74, 77].forEach((q, i) => tone(mid(q + 12), t + i * 0.07, 0.5, 0.12, 'triangle')),
    bell: () => [2093, 5274, 6270].forEach(f => tone(f, t, 1.4, 0.09)),
    snip: () => [0, 0.11].forEach(q => nz(t + q, 0.04, 0.5, 2600, 'highpass')),
    meow: () => {
      tone(520, t, 0.28, 0.13, 'sawtooth', master, 860, 1800);
      tone(860, t + 0.26, 0.42, 0.12, 'sawtooth', master, 420, 1500);
    },
    whoomp: () => {
      nz(t, 0.9, 0.55, 340, 'lowpass');
      tone(70, t, 0.7, 0.4, 'sine', master, 150);
      [86, 90, 93, 98].forEach((q, i) => tone(mid(q), t + 0.25 + i * 0.09, 1.8, 0.05));
    },
    chug: () => {
      for (let i = 0; i < 18; i++) nz(t + i * 0.2, 0.15, 0.05 + i * 0.012, 300, 'lowpass');
      for (const f of [622, 740, 932]) tone(f, t + 1.6, 1.3, 0.06, 'triangle');
    },
    splash: () => {
      nz(t, 0.3, 0.3, 900);
      nz(t + 0.1, 0.4, 0.15, 2400);
    },
    whale: () => {
      tone(92, t, 1.6, 0.4, 'sine', master, 190);
      tone(184, t + 0.1, 1.5, 0.12, 'triangle', master, 390);
      tone(200, t + 1.5, 1.4, 0.32, 'sine', master, 110);
    },
    whoosh: () => nz(t, 2.6, 0.4, 600, 'bandpass'),
    scrub: () => {
      nz(t, 0.13, 0.25, 1800);
      nz(t + 0.15, 0.13, 0.2, 2300);
    },
    brake: () => {
      for (let i = 0; i < 9; i++) tone(1500 - i * 90, t + i * 0.36, 0.5, 0.05, 'sawtooth', master, 1200 - i * 80, 2600);
      nz(t, 3.4, 0.25, 3000, 'highpass');
    },
    rumble: () => {
      nz(t, 5, 0.9, 90, 'lowpass');
      tone(38, t, 4.5, 0.5, 'sine');
    },
    roar: () => {
      nz(t, 7, 0.9, 700, 'lowpass');
      nz(t + 0.4, 6, 0.3, 2600, 'highpass');
    },
    cheer: () => {
      for (let i = 0; i < 30; i++)
        tone(
          300 + Math.random() * 500,
          t + Math.random() * 1.8,
          0.5,
          0.018,
          'sawtooth',
          master,
          500 + Math.random() * 400,
          1600,
        );
      nz(t, 2.6, 0.12, 1500);
    },
    hiss: () => nz(t, 1.6, 0.12, 4200, 'highpass'),
    gong: () => {
      for (const [f, g] of [
        [98, 0.4],
        [147, 0.22],
        [221, 0.16],
        [317, 0.1],
        [466, 0.06],
      ])
        tone(f, t, 4.5, g);
      nz(t, 0.3, 0.2, 900);
    },
    honk: () => {
      tone(300, t, 0.18, 0.16, 'sawtooth', master, 240, 1400);
      tone(320, t + 0.22, 0.26, 0.16, 'sawtooth', master, 220, 1400);
    },
    chime: () => [74, 78, 81, 86].forEach((q, i) => tone(mid(q), t + i * 0.28, 2, 0.1)),
    toll: () => {
      for (const [f, g] of [
        [65, 0.5],
        [131, 0.3],
        [196, 0.2],
        [262, 0.16],
        [392, 0.08],
      ])
        tone(f, t, 7, g);
      nz(t, 0.2, 0.3, 400);
    },
    fmp: () => {
      nz(t, 0.25, 0.4, 180, 'lowpass');
      tone(70, t, 0.3, 0.3);
    },
    grind: () => {
      for (let i = 0; i < 14; i++) nz(t + i * 0.13, 0.16, 0.4 - i * 0.02, 500 - i * 24);
      nz(t + 2, 1.5, 0.3, 120, 'lowpass');
    },
  })[n]?.();
}
function voice(who, text) {
  const [f, ty, g] = who === 'crowd' ? [LIFE.voice(), 'triangle', 0.07] : VOICE[who],
    n = Math.min(22, Math.ceil(text.length / 4));
  for (let i = 0; i < n; i++) {
    const t = ac.currentTime + i * 0.085;
    if (text[i * 4] === ' ' && i % 3 === 0) continue;
    tone(f * (1 + 0.22 * Math.sin(i * 2.3 + text.length)), t, 0.075, g, ty, master, 0, 1300);
  }
}
// master carries voices and effects, mus the music. Both are as loud as the settings say
function levels() {
  sound = settings.sound;
  if (!ac) return;
  speaker.gain.value = sound ? 0.8 : 0;
  master.gain.value = settings.effects / 8;
  mus.gain.value = (0.32 * settings.music) / 8;
}

export { ac, audio, babble, levels, master, music, sfx, sound, tone };
