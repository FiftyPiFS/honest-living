/* Mother Sallow's */
import { Cast } from '../../../src/art/cast.js';
import { ctx } from '../../../src/engine/dom.js';
import { F, anim, tween, view } from '../../../src/engine/state.js';

const npc = who => room_hock.npcs.find(n => n.who === who);
/* Evidence and the rings. anim.loot says where the green ring is: '' for in its case, or 'cat', 'floor' or 'hand'.
   The view follows her until the scene says "watch". */
const cat = () => npc('evidence'),
  COUNTER = 655,
  FLOOR = 850,
  DROPPED = [449, 852];
const follow = c => {
  view.focus = view.hold = c.x;
};
async function trot(x, speed = 330) {
  const c = cat(),
    from = c.x,
    d = Math.abs(x - from);
  if (d < 2) return;
  c.flip = x < from;
  c.walk = 1;
  await tween(
    v => {
      c.phase = v * d * 0.03;
      c.x = from + (x - from) * v;
      follow(c);
    },
    0,
    1,
    (d / speed) * 1000,
    q => q,
  );
  c.walk = 0;
}
async function leap(x, y, s, ms, up) {
  const c = cat(),
    a = { ...c };
  c.flip = x < a.x;
  c.walk = 0;
  c.shadow = false;
  await tween(
    v => {
      c.x = a.x + (x - a.x) * v;
      c.y = a.y + (y - a.y) * v - up * Math.sin(v * Math.PI);
      c.s = a.s + (s - a.s) * v;
      follow(c);
    },
    0,
    1,
    ms,
    q => q,
  );
  c.shadow = y === FLOOR;
}
const ease = (key, to, ms) => {
  const c = cat();
  return tween(
    v => {
      c[key] = v;
    },
    c[key],
    to,
    ms,
  );
};

const room_hock = {
  name: "Mother Sallow's",
  w: 2100,
  bg: 'hock.webp',
  mid: 'hock_mid.webp',
  y0: 815,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(255,214,150,.12)', 'rgba(50,28,30,.40)'],
  rim: '#ffd08a',
  tune: 'market',
  glows: [
    [546, 372, 110],
    [1406, 380, 110],
    [1880, 350, 90],
  ],
  npcs: [
    { who: 'sallow', x: 975, y: 800, s: 0.88, h: 335, back: 1 },
    {
      who: 'evidence',
      fn: 'cat',
      x: 116,
      y: 706,
      s: 0.72,
      base: 90,
      shadow: false,
      sniff: 0,
      sit: 0,
      busy: 0,
      when: () => !F().ch2 && F().skim && F().crab && (!F().wick || cat().busy),
      pose: () => ({ has: anim.loot === 'cat' ? 'ring' : '', sniff: cat().sniff, sit: cat().sit }),
    },
    { who: 'cuthbert', x: 1560, y: 850, s: 0.9, h: 335, when: () => F().guard, pose: () => ({}) },
  ],
  props: [
    { im: 'hock_ring.webp', quick: 1, when: () => !anim.loot },
    { im: 'hock_nocoat.webp', at: [1530, 380], when: () => F().coat },
    { im: 'hock_nohands.webp', at: [1730, 250], when: () => F().ch5 },
  ],
  after: () => {
    if (anim.loot !== 'floor') return;
    ctx.save();
    ctx.translate((DROPPED[0] - view.x) * view.s, DROPPED[1] * view.s - view.y);
    ctx.scale(view.s * 0.8, view.s * 0.8);
    ctx.rotate(1.9);
    Cast.ring(ctx);
    ctx.restore();
  },
  pieces: {
    'cat-jumps-up': async () => {
      cat().busy = 1;
      await leap(330, FLOOR, 0.8, 420, 40);
      await trot(900);
      await leap(1040, COUNTER, 0.72, 520, 110);
    },
    'cat-sniffs-red': async () => {
      await trot(1092, 200);
      await ease('sniff', 1, 300);
    },
    'cat-insulted': async () => {
      await ease('sniff', 0, 140);
      const c = cat(),
        x = c.x;
      await tween(
        v => {
          c.x = x - 16 * v;
        },
        0,
        1,
        160,
      );
    },
    'cat-sits-on-blue': async () => {
      await trot(1214, 200);
      cat().flip = true;
      await ease('sit', 1, 260);
    },
    'cat-takes-green': async () => {
      await ease('sit', 0, 220);
      await trot(1266, 200);
      cat().flip = true;
      await ease('sniff', 1, 260);
      anim.loot = 'cat';
      await ease('sniff', 0, 160);
    },
    'cat-runs-off': async () => {
      await leap(1000, FLOOR, 0.8, 420, 50);
      await trot(510, 800);
    },
    'cat-drops-ring': async () => {
      await ease('sniff', 1, 200);
      anim.loot = 'floor';
      await ease('sniff', 0, 200);
    },
    'pick-up-ring': () => {
      anim.loot = 'hand';
    },
    'ring-goes-back': () => {
      anim.loot = '';
    },
    'cat-leaves': async () => {
      await trot(2010, 620);
      cat().busy = 0;
    },
  },
  spots: [
    ['pcat', 'Evidence', 40, 580, 170, 130, [260, 870], () => !F().ch2 && F().skim && F().crab && !F().wick],
    ['sallow', 'Mother Sallow', 860, 470, 230, 190, [975, 860]],
    ['rings', 'three rings', 1130, 580, 160, 80, [1200, 860]],
    ['pcuth', 'Small Cuthbert', 1450, 480, 220, 380, [1380, 880], () => F().guard],
    ['hhands', 'pair of hands', 1750, 280, 130, 260, [1800, 860], () => !F().ch5],
    ['hcoat', 'coat', 1570, 430, 220, 330, [1560, 870], () => !F().coat],
    ['humb', 'umbrellas', 240, 590, 130, 190, [330, 860]],
    ['hcrate', 'crate', 20, 640, 170, 130, [220, 870]],
    ['shelfl', 'shelves', 90, 190, 370, 390, [330, 860]],
    ['shelfm', 'shelves', 500, 160, 1220, 250, [1000, 860]],
    ['hout', 'door', 1950, 470, 150, 290, [1940, 860]],
  ],
};

export { room_hock };
