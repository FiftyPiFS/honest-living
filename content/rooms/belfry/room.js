/* The Belfry */
import { Cast } from '../../../src/art/cast.js';
import { HULL, X, Y, flock, lane, skiff } from '../../../src/engine/distance.js';
import { calm, ctx } from '../../../src/engine/dom.js';
import { T, glow, piece } from '../../../src/engine/draw.js';
import { npc, tween } from '../../../src/engine/move.js';
import { F, G, anim, view } from '../../../src/engine/state.js';

function far(dt) {
  for (const [x, y, o] of [
    [616, 598, 0],
    [1382, 598, 2.2],
  ]) {
    const a = T * 0.5 + o,
      w = Math.cos(a),
      f = Math.max(0, Math.sin(a)),
      M = 620 * Math.abs(w) + 30;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(X(x), 0, X(x + Math.sign(w) * M), 0);
    g.addColorStop(0, 'rgba(255,236,180,.30)');
    g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(X(x), Y(y - 3));
    ctx.lineTo(X(x + Math.sign(w) * M), Y(y - 26));
    ctx.lineTo(X(x + Math.sign(w) * M), Y(y + 18));
    ctx.lineTo(X(x), Y(y + 3));
    ctx.fill();
    ctx.restore();
    glow(x, y, 26 + 60 * f ** 6, 'rgba(255,236,186,.8)', 0.4 + 0.2 * f);
  }
  skiff(lane(9, 300), 560, 0.16, 1, 0.7, HULL[1]);
  skiff(lane(-7, 1200), 585, 0.13, -1, 0.7, HULL[2]);
  skiff(lane(6, 1900), 540, 0.11, 1, 0.6, HULL[0]);
  flock(lane(24, 100), 330, 5, 0.6, '#8f96d0');
}

const room_belfry = {
  name: 'The Belfry',
  w: 2100,
  bg: 'belfry.webp',
  mid: 'belfry_mid.webp',
  y0: 830,
  y1: 1000,
  x0: 150,
  x1: 1960,
  tint: ['rgba(190,200,255,.12)', 'rgba(24,22,84,.44)'],
  rim: '#ffd89a',
  tune: 'rock',
  glows: [
    [420, 485, 110],
    [1690, 500, 110],
  ],
  npcs: [{ who: 'holm', x: 330, y: 880, s: 0.9, h: 370, when: () => F().holmup, pose: () => ({ nopen: 1 }) }],
  extra: ['belfry_nobell.webp', 'belfry_bell.webp', 'belfry_clapper.webp', 'belfry_rope.webp'],
  after: () => {
    bell();
    cosyOn();
  },
  spots: [
    ['bell5', 'the last bell', 880, 230, 340, 360, [1050, 880]],
    ['rope5', 'bell rope', 1240, 440, 100, 330, [1230, 880]],
    ['bsign', 'sign', 1400, 550, 190, 230, [1480, 880]],
    ['bchair', "bell-ringer's chair", 1690, 590, 170, 200, [1680, 880]],
    ['btable', 'table', 1870, 620, 140, 160, [1860, 880]],
    ['hatch', 'hatch', 100, 620, 210, 220, [330, 890]],
    ['bview', 'all of Solgram', 250, 150, 1550, 480, [900, 880]],
  ],
  far,
};

// the bell hangs from PIVOT. While anim.ring is on it swings, its clapper a little behind it, and its rope goes up and down
const PIVOT = [1050, 144];
let last = 0,
  beat = 0,
  force = 0;
const swung = (angle, draw) => {
  ctx.save();
  ctx.translate((PIVOT[0] - view.x) * view.s, PIVOT[1] * view.s - view.y);
  ctx.rotate(angle);
  ctx.translate(-(PIVOT[0] - view.x) * view.s, -(PIVOT[1] * view.s - view.y));
  draw();
  ctx.restore();
};
const lean = (late = 0) => Math.sin(beat - late) * force * (calm ? 0.06 : 0.24);
function bell() {
  const dt = Math.min(0.05, T - last);
  last = T;
  force += Math.max(-dt * 0.9, Math.min(dt * 2.4, (anim.ring ? 1 : 0) - force));
  if (force < 0.004 && !anim.ring) {
    force = beat = 0;
    return;
  }
  beat += dt * 3.4;
  piece('belfry_nobell.webp', [820, 60]);
  swung(lean(0.75) * 1.25, () => piece('belfry_clapper.webp', [990, 300]));
  swung(lean(), () => piece('belfry_bell.webp', [850, 170]));
  piece('belfry_rope.webp', [1210, 100 + (Math.sin(beat) * 0.5 + 0.5) * force * (calm ? 10 : 34)]);
}
// Mr Holm comes up the ladder and out of the hatch, and goes back the same way. Only what is above the rim shows
const HATCH = [200, 846, [0, 0, 700, 858]];
async function holmUp() {
  const h = npc('belfry', 'holm');
  Object.assign(h, { x: HATCH[0], y: 1190, flip: false, climb: 1, walk: 1, shadow: false, clip: HATCH[2] });
  G.f.holmup = 1;
  await tween(
    v => {
      h.y = 1190 + (HATCH[1] - 1190) * v;
      h.phase = v * 14;
    },
    0,
    1,
    2200,
    q => q,
  );
  Object.assign(h, { climb: 0, clip: undefined, shadow: undefined });
  await tween(
    v => {
      h.x = HATCH[0] + 150 * v;
      h.y = HATCH[1] + 34 * v;
      h.phase = v * 6;
    },
    0,
    1,
    700,
    q => q,
  );
  h.walk = 0;
}
async function holmDown() {
  const h = npc('belfry', 'holm'),
    x = h.x,
    y = h.y;
  h.flip = true;
  h.walk = 1;
  await tween(
    v => {
      h.x = x + (HATCH[0] - x) * v;
      h.y = y + (HATCH[1] - y) * v;
      h.phase = v * 6;
    },
    0,
    1,
    500,
    q => q,
  );
  Object.assign(h, { climb: 1, shadow: false, clip: HATCH[2] });
  await tween(
    v => {
      h.y = HATCH[1] + 344 * v;
      h.phase = v * 14;
    },
    0,
    1,
    1300,
    q => q,
  );
  G.f.holmup = 0;
  Object.assign(h, { walk: 0, climb: 0, clip: undefined, shadow: undefined });
}

function cosyOn() {
  if (!F().muffled) return;
  ctx.save();
  ctx.translate((PIVOT[0] - view.x) * view.s, PIVOT[1] * view.s - view.y);
  ctx.scale(view.s, view.s);
  ctx.rotate(lean());
  ctx.translate(0, 300 - PIVOT[1]);
  Cast.blob(
    ctx,
    [
      [-192, 262],
      [-150, 190],
      [-112, 60],
      [-90, -20],
      [0, -46],
      [90, -20],
      [112, 60],
      [150, 190],
      [192, 262],
      [90, 292],
      [-90, 292],
    ],
    '#c23a30',
    9,
  );
  for (const [y, w, c] of [
    [30, 104, '#e0a726'],
    [95, 122, '#4f7796'],
    [160, 140, '#e6dcc8'],
    [222, 168, '#7f9f4a'],
  ]) {
    Cast.line(
      ctx,
      [
        [-w, y],
        [0, y + 14],
        [w, y],
      ],
      20,
    );
    Cast.line(
      ctx,
      [
        [-w, y],
        [0, y + 14],
        [w, y],
      ],
      13,
      c,
    );
  }
  Cast.oval(ctx, 0, -52, 30, 30, '#e0a726', 8);
  ctx.restore();
}

export { holmDown, holmUp, room_belfry };
