/* Everybody who speaks: the colour of their words, and how their voice sounds [pitch, wave, loudness].
   "tall" is how high above their feet the words go, if the room doesn't say. */
const CAST = {
  crowd: { colour: '#f1e6d8' },
  huddle: { colour: '#cfc3cc', voice: [300, 'sine', 0.05] },
  tobin: { colour: '#ffe3a3', voice: [330, 'triangle', 0.07] },
  pel: { colour: '#ffb3a0', voice: [205, 'triangle', 0.09] },
  quibb: { colour: '#b9d3ff', voice: [420, 'sine', 0.07] },
  tull: { colour: '#ffc46b', voice: [150, 'sawtooth', 0.045] },
  keel: { colour: '#ffd9a0', voice: [260, 'sawtooth', 0.06], tall: 440 },
  marl: { colour: '#ffe08a', voice: [190, 'triangle', 0.08], tall: 366 },
  rime: { colour: '#ffc9b0', voice: [165, 'triangle', 0.09], tall: 382 },
  teal: { colour: '#a5f0e6', voice: [360, 'triangle', 0.07], tall: 352 },
  dame: { colour: '#dcc8ff', voice: [470, 'triangle', 0.06], tall: 200 },
  hobday: { colour: '#d5dbe6', voice: [175, 'sine', 0.08] },
  whale: { colour: '#bfe3ff' },
  gran: { colour: '#f3c6ff', voice: [300, 'sawtooth', 0.04] },
  maddock: { colour: '#ffb98a', voice: [140, 'triangle', 0.1] },
  fen: { colour: '#9ff0cf', voice: [390, 'triangle', 0.07] },
  sallow: { colour: '#ffcf70', voice: [230, 'sawtooth', 0.04] },
  abbot: { colour: '#ff9f9f', voice: [350, 'sawtooth', 0.045] },
  dennick: { colour: '#b8dcec', voice: [180, 'triangle', 0.09] },
  cuthbert: { colour: '#d8b99a', voice: [105, 'triangle', 0.12] },
  ulla: { colour: '#ffe2a0', voice: [215, 'triangle', 0.09] },
  grice: { colour: '#cfd6f5', voice: [200, 'sine', 0.09] },
  lady: { colour: '#f0c0ff', voice: [480, 'triangle', 0.06] },
  holm: { colour: '#c9c4dd', voice: [290, 'sine', 0.08] },
  pym: { colour: '#a8e6e0', voice: [430, 'sine', 0.07] },
  vane: { colour: '#c8c4ff', voice: [340, 'triangle', 0.07] },
  mossop: { colour: '#b8e8c4', voice: [160, 'sine', 0.09] },
  harbin: { colour: '#b4c4f4', voice: [185, 'triangle', 0.09] },
  parrot: { colour: '#ff8a7a', voice: [620, 'sawtooth', 0.04] },
  warder: { colour: '#c6c9b8', voice: [150, 'sawtooth', 0.05] },
  nobby: { colour: '#dccaa0', voice: [240, 'triangle', 0.08] },
};
const pick = k =>
  Object.fromEntries(
    Object.entries(CAST)
      .filter(([, v]) => v[k])
      .map(([i, v]) => [i, v[k]]),
  );
const talkers = pick('colour'),
  VOICE = pick('voice'),
  tall = pick('tall');
const PEOPLE = new Set(Object.keys(VOICE).filter(p => p !== 'tobin' && p !== 'huddle')); // a plain tap talks to these

export { PEOPLE, VOICE, talkers, tall };
