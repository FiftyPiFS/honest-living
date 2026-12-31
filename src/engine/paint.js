/* The tools everything is drawn with. They know nothing about any one room: view.room is whichever is being drawn.
   Anything can use these, so this file must never import a room, or anything that does. */
import { ctx } from './dom.js';
import { T, actor, img, speaking, view } from './state.js';

const buf = document.createElement('canvas'),
  bc = buf.getContext('2d'),
  rimc = document.createElement('canvas'),
  rc = rimc.getContext('2d');
function sprite(fn, pose, x, y, s, o = {}) {
  const K = view.s * s,
    W = Math.ceil((o.bw || 330) * K),
    H = Math.ceil((o.bh || 430) * K),
    room = view.room;
  if (W < 4) return;
  if (buf.width < W || buf.height < H) {
    buf.width = rimc.width = Math.max(W, buf.width);
    buf.height = rimc.height = Math.max(H, buf.height);
  }
  for (const k of [bc, rc]) {
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = 'source-over';
    k.globalAlpha = 1;
    k.clearRect(0, 0, buf.width, buf.height);
  }
  const oy = H - (o.base || 24) * K;
  bc.setTransform(K * (o.flip ? -1 : 1), 0, 0, K, W / 2, oy);
  fn(bc, pose);
  bc.setTransform(1, 0, 0, 1, 0, 0);
  // rim: silhouette minus itself, nudged
  const lit = room.lamp?.(),
    side = lit ? Math.sign(lit.x - x) || 1 : o.rim || 1,
    d = Math.max(1.5, 5 * K);
  rc.globalCompositeOperation = 'source-over';
  rc.drawImage(buf, 0, 0);
  rc.globalCompositeOperation = 'source-in';
  rc.fillStyle = lit ? lit.rim : room.rim;
  rc.fillRect(0, 0, W, H);
  rc.globalCompositeOperation = 'destination-out';
  rc.drawImage(buf, -side * d, d * 0.5);
  bc.globalCompositeOperation = 'source-atop';
  const g = bc.createLinearGradient(side > 0 ? W : 0, 0, side > 0 ? 0 : W, H);
  g.addColorStop(0, lit ? lit.tint : room.tint[0]);
  g.addColorStop(0.42, 'rgba(60,30,70,.10)');
  g.addColorStop(1, room.tint[1]);
  bc.fillStyle = g;
  bc.fillRect(0, 0, W, H);
  bc.globalAlpha = lit ? 0.35 + 0.5 * lit.a : 0.62;
  bc.drawImage(rimc, 0, 0);
  bc.globalAlpha = 1;
  bc.globalCompositeOperation = 'source-over';
  if (o.bake) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const k = c.getContext('2d');
    if (!k) return;
    k.drawImage(buf, 0, 0, W, H, 0, 0, W, H);
    c.oy = oy;
    return c;
  }
  const px = (x - view.x) * view.s,
    py = y * view.s - view.y;
  if (o.shadow !== false) {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, 0.22);
    const q = ctx.createRadialGradient(0, 0, 0, 0, 0, (o.sh || 62) * K);
    q.addColorStop(0, 'rgba(8,4,16,.62)');
    q.addColorStop(1, 'rgba(8,4,16,0)');
    ctx.fillStyle = q;
    ctx.beginPath();
    ctx.arc(0, 0, (o.sh || 62) * K, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  if (o.clip) {
    ctx.save();
    ctx.beginPath();
    const [a, b, c, e] = o.clip;
    ctx.rect((a - view.x) * view.s, b * view.s - view.y, c * view.s, e * view.s);
    ctx.clip();
  }
  ctx.drawImage(buf, 0, 0, W, H, px - W / 2, py - oy, W, H);
  if (o.clip) ctx.restore();
}
const scaleAt = y => (1.24 * (199 + (y - 780) * 0.457)) / 300;
const mouthOf = w => (speaking === w ? 0.25 + 0.75 * Math.abs(Math.sin(T * 13) * Math.sin(T * 7.3 + 1)) : 0);
const blinkOf = s => (T + s) % (3.1 + s * 0.4) < 0.13;
function pose(w, seed, extra) {
  return Object.assign(
    { t: T, mouth: mouthOf(w), blink: blinkOf(seed), tilt: speaking === w ? Math.sin(T * 5) * 0.035 : 0 },
    extra,
  );
}
function lookAt(x, y) {
  const dx = actor.x - x;
  return [Math.max(-1, Math.min(1, dx / 260)), Math.max(-0.6, Math.min(0.8, (actor.y - 250 - y) / 400))];
}
function draw(im, a = 1) {
  if (!im || !im.naturalWidth || a <= 0) return;
  ctx.globalAlpha = a;
  ctx.drawImage(im, -view.x * view.s, -view.y, view.room.w * view.s, 1080 * view.s);
  ctx.globalAlpha = 1;
}
function glow(x, y, r, col, a) {
  const px = (x - view.x) * view.s,
    py = y * view.s - view.y,
    R = r * view.s,
    g = ctx.createRadialGradient(px, py, 0, px, py, R);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = g;
  ctx.fillRect(px - R, py - R, 2 * R, 2 * R);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}
function piece(name, at, a = 1) {
  const im = img[name];
  if (!at) return draw(im, a);
  if (!im?.naturalWidth || a <= 0) return;
  ctx.globalAlpha = a;
  ctx.drawImage(
    im,
    (at[0] - view.x) * view.s,
    at[1] * view.s - view.y,
    im.naturalWidth * view.s,
    im.naturalHeight * view.s,
  );
  ctx.globalAlpha = 1;
}
function tile(im, y, off) {
  if (!im?.naturalWidth) return;
  const w = im.naturalWidth,
    s = view.s;
  let x = -(((off % w) + w) % w);
  for (; x < view.room.w; x += w) {
    if (x + w > view.x && x < view.x + view.w)
      ctx.drawImage(im, (x - view.x) * s, y * s - view.y, w * s + 1, im.naturalHeight * s);
  }
}

export { blinkOf, draw, glow, lookAt, piece, pose, scaleAt, sprite, tile };
