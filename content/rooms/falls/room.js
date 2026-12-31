/* The Edge-fall */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, crowdsFar, flock, lane, pick, puff, rnd, seen } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { T, glow } from '../../../src/engine/draw.js';
import { F, G, anim, view } from '../../../src/engine/state.js';

function far(dt) {
  const n = !G.f.back;
  flock(lane(n ? 60 : 40, 0), 46, 5, 0.7, n ? '#9fb4e0' : '#4a2c50');
  for (const [x, y] of [
    [372, 56],
    [760, 14],
    [1200, 42],
    [1592, 26],
    [1770, 20],
  ])
    puff(x, y, n ? '#8fa6cf' : '#e8b8b4', 4, 60, 0.7);
  for (const [v, o] of [
    [70, 0],
    [-58, 1300],
  ]) {
    const x = lane(v, o, 3000);
    if (!seen(x, 120)) continue;
    ctx.save();
    ctx.translate(X(x), Y(116));
    ctx.scale(view.s, view.s);
    Cast.poly(
      ctx,
      [
        [-86, 0],
        [86, 0],
        [86, -54],
        [-86, -54],
      ],
      n ? '#3f5f7a' : '#8a4a52',
      6,
    );
    Cast.poly(
      ctx,
      [
        [-92, -54],
        [92, -54],
        [80, -64],
        [-80, -64],
      ],
      n ? '#2c4560' : '#6a3844',
      5,
    );
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#ffd68a';
      ctx.fillRect(-76 + i * 26, -46, 19, 22);
      ctx.fillStyle = 'rgba(40,24,40,.8)';
      if ((i + o) % 3) {
        ctx.beginPath();
        ctx.arc(-66 + i * 26, -31, 5.5, 0, 7);
        ctx.fill();
        ctx.fillRect(-73 + i * 26, -27, 14, 5);
      }
    }
    Cast.line(
      ctx,
      [
        [0, -64],
        [v > 0 ? -16 : 16, -92],
      ],
      4,
    );
    ctx.restore();
    if (Math.sin(T * 6 + o) > 0.93) glow(x + (v > 0 ? -16 : 16), 24, 60, 'rgba(170,220,255,.95)', 0.9);
  }
  crowdsFar(dt);
  puff(1420, 372, n ? '#b7cdea' : '#f0c8bc', 5, 60, 0.8);
}

function fill(add) {
  add(G.f.back ? 13 : 9, i => ({
    L: Cast.look(pick(['toff', 'lady', 'lady', 'clerk', 'clerk', 'matron'])),
    x: rnd(150, 1950),
    y: 152,
    s: 0.25,
    v: rnd(20, 44),
    a: 100,
    b: 2000,
    haze: G.f.back ? 'rgba(150,80,110,.34)' : 'rgba(24,40,92,.55)',
  }));
}

const room_falls = {
  name: 'The Edge-fall',
  w: 2100,
  get bg() {
    return G.f.back ? 'falls_dusk.webp' : 'falls_night.webp';
  },
  get over() {
    return G.f.back ? 'falls_dusk_near.webp' : 'falls_night_near.webp';
  },
  get fg() {
    return G.f.back ? 'falls_dusk_fg.webp' : 'falls_night_fg.webp';
  },
  y0: 815,
  y1: 1000,
  x0: 110,
  x1: 1960,
  get tint() {
    return G.f.back ? ['rgba(255,160,120,.10)', 'rgba(52,26,86,.36)'] : ['rgba(140,190,255,.10)', 'rgba(14,20,66,.46)'];
  },
  get rim() {
    return G.f.back ? '#ffb088' : '#9cc8ff';
  },
  tune: 'edge',
  npcs: [
    { who: 'marl', x: 690, y: 838, s: 0.84, bw: 640, bh: 620, pose: () => ({ open: anim.umb }) },
    { who: 'harbin', x: 1392, y: 846, s: 0.86, h: 340, when: () => F().ch3 && !F().tram, pose: () => ({}) },
  ],
  glows: [
    [433, 530, 90],
    [525, 760, 110],
  ],
  signs: [['fleft', 15, 222, 185, 98]],
  spots: [
    ['harbin', 'the man who was asleep', 1310, 520, 165, 330, [1250, 880], () => F().ch3 && !F().tram],
    ['sleeper', 'someone asleep', 1330, 705, 160, 110, [1300, 870], () => !G.f.wet],
    ['marl', 'Gethin Marl', 610, 520, 170, 320, [830, 870]],
    ['glasses', 'souvenirs', 160, 505, 260, 75, [300, 860]],
    ['stove', 'stove', 480, 650, 90, 160, [560, 870]],
    ['ticket', 'ticket booth', 70, 390, 380, 420, [270, 860]],
    ['scope', 'telescope', 760, 610, 130, 190, [880, 860]],
    ['signal', 'signal lamp', 1480, 300, 175, 510, [1500, 865]],
    ['fsign', 'sign', 1110, 610, 300, 85, [1250, 860]],
    ['heap', 'rubbish', 1640, 710, 165, 100, [1660, 870], () => !G.f.wet],
    ['sluice', 'sluice wheel', 1820, 530, 220, 290, [1800, 870]],
    ['pipes', 'pipes', 1130, 270, 640, 190, [1380, 860]],
    ['channel', 'the Edge-fall', 880, 280, 420, 330, [1080, 860]],
    ['via', 'viaduct', 150, 90, 1800, 190, [1050, 860]],
    ['fleft', 'way to the Edge', 0, 380, 70, 460, [130, 860]],
  ],
  squalor: {
    rats: [806, 100, 1900],
    flies: [
      [1722, 738],
      [672, 776],
    ],
    drips: [
      [330, 200, 890],
      [1420, 420, 850],
    ],
    huddle: [[1392, 812, 0.72, 1]],
  },
  far,
  fill,
};

export { room_falls };
