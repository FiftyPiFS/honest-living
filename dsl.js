/* Script shorthand. D runs lines like "t: text"; + gives, - takes, ! sets a flag, $ borrows, = returns, ~ waits, # plays a sound. */
const WHO = { t: 'tobin', p: 'pel', q: 'quibb', u: 'tull', m: 'marl', r: 'rime', k: 'keel', c: 'teal', d: 'dame', g: 'gran', o: 'maddock', f: 'fen', s: 'sallow', a: 'abbot', e: 'dennick', b: 'cuthbert', w: 'ulla', j: 'grice', l: 'lady', h: 'holm', y: 'pym', v: 'vane', x: 'mossop', n: 'harbin', z: 'parrot', i: 'nobby' };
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
const has = i => G.inv.includes(i), F = () => G.f;
const START = {}, OPEN = {}, HEADX = {};
const grown = n => n.s * (LK[n.who] ? (LK[n.who].s || 1) * 1.27 : 1);
const TODO = []; // [id, chapter, when, what, ...hints]
const chapter = () => { const f = G.f; return f.ch5 ? 5 : f.ch4 ? 4 : f.ch3 ? 3 : f.ch2 ? 2 : 1; };
const npc = (room, who) => ROOMS[room].npcs.find(n => n.who === who);
async function stroll(room, who, x) { const n = npc(room, who); if (!n) return; n.walk = 1; n.flip = x < n.x; const a = n.x, d = Math.abs(x - a); await tween(v => { n.phase = Math.abs(v - a) * .6 * Math.PI / (STRIDE * n.s); n.x = v; }, a, x, Math.max(200, d * 3.4), q => q); n.walk = 0; }
