/* The Works */
import { Cast } from '../../../src/art/cast.js';
import { calm, ctx } from '../../../src/engine/dom.js';
import { glow } from '../../../src/engine/paint.js';
import { F, G, T, anim, chapter, img, view } from '../../../src/engine/state.js';

const inHall = () => chapter() === 4;
const room_clocks = {
  name: 'The Works',
  w: 2100,
  bg: 'clocks.webp',
  mid: 'clocks_mid.webp',
  y0: 830,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(255,210,150,.12)', 'rgba(40,24,60,.42)'],
  rim: '#ffc870',
  tune: 'train',
  glows: [
    [320, 470, 110],
    [1350, 470, 110],
    [2020, 470, 110],
    [1050, 620, 150],
  ],
  npcs: [
    { who: 'gran', x: 1230, y: 886, s: 0.86, h: 335, when: inHall, pose: () => ({}) },
    {
      who: 'maddock',
      x: 420,
      y: 892,
      s: 0.9,
      h: 350,
      when: inHall,
      pose: () => ({ coat: 1, cheer: F().lifted && chapter() === 4 && !F().holmin ? 1 : 0 }),
    },
    { who: 'fen', x: 1660, y: 880, s: 0.86, h: 372, when: inHall, pose: () => ({}) },
    {
      who: 'holm',
      x: 1980,
      y: 880,
      s: 0.9,
      h: 370,
      when: () => F().holmin && !F().ch5,
      pose: () => ({ nopen: F().penpicked }),
    },
  ],
  props: [
    ...[1, 2, 3, 4, 5, 6].map(n => ({
      im: `clocks_cage${n}.webp`,
      at: [560, 200],
      quick: 1,
      when: () => (anim.cage ?? (F().caged ? 6 : 0)) === n,
    })),
    { im: 'clocks_gold.webp', at: [860, 440], when: () => F().wrote },
  ],
  extra: [0, 1, 2, 3, 4, 5, 6, 7].map(i => `gear${i}.webp`),
  under: () => gearwork(),
  after: () => {
    moonface();
    if (F().wrote) glow(1050, 610, 190, 'rgba(255,200,80,.6)', 0.5 + 0.08 * Math.sin(T * 3));
  },
  signs: [['cdoor', 1988, 408, 112, 112]],
  spots: [
    ['holm', 'Casimir Holm', 1890, 470, 180, 400, [1760, 880], () => F().holmin && !F().ch5],
    ['weight', 'weight', 95, 510, 200, 270, [300, 870]],
    ['moond', 'moon dial', 475, 500, 260, 310, [620, 870]],
    ['chime', 'chime lever', 1390, 570, 210, 225, [1480, 870]],
    ['wladder', 'ladder to the big wheel', 1720, 130, 220, 680, [1800, 870]],
    ['cage', 'cage', 880, 320, 350, 490, [1050, 880]],
    ['wheels', 'the works', 250, 60, 1450, 440, [1050, 880]],
    ['cdoor', 'way out', 1990, 510, 110, 300, [1930, 880]],
  ],
};

const MOON = ['FULL', 'HALF', 'THIN', 'DARK'],
  mset = () => G.f.moon || 0;
function moonface() {
  const k = [0, 0.5, 0.82, 1][mset()],
    x = (606 - view.x) * view.s,
    y = 612 * view.s - view.y,
    r = 96 * view.s;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.clip();
  ctx.fillStyle = 'rgba(20,16,36,.88)';
  ctx.beginPath();
  ctx.arc(x + 2 * r * (1 - k) * (k ? 1 : 9), y, r * 1.02, 0, 7);
  if (k) ctx.fill();
  ctx.restore();
}
const GW = [
  [4, 1219, 160, 145, 20],
  [1, 819, 213, 152, 20],
  [3, 1542, 338, 290, 38],
  [0, 483, 418, 263, 34],
  [2, 856, 530, 138, 18],
  [5, 1833, 614, 144, 18],
  [7, 1321, 647, 104, 14],
  [6, 240, 712, 116, 14],
];
let gearT = 0,
  gearL = 0;
function gearwork() {
  const dt = Math.min(0.05, T - gearL);
  gearL = T;
  if (!F().geared) gearT += dt * (calm ? 0 : 1);
  for (const [i, x, y, r, n] of GW) {
    const im = img[`gear${i}.webp`];
    if (!im?.naturalWidth) continue;
    const q = r * 2.3 * view.s;
    ctx.save();
    ctx.translate((x - view.x) * view.s, y * view.s - view.y);
    ctx.rotate(((i % 2 ? 1 : -1) * gearT * 9) / n + i);
    ctx.drawImage(im, -q / 2, -q / 2, q, q);
    ctx.restore();
  }
  const a = F().geared ? 0.02 : Math.sin(T * 2.1) * 0.13,
    x0 = 1140,
    y0 = -260,
    L = 790,
    x = x0 + Math.sin(a) * L,
    y = y0 + Math.cos(a) * L;
  ctx.save();
  ctx.translate(-view.x * view.s, -view.y);
  ctx.scale(view.s, view.s);
  Cast.line(
    ctx,
    [
      [x0, y0],
      [x, y],
    ],
    13,
  );
  Cast.line(
    ctx,
    [
      [x0, y0],
      [x, y],
    ],
    7,
    '#b8863a',
  );
  Cast.oval(ctx, x, y, 66, 66, '#d9a43f', 7);
  Cast.oval(ctx, x, y, 44, 44, '#b8863a', 4);
  ctx.restore();
}

export { MOON, mset, room_clocks };
