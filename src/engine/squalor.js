/* The state of the place: rats along the wall, flies on the rubbish, everything dripping, somebody under a blanket.
   A room lists what it has as `squalor`: rats [y, from x, to x], flies [x, y], drips [x, from y, to y], huddle [x, y, size, which]. */
import { ROOMS } from '../../content/rooms/index.js';
import { Cast } from '../art/cast.js';
import { X, Y, rnd, seen } from './distance.js';
import { calm, ctx } from './dom.js';
import { sprite } from './paint.js';
import { G, T, actor, view } from './state.js';

const rats = [
  { x: 400, dir: 1, rest: 1 },
  { x: 1500, dir: -1, rest: 4 },
  { x: 1530, dir: -1, rest: 4.4 },
];
let ratT = 0;
function squalor(out) {
  const q = ROOMS[G.room].squalor;
  if (!q || G.f.wet) return;
  const dt = Math.min(0.05, T - ratT);
  ratT = T;
  for (const [x, y, s, v] of q.huddle)
    out.push([
      y,
      () =>
        sprite(Cast.huddle, { t: calm ? 1 : T, v, look: Math.abs(actor.x - x) < 260 }, x, y, s, {
          bw: 330,
          bh: 230,
          sh: 96,
        }),
    ]);
  if (calm) return;
  for (const r of rats) {
    if (r.rest > 0) r.rest -= dt;
    else {
      r.x += r.dir * 330 * dt;
      if (Math.random() < dt * 0.7) r.rest = rnd(0.4, 3.5);
      if (Math.random() < dt * 0.25 || (Math.abs(r.x - actor.x) < 60 && r.dir * (actor.x - r.x) > 0)) r.dir *= -1;
      if (r.x < q.rats[1]) r.dir = 1;
      if (r.x > q.rats[2]) r.dir = -1;
    }
    if (seen(r.x, 60))
      out.push([
        q.rats[0],
        () => {
          ctx.save();
          ctx.translate(X(r.x), Y(q.rats[0]));
          ctx.scale(view.s * 0.62 * r.dir, view.s * 0.62);
          Cast.rat(ctx, { t: r.rest > 0 ? 0 : T });
          ctx.restore();
        },
      ]);
  }
  out.push([
    830,
    () => {
      ctx.fillStyle = '#15100c';
      for (const [x, y] of q.flies)
        if (seen(x))
          for (let i = 0; i < 7; i++) {
            const a = T * (2.1 + i * 0.37) + i * 2,
              px = x + Math.sin(a) * (26 + i * 6) + Math.sin(a * 2.7) * 12,
              py = y - 14 - i * 7 + Math.cos(a * 1.6) * 16;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.arc(X(px), Y(py), 2.1 * view.s, 0, 7);
            ctx.fill();
          }
      ctx.globalAlpha = 1;
    },
  ]);
  q.drips.forEach(([x, a, b], i) => {
    if (!seen(x)) return;
    const k = (T * (0.42 + i * 0.07) + i * 0.31) % 1,
      f = k / 0.55;
    out.push([
      b,
      () => {
        ctx.strokeStyle = ctx.fillStyle = 'rgba(176,196,150,.75)';
        if (f < 1) {
          const y = a + (b - a) * f * f;
          ctx.lineWidth = 3 * view.s;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(X(x), Y(y - 6 - 16 * f));
          ctx.lineTo(X(x), Y(y));
          ctx.stroke();
        } else {
          const g = (k - 0.55) / 0.45;
          ctx.globalAlpha = 1 - g;
          ctx.lineWidth = 2.4 * view.s;
          ctx.beginPath();
          ctx.ellipse(X(x), Y(b), (4 + 34 * g) * view.s, (1 + 8 * g) * view.s, 0, 0, 7);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      },
    ]);
  });
}

export { squalor };
