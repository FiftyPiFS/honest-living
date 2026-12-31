/* What Tobin is carrying, and the ledger of what he owes. */
import { DESC, LEDGER, NAMES } from '../../content/items.js';
import { Cast } from '../art/cast.js';
import { $ } from './dom.js';
import { chat, line, mix, run } from './input.js';
import { overlay, say, skip } from './speech.js';
import { G, busy, item, save, setBusy, setItem, setVerb, verb } from './state.js';
import { itemRule, todoNow } from '../script/run.js';

// ---- inventory and ledger -------------------------------------------------------
function give(i) {
  if (!G.inv.includes(i)) G.inv.push(i);
  drawInv();
  save();
}
function take(i) {
  G.inv = G.inv.filter(q => q !== i);
  if (item === i) setItem('');
  drawInv();
}
function owe(i) {
  if (!G.led.some(l => l[0] === i)) G.led.push([i, 0]);
  flash('Written in the ledger');
  save();
}
function paid(i) {
  const l = G.led.find(q => q[0] === i);
  if (l) l[1] = 1;
  else G.led.push([i, 1]);
  flash('Crossed out of the ledger');
  save();
}
function flash(t) {
  const f = $('#flash');
  f.textContent = t;
  f.classList.remove('go');
  void f.offsetWidth;
  f.classList.add('go');
}
function icon(i) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const k = c.getContext('2d');
  k.translate(64, 64);
  k.scale(1.3, 1.3);
  Cast.Items[i](k);
  return c;
}
function drawInv() {
  const box = $('#inv');
  box.innerHTML = '';
  box.style.setProperty('--n', Math.max(9, G.inv.length + 1));
  document.body.classList.toggle('late', !!(G.f.ch4 || G.f.ch5));
  for (const i of ['ledger', ...G.inv]) {
    const b = document.createElement('button');
    b.append(icon(i));
    b.title = b.ariaLabel = i === 'ledger' ? 'Honest ledger' : NAMES[i];
    b.className = i === item ? 'on' : '';
    b.onclick = () => {
      if (busy) return skip?.();
      if (i === 'ledger') return ledger();
      if (verb === 'look') {
        setVerb('');
        line();
        return run(() => say('tobin', DESC[i]));
      }
      if (verb === 'talk' && itemRule(i, 'talk')) {
        setVerb('');
        line();
        return run(() => chat(i));
      }
      if (item && item !== i) {
        const other = item;
        setItem('');
        line();
        drawInv();
        return run(() => mix(other, i));
      }
      setItem(item === i ? '' : i);
      setVerb('');
      line();
      drawInv();
    };
    box.append(b);
  }
}
function ledger() {
  if (busy) return;
  setBusy(true);
  overlay(
    `<div class="book"><h2>The Honest Ledger</h2><p class="by">of T. Latch. Private. (Uncle Maddock, this means you.)</p><h3>To do</h3><div id="todo"></div><h3>Borrowed</h3>${
      G.led.length
        ? '<ul>' +
          [...G.led]
            .sort((a, b) => a[1] - b[1])
            .map(
              ([i, d]) =>
                `<li class="${d ? 'done' : ''}"><span>${LEDGER[i][0]}</span><em>${d ? 'returned to' : 'owed to'} ${LEDGER[i][1]}</em></li>`,
            )
            .join('') +
          '</ul>'
        : '<p>Nothing owed. Nothing owned, either.</p>'
    }</div>`,
    'Close the book',
  ).then(() => {
    setBusy(false);
    save();
  });
  todo();
}
function todo() {
  const box = $('#todo'),
    h = (G.h = G.h || {}),
    L = todoNow();
  box.innerHTML = '';
  if (!L.length) box.textContent = 'Talk to people. Somebody will want something.';
  for (const { id, what, hints } of L) {
    const d = document.createElement('div');
    d.className = 'td';
    const n = Math.min(h[id] || 0, hints.length);
    d.innerHTML =
      `<b>${what}</b>` +
      hints
        .slice(0, n)
        .map(q => `<p>${q}</p>`)
        .join('');
    if (n < hints.length) {
      const b = document.createElement('button');
      b.textContent = n ? 'Another hint' : 'Hint';
      b.onclick = () => {
        h[id] = n + 1;
        todo();
      };
      d.append(b);
    }
    box.append(d);
  }
}

export { drawInv, give, owe, paid, take };
