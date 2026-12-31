/* Acts out what scene.js has read. For a tap it looks, in this order, at: this chapter's file for this room, this chapter's shared.scene,
   and the room's own file. The first rule that fits wins. Nothing comes from another chapter. */
import { insist } from '../engine/loading.js';
import { ROOMS } from '../../content/rooms/index.js';
import { drawInv, give, owe, paid, take } from '../engine/bag.js';
import { T } from '../engine/draw.js';
import { refuse } from '../engine/input.js';
import { $fade, enter, stroll, walk } from '../engine/move.js';
import { music, sfx } from '../engine/sound.js';
import { card, choose, say, voyage } from '../engine/speech.js';
import { G, actor, chapter, has, view, wait } from '../engine/state.js';
import { parse, parseTodo } from './scene.js';

const book = { chapters: {}, rooms: {} }; // chapters[n] = { rooms, shared, todo, card, start }
const CHECKS = {},
  PIECES = {}; // JavaScript that scenes can call on with "is NAME" and "run NAME"

const here = () => {
  const c = book.chapters[chapter()];
  return [c?.rooms[G.room], c?.shared, book.rooms[G.room]].filter(Boolean);
};
const owes = i => G.led.some(l => l[0] === i && !l[1]);
function test(c) {
  if (!c) return true;
  if (c.any) return c.any.some(test);
  if (c.all) return c.all.every(test);
  if (c.not) return !test(c.not);
  if (c.flag) return !!G.f[c.flag];
  if (c.has) return has(c.has);
  if (c.owes) return owes(c.owes);
  if (c.at) return G.room === c.at;
  if (c.chapter) return chapter() === +c.chapter;
  if (c.first) return !G.f['v_' + G.room];
  return !!CHECKS[c.is]();
}
const fits = rules => rules?.find(r => test(r.when));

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
  enter: async (room, x, y, side = 'right') => enter(room, +x, +y, SIDE[side]),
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

const found = r => r && (() => play(r.body));
function rule(from, id, verb, item) {
  for (const s of here()) {
    const r = s[from][id]?.rules.find(r => r.on.some(o => o.verb === verb && o.item === item) && test(r.when));
    if (r) return found(r);
  }
}
const spotRule = (id, verb, item) => rule('spots', id, verb, item),
  itemRule = (id, verb) => rule('items', id, verb);
const combine = pair => {
  for (const s of here()) {
    const r = fits(s.combos[pair]);
    if (r) return found(r);
  }
};
// is there anything here for this verb, besides being turned down?
const written = (id, verb) => {
  for (const s of here()) {
    const r = s.spots[id]?.rules.find(r => r.on.some(o => o.verb === verb && !o.item) && test(r.when));
    if (r) return r.body.some(b => b.do !== 'stop' && b.do !== 'refuse');
  }
  return false;
};
// what a plain tap does, if the scene says: exit and switch use the thing, loose picks it up, person talks to it
const tapKind = id => {
  for (const s of here()) {
    const t = s.spots[id]?.tap;
    if (t) return test(t.when) ? t.kind : null;
  }
};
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
const todoNow = () => book.chapters[chapter()].todo.filter(t => test(t.when));

const read = async (path, as = parse) => {
  const text = await insist(async () => {
    const r = await fetch(path);
    if (!r.ok) throw Error(`${path}: ${r.status}`);
    return r.text();
  });
  try {
    return as(text);
  } catch (e) {
    throw Error(`${path}:${e.line || ''} ${e.message}`);
  }
};
async function loadScenes(chapters, rooms) {
  await Promise.all([
    ...rooms.map(async r => {
      Object.assign(PIECES, ROOMS[r].pieces);
      book.rooms[r] = await read(`content/rooms/${r}/${r}.scene`);
    }),
    ...chapters.map(async c => {
      const b = (book.chapters[c.number] = { rooms: {}, card: c.card, start: c.start?.bind(c) });
      Object.assign(PIECES, c.pieces);
      Object.assign(CHECKS, c.checks);
      await Promise.all([
        read(`content/chapters/${c.folder}/todo.scene`, parseTodo).then(t => (b.todo = t)),
        ...c.scenes.map(async s => {
          const scene = await read(`content/chapters/${c.folder}/${s}.scene`);
          if (s === 'shared') b.shared = scene;
          else b.rooms[s] = scene;
        }),
      ]);
    }),
  ]);
}

export { arrive, beginChapter, combine, itemRule, loadScenes, spotRule, tapKind, todoNow, written };
