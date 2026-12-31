/* The Second Thoughts */
import { Cast, INK } from '../../../src/art/cast.js';
import { X, Y, flock, lane, seen, skiff } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { blinkOf, glow } from '../../../src/engine/paint.js';
import { G, T, actor, view } from '../../../src/engine/state.js';

// the coast we have just left: it does not end
function coast(y0, a, col, lit) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(X(-60), Y(760));
  for (let x = -60; x <= 1500; x += 26) {
    const f = Math.max(0, 1 - Math.max(0, x - 300) / 1200);
    ctx.lineTo(X(x), Y(y0 - 118 * f * (1 + 0.16 * Math.sin(x * 0.021) + 0.1 * Math.sin(x * 0.057 + 1)) + 20 * (1 - f)));
  }
  ctx.lineTo(X(1500), Y(760));
  ctx.fill();
  ctx.fillStyle = lit;
  for (let i = 0; i < 46; i++) {
    const q = 330 + ((i * 97) % 260),
      h = (i * 53) % 74;
    ctx.fillRect(X(q), Y(y0 - 18 - h), 3.4 * view.s, 4.4 * view.s);
  }
  ctx.restore();
  for (const q of [312, 612])
    glow(q, y0 - 122 + (q > 400 ? 26 : 0), 26 + 12 * Math.max(0, Math.sin(T * 1.1 + q)), 'rgba(255,240,196,.95)', 0.8);
}
function layer(i) {
  if (i === 0) {
    coast(505 + view.bob * 0.5, 0.62, '#7f9fb4', '#ffe9a8');
    skiff(lane(-14, 300), 470, 0.4, -1, 0.7, ['#4f7894', '#fff0d4', '#3f627c']);
    skiff(lane(10, 1400), 500, 0.3, 1, 0.6, ['#5f86a0', '#f6d9b0', '#4a6d86']);
    flock(lane(52, 0), 210 + Math.sin(T * 0.4) * 30, 9, 1, '#2f5f7c');
  }
  if (i === 1) {
    skiff(lane(-32, 1800, 3400), 545, 0.95, -1, 0.95, ['#7a4a3c', '#f4e2bc', '#4d3024'], 2);
    flock(lane(-70, 900), 330, 6, 0.8, '#3a6d8a');
    for (let q = 0; q < 6; q++) {
      const t = (T * 0.34 + q * 0.09) % 2.6,
        x = 1500 - t * 520 + q * 46,
        y = 600 - Math.sin(Math.min(1, t) * Math.PI) * 150;
      if (t < 1 && seen(x)) {
        ctx.save();
        ctx.translate(X(x), Y(y));
        ctx.scale(view.s * 0.8, view.s * 0.8);
        ctx.rotate(-Math.cos(t * Math.PI) * -0.8);
        Cast.blob(
          ctx,
          [
            [-34, 0],
            [-10, -13],
            [18, -10],
            [34, 6],
            [14, 11],
            [-12, 9],
          ],
          '#7fb6cc',
          5,
        );
        Cast.poly(
          ctx,
          [
            [28, 4],
            [48, -8],
            [46, 18],
          ],
          '#5f9ab4',
          5,
        );
        Cast.oval(ctx, -20, -2, 2.6, 2.6, INK, 0);
        ctx.restore();
      }
    }
  }
}

// she rises and sinks, but is already there when he comes back
let whaleY = 1300,
  visit;
function whale(dt) {
  const to = G.f.whale ? 560 : 1300;
  whaleY = visit === actor.visit ? whaleY + (to - whaleY) * (1 - 0.982 ** (dt * 60)) : to; // the same speed on any screen
  visit = actor.visit;
  if (whaleY > 1250) return;
  ctx.save();
  ctx.translate((1075 - view.x) * view.s, (whaleY + view.bob) * view.s - view.y);
  ctx.scale(view.s, view.s);
  Cast.whale(ctx, { t: T, happy: G.f.scrubbed, blink: blinkOf(1.2) });
  ctx.restore();
}

const room_ship = {
  name: 'The Second Thoughts',
  w: 2100,
  sky: 'sky_ship.webp',
  drift: [
    { im: 'cloud_a.webp', y: -130, v: 9 },
    { im: 'cloud_b.webp', y: 150, v: 26 },
    { im: 'cloud_c.webp', y: 360, v: 70 },
  ],
  over: 'ship.webp',
  fg: 'ship_fg.webp',
  y0: 820,
  y1: 990,
  x0: 130,
  x1: 1960,
  tint: ['rgba(255,240,200,.12)', 'rgba(40,40,110,.26)'],
  rim: '#fff0cc',
  tune: 'ship',
  bob: 1,
  npcs: [
    { who: 'teal', x: 686, y: 848, s: 0.84, pose: () => ({ brave: G.f.trust, brush: !G.f.brush || G.f.brushback }) },
    { fn: 'cat', x: 1840, y: 505, s: 0.7, pose: () => ({ has: '' }), flip: 1 },
  ],
  glows: [[1390, 675, 190, 'rgba(120,220,255,.55)']],
  spots: [
    ['teal', 'Captain Teal', 590, 510, 190, 340, [860, 880]],
    ['whale', 'sky-whale', 800, 400, 480, 220, [960, 860], () => G.f.whale],
    ['gap', 'gap in the rail', 790, 590, 340, 130, [960, 860]],
    ['scat', 'Evidence', 1750, 380, 180, 130, [1800, 880]],
    ['helm', "ship's wheel", 180, 520, 190, 290, [330, 880]],
    ['compass', 'compass', 400, 625, 85, 190, [450, 880]],
    ['core', 'buoyancy core', 1270, 550, 240, 260, [1390, 890]],
    ['bucket', 'bucket', 1580, 690, 90, 120, [1640, 880]],
    ['house', 'deckhouse', 1660, 500, 440, 320, [1860, 890]],
    ['sail', 'sail', 640, 0, 900, 220, [1100, 880]],
    ['clouds', 'cloud-sea', 0, 230, 2100, 350, [1150, 870]],
  ],
  layer,
  outside: whale,
};

export { room_ship };
