/* Everybody who speaks: the colour of their words, how their voice sounds [pitch, wave, loudness], and their letter in the old script shorthand.
   "tall" is how high above their feet the words go, if the room doesn't say. */
const CAST = {
  crowd: { colour: '#f1e6d8' },
  huddle: { colour: '#cfc3cc', voice: [300, 'sine', 0.05] },
  tobin: { colour: '#ffe3a3', voice: [330, 'triangle', 0.07], letter: 't' },
  pel: { colour: '#ffb3a0', voice: [205, 'triangle', 0.09], letter: 'p' },
  quibb: { colour: '#b9d3ff', voice: [420, 'sine', 0.07], letter: 'q' },
  tull: { colour: '#ffc46b', voice: [150, 'sawtooth', 0.045], letter: 'u' },
  keel: { colour: '#ffd9a0', voice: [260, 'sawtooth', 0.06], tall: 440, letter: 'k' },
  marl: { colour: '#ffe08a', voice: [190, 'triangle', 0.08], tall: 366, letter: 'm' },
  rime: { colour: '#ffc9b0', voice: [165, 'triangle', 0.09], tall: 382, letter: 'r' },
  teal: { colour: '#a5f0e6', voice: [360, 'triangle', 0.07], tall: 352, letter: 'c' },
  dame: { colour: '#dcc8ff', voice: [470, 'triangle', 0.06], tall: 200, letter: 'd' },
  whale: { colour: '#bfe3ff' },
  gran: { colour: '#f3c6ff', voice: [300, 'sawtooth', 0.04], letter: 'g' },
  maddock: { colour: '#ffb98a', voice: [140, 'triangle', 0.1], letter: 'o' },
  fen: { colour: '#9ff0cf', voice: [390, 'triangle', 0.07], letter: 'f' },
  sallow: { colour: '#ffcf70', voice: [230, 'sawtooth', 0.04], letter: 's' },
  abbot: { colour: '#ff9f9f', voice: [350, 'sawtooth', 0.045], letter: 'a' },
  dennick: { colour: '#b8dcec', voice: [180, 'triangle', 0.09], letter: 'e' },
  cuthbert: { colour: '#d8b99a', voice: [105, 'triangle', 0.12], letter: 'b' },
  ulla: { colour: '#ffe2a0', voice: [215, 'triangle', 0.09], letter: 'w' },
  grice: { colour: '#cfd6f5', voice: [200, 'sine', 0.09], letter: 'j' },
  lady: { colour: '#f0c0ff', voice: [480, 'triangle', 0.06], letter: 'l' },
  holm: { colour: '#c9c4dd', voice: [290, 'sine', 0.08], letter: 'h' },
  pym: { colour: '#a8e6e0', voice: [430, 'sine', 0.07], letter: 'y' },
  vane: { colour: '#c8c4ff', voice: [340, 'triangle', 0.07], letter: 'v' },
  mossop: { colour: '#b8e8c4', voice: [160, 'sine', 0.09], letter: 'x' },
  harbin: { colour: '#b4c4f4', voice: [185, 'triangle', 0.09], letter: 'n' },
  parrot: { colour: '#ff8a7a', voice: [620, 'sawtooth', 0.04], letter: 'z' },
  nobby: { colour: '#dccaa0', voice: [240, 'triangle', 0.08], letter: 'i' }
};
const pick = k => Object.fromEntries(Object.entries(CAST).filter(([, v]) => v[k]).map(([i, v]) => [i, v[k]]));
const talkers = pick('colour'), VOICE = pick('voice'), tall = pick('tall'), WHO = Object.fromEntries(Object.entries(CAST).filter(([, v]) => v.letter).map(([i, v]) => [v.letter, i]));
const PEOPLE = new Set(Object.keys(VOICE).filter(p => p !== 'tobin' && p !== 'huddle')); // a plain tap talks to these

export { PEOPLE, VOICE, WHO, talkers, tall };
