/* Walking, moving things over time, and going from room to room. */
import { ROOMS } from '../../content/rooms/index.js';
import { STRIDE } from '../art/cast.js';
import { $, calm } from './dom.js';
import { cutTo, load, scaleAt, setLit, wh } from './draw.js';
import { music, sfx } from './sound.js';
import { say } from './speech.js';
import { G, actor, save, view, wait } from './state.js';
import { asFn } from '../script/dsl.js';
import { arrive, told } from '../script/run.js';

const tween = (f, a, b, ms, ease = q => q * q * (3 - 2 * q)) => new Promise(r => { const t0 = performance.now(), go = t => { const q = Math.min(1, Math.max(0, (t - t0) / ms)); f(a + (b - a) * ease(q)); q < 1 ? requestAnimationFrame(go) : r(); }; requestAnimationFrame(go); });
// ---- moving ----------------------------------------------------------------
function move(a, x, spd, y = a.y) { return new Promise(done => { const id = a.id = (a.id || 0) + 1; a.walk = 1; if (Math.abs(x - a.x) > 6) a.dir = x < a.x ? -1 : 1; let l = performance.now(), ft = 0; const step = n => { if (a.id !== id) return done(false); const dt = Math.min(.05, (n - l) / 1000); l = n; const dx = x - a.x, dy = (y - a.y) * 1.9, d = Math.hypot(dx, dy), v = spd * dt; a.phase += a === actor ? v * .6 * Math.PI / (STRIDE * scaleAt(a.y)) : v * .030; if (a === actor) { const f = Math.floor(a.phase / Math.PI); if (f !== ft) { ft = f; sfx('step'); } } if (d <= v) { a.x = x; a.y = y; a.walk = 0; return done(true); } a.x += dx / d * v; a.y += dy / d * v / 1.9; requestAnimationFrame(step); }; requestAnimationFrame(step); }); }
const walk = (x, y) => { const r = ROOMS[G.room]; return move(actor, Math.max(r.x0, Math.min(r.x1, x)), 370, Math.max(r.y0, Math.min(r.y1, y))); };
async function enter(room, x, y, dir = 1) { $('#fade').classList.add('on'); await wait(calm ? 30 : 380); await load(room); G.room = room; wh.y = G.f.whale && room === 'ship' ? 560 : 1300; actor.x = x; actor.y = y; actor.dir = dir; actor.walk = 0; actor.reach = 0; view.focus = undefined; cutTo(x); if (G.f.lit) setLit(1); music(room); $('#place').textContent = ROOMS[room].name; save(); $('#fade').classList.remove('on'); if (told()) return arrive(); { const r = ROOMS[room]; if (r.first && !G.f['v_' + room]) { G.f['v_' + room] = 1; await wait(300); await asFn(r.first)(); } await r.onenter?.(); } if (room === 'edge' && !G.f.seen) { G.f.seen = 1; await wait(300); await say('tobin', "The Edge. And that's Lamp Seven, not doing anything."); } if (room === 'falls' && !G.f.seenfalls) { G.f.seenfalls = 1; await wait(300); await say('tobin', "The Edge-fall. My gran saw it once. She said it was the only thing in Solgram too big to steal."); await say('tobin', "Somebody managed it."); } }
const npc = (room, who) => ROOMS[room].npcs.find(n => n.who === who);
async function stroll(room, who, x) { const n = npc(room, who); if (!n) return; n.walk = 1; n.flip = x < n.x; const a = n.x, d = Math.abs(x - a); await tween(v => { n.phase = Math.abs(v - a) * .6 * Math.PI / (STRIDE * n.s); n.x = v; }, a, x, Math.max(200, d * 3.4), q => q); n.walk = 0; }

async function $fade(f) { $('#fade').classList.add('on'); await wait(calm ? 30 : 420); await f(); await wait(120); $('#fade').classList.remove('on'); await wait(300); }

export { $fade, enter, move, npc, stroll, tween, walk };
