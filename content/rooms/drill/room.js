/* Under Lamp Seven */
import { Cast } from '../../../src/art/cast.js';
import { ctx } from '../../../src/engine/dom.js';
import { lookAt, pose, sprite } from '../../../src/engine/paint.js';
import { F, T, anim, view } from '../../../src/engine/state.js';

const room_drill = {
  name: 'Under Lamp Seven',
  w: 2100,
  bg: 'drill.webp',
  y0: 835,
  y1: 1000,
  x0: 130,
  x1: 1960,
  tint: ['rgba(140,220,255,.12)', 'rgba(16,18,56,.46)'],
  rim: '#8fe0ff',
  tune: 'edge',
  glows: [
    [1220, 440, 100],
    [350, 520, 100],
    [1600, 390, 100],
  ],
  reel: {
    im: [0, 1, 2, 3, 4].map(i => `drill_r${i}.webp`),
    x: 560,
    y: 0,
    w: 740,
    h: 780,
    fps: 12,
    stop: () => F().jammed,
  },
  npcs: [{ who: 'holm', x: 1500, y: 862, s: 0.9, h: 370, when: () => !F().holmdone, pose: () => ({ nopen: 1 }) }],
  after: () => {
    gauge();
    buns();
  },
  spots: [
    ['holm5', 'Casimir Holm', 1420, 470, 160, 390, [1360, 890], () => !F().holmdone],
    ['gauge', 'gauge', 1610, 390, 220, 230, [1700, 890]],
    ['hopper', 'hopper', 470, 500, 210, 270, [600, 890]],
    ['ddesk5', 'controls', 1240, 480, 180, 260, [1330, 890]],
    ['machine', 'drill', 690, 40, 480, 700, [940, 890]],
    ['dcrates', 'crates', 1020, 670, 190, 120, [1110, 890]],
    ['tins', "surveyors' lunch", 1870, 560, 230, 160, [1880, 890]],
    ['dladder', 'ladder', 90, 60, 150, 740, [230, 890]],
  ],
};

function gauge() {
  const f = F().needle ?? 0,
    q = anim.needle ?? f,
    a = Math.PI * (1.16 - 1.32 * q) + (F().crabout ? Math.sin(T * 3) * 0.015 : Math.sin(T * 9) * 0.02),
    X = 1721,
    Y = 505;
  ctx.save();
  ctx.translate(-view.x * view.s, -view.y);
  ctx.scale(view.s, view.s);
  Cast.line(
    ctx,
    [
      [X, Y + 8],
      [X + Math.cos(a) * 62, Y + 8 - Math.sin(a) * 62],
    ],
    9,
  );
  Cast.line(
    ctx,
    [
      [X, Y + 8],
      [X + Math.cos(a) * 62, Y + 8 - Math.sin(a) * 62],
    ],
    4,
    '#c9523f',
  );
  Cast.oval(ctx, X, Y + 8, 9, 9, '#8a5f22', 5);
  ctx.restore();
  if (F().crabseen && !F().crabout) {
    ctx.save();
    ctx.beginPath();
    ctx.arc((X - view.x) * view.s, Y * view.s - view.y, 78 * view.s, 0, 7);
    ctx.clip();
    sprite(Cast.crab, pose('', 0.4, { bun: 1, look: lookAt(X, Y) }), X, Y + 96, 0.62, { shadow: false, base: 60 });
    ctx.restore();
  }
}

const IN = [575, 540]; // the mouth of the hopper
function buns() {
  for (const v of anim.buns || []) {
    const x = 640 + (IN[0] - 640) * v,
      y = 690 + (IN[1] - 690) * v - Math.sin(v * Math.PI) * 190;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, -view.y, 4000, IN[1] * view.s);
    ctx.clip();
    ctx.translate((x - view.x) * view.s, y * view.s - view.y);
    ctx.scale(view.s * 0.62, view.s * 0.62);
    ctx.rotate(v * 5);
    Cast.Items.bun(ctx);
    ctx.restore();
  }
}

export { room_drill };
