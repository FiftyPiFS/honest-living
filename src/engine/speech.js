/* Talking, and choosing what to say. */
import { talkers, tall } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { LK } from '../art/cast-family.js';
import { $, cv, stage } from './dom.js';
import { scaleAt } from './paint.js';
import { settings } from './settings.js';
import { babble } from './sound.js';
import { G, actor, anim, paused, setSkip, setSpeaking, speaking, view, wait } from './state.js';

const PACE = { fast: 0.65, normal: 1, slow: 1.7, tap: Infinity }; // how long words stay up
// the passer-by he is talking to, if there is one: where their words go, and how high their voice is. life.js fills this in
const passer = { head: () => [actor.x, 480], pitch: () => 200 };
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
  if (w === 'crowd') return passer.head();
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
  setSpeaking(who);
  if (who !== 'tobin') {
    const hx = headOf(who)[0];
    actor.dir = hx < actor.x ? -1 : 1;
    if (view.w < 1500) view.focus = Math.abs(hx - actor.x) > view.w * 0.72 ? hx : (hx + actor.x) / 2;
  }
  place();
  babble(who, text, who === 'crowd' ? passer.pitch() : undefined);
  if (who === 'tobin') view.focus = view.hold;
  await new Promise(r => {
    const t = setTimeout(r, Math.min(2 ** 31 - 1, (1100 + text.length * 55) * PACE[settings.pace]));
    setSkip(() => {
      clearTimeout(t);
      r();
    });
  });
  await paused;
  setSkip(null);
  setSpeaking(null);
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
const grown = n => n.s * (LK[n.who] ? (LK[n.who].s || 1) * 1.27 : 1);

export { choose, grown, headOf, passer, place, say };
