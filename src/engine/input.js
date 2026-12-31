/* Verbs, tapping and pointing. What each tap leads to is in the .scene files. */
import { NAMES } from '../../content/items.js';
import { PEOPLE } from '../../content/people.js';
import { REFUSALS } from '../../content/refusals.js';
import { ROOMS } from '../../content/rooms/index.js';
import { drawInv } from './bag.js';
import { $, cv, stage } from './dom.js';
import { T } from './draw.js';
import { started } from './game.js';
import { LIFE } from './life.js';
import { walk } from './move.js';
import { Hand } from './pointer.js';
import { say, skip } from './speech.js';
import { G, actor, busy, item, save, setBusy, setItem, setVerb, verb, view } from './state.js';
import { D } from '../script/dsl.js';
import { combine, itemRule, spotRule, tapKind, told, whole } from '../script/run.js';
import { ACT, COMBO, CREW, USE } from '../script/tables.js';

// ---- verbs and tapping -------------------------------------------------------------
const V = { look: 'Look at', talk: 'Talk to', take: 'Pick up', use: 'Use' };
function line(n = '') { $('#line').textContent = item ? `Use ${NAMES[item]} with ${n || '...'}` : verb ? `${V[verb]} ${n || '...'}` : n || 'Tap something. Tap the floor to walk.'; document.querySelectorAll('#verbs button').forEach(b => b.classList.toggle('on', b.dataset.v === verb)); }
const spots = () => ROOMS[G.room].spots.filter(s => (!s[7] || s[7]()) && !(/sleeper|heap/.test(s[0]) && G.f.wet) && !(s[0] === 'whale' && !G.f.whale) && !(s[0] === 'woolfloor' && !G.f.woolfloor) && !(s[0] === 'cat' && G.f.skim && G.f.crab));
const at = e => { const r = cv.getBoundingClientRect(), d = cv.width / r.width, x = (e.clientX - r.left) * d / view.s + view.x, y = ((e.clientY - r.top) * d + view.y) / view.s; return [x, y, spots().find(([, , a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h)]; };
// what a plain tap does: exits and switches are used, loose things are picked up, people are talked to
const tapVerb = id => !told() ? (goes(ACT[id]) ? 'use' : PEOPLE.has(id) ? 'talk' : id === 'woolfloor' ? 'take' : 'look') : ({ exit: 'use', switch: 'use', loose: 'take' })[tapKind(id)] || (PEOPLE.has(id) ? 'talk' : 'look');
const tapLabel = id => ({ use: 'Go to', talk: 'Talk to', take: 'Look at', look: 'Look at' })[tapVerb(id)];
// do something to a hotspot, or use a carried item on it, or say why not
let refused = 0; const refuse = why => { const l = REFUSALS[why]; return say('tobin', l[(why === 'take' ? refused++ : Math.floor(T)) % l.length]); };
const goes = a => typeof a?.go === 'function' ? a.go() : a?.go;
const oldAct = (id, v, it) => (it ? USE[it + '>' + id] || CREW[it] && (() => D(CREW[it].no[Math.floor(T) % 3])) : ACT[id][v]) || (() => refuse(it ? 'item' : v === 'look' ? 'take' : v));
const act = (id, v, it) => !told() ? oldAct(id, v, it)() : (spotRule(id, v, it) || it && itemRule(it, 'use') || (() => refuse(it ? 'item' : v === 'look' ? 'take' : v)))();
const mix = (a, b) => ((whole() ? combine([a, b].sort().join('+')) : COMBO[[a, b].sort().join('+')]) || (() => refuse('combine')))();
const chat = it => (told() ? itemRule(it, 'talk') : CREW[it].talk)();
async function run(f) { if (busy) return; setBusy(true); document.body.classList.add('busy'); try { await f(); } finally { setBusy(false); document.body.classList.remove('busy'); view.focus = undefined; actor.reach = 0; line(); save(); } }
async function tap(e) {
  if (!started) return; if (busy) return skip?.();
  const [x, y, s] = at(e), v = verb, it = item; setVerb(''); setItem(''); drawInv();
  const who = (!s || (!it && !PEOPLE.has(s[0]) && s[4] * s[5] > 90000)) && LIFE.over(x, y);
  if (who) { line(); actor.id = (actor.id || 0) + 1; actor.walk = 0; Hand.touch(x, y); return run(() => LIFE.meet(who, v, it)); }
  if (!s) { line(); const r = ROOMS[G.room]; const fy = y < r.y0 ? r.y0 + 25 : y; Hand.floor(x, fy); walk(x, fy); return; }
  Hand.touch(x, y); const [id, n, , , , , w] = s; $('#line').textContent = it ? `Use ${NAMES[it]} with ${n}` : `${V[v] || tapLabel(id)} ${n}`;
  document.querySelectorAll('#verbs button').forEach(b => b.classList.remove('on'));
  if (!await walk(...w)) return; actor.dir = (s[2] + s[4] / 2) < actor.x ? -1 : 1; if (id === 'edge' || id === 'pipepath') actor.dir = 1;
  run(() => act(id, it ? 'use' : v || tapVerb(id), it || undefined));
}
let hover = null;
function listen() {
  stage.addEventListener('click', e => { if (!e.target.closest('button')) tap(e); });
  stage.addEventListener('pointermove', e => { Hand.move(e); if (busy || !started || e.pointerType !== 'mouse') return; const s = at(e)[2]; if (s !== hover) { hover = s; line(s?.[1]); } });
  document.querySelectorAll('#verbs button').forEach(b => b.onclick = () => { if (busy) return skip?.(); setVerb(verb === b.dataset.v ? '' : b.dataset.v); setItem(''); drawInv(); line(); });
}

export { act, at, chat, line, listen, mix, refuse, run, spots, tapLabel, tapVerb };
