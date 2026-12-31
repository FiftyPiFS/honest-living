/* Acts out the rules that book.js finds. */
import { REFUSALS } from '../../content/refusals.js';
import { drawInv, give, owe, paid, take } from '../engine/bag.js';
import { card, voyage } from '../engine/covers.js';
import { $fade, enter, music, stroll, walk } from '../engine/move.js';
import { sfx } from '../engine/sound.js';
import { choose, say } from '../engine/speech.js';
import { G, T, actor, chapter, view, wait } from '../engine/state.js';
import { PIECES, book, fits, here, test } from './book.js';

const SIDE = { left: -1, right: 1 },
  MOOD = { happy: 1, plain: 0, sad: -1 };
const hush = args => args.at(-1) === 'quietly' && args.pop(); // no chime: for swaps, such as a pole for a lit pole
const inHand = i => {
  if (actor.reach) actor.tool = i; // what he's handed while his arm is out, such as a pole that has just been lit
};
const DO = {
  gain: async (...items) => {
    const q = hush(items);
    for (const i of items) {
      give(i);
      inHand(i);
    }
    if (!q) sfx('get');
  },
  lose: async (...items) => {
    for (const i of items) {
      take(i);
      if (actor.tool === i) actor.tool = '';
    }
  },
  // borrowing hands Tobin the thing and writes it in the ledger; returning takes it back and crosses it out. Some debts, like a flame, are only ever in the ledger.
  borrow: async (...a) => {
    const q = hush(a),
      [i, , thing = i] = a;
    give(thing);
    inHand(thing);
    if (!q) sfx('get');
    owe(i);
  },
  return: async i => {
    take(i);
    if (actor.tool === i) actor.tool = '';
    paid(i);
  },
  owe: async i => owe(i),
  settle: async i => paid(i),
  set: async (...flags) => {
    for (const f of flags) G.f[f] = 1;
  },
  clear: async (...flags) => {
    for (const f of flags) G.f[f] = 0;
  },
  wait: async ms => wait(+ms),
  sound: async s => sfx(s),
  music: async t => music(t),
  enter: async (room, x, y, side = 'right') => {
    await enter(room, +x, +y, SIDE[side]);
    await arrive();
  },
  voyage: async route => voyage(route),
  card: async () => card(...book.chapters[chapter()].card),
  begin: n => beginChapter(+n),
  refuse: () => refuse('take'),
  walk: (x, y) => walk(+x, +y),
  reach: async ms => {
    actor.reach = 1;
    if (ms) {
      await wait(+ms);
      actor.reach = 0;
    }
  },
  hold: async i => {
    actor.tool = i;
  },
  lower: async () => {
    actor.reach = 0;
  },
  face: async side => {
    actor.dir = SIDE[side];
  },
  mood: async m => {
    actor.mood = MOOD[m];
  },
  stroll: async (who, x) => stroll(G.room, who, +x),
  watch: async (x, hold) => {
    view.focus = x && +x;
    view.hold = hold ? view.focus : undefined;
  },
  run: async (name, n) => PIECES[name](n),
};

// Tobin says why not
let refused = 0;
const refuse = why => {
  const l = REFUSALS[why];
  return say('tobin', l[(why === 'take' ? refused++ : Math.floor(T)) % l.length]);
};
// resolves to 'stop' or 'end' if it met one; 'end' also closes the conversation it is part of
async function play(steps) {
  for (const s of steps) {
    if (s.do === 'say') await say(s.who, s.text);
    else if (s.do === 'if') {
      const way = test(s.when) ? s.then : s.otherwise;
      const cut = way && (await play(way));
      if (cut) return cut;
    } else if (s.do === 'menu')
      await choose(() =>
        s.choices.map(c => test(c.when) && [c.text, async () => (await play(c.body)) === 'end' || c.end]),
      );
    else if (s.do === 'fade') await $fade(() => play(s.body));
    else if (s.do === 'one of') await play([s.from[Math.floor(T) % s.from.length]]);
    else if (s.do === 'go') {
      if ((await part(s.args[0])) === 'end') return 'end';
    } else if (s.do === 'stop' || s.do === 'end') return s.do;
    else await DO[s.do](...s.args);
  }
}
async function part(name) {
  for (const s of here()) {
    const p = s.parts[name];
    if (p) {
      const r = fits(p);
      return r && play(r.body);
    }
  }
  throw Error(`no part called ${name}`);
}

// a rule, as something to do
const doing = r => r && (() => play(r.body));
async function arrive() {
  const c = book.chapters[chapter()],
    rules = [book.rooms[G.room], c?.rooms[G.room], c?.shared].map(s => fits(s?.enter)); // all chosen before "first time" stops being true
  G.f['v_' + G.room] = 1;
  for (const r of rules) if (r) await play(r.body);
}

// start chapter n: put everything in its place, then play the "begin" part of its shared.scene
async function beginChapter(n) {
  book.chapters[n].start?.();
  drawInv();
  await part('begin');
}

export { beginChapter, doing, refuse };
