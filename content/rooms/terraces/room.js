/* The Upper Terraces */
import { Cast, INK } from '../../../src/art/cast.js';
import { HULL, X, Y, flock, lane, puff, skiff } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { T } from '../../../src/engine/draw.js';
import { F, G, view } from '../../../src/engine/state.js';

const tramcar = (x, y, s, col = '#3f6a52') => {
  ctx.save();
  ctx.translate(X(x), Y(y));
  ctx.scale(view.s * s, view.s * s);
  Cast.poly(
    ctx,
    [
      [-190, 0],
      [190, 0],
      [190, -190],
      [-190, -190],
    ],
    col,
    8,
  );
  Cast.poly(
    ctx,
    [
      [-204, -190],
      [204, -190],
      [176, -216],
      [-176, -216],
    ],
    '#e8d8b0',
    7,
  );
  Cast.line(
    ctx,
    [
      [-186, -62],
      [186, -62],
    ],
    9,
    '#e8c25a',
  );
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#ffd68a';
    ctx.fillRect(-172 + i * 58, -170, 46, 84);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.strokeRect(-172 + i * 58, -170, 46, 84);
  }
  Cast.line(
    ctx,
    [
      [0, -216],
      [26, -330],
    ],
    6,
  );
  for (const q of [-120, 120]) Cast.oval(ctx, q, 4, 24, 24, '#3a3444', 7);
  ctx.fillStyle = '#efe0b8';
  ctx.font = '700 44px "Chelsea Market"';
  ctx.textAlign = 'center';
  ctx.fillText('4', 0, -20);
  ctx.restore();
};

function far(dt) {
  flock(lane(30, 600), 180, 6, 0.7, '#6a3f70');
  skiff(lane(8, 900), 300, 0.3, 1, 0.7, HULL[1]);
  skiff(lane(-6, 200), 350, 0.22, -1, 0.6, HULL[2]);
  for (const [x, y] of [
    [820, 540],
    [1010, 560],
    [1330, 545],
  ])
    puff(x, y, '#e8c4cc', 4, 60, 0.7);
  if (G.f.tram) tramcar(960 + (Math.sin(T * 0.05) > 0.985 ? 0 : 0), 806, 0.86);
}

const room_terraces = {
  name: 'The Upper Terraces',
  w: 2100,
  bg: 'terraces.webp',
  mid: 'terraces_mid.webp',
  fg: 'terraces_fg.webp',
  y0: 825,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(255,196,170,.12)', 'rgba(70,36,92,.32)'],
  rim: '#ffc8a0',
  tune: 'ship',
  glows: [
    [715, 372, 110],
    [1386, 372, 110],
  ],
  npcs: [
    { who: 'fen', x: 620, y: 842, s: 0.86, h: 372, when: () => !F().fenin, pose: () => ({}) },
    {
      who: 'lady',
      x: 1010,
      y: 850,
      s: 0.88,
      h: 372,
      bw: 420,
      bh: 560,
      when: () => !F().ch4 || F().ch5,
      pose: () => ({
        side: 0,
        bare: F().ch5,
        pat: F().ch5 && !F().tiaraback,
        tiara: F().tiaraback,
        parrot: F().ladyhappy,
      }),
    },
    {
      who: 'mossop',
      x: 1650,
      y: 850,
      s: 0.9,
      h: 372,
      when: () => F().ch4 && !F().inside && !F().ch5,
      pose: () => ({}),
    },
    { who: 'gran', x: 620, y: 850, s: 0.84, h: 335, when: () => F().fam5 },
    { who: 'maddock', x: 820, y: 854, s: 0.88, h: 350, pose: () => ({ coat: 1 }), when: () => F().fam5 },
    { who: 'fen', x: 990, y: 858, s: 0.86, h: 400, when: () => F().fam5 },
  ],
  props: [{ im: 'terraces_halfpastten.webp', at: [1760, 0], when: () => F().ch5 }],
  spots: [
    ['fen', 'Madame de Latche', 540, 460, 160, 390, [760, 880], () => !F().fenin],
    ['lady', 'Lady Pettibone', 930, 440, 180, 420, [1180, 890], () => !F().ch4],
    ['lady5', 'Lady Pettibone', 930, 440, 180, 420, [1180, 890], () => F().ch5],
    ['mossop', 'doorkeeper', 1570, 460, 170, 400, [1500, 880], () => F().ch4 && !F().inside && !F().ch5],
    ['down', 'stairs down', 30, 430, 190, 350, [200, 870]],
    ['shopw', 'hat shop', 260, 420, 300, 360, [450, 870]],
    ['tstop', 'tram stop', 780, 470, 150, 320, [860, 870]],
    ['statue', 'statue', 1120, 390, 200, 420, [1230, 880]],
    ['oclock', 'clock', 1740, 0, 230, 140, [1700, 880]],
    ['odoor', 'Office of Days', 1470, 150, 560, 650, [1800, 860]],
    ['tview', 'view', 700, 200, 760, 460, [1050, 870]],
  ],
  far,
};

export { room_terraces };
