/* What the game knows. G is the save: put anything that has to last in there. Everything else here is forgotten on reload. */
const fresh = () => ({ room: 'market', x: 1290, y: 880, inv: [], f: {}, led: [] });
let G = fresh(),
  verb = '',
  item = '',
  busy = false;
const setG = g => (G = g),
  setVerb = v => (verb = v),
  setItem = i => (item = i),
  setBusy = b => (busy = b);
const F = () => G.f,
  has = i => G.inv.includes(i);
const img = {},
  actor = { x: 1290, y: 880, dir: 1, phase: 0, walk: 0, reach: 0, mood: 0 },
  crab = { show: 0, phase: 0 },
  cat2 = { show: 0, phase: 0 };
const view = { s: 1, x: 0, y: 0, w: 0, h: 0 };
const anim = {
  ox: 0,
  landed: 0,
  umb: 0,
  quill: 0,
  sit: 0,
  water: 0,
  trainX: null,
  red: 0,
  whaleY: 900,
  happy: 0,
  speed: 1,
};
const chapter = () => {
  const f = G.f;
  return f.ch5 ? 5 : f.ch4 ? 4 : f.ch3 ? 3 : f.ch2 ? 2 : 1;
};
const ledger = entries => {
  for (const i in entries) if (!G.led.some(l => l[0] === i)) G.led.push([i, entries[i]]);
}; // adds what's missing: { pole: 1 } is a pole that has been returned
// while a menu is open the story waits at its next pause
let paused = null,
  unpause;
const setPaused = on => {
  if (on && !paused) paused = new Promise(r => (unpause = r));
  else if (!on && paused) {
    paused = null;
    unpause();
  }
};
const wait = ms => new Promise(r => setTimeout(r, ms)).then(() => paused);
const save = () => {
  if (busy) return;
  G.x = actor.x;
  G.y = actor.y;
  try {
    localStorage.setItem('honest-living', JSON.stringify(G));
  } catch (e) {}
};

export {
  F,
  G,
  actor,
  anim,
  busy,
  cat2,
  chapter,
  crab,
  fresh,
  has,
  img,
  item,
  ledger,
  paused,
  save,
  setBusy,
  setG,
  setItem,
  setPaused,
  setVerb,
  verb,
  view,
  wait,
};
