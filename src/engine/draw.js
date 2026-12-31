/* Drawing: the camera, the layers of each room, and the people in it. Scene pixels are the 1080-high renders. */
import { ROOMS } from '../../content/rooms/index.js';
import { LK } from '../art/cast-family.js';
import { Cast } from '../art/cast.js';
import { calm, ctx, cv, stage } from './dom.js';
import { picked, spots } from './input.js';
import { LIFE } from './life.js';
import { Hand } from './pointer.js';
import { during, picture, progress } from './loading.js';
import { settings } from './settings.js';
import { grown, place, speaking } from './speech.js';
import { G, actor, anim, busy, cat2, crab, img, paused, view } from './state.js';

let T = 0,
  camX = 900,
  litA = 0,
  hint = 0;
const cutTo = x => (camX = x - view.w / 2),
  setLit = a => (litA = a),
  showLabels = () => (hint = T + 3.5);
// ---- drawing -------------------------------------------------------------
const buf = document.createElement('canvas'),
  bc = buf.getContext('2d'),
  rimc = document.createElement('canvas'),
  rc = rimc.getContext('2d');
function sprite(fn, pose, x, y, s, o = {}) {
  const K = view.s * s,
    W = Math.ceil((o.bw || 330) * K),
    H = Math.ceil((o.bh || 430) * K),
    room = ROOMS[G.room];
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
  ctx.drawImage(im, -view.x * view.s, -view.y, ROOMS[G.room].w * view.s, 1080 * view.s);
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
function camera(room, dt) {
  view.s = Math.max(cv.height / 1080, cv.width / room.w);
  view.w = cv.width / view.s;
  view.y = (1080 * view.s - cv.height) * 0.62;
  const tx = Math.max(0, Math.min(room.w - view.w, (view.focus ?? actor.x) - view.w / 2));
  camX += (tx - camX) * Math.min(1, dt * 3.2);
  if (Math.abs(tx - camX) > 1400) camX = tx;
  view.x = Math.max(0, Math.min(room.w - view.w, camX));
  if (room.bob) view.bob = calm ? 0 : Math.sin(T * 0.8) * 8;
  else view.bob = 0;
  if (room.shake && !calm) view.y += (Math.sin(T * 31) + Math.sin(T * 47)) * 0.9 * view.s * anim.speed;
}
function frame(ms) {
  const dt = Math.min(0.05, (ms - (frame.l || ms)) / 1000);
  frame.l = ms;
  T += dt;
  const room = ROOMS[G.room],
    dpr = Math.min(2, devicePixelRatio || 1),
    w = stage.clientWidth,
    h = stage.clientHeight;
  if (!w || !h) return; // a phone can give the page no size for a moment as it turns or wakes
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  camera(room, dt);
  if (G.f.lit) litA = Math.min(1, litA + dt * 0.8);
  else litA = 0;
  LIFE.step(dt);
  if (room.sky) {
    draw(img[room.sky]);
    scroll += dt * anim.speed;
    room.drift.forEach((d, i) => {
      tile(img[d.im], d.y + view.bob * (i + 1) * 0.5, scroll * d.v);
      if (!calm) room.layer?.(i);
    });
    room.outside?.(dt);
  }
  draw(img[room.bg]);
  props(room, true, dt);
  if (room.reel) {
    const q = room.reel,
      i = img[q.im[q.stop?.() ? 0 : Math.floor(T * q.fps) % q.im.length]];
    if (i?.naturalWidth) ctx.drawImage(i, (q.x - view.x) * view.s, q.y * view.s - view.y, q.w * view.s, q.h * view.s);
  }
  if (room.mid) {
    room[calm ? 'still' : 'far']?.(dt);
    room.under?.();
    for (const n of room.npcs) if (n.back) person(n);
    draw(img[room.mid]);
  }
  room.after?.();
  if (!room.mid) room[calm ? 'still' : 'far']?.(dt);
  room.behind?.(dt);
  if (!calm) room.nearby?.();
  if (room.over) draw(img[room.over]);
  props(room, false, dt);
  for (const [x, y, r, col] of room.glows)
    glow(x, y, r, col || 'rgba(255,160,70,.5)', 0.3 + 0.08 * Math.sin(T * 8 + x) * Math.sin(T * 4.7 + y));
  room.middle?.();
  for (const n of room.npcs) if (!n.back) person(n);
  room.front?.();
  Hand.under();
  const acts = [[actor.y, tobin]];
  if (cat2.show)
    acts.push([
      cat2.y,
      () => sprite(Cast.cat, pose('', 0.7, cat2), cat2.x, cat2.y, 0.8, { flip: cat2.dir < 0, base: 90 }),
    ]);
  if (crab.show) acts.push([crab.y, () => sprite(Cast.crab, pose('', 0.4, crab), crab.x, crab.y, 0.62)]);
  acts.push(...LIFE.acts());
  acts.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
  room.air?.();
  draw(img[room.fg]);
  if (room.snow) snow(room, dt);
  room.last?.();
  Hand.over();
  LIFE.words();
  names(dpr);
  if (speaking) place();
}
function tobin() {
  const pole = actor.reach && actor.pole;
  if (pole) ROOMS[G.room].pole?.();
  sprite(
    (c, p) => {
      Cast.tobin(c, p);
    },
    pose('tobin', 0, {
      ...(actor.jolt > 0 ? { tilt: actor.jolt * 0.22 * (actor.joltDir || 1) * actor.dir } : {}),
      walk: actor.walk,
      phase: actor.phase,
      reach: actor.reach,
      mood: actor.mood,
      pole,
      tool: actor.tool,
      landed: anim.landed,
    }),
    actor.x + Math.sin((actor.jolt || 0) * Math.PI) * 13 * (actor.joltDir || 1),
    actor.y,
    scaleAt(actor.y),
    { flip: actor.dir < 0 },
  );
}
// what everything is called, when he asks or it is chosen with the keyboard
function names(dpr) {
  const all = hint > T || (settings.labels && !busy);
  if (all || picked)
    for (const s of all ? spots() : [picked]) {
      const [, n, x, y, w2, h2] = s,
        px = (x + w2 / 2 - view.x) * view.s,
        py = (y + h2 / 2) * view.s - view.y;
      ctx.globalAlpha = settings.labels || s === picked ? 1 : Math.min(1, (hint - T) * 2);
      ctx.font = `700 ${13 * dpr}px "Alegreya Sans",sans-serif`;
      ctx.textAlign = 'center';
      const tw = ctx.measureText(n).width;
      ctx.fillStyle = s[0] === picked?.[0] ? '#7c2b34' : 'rgba(24,12,32,.86)';
      ctx.fillRect(px - tw / 2 - 7 * dpr, py - 10 * dpr, tw + 14 * dpr, 21 * dpr);
      ctx.fillStyle = '#ffe3a3';
      ctx.fillText(n, px, py + 5 * dpr);
      ctx.globalAlpha = 1;
    }
}
const person = n => {
  if (n.when && !n.when()) return;
  sprite(
    Cast[n.fn || n.who],
    pose(n.who || '', (n.x * 0.013) % 3, {
      calm,
      look: lookAt(n.x, n.y - 260),
      walk: n.walk || 0,
      climb: n.climb,
      phase: n.phase || 0,
      ...Object.fromEntries(Object.entries(n.pose?.() || {}).filter(e => e[1] !== undefined)),
    }),
    n.x,
    n.y,
    grown(n),
    {
      clip: n.clip,
      shadow: n.shadow ?? !!n.who,
      sh: 80,
      bw: n.bw || (LK[n.who] ? 390 : 0),
      bh: n.bh || (LK[n.who] ? 470 : 0),
      flip: n.flip,
      base: n.base ?? (n.fn ? 90 : 34),
    },
  );
};
// what comes and goes with the story. A prop with "at" is a small picture that belongs there; one without covers the whole room. "back" is behind the people at the back.
// They fade in and out as things change, but are already there when he walks in. "quick" ones don't fade
function props(room, back, dt) {
  for (const p of room.props || [])
    if (!!p.back === back) {
      const on = p.when() ? 1 : 0;
      p.a = p.quick || p.seen !== G.room + actor.visit ? on : p.a + Math.max(-dt * 3, Math.min(dt * 3, on - p.a));
      p.seen = G.room + actor.visit;
      piece(p.im, p.at, p.a);
    }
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
let scroll = 0;
function tile(im, y, off) {
  if (!im?.naturalWidth) return;
  const w = im.naturalWidth,
    s = view.s;
  let x = -(((off % w) + w) % w);
  for (; x < ROOMS[G.room].w; x += w) {
    if (x + w > view.x && x < view.x + view.w)
      ctx.drawImage(im, (x - view.x) * s, y * s - view.y, w * s + 1, im.naturalHeight * s);
  }
}
function snow(room, dt) {
  const f = room.shake ? 900 * anim.speed + 60 : 26,
    n = room.snow < 1 ? 46 : 90;
  ctx.fillStyle = ctx.strokeStyle = '#f4f8ff';
  for (let i = 0; i < n; i++) {
    const z = 0.4 + (i % 7) / 7,
      x = ((i * 397 + (room.shake ? scroll * 900 + T * 60 : T * f) * z) % 2300) - 100,
      y = (i * 211 + T * (60 + 50 * z)) % 1080;
    ctx.globalAlpha = 0.25 + 0.5 * z;
    const px = (x - view.x) * view.s,
      py = y * view.s - view.y,
      r = (1.4 + 2.6 * z) * view.s;
    if (room.shake && anim.speed > 0.1 && !calm) {
      ctx.lineWidth = r;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 26 * z * anim.speed * view.s, py - 2 * view.s);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, 7);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
// pictures are fetched a room at a time; only the last few rooms stay in memory
const files = id => {
    const r = ROOMS[id];
    return [
      r.sky,
      r.bg,
      r.mid,
      r.over,
      r.fg,
      ...(r.near || []),
      ...(r.reel?.im || []),
      ...(r.extra || []),
      ...(r.props || []).map(p => p.im),
      ...(r.drift || []).map(d => d.im),
    ].filter(Boolean);
  },
  recent = [];
function load(id, tick) {
  const want = files(id);
  recent.unshift(want);
  recent.length = Math.min(recent.length, 3);
  const keep = new Set(recent.flat());
  for (const k in img) if (!keep.has(k)) delete img[k];
  let n = 0;
  const all = Promise.all(
    want.map(async f => {
      if (!img[f]?.complete || !img[f].naturalWidth) await picture(where(id, f), i => (img[f] = i));
      (tick || progress)(++n / want.length);
    }),
  );
  return tick ? all : during(all);
}
// one frame that can't be drawn must not be the last: ask for the next one first, then put the pen back as it was
const told = new Set();
function loop(ms) {
  requestAnimationFrame(loop);
  if (window.PAUSE || paused) return;
  try {
    frame(ms);
  } catch (e) {
    for (let i = 0; i < 30; i++) ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (!told.has(e.message)) {
      told.add(e.message);
      window.reportError ? reportError(e) : console.error(e);
    }
  }
}
const where = (room, f) => `content/rooms/${f === 'cloud_c.webp' ? 'shared' : room}/${f}`;

export {
  T,
  blinkOf,
  cutTo,
  draw,
  glow,
  litA,
  load,
  lookAt,
  loop,
  piece,
  pose,
  scaleAt,
  scroll,
  setLit,
  showLabels,
  sprite,
  tile,
};
