/* Script shorthand. D runs lines like "t: text"; + gives, - takes, ! sets a flag, $ borrows, = returns, ~ waits, # plays a sound. */
import { WHO } from '../../content/people.js';
import { give, owe, paid, take } from '../engine/bag.js';
import { sfx } from '../engine/sound.js';
import { choose, say } from '../engine/speech.js';
import { G, wait } from '../engine/state.js';
import { ACT, COMBO, USE } from './tables.js';

async function D(s) {
  for (const raw of s.split('\n')) {
    const l = raw.trim(); if (!l) continue; const m = /^(\w+): (.*)$/.exec(l);
    if (m) { await say(WHO[m[1]] || m[1], m[2]); continue; }
    for (const w of l.split(/\s+/)) { const c = w[0], a = w.slice(1); if (c === '+') { give(a); sfx('get'); } else if (c === '-') take(a); else if (c === '!') G.f[a] = 1; else if (c === '$') owe(a); else if (c === '=') paid(a); else if (c === '~') await wait(+a); else if (c === '#') sfx(a); }
  }
}
const asFn = v => typeof v === 'string' ? () => D(v) : v;
const A = o => { for (const id in o) { const a = ACT[id] = { ...(ACT[id] || {}) }; for (const k in o[id]) a[k] = asFn(o[id][k]); } };
const U = o => { for (const k in o) for (const q of k.split(' ')) USE[q] = asFn(o[k]); };
const C = o => { for (const k in o) COMBO[k.split('+').sort().join('+')] = asFn(o[k]); };
const menu = list => choose(() => list().map(o => o && [o[0], async () => { const r = await asFn(o[1])(); return o[2] || r === true; }]));

export { A, C, D, U, asFn, menu };
