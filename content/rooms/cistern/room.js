/* The Second Cistern */
import { Cast, INK } from '../../../src/art/cast.js';
import { X, Y, crowdsFar, lane, pick, puff, rnd } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { glow } from '../../../src/engine/paint.js';
import { F, anim, view } from '../../../src/engine/state.js';

function far(dt) {
  crowdsFar(dt);
  for (const [x, y] of [
    [1010, 250],
    [860, 380],
    [1230, 170],
  ])
    puff(x, y, '#8fb8ae', 4, 70, 0.8);
  const b = lane(22, 0, 1700) + 500;
  ctx.save();
  ctx.fillStyle = '#4a2f22';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4 * view.s;
  ctx.beginPath();
  ctx.moveTo(X(b - 60), Y(690));
  ctx.lineTo(X(b + 64), Y(690));
  ctx.lineTo(X(b + 48), Y(706));
  ctx.lineTo(X(b - 48), Y(706));
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();
  glow(b + 50, 676, 46, 'rgba(255,200,110,.7)', 0.6);
}

function fill(add) {
  [
    [860, 1240, 660],
    [860, 1240, 556],
    [860, 1240, 381],
    [895, 1205, 206],
    [390, 640, 206],
    [1470, 1700, 206],
  ].forEach(([p0, p1, y], k) =>
    add(k > 3 ? 2 : 3, () => ({
      L: Cast.look(pick(['matron', 'matron', 'oldboy', 'urchin', 'ragpicker', 'tough', 'parent']), 1),
      x: rnd(p0, p1),
      a: p0,
      b: p1,
      y,
      s: 0.27,
      v: rnd(9, 20),
      haze: 'rgba(28,66,68,.42)',
    })),
  );
}

// the goose takes four seconds to drop off, but is already asleep if he comes back later
const asleep = () => (F().goosesleep && !F().ch3 ? 1 : 0);
function enter() {
  anim.doze = asleep();
}
function step(dt) {
  const to = asleep(),
    was = anim.doze ?? to;
  anim.doze = was + Math.max(-dt, Math.min(dt, (to - was) * 4)) / 4;
  if (Math.abs(to - anim.doze) < 0.001) anim.doze = to;
}

const room_cistern = {
  name: 'The Second Cistern',
  w: 2100,
  bg: 'cistern.webp',
  mid: 'cistern_mid.webp',
  y0: 815,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(150,220,200,.10)', 'rgba(20,30,46,.44)'],
  rim: '#a8e0c8',
  tune: 'market',
  glows: [
    [285, 455, 80],
    [1658, 445, 80],
    [1021, 570, 60],
  ],
  npcs: [
    { who: 'dennick', x: 1640, y: 835, s: 0.86, h: 335, when: () => !F().dsing, pose: () => ({}) },
    {
      who: 'goose',
      x: 668,
      y: 768,
      s: 0.95,
      h: 120,
      bw: 220,
      bh: 200,
      base: 24,
      when: () => !F().goosecorner,
      pose: () => ({ doze: anim.doze }),
    },
    { who: 'gran', x: 330, y: 850, s: 0.84, h: 335, when: () => F().council },
    { who: 'maddock', x: 500, y: 856, s: 0.88, h: 350, pose: () => ({ coat: 1 }), when: () => F().council },
    { who: 'fen', x: 880, y: 850, s: 0.86, h: 400, when: () => F().council },
  ],
  signs: [['cout', 2, 364, 146, 126]],
  spots: [
    ['goose', 'goose', 590, 650, 160, 120, [840, 850], () => !F().goosecorner],
    ['dennick', 'Mr Dennick', 1560, 540, 160, 300, [1430, 870], () => !F().dsing],
    ['latch', 'our door', 175, 480, 140, 270, [300, 860]],
    ['beds', 'beds', 0, 695, 170, 90, [220, 870]],
    ['lwin', 'window', 350, 500, 90, 90, [430, 850]],
    ['abbot', "Mrs Abbot's door", 605, 510, 130, 225, [840, 850]],
    ['asign', 'sign', 738, 540, 80, 80, [840, 850]],
    ['wheap', 'rubbish', 1230, 690, 160, 95, [1260, 860], () => !F().wet],
    ['tub', 'washtub', 1745, 685, 180, 115, [1800, 870]],
    ['lines', 'washing', 1470, 430, 350, 120, [1560, 870]],
    ['hockin', 'pawnshop', 1955, 490, 140, 270, [1950, 860]],
    ['cout', 'way to Sump Street', 0, 380, 150, 300, [160, 860]],
    ['stacks', 'the stacks', 830, 60, 440, 590, [1040, 850]],
  ],
  squalor: {
    rats: [806, 200, 1900],
    flies: [[1312, 700]],
    drips: [
      [520, 330, 880],
      [1010, 90, 850],
      [1380, 60, 900],
      [1900, 330, 870],
    ],
    huddle: [],
  },
  far,
  fill,
  enter,
  step,
};

export { room_cistern };
