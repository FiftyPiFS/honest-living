/* Engine: camera, walking, verbs, speech, sound. Scene pixels are the 1080-high renders. */
const $ = s => document.querySelector(s), stage = $('#stage'), cv = $('#view'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fresh = () => ({ room: 'market', x: 1290, y: 880, inv: [], f: {}, led: [] });
let G = fresh(), verb = '', item = '', busy = false, started = false, T = 0, camX = 900, skip = null, litA = 0, hint = 0, hover = null;
const img = {}, actor = { x: 1290, y: 880, dir: 1, phase: 0, walk: 0, reach: 0, mood: 0 }, crab = { show: 0, phase: 0 }, cat2 = { show: 0, phase: 0 };
let speaking = null;
const wait = ms => new Promise(r => setTimeout(r, ms));
const save = () => { if (busy) return; G.x = actor.x; G.y = actor.y; try { localStorage.setItem('honest-living', JSON.stringify(G)); } catch (e) {} };
window.claude?.hot?.snapshot?.(() => ({ G, started }));

// ---- drawing -------------------------------------------------------------
const buf = document.createElement('canvas'), bc = buf.getContext('2d'), rimc = document.createElement('canvas'), rc = rimc.getContext('2d');
function sprite(fn, pose, x, y, s, o = {}) {
  const K = view.s * s, W = Math.ceil((o.bw || 330) * K), H = Math.ceil((o.bh || 430) * K), room = ROOMS[G.room]; if (W < 4) return;
  if (buf.width < W || buf.height < H) { buf.width = rimc.width = Math.max(W, buf.width); buf.height = rimc.height = Math.max(H, buf.height); }
  for (const k of [bc, rc]) { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, buf.width, buf.height); }
  const oy = H - (o.base || 24) * K;
  bc.setTransform(K * (o.flip ? -1 : 1), 0, 0, K, W / 2, oy); fn(bc, pose); bc.setTransform(1, 0, 0, 1, 0, 0);
  // rim: silhouette minus itself, nudged
  const lit = G.room === 'edge' && litA > .02, side = lit ? Math.sign(1310 - x) || 1 : (o.rim || 1), d = Math.max(1.5, 5 * K);
  rc.globalCompositeOperation = 'source-over'; rc.drawImage(buf, 0, 0); rc.globalCompositeOperation = 'source-in'; rc.fillStyle = lit ? '#ffd48a' : room.rim; rc.fillRect(0, 0, W, H); rc.globalCompositeOperation = 'destination-out'; rc.drawImage(buf, -side * d, d * .5);
  bc.globalCompositeOperation = 'source-atop';
  const g = bc.createLinearGradient(side > 0 ? W : 0, 0, side > 0 ? 0 : W, H); g.addColorStop(0, lit ? 'rgba(255,200,120,.16)' : room.tint[0]); g.addColorStop(.42, 'rgba(60,30,70,.10)'); g.addColorStop(1, room.tint[1]); bc.fillStyle = g; bc.fillRect(0, 0, W, H);
  bc.globalAlpha = lit ? .35 + .5 * litA : .62; bc.drawImage(rimc, 0, 0); bc.globalAlpha = 1; bc.globalCompositeOperation = 'source-over';
  if (o.bake) { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(buf, 0, 0, W, H, 0, 0, W, H); c.oy = oy; return c; }
  const px = (x - view.x) * view.s, py = y * view.s - view.y;
  if (o.shadow !== false) { ctx.save(); ctx.translate(px, py); ctx.scale(1, .22); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, (o.sh || 62) * K); q.addColorStop(0, 'rgba(8,4,16,.62)'); q.addColorStop(1, 'rgba(8,4,16,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(0, 0, (o.sh || 62) * K, 0, 7); ctx.fill(); ctx.restore(); }
  if (o.clip) { ctx.save(); ctx.beginPath(); const [a, b, c, e] = o.clip; ctx.rect((a - view.x) * view.s, b * view.s - view.y, c * view.s, e * view.s); ctx.clip(); }
  ctx.drawImage(buf, 0, 0, W, H, px - W / 2, py - oy, W, H); if (o.clip) ctx.restore();
}
const view = { s: 1, x: 0, y: 0, w: 0, h: 0 };
const scaleAt = y => 1.24 * (199 + (y - 780) * .457) / 300;
const mouthOf = w => speaking === w ? .25 + .75 * Math.abs(Math.sin(T * 13) * Math.sin(T * 7.3 + 1)) : 0;
const blinkOf = s => ((T + s) % (3.1 + s * .4)) < .13;
function pose(w, seed, extra) { return Object.assign({ t: T, mouth: mouthOf(w), blink: blinkOf(seed), tilt: speaking === w ? Math.sin(T * 5) * .035 : 0 }, extra); }
function lookAt(x, y) { const dx = actor.x - x; return [Math.max(-1, Math.min(1, dx / 260)), Math.max(-.6, Math.min(.8, (actor.y - 250 - y) / 400))]; }
function draw(im, a = 1) { if (!im || !im.naturalWidth || a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(im, -view.x * view.s, -view.y, ROOMS[G.room].w * view.s, 1080 * view.s); ctx.globalAlpha = 1; }
function glow(x, y, r, col, a) { const px = (x - view.x) * view.s, py = y * view.s - view.y, R = r * view.s, g = ctx.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(px - R, py - R, 2 * R, 2 * R); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
function airship() {
  const x = ((T * 9) % 2300) - 100, y = 505 + Math.sin(T * .5) * 5; ctx.save(); ctx.translate((x - view.x) * view.s, y * view.s - view.y); ctx.scale(view.s * .62, view.s * .62);
  ctx.fillStyle = '#5a406e'; ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(-52, 26, -20, 28); ctx.lineTo(34, 28); ctx.quadraticCurveTo(58, 22, 74, -6); ctx.lineTo(-52, -4); ctx.fill(); ctx.fillStyle = '#e8a08c'; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.quadraticCurveTo(-52, -44, -8, -92); ctx.quadraticCurveTo(12, -50, -6, -10); ctx.moveTo(40, -10); ctx.quadraticCurveTo(-2, -46, 32, -104); ctx.quadraticCurveTo(62, -50, 40, -10); ctx.fill();
  ctx.strokeStyle = '#4a3462'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-8, -98); ctx.moveTo(40, 0); ctx.lineTo(34, -112); ctx.stroke(); ctx.fillStyle = '#ffd98a'; for (const q of [-34, -14, 6, 26]) ctx.fillRect(q, 6, 7, 6); ctx.fillStyle = 'rgba(140,220,255,.75)'; ctx.fillRect(-22, 28, 40, 5); ctx.restore();
}
const motes = Array.from({ length: 46 }, (_, i) => ({ a: i * 2.4, r: 20 + (i * 37 % 150), v: .2 + (i % 7) * .06, p: i * 1.7, y: i * 53 % 420 }));
function frame(ms) {
  const dt = Math.min(.05, (ms - (frame.l || ms)) / 1000); frame.l = ms; T += dt;
  const room = ROOMS[G.room], dpr = Math.min(2, devicePixelRatio || 1), w = stage.clientWidth, h = stage.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  view.s = Math.max(cv.height / 1080, cv.width / room.w); view.w = cv.width / view.s; view.y = (1080 * view.s - cv.height) * .62;
  const tx = Math.max(0, Math.min(room.w - view.w, (view.focus ?? actor.x) - view.w / 2)); camX += (tx - camX) * Math.min(1, dt * 3.2); if (Math.abs(tx - camX) > 1400) camX = tx; view.x = Math.max(0, Math.min(room.w - view.w, camX));
  if (G.f.lit) litA = Math.min(1, litA + dt * .8); else litA = 0;
  if (room.bob) view.bob = calm ? 0 : Math.sin(T * .8) * 8; else view.bob = 0;
  if (room.shake && !calm) view.y += (Math.sin(T * 31) + Math.sin(T * 47)) * .9 * view.s * anim.speed;
  LIFE.step(dt);
  if (room.sky) { draw(img[room.sky]); scroll += dt * anim.speed; room.drift.forEach((d, i) => { tile(img[d.im], d.y + view.bob * (i + 1) * .5, scroll * d.v); LIFE.layer(i); }); if (room.bob) whale(); if (room.shake) LIFE.express(); }
  draw(img[room.bg]);
  if (room.reel) { const q = room.reel, i = img[q.im[q.stop?.() ? 0 : Math.floor(T * q.fps) % q.im.length]]; if (i?.naturalWidth) ctx.drawImage(i, (q.x - view.x) * view.s, q.y * view.s - view.y, q.w * view.s, q.h * view.s); }
  if (room.mid) { LIFE.far(dt); room.under?.(); for (const n of room.npcs || []) if (n.back) person(n); draw(img[room.mid]); }
  room.after?.();
  if (G.room === 'market') {
    for (const [x, y, r] of room.glows) glow(x, y, r, 'rgba(255,150,60,.55)', .28 + .1 * Math.sin(T * 9 + x) * Math.sin(T * 5.3 + y));
    const st = G.f.lit ? 1 : 0;
    sprite(Cast.quibb, pose('quibb', 1.3, { look: lookAt(752, 500) }), 752, 596, .80, { clip: [664, 446, 178, 152], shadow: false, rim: -1 });
    sprite(Cast.tull, pose('tull', 2.2, { look: lookAt(1925, 550), skim: G.f.tull }), 1912, 612, .84, { clip: [1780, 400, 260, 214], shadow: false });
    if (!(G.f.skim && G.f.crab)) sprite(Cast.cat, pose('', .7, { has: G.f.skim ? 'wool' : 'skimmer', walk: 0 }), 1412, 367, .72, { shadow: false, base: 90 });
    sprite(Cast.pel, pose('pel', 1.9, { look: lookAt(1012, 540) }), 1012, 806, .84, { sh: 96, base: 30 });
    // fryer steam
    for (let i = 0; i < 6; i++) { const q = (T * .33 + i / 6) % 1; ctx.globalAlpha = .13 * Math.sin(q * Math.PI); ctx.fillStyle = '#ffe9d0'; ctx.beginPath(); ctx.arc((2037 + Math.sin(q * 5 + i) * 18 - view.x) * view.s, (560 - q * 170) * view.s - view.y, (14 + q * 44) * view.s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  } else if (G.room === 'edge') { calm ? airship() : LIFE.far(dt); draw(img[room.near[0]]); draw(img[room.near[1]], litA); if (litA) { glow(1310, 325, 330, 'rgba(255,190,90,.6)', litA * (.5 + .05 * Math.sin(T * 11))); } }
  else if (room.npcs) {
    if (G.room === 'falls') { LIFE.far(dt); if (G.f.wet) water(dt); }
    LIFE.near(); if (room.over) draw(img[room.over]);
    for (const [x, y, r, col] of room.glows) glow(x, y, r, col || 'rgba(255,160,70,.5)', .3 + .08 * Math.sin(T * 8 + x) * Math.sin(T * 4.7 + y));
    if (G.room === 'falls') signalLamp();
    for (const n of room.npcs) if (!n.back) person(n);
  }
  if (G.room === 'market' || G.room === 'edge') for (const n of room.npcs || []) person(n);
  if (G.room === 'edge') {
    if (!G.f.crab) { ctx.save(); const R = 26; ctx.beginPath(); ctx.ellipse((1456 - view.x) * view.s, 767 * view.s - view.y, R * view.s, (R + 1) * view.s, 0, 0, 7); ctx.clip(); sprite(Cast.crab, pose('', .4, { look: lookAt(1456, 700) }), 1456, 795 + Math.sin(T * 1.5) * 3, .42, { shadow: false, base: 60 }); ctx.restore(); }
    if (G.f.woolfloor) sprite(c => { c.translate(0, -28); Cast.Items.wool(c); }, {}, 1130, 905, .85, { sh: 34 });
  }
  Hand.under();
  const acts = [[actor.y, () => { const near = actor.reach && actor.pole;
    if (near) { // the pole, from his fists up to the lamp
      const k = scaleAt(actor.y); ctx.save(); ctx.translate(-view.x * view.s, -view.y); ctx.scale(view.s, view.s); const P = [[actor.x + 40 * k, actor.y - 62 * k], [actor.x + 62 * k, actor.y - 190 * k], [1304, 352]];
      Cast.line(ctx, P, 13); Cast.line(ctx, P, 7, '#9a6a3a'); if (!G.f.lit) { ctx.translate(1304, 346); const f = Math.sin(T * 17) * 3; Cast.blob(ctx, [[-9, 4], [f, -34], [9, 2], [5, 12], [-5, 12]], '#ff9b2e', 5); } ctx.restore();
    }
    sprite((c, p) => { Cast.tobin(c, p); }, pose('tobin', 0, { ...(actor.jolt > 0 ? { tilt: actor.jolt * .22 * (actor.joltDir || 1) * actor.dir } : {}), walk: actor.walk, phase: actor.phase, reach: actor.reach, mood: actor.mood, pole: near }), actor.x + Math.sin((actor.jolt || 0) * Math.PI) * 13 * (actor.joltDir || 1), actor.y, scaleAt(actor.y), { flip: actor.dir < 0, rim: actor.dir > 0 ? 1 : 1 }); }]];
  if (cat2.show) acts.push([cat2.y, () => sprite(Cast.cat, pose('', .7, cat2), cat2.x, cat2.y, .8, { flip: cat2.dir < 0, base: 90 })]);
  if (crab.show) acts.push([crab.y, () => sprite(Cast.crab, pose('', .4, crab), crab.x, crab.y, .62)]);
  acts.push(...LIFE.acts());
  acts.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
  if (G.room === 'edge' && litA) for (const m of motes) { const y = 760 - ((m.y + T * 16 * m.v * 3) % 430), x = 1310 + Math.cos(m.a + T * m.v) * m.r * .8, a = litA * (.35 + .65 * Math.abs(Math.sin(T * 1.8 + m.p))) * Math.sin((760 - y) / 430 * Math.PI); ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = m.a % 3 < 1 ? '#fff6d8' : '#ffd988'; ctx.beginPath(); ctx.arc((x - view.x) * view.s, y * view.s - view.y, 2.4 * view.s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  draw(img[room.fg]);
  if (room.snow) snow(room, dt); if (G.f.wet && G.room === 'falls') spray();
  Hand.over(); LIFE.words();
  if (hint > T) for (const s of spots()) { const [, n, x, y, w2, h2] = s, px = (x + w2 / 2 - view.x) * view.s, py = (y + h2 / 2) * view.s - view.y; ctx.globalAlpha = Math.min(1, (hint - T) * 2); ctx.font = `700 ${13 * dpr}px "Alegreya Sans",sans-serif`; ctx.textAlign = 'center'; const tw = ctx.measureText(n).width; ctx.fillStyle = 'rgba(24,12,32,.86)'; ctx.fillRect(px - tw / 2 - 7 * dpr, py - 10 * dpr, tw + 14 * dpr, 21 * dpr); ctx.fillStyle = '#ffe3a3'; ctx.fillText(n, px, py + 5 * dpr); ctx.globalAlpha = 1; }
  if (speaking) place();
}
const person = n => { if (n.when && !n.when()) return; sprite(Cast[n.fn || n.who], pose(n.who || '', n.x * .013 % 3, { look: lookAt(n.x, n.y - 260), walk: n.walk || 0, phase: n.phase || 0, ...Object.fromEntries(Object.entries(n.pose?.() || {}).filter(e => e[1] !== undefined)) }), n.x, n.y, grown(n), { clip: n.clip, shadow: n.shadow ?? !!n.who, sh: 80, bw: n.bw || (LK[n.who] ? 390 : 0), bh: n.bh || (LK[n.who] ? 470 : 0), flip: n.flip, base: n.base ?? (n.fn ? 90 : 34) }); };
let scroll = 0; const wh = { y: 1300 };
function tile(im, y, off) { if (!im?.naturalWidth) return; const w = im.naturalWidth, s = view.s; let x = -(((off % w) + w) % w); for (; x < ROOMS[G.room].w; x += w) { if (x + w > view.x && x < view.x + view.w) ctx.drawImage(im, (x - view.x) * s, y * s - view.y, w * s + 1, im.naturalHeight * s); } }
function whale() { const up = G.f.whale; wh.y += ((up ? 560 : 1300) - wh.y) * .018; if (wh.y > 1250) return; ctx.save(); ctx.translate((1075 - view.x) * view.s, (wh.y + view.bob) * view.s - view.y); ctx.scale(view.s, view.s); Cast.whale(ctx, { t: T, happy: G.f.scrubbed, blink: blinkOf(1.2) }); ctx.restore(); }
function water(dt) {
  const im = img['water.webp'], q = anim.water; if (!im?.naturalWidth || q <= 0) return; const top = 282, H = (1080 - top) * Math.min(1, q * 1.5), s = view.s; ctx.save(); ctx.beginPath(); ctx.moveTo((830 - view.x) * s, (top + 26) * s - view.y); ctx.quadraticCurveTo((1090 - view.x) * s, (top - 26) * s - view.y, (1350 - view.x) * s, (top + 26) * s - view.y); ctx.lineTo((1350 - view.x) * s, (top + H) * s - view.y); ctx.lineTo((830 - view.x) * s, (top + H) * s - view.y); ctx.clip();
  for (const [v, a, w, x] of [[520, .95, 520, 832], [760, .7, 470, 858]]) { ctx.globalAlpha = a * Math.min(1, q * 2); let y = top - im.naturalHeight + (T * v) % im.naturalHeight; for (; y < 1080; y += im.naturalHeight) ctx.drawImage(im, (x - view.x) * s, y * s - view.y, w * s, im.naturalHeight * s + 1); } ctx.restore();
  for (let i = 0; i < 16; i++) { const k = (T * .22 + i / 16) % 1, x = 1090 + Math.sin(i * 7.1) * 260 * (.4 + k), y = 800 - k * 330 + Math.sin(i * 3) * 40; glow(x, y, 120 + 150 * k, 'rgba(255,226,210,.42)', q * .20 * Math.sin(k * Math.PI)); }
  for (let i = 0; i < 8; i++) glow(880 + i * 60, 292 + Math.sin(T * 5 + i) * 5, 62, 'rgba(255,240,226,.6)', q * .5);
  if (q > .6) { ctx.save(); ctx.globalAlpha = (q - .6) * .85; ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 9 * s; ['#7a2430', '#7a4a20', '#6a6a20', '#206a3a', '#20507a', '#4a2a7a'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc((1090 - view.x) * s, 800 * s - view.y, (430 - i * 9) * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }); ctx.restore(); }
}
function spray() { ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const k = (T * (.3 + (i % 5) * .05) + i * .137) % 1, x = 1090 + Math.sin(i * 12.9) * (300 + 700 * k), y = 560 + Math.cos(i * 4.1) * 150 + k * k * 420; ctx.globalAlpha = anim.water * .55 * Math.sin(k * Math.PI); ctx.beginPath(); ctx.arc((x - view.x) * view.s, y * view.s - view.y, (1.6 + i % 3) * view.s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
function signalLamp() {
  if (G.f.glassup && !G.f.back) { ctx.save(); ctx.translate((1567 - view.x) * view.s, 372 * view.s - view.y); ctx.scale(view.s, view.s); Cast.oval(ctx, 0, 0, 21, 21, anim.red ? '#ff5a48' : '#8c2a28', 5); Cast.oval(ctx, -6, -7, 5, 4, '#ffb0a0', 0); ctx.restore(); if (anim.red) glow(1567, 372, 330, 'rgba(255,50,40,.75)', .75 + .06 * Math.sin(T * 12)); }
  if (anim.trainX !== null) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cv.width, 122 * view.s - view.y); ctx.clip(); ctx.translate((anim.trainX - view.x) * view.s, 112 * view.s - view.y); ctx.scale(view.s * .78, view.s * .78); Cast.train(ctx, anim.trainX * .02); ctx.restore(); glow(anim.trainX - 90, 82, 170, 'rgba(255,230,150,.7)', .8); for (let i = 0; i < 7; i++) { const k = (T * .6 + i / 7) % 1; ctx.globalAlpha = .35 * (1 - k); ctx.fillStyle = '#dfe8ff'; ctx.beginPath(); ctx.arc((anim.trainX - 55 + k * 150 - view.x) * view.s, (30 - k * 60) * view.s - view.y, (12 + k * 34) * view.s, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
}
function snow(room, dt) { const f = room.shake ? 900 * anim.speed + 60 : 26, n = room.snow < 1 ? 46 : 90; ctx.fillStyle = ctx.strokeStyle = '#f4f8ff'; for (let i = 0; i < n; i++) { const z = .4 + (i % 7) / 7, x = ((i * 397 + (room.shake ? scroll * 900 + T * 60 : T * f) * z) % 2300) - 100, y = (i * 211 + T * (60 + 50 * z)) % 1080; ctx.globalAlpha = .25 + .5 * z; const px = (x - view.x) * view.s, py = y * view.s - view.y, r = (1.4 + 2.6 * z) * view.s; if (room.shake && anim.speed > .1 && !calm) { ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 26 * z * anim.speed * view.s, py - 2 * view.s); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1; }
const tween = (f, a, b, ms, ease = q => q * q * (3 - 2 * q)) => new Promise(r => { const t0 = performance.now(), go = t => { const q = Math.min(1, Math.max(0, (t - t0) / ms)); f(a + (b - a) * ease(q)); q < 1 ? requestAnimationFrame(go) : r(); }; requestAnimationFrame(go); });
// pictures are fetched a room at a time; only the last few rooms stay in memory
const files = id => { const r = ROOMS[id]; return [r.sky, r.bg, r.mid, r.over, r.fg, (id === 'edge' || id === 'rock' || id === 'harbour') && 'cloud_c.webp', ...(r.near || []), ...(r.reel?.im || []), ...(r.extra || []), ...(r.drift || []).map(d => d.im), id === 'falls' && 'water.webp'].filter(Boolean); }, recent = [];
function load(id, tick) { const want = files(id); recent.unshift(want); recent.length = Math.min(recent.length, 3); const keep = new Set(recent.flat()); for (const k in img) if (!keep.has(k)) delete img[k]; let n = 0; return Promise.all(want.map(f => new Promise(r => { const done = () => { tick?.(++n / want.length); r(); }; if (img[f]?.complete && img[f].naturalWidth) return done(); const i = img[f] = new Image(); i.onload = i.onerror = done; i.src = f; }))); }
const loop = ms => { if (!window.PAUSE) frame(ms); requestAnimationFrame(loop); };

// ---- moving ----------------------------------------------------------------
let walkId = 0;
function move(a, x, spd, y = a.y) { return new Promise(done => { const id = a.id = (a.id || 0) + 1; a.walk = 1; if (Math.abs(x - a.x) > 6) a.dir = x < a.x ? -1 : 1; let l = performance.now(), ft = 0; const step = n => { if (a.id !== id) return done(false); const dt = Math.min(.05, (n - l) / 1000); l = n; const dx = x - a.x, dy = (y - a.y) * 1.9, d = Math.hypot(dx, dy), v = spd * dt; a.phase += a === actor ? v * .6 * Math.PI / (STRIDE * scaleAt(a.y)) : v * .030; if (a === actor) { const f = Math.floor(a.phase / Math.PI); if (f !== ft) { ft = f; sfx('step'); } } if (d <= v) { a.x = x; a.y = y; a.walk = 0; return done(true); } a.x += dx / d * v; a.y += dy / d * v / 1.9; requestAnimationFrame(step); }; requestAnimationFrame(step); }); }
const walk = (x, y) => { const r = ROOMS[G.room]; return move(actor, Math.max(r.x0, Math.min(r.x1, x)), 370, Math.max(r.y0, Math.min(r.y1, y))); };
async function enter(room, x, y, dir = 1) { $('#fade').classList.add('on'); await wait(calm ? 30 : 380); await load(room); G.room = room; wh.y = G.f.whale && room === 'ship' ? 560 : 1300; actor.x = x; actor.y = y; actor.dir = dir; actor.walk = 0; actor.reach = 0; view.focus = undefined; camX = x - view.w / 2; if (G.f.lit) litA = 1; music(room); $('#place').textContent = ROOMS[room].name; save(); $('#fade').classList.remove('on'); { const r = ROOMS[room]; if (r.first && !G.f['v_' + room]) { G.f['v_' + room] = 1; await wait(300); await asFn(r.first)(); } await r.onenter?.(); } if (room === 'edge' && !G.f.seen) { G.f.seen = 1; await wait(300); await say('tobin', "The Edge. And that's Lamp Seven, not doing anything."); } if (room === 'falls' && !G.f.seenfalls) { G.f.seenfalls = 1; await wait(300); await say('tobin', "The Edge-fall. My gran saw it once. She said it was the only thing in Solgram too big to steal."); await say('tobin', "Somebody managed it."); } }

// ---- speech ------------------------------------------------------------------
const heads = { ...HEADX, huddle: () => [190, 706], tobin: () => [actor.x, actor.y - 345 * scaleAt(actor.y)], pel: () => [1030, 480], quibb: () => [752, 440], tull: () => [1912, 478] };
const headOf = w => { if (w === 'crowd') return LIFE.head(); const n = ROOMS[G.room].npcs?.find(n => n.who === w && (!n.when || n.when())); return n ? [n.x, n.y - ((n.h || tall[w] || 372) + (w === 'marl' ? anim.umb * 130 : 0)) * grown(n)] : heads[w]?.() || [actor.x, 480]; };
const tall = { keel: 440, marl: 366, rime: 382, teal: 352, dame: 200 };
function place() { const [x, y] = headOf(speaking), d = cv.width / stage.clientWidth, b = $('#speech'), w = b.offsetWidth, h = b.offsetHeight, W = stage.clientWidth; b.style.left = Math.max(8, Math.min(W - w - 8, (x - view.x) * view.s / d - w / 2)) + 'px'; b.style.top = Math.max(44, Math.min(stage.clientHeight - h - 6, (y * view.s - view.y) / d - h)) + 'px'; }
async function say(who, text) {
  const b = $('#speech'); b.textContent = text; b.style.color = talkers[who]; b.hidden = false; speaking = who; if (who !== 'tobin') { const hx = headOf(who)[0]; actor.dir = hx < actor.x ? -1 : 1; if (view.w < 1500) view.focus = Math.abs(hx - actor.x) > view.w * .72 ? hx : (hx + actor.x) / 2; } place(); babble(who, text); if (who === 'tobin') view.focus = undefined;
  await new Promise(r => { const t = setTimeout(r, 1100 + text.length * 55); skip = () => { clearTimeout(t); r(); }; }); skip = null; speaking = null; b.hidden = true; await wait(90);
}
// options are worked out afresh each time round, so one answer can unlock the next question
const goes = a => typeof a.go === "function" ? a.go() : a.go;
function choose(list) {
  return new Promise(async res => {
    const used = new Set(), left = () => list().filter(o => o && !used.has(o[0]));
    for (;;) {
      const opts = left(), box = $('#choices'); box.innerHTML = ''; $('#panel').classList.add('talking');
      const pick = await new Promise(r => opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = o[0]; b.onclick = () => r(o); box.append(b); if (!i && matchMedia('(hover:hover)').matches) b.focus({ preventScroll: true }); }));
      $('#panel').classList.remove('talking'); box.innerHTML = ''; await say('tobin', pick[0]); used.add(pick[0]); if (await pick[1]()) break;
      const l = left(); if (!l.length || l.length === 1 && /^(Bye|Not just yet|Excuse me|Never mind)/i.test(l[0][0])) break;
    } res();
  });
}
function overlay(html, btn) { return new Promise(r => { const o = $('#over'); o.innerHTML = html + `<button class="big">${btn}</button>`; o.hidden = false; o.scrollTop = 0; o.querySelector('.big').onclick = () => { o.hidden = true; r(); }; }); }

// ---- inventory and ledger -------------------------------------------------------
function give(i) { if (!G.inv.includes(i)) G.inv.push(i); drawInv(); save(); } function take(i) { G.inv = G.inv.filter(q => q !== i); if (item === i) item = ''; drawInv(); }
function owe(i) { if (!G.led.some(l => l[0] === i)) G.led.push([i, 0]); flash('Written in the ledger'); save(); } function paid(i) { const l = G.led.find(q => q[0] === i); if (l) l[1] = 1; else G.led.push([i, 1]); flash('Crossed out of the ledger'); save(); }
function flash(t) { const f = $('#flash'); f.textContent = t; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
function icon(i) { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'); k.translate(64, 64); k.scale(1.3, 1.3); Cast.Items[i](k); return c; }
function drawInv() { const box = $('#inv'); box.innerHTML = ''; box.style.setProperty('--n', Math.max(9, G.inv.length + 1)); document.body.classList.toggle('late', !!(G.f.ch4 || G.f.ch5)); for (const i of ['ledger', ...G.inv]) { const b = document.createElement('button'); b.append(icon(i)); b.title = b.ariaLabel = i === 'ledger' ? 'Honest ledger' : NAMES[i]; b.className = i === item ? 'on' : ''; b.onclick = () => { if (busy) return skip?.(); if (i === 'ledger') return ledger(); if (verb === 'look') { verb = ''; line(); return run(() => say('tobin', DESC[i])); } if (verb === 'talk' && CREW[i]) { verb = ''; line(); return run(CREW[i].talk); } if (item && item !== i) { const f = COMBO[[item, i].sort().join('+')]; item = ''; line(); drawInv(); return run(f || (() => say('tobin', "Those don't go together. I'm honest, not clever."))); } item = item === i ? '' : i; verb = ''; line(); drawInv(); }; box.append(b); } }
function ledger() { if (busy) return; busy = true; overlay(`<div class="book"><h2>The Honest Ledger</h2><p class="by">of T. Latch. Private. (Uncle Maddock, this means you.)</p><h3>To do</h3><div id="todo"></div><h3>Borrowed</h3>${G.led.length ? '<ul>' + [...G.led].sort((a, b) => a[1] - b[1]).map(([i, d]) => `<li class="${d ? 'done' : ''}"><span>${LEDGER[i][0]}</span><em>${d ? 'returned to' : 'owed to'} ${LEDGER[i][1]}</em></li>`).join('') + '</ul>' : '<p>Nothing owed. Nothing owned, either.</p>'}</div>`, 'Close the book').then(() => { busy = false; save(); }); todo(); }
function todo() { const box = $('#todo'), h = G.h = G.h || {}, ch = chapter(), L = TODO.filter(t => t[1] === ch && t[2]()); box.innerHTML = ''; if (!L.length) box.textContent = 'Talk to people. Somebody will want something.'; for (const [id, , , what, ...hints] of L) { const d = document.createElement('div'); d.className = 'td'; const n = Math.min(h[id] || 0, hints.length); d.innerHTML = `<b>${what}</b>` + hints.slice(0, n).map(q => `<p>${q}</p>`).join(''); if (n < hints.length) { const b = document.createElement('button'); b.textContent = n ? 'Another hint' : 'Hint'; b.onclick = () => { h[id] = n + 1; todo(); }; d.append(b); } box.append(d); } }
function goalOld() { const f = G.f; if (f.ch2) return goal2(); return !f.job ? 'To do: ask Mrs Quibb at the Lamp Office for a job.' : !f.lit ? (!f.skim ? "To do: light Lamp Seven. It wants gas, a flame, and nobody living in it. Mr Tull has fire, but he's upset. Aunt Pel lends things, if you ask." : !f.tull ? 'To do: give Mr Tull his skimmer.' : !f.crab ? "To do: get the crab out of Seven's valve. He might like somewhere nicer. Light the pole at the fryer." : 'To do: light the pole at the fryer, then light Seven.') : !f.woolback ? "To do: take Aunt Pel's wool back to her. Then the reference." : !f.ref ? 'To do: ask Aunt Pel for the reference.' : 'To do: take the reference and the pole to Mrs Quibb.'; }

// ---- verbs and tapping -------------------------------------------------------------
const V = { look: 'Look at', talk: 'Talk to', take: 'Pick up', use: 'Use' };
function line(n = '') { $('#line').textContent = item ? `Use ${NAMES[item]} with ${n || '...'}` : verb ? `${V[verb]} ${n || '...'}` : n || 'Tap something. Tap the floor to walk.'; document.querySelectorAll('#verbs button').forEach(b => b.classList.toggle('on', b.dataset.v === verb)); }
const PEOPLE = new Set([...Object.keys(VOICE), 'keel', 'pel', 'quibb', 'tull', 'marl', 'rime', 'teal', 'dame']);
const spots = () => ROOMS[G.room].spots.filter(s => (!s[7] || s[7]()) && !(/sleeper|heap/.test(s[0]) && G.f.wet) && !(s[0] === 'whale' && !G.f.whale) && !(s[0] === 'woolfloor' && !G.f.woolfloor) && !(s[0] === 'cat' && G.f.skim && G.f.crab));
const at = e => { const r = cv.getBoundingClientRect(), d = cv.width / r.width, x = (e.clientX - r.left) * d / view.s + view.x, y = ((e.clientY - r.top) * d + view.y) / view.s; return [x, y, spots().find(([, , a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h)]; };
async function run(f) { if (busy) return; busy = true; document.body.classList.add('busy'); try { await f(); } finally { busy = false; document.body.classList.remove('busy'); view.focus = undefined; actor.reach = 0; line(); save(); } }
async function tap(e) {
  if (!started) return; if (busy) return skip?.();
  const [x, y, s] = at(e), v = verb, it = item; verb = ''; item = ''; drawInv();
  const who = (!s || (!it && !PEOPLE.has(s[0]) && s[4] * s[5] > 90000)) && LIFE.over(x, y);
  if (who) { line(); actor.id = (actor.id || 0) + 1; actor.walk = 0; Hand.touch(x, y); return run(() => LIFE.meet(who, v, it)); }
  if (!s) { line(); const r = ROOMS[G.room]; const fy = y < r.y0 ? r.y0 + 25 : y; Hand.floor(x, fy); walk(x, fy); return; }
  Hand.touch(x, y); const [id, n, , , , , w] = s; $('#line').textContent = it ? `Use ${NAMES[it]} with ${n}` : `${V[v] || (goes(ACT[id]) ? 'Go to' : ACT[id].talk && PEOPLE.has(id) ? 'Talk to' : 'Look at')} ${n}`;
  document.querySelectorAll('#verbs button').forEach(b => b.classList.remove('on'));
  if (!await walk(...w)) return; actor.dir = (s[2] + s[4] / 2) < actor.x ? -1 : 1; if (id === 'edge' || id === 'pipepath') actor.dir = 1;
  run(async () => {
    if (it) { const f = USE[it + '>' + id]; if (f) return f(); if (CREW[it]) return D(CREW[it].no[Math.floor(T) % 3]); return say('tobin', ["I don't think that's what it's for.", "No. I'd have to explain it to Mrs Quibb.", "That's how my family got its reputation."][Math.floor(T) % 3]); }
    const a = ACT[id]; if (v) return (a[v] || (v === 'talk' ? async () => say('tobin', "It's not much of a talker.") : v === 'use' ? async () => say('tobin', "I wouldn't know how.") : nope))();
    if (goes(a)) return a.use(); if (PEOPLE.has(id)) return a.talk(); if (id === 'woolfloor') return a.take(); return a.look();
  });
}

// ---- sound: all synthesised --------------------------------------------------------
let ac, master, mus, noiseB, sound = true, tune = 'market', beat = 0, nextT = 0;
function audio() { if (ac) return; try { ac = new (window.AudioContext || webkitAudioContext)(); } catch (e) { return; } master = ac.createGain(); master.gain.value = .8; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .32; mus.connect(master); noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nextT = ac.currentTime + .1; setInterval(sched, 60); }
function tone(f, t, d, g, type = 'sine', out = master, f2, lp) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0006, t + d); let n = o; if (lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; o.connect(q); n = q; } n.connect(a); a.connect(out); o.start(t); o.stop(t + d + .02); }
function nz(t, d, g, f, type = 'bandpass', out = master, q = 1) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noiseB; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b); b.connect(a); a.connect(out); s.start(t, Math.random() * .8); s.stop(t + d + .02); }
const mid = n => 440 * 2 ** ((n - 69) / 12);
// D minor, tip-toeing: eight bars of walking bass, vibes on the off-beats, a clarinet that knows something
const BASS = [38, 41, 45, 44, 43, 46, 50, 49, 48, 45, 41, 40, 45, 43, 40, 37, 38, 45, 50, 48, 46, 45, 43, 41, 40, 43, 46, 40, 45, 44, 43, 37];
const CH = [[65, 69, 72], [65, 70, 74], [64, 70, 72], [67, 70, 73], [65, 69, 76], [65, 69, 74], [64, 67, 74], [67, 70, 73]];
const MEL = { 0: 74, 3: 77, 4: 76, 6: 74, 7: 73, 9: 74, 18: 81, 20: 80, 21: 79, 23: 77, 25: 74, 34: 74, 35: 76, 36: 77, 38: 79, 41: 81, 44: 77, 50: 74, 52: 73, 54: 70, 57: 69 };
function sched() {
  if (!ac || !sound || ac.state !== 'running') return; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
  while (nextT < ac.currentTime + .22) {
    const b8 = beat % 64, sw = beat % 2 ? .07 : 0, t = nextT + sw, bar = b8 >> 3, calmT = 'edge lit end rock'.includes(tune);
    if (tune === 'train') { nz(t, .09, beat % 4 === 0 ? .16 : beat % 4 === 3 ? .10 : .045, beat % 4 ? 900 : 380, 'bandpass', mus); if (beat % 2 === 0) { const n = [38, 45, 41, 45, 38, 45, 43, 40, 36, 43, 40, 43, 37, 45, 43, 40][(b8 >> 1) % 16]; tone(mid(n), t, .3, .42, 'triangle', mus, 0, 700); } if (beat % 128 >= 64 && MEL[b8]) tone(mid(MEL[b8] + 12), t, .6, .08, 'triangle', mus, 0, 1800); if (b8 === 60 && Math.random() < .5) for (const f of [622, 740, 932]) tone(f, t, .9, .05, 'triangle', mus); beat++; nextT += .19 / Math.max(.45, anim.speed); continue; }
    if (tune === 'ship') { const k = beat % 48, br = Math.floor(k / 6), h = [[53, 69, 72, 77], [50, 65, 69, 74], [58, 65, 70, 74], [48, 64, 67, 72], [53, 69, 72, 77], [57, 64, 69, 72], [58, 65, 70, 74], [48, 64, 70, 72]][br]; if (k % 6 === 0) tone(mid(h[0] - 12), t, .7, .34, 'triangle', mus, 0, 700); if (k % 6 === 2 || k % 6 === 4) for (const n of h.slice(1)) tone(mid(n), t, .4, .05, 'triangle', mus, 0, 1500); if (beat % 96 >= 48 || k % 2 === 0) { const n = [81, 0, 84, 0, 81, 77, 79, 0, 77, 0, 74, 0, 74, 0, 77, 0, 81, 0, 79, 0, 0, 0, 76, 0, 81, 0, 84, 0, 86, 84, 88, 0, 84, 0, 81, 0, 82, 0, 81, 0, 77, 0, 79, 0, 0, 0, 72, 0][k]; if (n) { tone(mid(n), t, .55, .075, 'square', mus, 0, 1500); tone(mid(n), t, .7, .05, 'sine', mus); } } beat++; nextT += .2; continue; }
    if (calmT) { if (b8 % 8 === 0) CH[bar].forEach((n, i) => { const o = tune === 'lit' ? [62, 66, 69][i] + [0, 5, 7, 0, 9 - 12, 5, 7, 0][bar] : n; tone(mid(o - (i ? 0 : 12)), t, 3.4, .10, 'triangle', mus, 0, 900); }); if (b8 % 4 === 2 || (tune === 'lit' && b8 % 2 === 0)) { const c = tune === 'lit' ? [74, 78, 81, 86][(b8 >> 1) % 4] + [0, 5, 7, 0, -3, 5, 7, 0][bar] : CH[bar][(b8 >> 2) % 3] + 12; tone(mid(c), t, 1.8, .08, 'sine', mus); } if (Math.random() < .12) nz(t, 1.6, .025, 420, 'bandpass', mus, .6); }
    else { if (beat % 2 === 0) { const n = BASS[b8 >> 1]; tone(mid(n), t, .42, .5, 'triangle', mus, 0, 700); tone(mid(n + 12), t, .06, .1, 'square', mus, 0, 1200); } if (b8 % 4 === 2) nz(t, .12, .10, 5200, 'highpass', mus); if (beat % 2) nz(t, .05, .045, 7500, 'highpass', mus); if (b8 % 8 === 3 || b8 % 8 === 6) CH[bar].forEach(n => tone(mid(n), t, .9, .055, 'sine', mus)); }
    if (tune !== 'lit' && beat % 128 >= 64 && MEL[b8]) { const f = mid(MEL[b8] - (calmT ? 0 : 0)); tone(f, t, .5, .07, 'square', mus, 0, 1100); tone(f, t, .5, .06, 'sine', mus); }
    if (tune === 'rock' && b8 % 8 === 5) tone(mid(CH[bar][(b8 >> 3) % 3] + 24), t, 2.4, .06, 'sine', mus); if (G.f.wet && G.room === 'falls' && beat % 2 === 0) nz(t, 1.4, .22, 520, 'lowpass', mus); beat++; nextT += tune === 'market' ? .27 : .34;
  }
}
const music = n => { if (ROOMS[n]) tune = n === 'edge' && G.f.lit || n === 'falls' && G.f.wet ? 'lit' : ROOMS[n].tune || n; else { tune = n; beat = 0; } };
function sfx(n) { if (!ac || !sound) return; const t = ac.currentTime; ({ pat: () => nz(t, .1, .16, 420, 'lowpass'), plop: () => { tone(190, t, .11, .13, 'sine', master, 420); nz(t + .03, .09, .07, 1400); }, tick: () => tone(1240, t, .07, .05, 'triangle'), step: () => nz(t, .07, .09, 240 + Math.random() * 90, 'lowpass'), get: () => [62, 69, 74, 77].forEach((q, i) => tone(mid(q + 12), t + i * .07, .5, .12, 'triangle')), bell: () => [2093, 5274, 6270].forEach(f => tone(f, t, 1.4, .09)), snip: () => [0, .11].forEach(q => nz(t + q, .04, .5, 2600, 'highpass')), meow: () => { tone(520, t, .28, .13, 'sawtooth', master, 860, 1800); tone(860, t + .26, .42, .12, 'sawtooth', master, 420, 1500); }, whoomp: () => { nz(t, .9, .55, 340, 'lowpass'); tone(70, t, .7, .4, 'sine', master, 150); [86, 90, 93, 98].forEach((q, i) => tone(mid(q), t + .25 + i * .09, 1.8, .05)); }, chug: () => { for (let i = 0; i < 18; i++) nz(t + i * .2, .15, .05 + i * .012, 300, 'lowpass'); for (const f of [622, 740, 932]) tone(f, t + 1.6, 1.3, .06, 'triangle'); }, splash: () => { nz(t, .3, .3, 900); nz(t + .1, .4, .15, 2400); }, whale: () => { tone(92, t, 1.6, .4, 'sine', master, 190); tone(184, t + .1, 1.5, .12, 'triangle', master, 390); tone(200, t + 1.5, 1.4, .32, 'sine', master, 110); }, whoosh: () => nz(t, 2.6, .4, 600, 'bandpass'), scrub: () => { nz(t, .13, .25, 1800); nz(t + .15, .13, .2, 2300); }, brake: () => { for (let i = 0; i < 9; i++) tone(1500 - i * 90, t + i * .36, .5, .05, 'sawtooth', master, 1200 - i * 80, 2600); nz(t, 3.4, .25, 3000, 'highpass'); }, rumble: () => { nz(t, 5, .9, 90, 'lowpass'); tone(38, t, 4.5, .5, 'sine'); }, roar: () => { nz(t, 7, .9, 700, 'lowpass'); nz(t + .4, 6, .3, 2600, 'highpass'); }, cheer: () => { for (let i = 0; i < 30; i++) tone(300 + Math.random() * 500, t + Math.random() * 1.8, .5, .018, 'sawtooth', master, 500 + Math.random() * 400, 1600); nz(t, 2.6, .12, 1500); }, hiss: () => nz(t, 1.6, .12, 4200, 'highpass'), gong: () => { for (const [f, g] of [[98, .4], [147, .22], [221, .16], [317, .1], [466, .06]]) tone(f, t, 4.5, g); nz(t, .3, .2, 900); }, honk: () => { tone(300, t, .18, .16, 'sawtooth', master, 240, 1400); tone(320, t + .22, .26, .16, 'sawtooth', master, 220, 1400); }, chime: () => [74, 78, 81, 86].forEach((q, i) => tone(mid(q), t + i * .28, 2, .1)), toll: () => { for (const [f, g] of [[65, .5], [131, .3], [196, .2], [262, .16], [392, .08]]) tone(f, t, 7, g); nz(t, .2, .3, 400); }, fmp: () => { nz(t, .25, .4, 180, 'lowpass'); tone(70, t, .3, .3); }, grind: () => { for (let i = 0; i < 14; i++) nz(t + i * .13, .16, .4 - i * .02, 500 - i * 24); nz(t + 2, 1.5, .3, 120, 'lowpass'); } })[n]?.(); }
function babble(who, text) { if (!ac || !sound) return; const [f, ty, g] = { huddle: [300, 'sine', .05], crowd: [LIFE.voice(), 'triangle', .07], ...VOICE, keel: [260, 'sawtooth', .06], marl: [190, 'triangle', .08], rime: [165, 'triangle', .09], teal: [360, 'triangle', .07], dame: [470, 'triangle', .06], tobin: [330, 'triangle', .07], pel: [205, 'triangle', .09], quibb: [420, 'sine', .07], tull: [150, 'sawtooth', .045] }[who], n = Math.min(22, Math.ceil(text.length / 4)); for (let i = 0; i < n; i++) { const t = ac.currentTime + i * .085; if (text[i * 4] === ' ' && i % 3 === 0) continue; tone(f * (1 + .22 * Math.sin(i * 2.3 + text.length)), t, .075, g, ty, master, 0, 1300); } }

// ---- boot --------------------------------------------------------------------------
// saves from before these were fixed could be stuck for good: hand back whatever went missing
function mend() {
  const f = G.f; if (f.ch3 && !f.ch5 && !has('order')) { G.inv.push('order'); const l = G.led.find(q => q[0] === 'gap'); if (l) l[1] = 0; }
  if (f.ch5 && f.cosyoff && f.muffled) { f.muffled = 0; if (!has('cosy') && G.led.some(l => l[0] === 'cosy' && !l[1])) G.inv.push('cosy'); }
}
const MARKS = Object.values(ROOMS).flatMap(r => (r.npcs || []).map(n => [n, { walk: 0, phase: 0, flip: undefined, ...n }])); // where everybody stands before anything has happened
async function begin(how) {
  audio(); ac?.resume?.(); $('#title').hidden = true; $('#hud').hidden = false; Object.assign(anim, { umb: 0, quill: 0, sit: 0, water: 0, trainX: null, red: 0, speed: 1, ox: 0, happy: 0, ring: 0, needle: undefined }); for (const [n, was] of MARKS) Object.assign(n, was); actor.mood = 0; actor.pole = 0;
  if (how === 'cont') { if (G.room === 'ship' && G.f.scrubbed) { G.room = 'rock'; G.x = 330; G.y = 890; G.inv = [...G.inv.filter(i => !/brush/.test(i) && i !== 'pole'), 'pole']; } if (G.f.wet) anim.water = anim.umb = 1; mend(); } else G = fresh();
  if (how === 'two') { G.f.ch2 = 1; G.led = [['slip', 1], ['wick', 1], ['pole', 1], ['wool', 1], ['skimmer', 1], ['fire', 1]].filter(l => LEDGER[l[0]]); }
  if (START[how]) START[how]();
  await load(G.room); actor.x = G.x; actor.y = G.y; camX = G.x - view.w / 2; litA = G.f.lit ? 1 : 0; wh.y = G.f.whale ? 560 : 1300; started = true; music(G.room); $('#place').textContent = ROOMS[G.room].name; drawInv(); line();
  if (how === 'one') run(async () => { await wait(600); await say('tobin', "Right. My name's Tobin Latch. I come from eleven generations of thieves."); await say('tobin', "And today I'm going to get a job."); await say('tobin', "The Lamp Office wants a lamp-boy. That's Mrs Quibb, in the hatch."); });
  if (how === 'two') run(chapterTwo); if (OPEN[how]) run(OPEN[how]);
}
async function endCard() { await overlay(`<div class="end"><h2>To be continued yesterday</h2><p>Tobin has his first honest job, starting on a day that has been abolished. By morning the whole undercity will owe a day's rent it never got to earn.</p><p>Somebody will have to go and fetch tomorrow back.</p></div>`, 'On to chapter two'); await chapterTwo(); }
const kept = () => { try { const s = JSON.parse(localStorage.getItem('honest-living')); return !!(s?.f && ROOMS[s.room] && !s.f.end && Object.keys(s.f).length); } catch (e) { return false; } };
function sure() { return new Promise(r => { const o = $('#over'), done = v => { o.hidden = true; r(v); }; o.innerHTML = '<div class="end"><h2>Start again?</h2><p>You have a game in progress. Starting here will replace it.</p></div><div class="row"><button class="big" id="keep">Keep my game</button><button class="big" id="wipe">Start again</button></div>'; o.hidden = false; $('#keep').onclick = () => done(false); $('#wipe').onclick = () => done(true); $('#keep').focus(); }); }
const pitch = () => overlay($('#pitch').innerHTML, 'Back');
function toTitle() { started = false; $('#hud').hidden = true; $('#title').hidden = false; $('#cont').hidden = true; }
async function card(a, b) { const c = $('#card'); c.innerHTML = `<p>${a}</p><h2>${b}</h2>`; c.hidden = false; await new Promise(r => { const t = setTimeout(r, 2600); skip = () => { clearTimeout(t); r(); }; }); skip = null; c.hidden = true; }
// the travel map: a red line across the only chart Tobin has ever seen
const ROUTE = { train: ['The Number Seven, southbound', 'M486 262 C440 270 396 300 402 350 C406 384 420 400 440 408'], ship: ['Down to the harbour', 'M440 408 C452 414 462 416 478 416'], out: ['Out between the lights', 'M478 416 C510 418 540 420 580 412'], rock: ['By whale, more or less', 'M580 412 C650 400 640 300 650 250 C660 205 690 176 726 172'], home: ['Down, in, and round the back', 'M726 172 C770 270 700 400 590 412 C540 420 510 418 478 416 C420 408 392 350 402 318 C412 284 450 268 486 262'] };
async function voyage(k) {
  const [cap, d] = ROUTE[k], m = $('#map'); m.innerHTML = $('#chart').innerHTML; { const c = m.querySelector('#cap'); c.textContent = cap; if (cap.length > 20) c.style.fontSize = Math.round(620 / cap.length) + 'px'; } const p = m.querySelector('#way'), dot = m.querySelector('#me'); p.setAttribute('d', d); const L = p.getTotalLength(); m.hidden = false; sfx(k === 'train' ? 'chug' : 'whoosh'); let stop = false; skip = () => stop = true;
  await new Promise(r => { const t0 = performance.now(), go = t => { const q = stop ? 1 : Math.min(1, Math.max(0, (t - t0 - 500) / 2600)), e = q * q * (3 - 2 * q), pt = p.getPointAtLength(L * e); p.style.strokeDasharray = '9 8'; m.querySelector('#clipway').setAttribute('d', d); m.querySelector('#clipway').style.strokeDasharray = `${L * e} ${L}`; dot.setAttribute('transform', `translate(${pt.x} ${pt.y})`); q < 1 ? requestAnimationFrame(go) : setTimeout(r, stop ? 60 : 700); }; requestAnimationFrame(go); });
  skip = null; $('#fade').classList.add('on'); await wait(calm ? 30 : 360); m.hidden = true;
}
stage.addEventListener('click', e => { if (!e.target.closest('button')) tap(e); });
stage.addEventListener('pointermove', e => { Hand.move(e); if (busy || !started || e.pointerType !== 'mouse') return; const s = at(e)[2]; if (s !== hover) { hover = s; line(s?.[1]); } });
document.querySelectorAll('#verbs button').forEach(b => b.onclick = () => { if (busy) return skip?.(); verb = verb === b.dataset.v ? '' : b.dataset.v; item = ''; drawInv(); line(); });
$('#hint').onclick = () => { hint = T + 3.5; }; $('#snd').onclick = e => { sound = !sound; if (master) master.gain.value = sound ? .8 : 0; e.currentTarget.textContent = sound ? 'Sound on' : 'Sound off'; };
document.querySelectorAll('#menu [data-ch]').forEach(b => b.onclick = async () => { if (!kept() || await sure()) begin(b.dataset.ch); }); $('#cont').onclick = () => begin('cont'); $('#story').onclick = pitch; $('#map').onclick = $('#card').onclick = () => skip?.();
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
addEventListener('keydown', e => { if (e.key === ' ' && skip && !e.target.closest('button')) { e.preventDefault(); skip(); } if (e.key === 'Escape') skip?.(); });
load('market', q => $('#bar i').style.width = q * 100 + '%').then(() => {
  $('#bar').hidden = true; $('#menu').hidden = false; requestAnimationFrame(loop);
  const start = d => { let s = d?.G; if (!s) try { s = JSON.parse(localStorage.getItem('honest-living')); } catch (e) {} if (s?.f && ROOMS[s.room] && !s.f.end && Object.keys(s.f).length) { G = s; $('#cont').hidden = false; if (d?.started) begin('cont'); } };
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
});
