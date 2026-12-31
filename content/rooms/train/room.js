/* The Number Seven */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, label, puff, rnd, seen, small } from '../../../src/engine/distance.js';
import { calm, ctx } from '../../../src/engine/dom.js';
import { T, scroll } from '../../../src/engine/draw.js';
import { sfx } from '../../../src/engine/sound.js';
import { G, anim, busy, view } from '../../../src/engine/state.js';

const hut = {},
  EXTRAS = [
    [300, 'hut'],
    [560, 'cutter', 'GET A HORSE!'],
    [700, 'cutter'],
    [1500, 'cutter', 'SLOW DOWN!'],
    [2300, 'hut'],
    [2520, 'urchin', 'Nyaaah!'],
    [3400, 'cutter'],
    [3520, 'cutter', 'WRONG WAY!'],
    [4300, 'hut'],
    [4500, 'matron', 'MY WASHING!'],
    [5400, 'cutter', 'Nobody cares!'],
    [5560, 'cutter'],
    [6300, 'urchin', 'Lamp-boooy!'],
  ];
function layer(i) {
  if (i !== 1) return;
  // people by the line, gone in three seconds
  const W = 6800,
    off = scroll * 640;
  EXTRAS.forEach(([px, kind, text], n) => {
    const x = ((((px + off) % W) + W) % W) - 700;
    if (!seen(x, 300)) return;
    const y = 742;
    if (kind === 'hut') {
      ctx.save();
      ctx.translate(X(x), Y(y - 6));
      ctx.scale(view.s, view.s);
      Cast.poly(
        ctx,
        [
          [-90, 0],
          [90, 0],
          [84, -118],
          [-84, -118],
        ],
        '#6b4a3a',
        8,
      );
      Cast.poly(
        ctx,
        [
          [-112, -112],
          [0, -196],
          [112, -112],
          [96, -100],
          [0, -172],
          [-96, -100],
        ],
        '#eef4ff',
        8,
      );
      Cast.poly(
        ctx,
        [
          [-54, -84],
          [-8, -84],
          [-8, -40],
          [-54, -40],
        ],
        '#ffc25e',
        7,
      );
      Cast.poly(
        ctx,
        [
          [22, -88],
          [62, -88],
          [62, 0],
          [22, 0],
        ],
        '#4a2f26',
        7,
      );
      ctx.restore();
      puff(x + 44, y - 190, '#dfe8ff', 5, 90, 1.1);
      return;
    }
    const w = (hut[n] = hut[n] || {
      L: Cast.look(kind),
      s: 0.5,
      dir: n % 2 ? 1 : -1,
      fan: 0,
      v: 0,
      haze: 'rgba(40,64,130,.30)',
    });
    w.x = x;
    w.s = 0.5;
    w.fan = !!text;
    w.phase = n;
    small(w, y);
    if (text) label(text, x, y - 190, '#dfeaff', 0.9);
  });
}

// the express, going the other way
let xp = null,
  nextExpress = 9;
function enter() {
  xp = null;
  nextExpress = 7;
}

function step(dt) {
  if (calm || anim.speed < 0.05) return;
  nextExpress -= dt;
  if (nextExpress <= 0 && !xp) {
    xp = { x: -3300 };
    nextExpress = rnd(20, 30);
    if (!busy) sfx('whoosh');
  }
  if (xp) {
    xp.x += dt * 1500 * Math.max(0.4, anim.speed);
    if (xp.x > 2300) xp = null;
  }
}

function express() {
  if (xp) {
    ctx.save();
    ctx.translate(X(xp.x), Y(790));
    ctx.scale(view.s, view.s);
    Cast.express(ctx, T);
    ctx.restore();
  }
}

const room_train = {
  name: 'The Number Seven',
  w: 2100,
  sky: 'sky_train.webp',
  drift: [
    { im: 'train_far.webp', y: 0, v: -46 },
    { im: 'train_near.webp', y: 0, v: -640 },
  ],
  over: 'train.webp',
  fg: 'train_fg.webp',
  y0: 830,
  y1: 985,
  x0: 130,
  x1: 1960,
  tint: ['rgba(190,215,255,.10)', 'rgba(18,24,74,.42)'],
  rim: '#b9d8ff',
  tune: 'train',
  snow: 1,
  shake: 1,
  npcs: [
    { who: 'rime', x: 1765, y: 850, s: 0.88, bw: 380, pose: () => ({ nomug: G.f.mug && !G.f.mugback }) },
    { fn: 'cat', x: 1010, y: 520, s: 0.72, pose: () => ({ has: '' }) },
  ],
  props: [{ im: 'train_brakeice.webp', at: [1440, 540], when: () => !G.f.thaw }],
  glows: [
    [410, 525, 110],
    [1702, 495, 110],
    [1870, 650, 160],
  ],
  spots: [
    ['tcat', 'Evidence', 920, 390, 190, 125, [1010, 870]],
    ['rime', 'Hanneke Rime', 1660, 480, 210, 370, [1580, 890]],
    ['brake', 'brake wheel', 1460, 530, 160, 280, [1470, 870]],
    ['salt', 'barrel', 1270, 650, 130, 170, [1300, 880]],
    ['mail', 'mail sack', 635, 690, 180, 145, [760, 880]],
    ['fish', 'block of ice', 465, 600, 160, 215, [560, 880]],
    ['tlamp', 'lantern', 370, 440, 80, 110, [420, 880]],
    ['ice', 'ice', 40, 470, 1160, 350, [900, 890]],
    ['van', 'brake van', 1610, 310, 490, 500, [1900, 890]],
    ['view', 'mountains', 0, 40, 1600, 420, [1100, 880]],
  ],
  layer,
  enter,
  step,
  express,
};

export { room_train };
