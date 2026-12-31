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
// T is the picture's clock, in seconds. started: he's playing, not on the title screen. speaking: who is. skip: hurries along whatever the story is waiting for.
// litA: how bright Lamp Seven is. travelled: how far the train or ship has gone
let T = 0,
  started = false,
  speaking = null,
  skip = null,
  litA = 0,
  travelled = 0;
const tick = dt => (T += dt),
  setStarted = b => (started = b),
  setSpeaking = w => (speaking = w),
  setSkip = f => (skip = f),
  setLit = a => (litA = a),
  setTravelled = x => (travelled = x);
const F = () => G.f,
  has = i => G.inv.includes(i);
const img = {},
  actor = { x: 1290, y: 880, dir: 1, phase: 0, walk: 0, reach: 0, mood: 0 },
  crab = { show: 0, phase: 0 },
  cat2 = { show: 0, phase: 0 };
const view = { s: 1, x: 0, y: 0, w: 0, h: 0, room: null }; // room: the one being drawn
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
// over ms, from a to b. It holds still while the menu is open, as wait does
const tween = (f, a, b, ms, ease = q => q * q * (3 - 2 * q)) =>
  new Promise((r, no) => {
    let t0 = performance.now(),
      l = t0;
    const go = t => {
      if (paused) t0 += t - l;
      l = t;
      const q = Math.min(1, Math.max(0, (t - t0) / ms));
      try {
        f(a + (b - a) * ease(q));
      } catch (e) {
        return no(e);
      }
      q < 1 ? requestAnimationFrame(go) : r();
    };
    requestAnimationFrame(go);
  });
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
  T,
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
  litA,
  paused,
  save,
  setBusy,
  setG,
  setItem,
  setLit,
  setPaused,
  setSkip,
  setSpeaking,
  setStarted,
  setTravelled,
  setVerb,
  skip,
  speaking,
  started,
  tick,
  travelled,
  tween,
  verb,
  view,
  wait,
};
