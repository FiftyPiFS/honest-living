/* An ice truck on the incline, which climbs the outside of the cliff from the cold store to the quay.
   anim.speed is how fast it is going up: less than nothing is down. */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, label, puff, rnd, seen, small } from '../../../src/engine/distance.js';
import { calm, ctx } from '../../../src/engine/dom.js';
import { sfx } from '../../../src/engine/sound.js';
import { G, T, anim, busy, travelled, view } from '../../../src/engine/state.js';

const hut = {},
  EXTRAS = [
    [300, 'hut'],
    [560, 'docker', 'GET AN OX!'],
    [700, 'matron'],
    [1500, 'oldboy', 'SLOW DOWN!'],
    [2300, 'hut'],
    [2520, 'urchin', 'Nyaaah!'],
    [3400, 'docker'],
    [3520, 'ragpicker', 'WRONG WAY!'],
    [4300, 'hut'],
    [4500, 'matron', 'MY WASHING!'],
    [5400, 'tough', 'Nobody cares!'],
    [5560, 'matron'],
    [6300, 'urchin', 'Lamp-boooy!'],
  ];
function layer(i) {
  if (i !== 1) return;
  // people by the line, gone in three seconds
  const W = 6800,
    off = travelled * 640;
  EXTRAS.forEach(([px, kind, text], n) => {
    const x = ((((px - off) % W) + W) % W) - 700;
    if (!seen(x, 300)) return;
    const y = 742;
    if (kind === 'hut') {
      ctx.save();
      ctx.translate(X(x), Y(y - 6));
      ctx.scale(view.s, view.s);
      ctx.transform(1, 0, -0.158, 1, 0, 0); // leaning, like the posts in truck_near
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
        '#4a4258',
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
      haze: 'rgba(70,36,84,.30)',
    });
    w.x = x;
    w.s = 0.5;
    w.fan = !!text;
    w.phase = n;
    small(w, y);
    if (text) label(text, x, y - 190, '#ffe6d0', 0.9);
  });
}

// the trucks on the other track, going the other way, loaded when this one is climbing
let other = null,
  nextTrucks = 7;
function enter() {
  other = null;
  nextTrucks = 7;
}
function step(dt) {
  if (calm || Math.abs(anim.speed) < 0.05) return;
  nextTrucks -= dt;
  if (nextTrucks <= 0 && !other) {
    other = { x: anim.speed > 0 ? 2300 : -1600 };
    nextTrucks = rnd(20, 30);
    if (!busy) sfx('whoosh');
  }
  if (other) {
    other.x -= dt * 1500 * Math.sign(anim.speed) * Math.max(0.4, Math.abs(anim.speed));
    if (other.x > 2400 || other.x < -1700) other = null;
  }
}
function outside() {
  if (!other) return;
  ctx.save();
  ctx.translate(X(other.x), Y(790));
  ctx.scale(view.s, view.s);
  const box = (x, y, w, h, fill, line = 8) =>
    Cast.poly(
      ctx,
      [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      fill,
      line,
    );
  for (let i = 0; i < 3; i++) {
    const x = i * 520;
    for (const b of [0, 1, 2]) {
      box(x + 24 + b * 148, -208, 136, 128, ['#8aa9cf', '#9ab8d8', '#7897c2'][(b + i) % 3]);
      if ((b + i) % 3) box(x + 30 + b * 148, -330, 128, 122, '#90afd3');
    }
    box(x, -80, 480, 30, '#3a3442');
    if (i) box(x - 44, -70, 48, 12, '#2c2834', 5);
    for (const w of [90, 390]) Cast.oval(ctx, x + w, -30, 34, 34, '#2c2834', 8);
  }
  ctx.restore();
}

const room_truck = {
  name: 'The ice incline',
  w: 2100,
  sky: 'sky_truck.webp',
  drift: [
    { im: 'truck_far.webp', y: 0, v: 130 },
    { im: 'truck_near.webp', y: 0, v: 640 },
  ],
  over: 'truck.webp',
  fg: 'truck_fg.webp',
  y0: 830,
  y1: 985,
  x0: 130,
  x1: 1960,
  tint: ['rgba(255,170,140,.10)', 'rgba(44,26,92,.42)'],
  rim: '#ff9f86',
  tune: 'train',
  shake: 1,
  npcs: [
    { who: 'rime', x: 1765, y: 850, s: 0.88, bw: 380, pose: () => ({ nomug: G.f.mug && !G.f.mugback }) },
    { fn: 'cat', x: 1010, y: 520, s: 0.72, pose: () => ({ has: '' }) },
  ],
  props: [{ im: 'truck_brakeice.webp', at: [1440, 540], when: () => !G.f.thaw }],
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
    ['view', 'undercity', 0, 40, 1600, 420, [1100, 880]],
  ],
  layer,
  enter,
  step,
  outside,
};

export { room_truck };
