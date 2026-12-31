/* Verbs, tapping and pointing. What each tap leads to is in the .scene files. */
import { DESC, NAMES } from '../../content/items.js';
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
import { combine, itemRule, spotRule, tapKind, written } from '../script/run.js';

// ---- verbs and tapping -------------------------------------------------------------
const V = { look: 'Look at', talk: 'Talk to', take: 'Pick up', use: 'Use' };
// the thing named above the buttons, and so what they act on: whatever the mouse is over, or the last thing touched
let hover = null,
  last = null,
  picked = null; // picked: chosen with the arrow keys, so it's labelled in the picture
const shown = () => [hover, last].find(s => s && spots().includes(s));
const verbs = () => document.querySelectorAll('#verbs button');
// the name, and which buttons have something written for it. The others are dimmed, but still work: being told no is half the fun
function line(text) {
  const s = shown(),
    n = s?.[1];
  $('#line').textContent =
    text ||
    (item
      ? `Use ${NAMES[item]} with ${n || '...'}`
      : verb
        ? `${V[verb]} ${n || '...'}`
        : n || 'Tap something. Tap the floor to walk.');
  const lit = item
    ? v => v === 'look' || v === 'use' || (v === 'talk' && !!itemRule(item, 'talk'))
    : s && (v => written(s[0], v));
  $('#verbs').classList.toggle('known', !!lit);
  verbs().forEach(b => {
    b.classList.toggle('on', b.dataset.v === (item ? 'use' : verb));
    b.classList.toggle('lit', !!lit && lit(b.dataset.v));
  });
}
const forget = () => {
  hover = last = null;
  line();
};
const spots = () =>
  ROOMS[G.room].spots.filter(
    s =>
      (!s[7] || s[7]()) &&
      !(/sleeper|heap/.test(s[0]) && G.f.wet) &&
      !(s[0] === 'whale' && !G.f.whale) &&
      !(s[0] === 'woolfloor' && !G.f.woolfloor) &&
      !(s[0] === 'cat' && G.f.skim && G.f.crab),
  );
// tapping the sign for a way out is the same as tapping the way out. A room lists where its signs are in the picture: [hotspot, x, y, w, h, when?]
const signAt = (room, x, y) =>
  (room.signs || []).find(
    ([, a, b, w, h, when]) => (!when || when()) && x >= a && x <= a + w && y >= b && y <= b + h,
  )?.[0];
const at = e => {
  const r = cv.getBoundingClientRect(),
    d = cv.width / r.width,
    x = ((e.clientX - r.left) * d) / view.s + view.x,
    y = ((e.clientY - r.top) * d + view.y) / view.s;
  const to = signAt(ROOMS[G.room], x, y);
  return [x, y, spots().find(([id, , a, b, w, h]) => (to ? id === to : x >= a && x <= a + w && y >= b && y <= b + h))];
};
// what a plain tap does: exits and switches are used, loose things are picked up, people are talked to
const tapVerb = id =>
  ({ exit: 'use', switch: 'use', loose: 'take', person: 'talk' })[tapKind(id)] || (PEOPLE.has(id) ? 'talk' : 'look');
const tapLabel = id => (tapKind(id) === 'exit' ? 'Go to' : V[tapVerb(id)]);
// do something to a hotspot, or use a carried item on it, or say why not
let refused = 0;
const refuse = why => {
  const l = REFUSALS[why];
  return say('tobin', l[(why === 'take' ? refused++ : Math.floor(T)) % l.length]);
};
const act = (id, v, it) =>
  (spotRule(id, v, it) || (it && itemRule(it, 'use')) || (() => refuse(it ? 'item' : v === 'look' ? 'take' : v)))();
const mix = (a, b) => (combine([a, b].sort().join('+')) || (() => refuse('combine')))();
const chat = it => itemRule(it, 'talk')();
async function run(f) {
  if (busy) return;
  const { room } = G;
  setBusy(true);
  document.body.classList.add('busy');
  try {
    await f();
  } finally {
    setBusy(false);
    document.body.classList.remove('busy');
    $('#fade').classList.remove('on');
    view.focus = view.hold = undefined;
    actor.reach = 0;
    actor.tool = '';
    if (G.room !== room) hover = last = null;
    line();
    save();
  }
}
async function tap(e) {
  if (!started) return;
  if (busy) return skip?.();
  picked = null;
  view.focus = undefined;
  const [x, y, s] = at(e),
    v = verb,
    it = item;
  setVerb('');
  setItem('');
  drawInv();
  const who = (!s || (!it && !PEOPLE.has(s[0]) && s[4] * s[5] > 90000)) && LIFE.over(x, y);
  if (who) {
    forget();
    actor.id = (actor.id || 0) + 1;
    actor.walk = 0;
    Hand.touch(x, y);
    return run(() => LIFE.meet(who, v, it));
  }
  if (!s) {
    forget();
    const r = ROOMS[G.room];
    const fy = y < r.y0 ? r.y0 + 25 : y;
    Hand.floor(x, fy);
    walk(x, fy);
    return;
  }
  go(s, v, it, x, y);
}
async function go(s, v, it, x = s[2] + s[4] / 2, y = s[3] + s[5] / 2) {
  Hand.touch(x, y);
  const [id, n, , , , , w] = s;
  last = s;
  picked = null;
  view.focus = undefined;
  line(it ? `Use ${NAMES[it]} with ${n}` : `${V[v] || tapLabel(id)} ${n}`);
  if (!(await walk(...w))) return;
  actor.dir = s[2] + s[4] / 2 < actor.x ? -1 : 1;
  if (id === 'edge' || id === 'pipepath') actor.dir = 1;
  run(() => act(id, it ? 'use' : v || tapVerb(id), it || undefined));
}
// a button acts on the thing named above it, or on what's in Tobin's hand. With nothing named, it waits for a tap
function press(v) {
  if (busy) return skip?.();
  const s = shown(),
    it = item;
  if (it) {
    if (v === 'use' && !s) return line();
    setItem('');
    drawInv();
    if (v === 'use') return go(s, '', it);
    if (v === 'look') return run(() => say('tobin', DESC[it]));
    if (v === 'talk' && itemRule(it, 'talk')) return run(() => chat(it));
  }
  if (s) {
    setVerb('');
    return go(s, v, '');
  }
  setVerb(verb === v ? '' : v);
  line();
}
// playing by keyboard: the arrow keys go through the hotspots from left to right, and Enter taps the one that's named
function next(step) {
  const all = spots().sort((a, b) => a[2] + a[4] / 2 - b[2] - b[4] / 2),
    i = all.indexOf(shown());
  hover = null;
  last = picked = all[i < 0 ? (step > 0 ? 0 : all.length - 1) : (i + step + all.length) % all.length];
  view.focus = last[2] + last[4] / 2;
  line();
}
function key(e) {
  if (
    !started ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    document.querySelector('dialog[open]') ||
    !$('#over').hidden ||
    e.target.closest?.('input,select')
  )
    return;
  const replies = document.querySelectorAll('#choices button'),
    k = e.key.toLowerCase(),
    n = +k;
  if (n && replies.length) return replies[n - 1]?.click();
  if (replies.length && /^arrow(up|down)$/.test(k)) {
    e.preventDefault();
    const i = [...replies].indexOf(document.activeElement);
    return replies[(i + (k === 'arrowdown' ? 1 : -1) + replies.length) % replies.length].focus();
  }
  if (n >= 1 && n <= 4) return verbs()[n - 1].click();
  if (k === 'j') return $('#inv button')?.click();
  if (busy) return;
  if (k === 'arrowright' || k === 'arrowleft') {
    e.preventDefault();
    document.activeElement?.blur?.();
    return next(k === 'arrowright' ? 1 : -1);
  }
  if (k === 'enter' && shown() && !e.target.closest?.('button')) {
    e.preventDefault();
    const s = shown(),
      v = verb,
      it = item;
    setVerb('');
    setItem('');
    drawInv();
    go(s, v, it);
  }
}
function listen() {
  addEventListener('keydown', key);
  stage.addEventListener('click', e => {
    if (!e.target.closest('button')) tap(e);
  });
  stage.addEventListener('pointermove', e => {
    Hand.move(e);
    if (busy || !started || e.pointerType !== 'mouse') return;
    const s = at(e)[2];
    if (s !== hover) {
      hover = s;
      line();
    }
  });
  stage.addEventListener('pointerleave', () => {
    if (hover) {
      hover = null;
      if (!busy && started) line();
    }
  });
  verbs().forEach(
    b =>
      (b.onclick = e => {
        if (e.detail) b.blur();
        press(b.dataset.v);
      }),
  ); // or Space, skipping a line a moment too late, would press it again
}

export { act, at, chat, forget, line, listen, mix, picked, refuse, run, shown, spots, tapKind, tapVerb };
