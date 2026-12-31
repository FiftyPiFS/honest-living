/* Talking, choosing what to say, and everything that covers the screen: cards, notices and the travel map. */
import { talkers, tall } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { LK } from '../art/cast-family.js';
import { $, calm, cv, stage } from './dom.js';
import { scaleAt } from './draw.js';
import { LIFE } from './life.js';
import { settings } from './settings.js';
import { babble, sfx } from './sound.js';
import { G, actor, anim, paused, view, wait } from './state.js';

const PACE = { fast: 0.65, normal: 1, slow: 1.7, tap: Infinity }; // how long words stay up
let speaking = null,
  skip = null;
// ---- speech ------------------------------------------------------------------
const heads = {
  abbot: () => [672, 510],
  huddle: () => [190, 706],
  tobin: () => [actor.x, actor.y - 345 * scaleAt(actor.y)],
  pel: () => [1030, 480],
  quibb: () => [752, 440],
  tull: () => [1912, 478],
};
const headOf = w => {
  if (w === 'crowd') return LIFE.head();
  const n = ROOMS[G.room].npcs?.find(n => n.who === w && (!n.when || n.when()));
  return n
    ? [n.x, n.y - ((n.h || tall[w] || 372) + (w === 'marl' ? anim.umb * 130 : 0)) * grown(n)]
    : heads[w]?.() || [actor.x, 480];
};
function place() {
  const [x, y] = headOf(speaking),
    d = cv.width / stage.clientWidth,
    b = $('#speech'),
    w = b.offsetWidth,
    h = b.offsetHeight,
    W = stage.clientWidth;
  b.style.left = Math.max(8, Math.min(W - w - 8, ((x - view.x) * view.s) / d - w / 2)) + 'px';
  b.style.top = Math.max(44, Math.min(stage.clientHeight - h - 6, (y * view.s - view.y) / d - h)) + 'px';
}
async function say(who, text) {
  const b = $('#speech');
  b.textContent = text;
  b.style.color = talkers[who];
  b.hidden = false;
  speaking = who;
  if (who !== 'tobin') {
    const hx = headOf(who)[0];
    actor.dir = hx < actor.x ? -1 : 1;
    if (view.w < 1500) view.focus = Math.abs(hx - actor.x) > view.w * 0.72 ? hx : (hx + actor.x) / 2;
  }
  place();
  babble(who, text);
  if (who === 'tobin') view.focus = view.hold;
  await new Promise(r => {
    const t = setTimeout(r, Math.min(2 ** 31 - 1, (1100 + text.length * 55) * PACE[settings.pace]));
    skip = () => {
      clearTimeout(t);
      r();
    };
  });
  await paused;
  skip = null;
  speaking = null;
  b.hidden = true;
  await wait(90);
}
function choose(list) {
  return new Promise(async res => {
    const used = new Set(),
      left = () => list().filter(o => o && !used.has(o[0]));
    for (;;) {
      const opts = left(),
        box = $('#choices');
      box.innerHTML = '';
      $('#panel').classList.add('talking');
      const pick = await new Promise(r =>
        opts.forEach((o, i) => {
          const b = document.createElement('button');
          b.textContent = o[0];
          b.onclick = () => r(o);
          box.append(b);
          if (!i && matchMedia('(hover:hover)').matches) b.focus({ preventScroll: true });
        }),
      );
      $('#panel').classList.remove('talking');
      box.innerHTML = '';
      await say('tobin', pick[0]);
      used.add(pick[0]);
      if (await pick[1]()) break;
      const l = left();
      if (!l.length || (l.length === 1 && /^(Bye|Not just yet|Excuse me|Never mind)/i.test(l[0][0]))) break;
    }
    res();
  });
}
function overlay(html, btn) {
  return new Promise(r => {
    const o = $('#over');
    o.innerHTML = html + `<button class="big">${btn}</button>`;
    o.hidden = false;
    o.scrollTop = 0;
    o.querySelector('.big').onclick = () => {
      o.hidden = true;
      r();
    };
  });
}
async function card(a, b) {
  const c = $('#card');
  c.innerHTML = `<p>${a}</p><h2>${b}</h2>`;
  c.hidden = false;
  await new Promise(r => {
    const t = setTimeout(r, 2600);
    skip = () => {
      clearTimeout(t);
      r();
    };
  });
  skip = null;
  c.hidden = true;
}
// the travel map: a red line across the only chart Tobin has ever seen
const ROUTE = {
  train: ['The Number Seven, southbound', 'M486 262 C440 270 396 300 402 350 C406 384 420 400 440 408'],
  ship: ['Down to the harbour', 'M440 408 C452 414 462 416 478 416'],
  out: ['Out between the lights', 'M478 416 C510 418 540 420 580 412'],
  rock: ['By whale, more or less', 'M580 412 C650 400 640 300 650 250 C660 205 690 176 726 172'],
  home: [
    'Down, in, and round the back',
    'M726 172 C770 270 700 400 590 412 C540 420 510 418 478 416 C420 408 392 350 402 318 C412 284 450 268 486 262',
  ],
};
async function voyage(k) {
  const [cap, d] = ROUTE[k],
    m = $('#map');
  m.innerHTML = $('#chart').innerHTML;
  {
    const c = m.querySelector('#cap');
    c.textContent = cap;
    if (cap.length > 20) c.style.fontSize = Math.round(620 / cap.length) + 'px';
  }
  const p = m.querySelector('#way'),
    dot = m.querySelector('#me');
  p.setAttribute('d', d);
  const L = p.getTotalLength();
  m.hidden = false;
  sfx(k === 'train' ? 'chug' : 'whoosh');
  let stop = false;
  skip = () => (stop = true);
  await new Promise(r => {
    const t0 = performance.now(),
      go = t => {
        const q = stop ? 1 : Math.min(1, Math.max(0, (t - t0 - 500) / 2600)),
          e = q * q * (3 - 2 * q),
          pt = p.getPointAtLength(L * e);
        p.style.strokeDasharray = '9 8';
        m.querySelector('#clipway').setAttribute('d', d);
        m.querySelector('#clipway').style.strokeDasharray = `${L * e} ${L}`;
        dot.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        q < 1 ? requestAnimationFrame(go) : setTimeout(r, stop ? 60 : 700);
      };
    requestAnimationFrame(go);
  });
  skip = null;
  $('#fade').classList.add('on');
  await wait(calm ? 30 : 360);
  m.hidden = true;
}
const grown = n => n.s * (LK[n.who] ? (LK[n.who].s || 1) * 1.27 : 1);

export { ROUTE, card, choose, grown, headOf, overlay, place, say, skip, speaking, voyage };
