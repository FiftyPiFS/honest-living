/* Everything that covers the screen: notices, chapter cards and the travel map. */
import { $, calm } from './dom.js';
import { sfx } from './sound.js';
import { setSkip, wait } from './state.js';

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
    setSkip(() => {
      clearTimeout(t);
      r();
    });
  });
  setSkip(null);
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
  setSkip(() => (stop = true));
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
  setSkip(null);
  $('#fade').classList.add('on');
  await wait(calm ? 30 : 360);
  m.hidden = true;
}

export { ROUTE, card, overlay, voyage };
