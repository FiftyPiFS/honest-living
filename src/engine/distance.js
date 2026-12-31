/* Things a long way off, for the rooms to draw: distant people, boats, birds, smoke and lit windows. Each room's own view is in its room.js. */
import { Cast } from '../art/cast.js';
import { ctx, cv, stage } from './dom.js';
import { T } from './draw.js';
import { view } from './state.js';

const pick = a => a[(Math.random() * a.length) | 0],
  rnd = (a, b) => a + Math.random() * (b - a);
// from the room's own measurements to the canvas, and whether a spot is in view
const X = x => (x - view.x) * view.s,
  Y = y => y * view.s - view.y,
  seen = (x, m = 220) => x > view.x - m && x < view.x + view.w + m;
// phones allow only so much memory for canvases and are slow to take it back, so hand it back at once
const drop = old => {
  for (const c of old) if (c) c.width = c.height = 0;
};

// ---- people far away, and the gulls on Cantle Rock. Emptied when he goes somewhere else
const distant = [];
const cache = new Map(),
  forget = () => {
    drop(cache.values());
    cache.clear();
  };
let cs = 0;
function small(w, y) {
  // distant folk are drawn once per step of their walk, then stamped
  const K = w.s * view.s;
  if (cs !== view.s) {
    forget();
    cs = view.s;
  }
  if (!seen(w.x, 60)) return;
  const n = w.fan
      ? 6 + (Math.sin(T * 0.7 + w.x) > -0.2 ? (T * 7 + w.x) & 1 : 2)
      : w.v && !w.idle
        ? (((w.phase / (Math.PI * 2)) * 6) | 0) % 6
        : 8,
    key = w.L.seed + '|' + n;
  let c = cache.get(key);
  if (!c) {
    if (cache.size > 420) forget();
    c = document.createElement('canvas');
    c.width = Math.ceil(380 * K);
    c.height = Math.ceil(500 * K);
    const k = c.getContext('2d');
    if (!k) return;
    k.setTransform(K, 0, 0, K, c.width / 2, c.height - 14 * K);
    Cast.person(k, {
      L: w.L,
      t: n,
      walk: n < 6 ? 1 : 0,
      phase: (n / 6) * Math.PI * 2,
      mouth: 0,
      cheer: n === 6 || n === 7,
    });
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-atop';
    k.fillStyle = w.haze || 'rgba(150,80,110,.28)';
    k.fillRect(0, 0, c.width, c.height);
    cache.set(key, c);
  }
  const hop = w.fan ? Math.abs(Math.sin(T * 6 + w.phase)) * 9 : 0;
  ctx.save();
  ctx.translate(X(w.x), Y(y - hop));
  if (w.dir < 0) ctx.scale(-1, 1);
  ctx.drawImage(c, -c.width / 2, -c.height + 14 * K);
  ctx.restore();
}
function crowdsFar(dt) {
  for (const w of distant) {
    if (w.gull) continue;
    if (w.v && !w.fan) {
      if (w.idle > 0) w.idle -= dt;
      else {
        w.x += w.dir * w.v * dt;
        w.phase += w.v * dt * 0.12;
        if (Math.random() < dt * 0.06) w.idle = rnd(1.5, 5);
      }
      if (w.x > w.b) w.dir = -1;
      if (w.x < w.a) w.dir = 1;
    }
    small(w, w.y);
  }
}

// ---- boats, birds, smoke and windows
const HULL = [
  ['#5a406e', '#e8a08c', '#4a3462'],
  ['#4b3c70', '#d98a94', '#3d2f5c'],
  ['#6a4a6a', '#f2c08e', '#503a58'],
];
function skiff(x, y, s, dir, a, pal = HULL[0], tri = 1) {
  if (!seen(x, 160 * s)) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(X(x), Y(y));
  ctx.scale(view.s * s * dir, view.s * s);
  ctx.fillStyle = pal[0];
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.quadraticCurveTo(-60, 28, -20, 30);
  ctx.lineTo(40, 30);
  ctx.quadraticCurveTo(68, 22, 88, -8);
  ctx.lineTo(-62, -4);
  ctx.fill();
  ctx.fillStyle = pal[1];
  for (let i = 0; i <= tri; i++) {
    const q = i * 44 - 14;
    ctx.beginPath();
    ctx.moveTo(q, -10);
    ctx.quadraticCurveTo(q - 46, -46, q - 2, -92 - i * 10);
    ctx.quadraticCurveTo(q + 22, -50, q, -10);
    ctx.fill();
  }
  ctx.strokeStyle = pal[2];
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= tri; i++) {
    ctx.moveTo(i * 44 - 12, 0);
    ctx.lineTo(i * 44 - 16, -100 - i * 10);
  }
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  for (const q of [-40, -18, 4, 26]) ctx.fillRect(q, 6, 7, 6);
  ctx.fillStyle = 'rgba(140,220,255,.75)';
  ctx.fillRect(-26, 30, 48, 5);
  ctx.restore();
}
const lane = (v, off, w = 2500) => {
  const q = (T * v + off) % w;
  return (q < 0 ? q + w : q) - 200;
};
function flock(x, y, n, s, col) {
  ctx.save();
  ctx.strokeStyle = col;
  for (let i = 0; i < n; i++) {
    const k = ((i + 1) >> 1) * (i % 2 ? 1 : -1),
      px = x - Math.abs(k) * 30 * s,
      py = y + k * 13 * s + Math.sin(T * 1.3 + i) * 5;
    if (!seen(px)) continue;
    ctx.save();
    ctx.translate(X(px), Y(py));
    ctx.scale(view.s * s, view.s * s);
    Cast.bird(ctx, T + i * 0.23);
    ctx.restore();
  }
  ctx.restore();
}
function puff(x, y, col, n = 5, h = 90, s = 1) {
  for (let i = 0; i < n; i++) {
    const k = (((T * 0.16 + i / n + x * 0.01) % 1) + 1) % 1;
    const px = X(x + Math.sin(k * 4 + i) * 9 * s + k * 26 * s),
      py = Y(y - k * h),
      R = (12 + 26 * k) * s * view.s,
      g = ctx.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '00');
    ctx.globalAlpha = 0.46 * Math.sin(k * Math.PI);
    ctx.fillStyle = g;
    ctx.fillRect(px - R, py - R, R * 2, R * 2);
  }
  ctx.globalAlpha = 1;
}
function windows(list, dark) {
  list.forEach(([x, y, w, h], i) => {
    if (!seen(x)) return;
    const k = Math.sin(T * 0.11 * (1 + (i % 3) * 0.4) + i * 2.1);
    if (k > 0.62) {
      ctx.fillStyle = dark;
      ctx.fillRect(X(x - w / 2), Y(y - h / 2), w * view.s, h * view.s);
    } else {
      const p = ((T * 0.09 + i * 0.37) % 1) * 3 - 1;
      if (p > 0 && p < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(X(x - w / 2), Y(y - h / 2), w * view.s, h * view.s);
        ctx.clip();
        ctx.fillStyle = 'rgba(30,18,26,.78)';
        const q = x - w * 0.8 + p * w * 1.6;
        ctx.beginPath();
        ctx.arc(X(q), Y(y - 2), w * 0.24 * view.s, 0, 7);
        ctx.fill();
        ctx.fillRect(X(q - w * 0.32), Y(y + w * 0.16), w * 0.64 * view.s, h * view.s);
        ctx.restore();
      }
    }
  });
}

// ---- words over heads
function label(text, x, y, col, k = 1) {
  const d = cv.width / stage.clientWidth,
    fs = 16.5 * d * k;
  ctx.font = `800 ${fs}px "Alegreya Sans",sans-serif`;
  ctx.textAlign = 'center';
  const lines = [''];
  for (const w of text.split(' ')) {
    const t = lines[lines.length - 1];
    if ((t + ' ' + w).length > 22 && t) lines.push(w);
    else lines[lines.length - 1] = t ? t + ' ' + w : w;
  }
  const wd = Math.max(...lines.map(l => ctx.measureText(l).width)) / 2 + 8 * d,
    px = Math.max(wd, Math.min(cv.width - wd, X(x))),
    py = Math.max(56 * d + lines.length * fs, Y(y));
  ctx.lineJoin = 'round';
  lines.forEach((l, i) => {
    const yy = py - (lines.length - 1 - i) * fs * 1.08;
    ctx.lineWidth = 5.5 * d * k;
    ctx.strokeStyle = 'rgba(26,15,30,.95)';
    ctx.strokeText(l, px, yy);
    ctx.fillStyle = col;
    ctx.fillText(l, px, yy);
  });
}

export {
  HULL,
  X,
  Y,
  crowdsFar,
  distant,
  drop,
  flock,
  forget,
  label,
  lane,
  pick,
  puff,
  rnd,
  seen,
  skiff,
  small,
  windows,
};
