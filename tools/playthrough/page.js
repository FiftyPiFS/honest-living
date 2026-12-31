/* Runs inside the game's page. This is the only file here that knows the game's own names,
   so when the code is reorganised this is the part to update. It plays by clicking the real
   verbs, inventory and canvas. Only the clock is changed, so that waits and walks take no time. */

// before the game's scripts: a clock that runs as fast as the browser can go
export function fastClock() {
  const real = window.setTimeout.bind(window),
    chan = new MessageChannel(),
    jobs = [];
  let now = 1000,
    frames = [],
    drawn = 0;
  chan.port1.onmessage = () => jobs.shift()?.();
  const soon = f => {
    jobs.push(f);
    chan.port2.postMessage(0);
  };
  let ids = 0;
  const live = new Set();
  window.setTimeout = f => {
    const id = ++ids;
    live.add(id);
    soon(() => live.delete(id) && f());
    return id;
  };
  window.clearTimeout = id => live.delete(id);
  performance.now = () => now;
  window.requestAnimationFrame = f => {
    if (!frames.length)
      soon(() => {
        const batch = frames;
        frames = [];
        now += 50;
        drawn++;
        for (const g of batch)
          try {
            g(now);
          } catch (e) {
            reportError(e);
          }
      });
    frames.push(f);
    return 0;
  };
  Object.defineProperty(window, 'PAUSE', { get: () => drawn % 5 !== 0 }); // the game skips drawing while this is true: paint one frame in five
  window.realSleep = ms => new Promise(r => real(r, ms));
}

// after the game has loaded
export async function driver() {
  const load = f => import(`/${f}.js`),
    [state, draw, game, talk] = await Promise.all(
      ['state', 'draw', 'game', 'speech'].map(f => load(`src/engine/${f}`)),
    ); // state.G, draw.T and so on are read afresh each time, because they change
  const { actor, anim, chapter, has, view } = state,
    { LIFE } = await load('src/engine/life'),
    { CROWD } = await load('content/passers-by'),
    input = await load('src/engine/input'),
    { spots, at } = input,
    { cv } = await load('src/engine/dom'),
    { spotRule } = await load('src/script/run'),
    { ROOMS } = await load('content/rooms/index');
  const el = q => document.querySelector(q),
    lines = [];
  for (const k in CROWD) CROWD[k].max = 0;
  LIFE.over = () => null; // passers-by are random and get in the way of clicks
  new MutationObserver(() => {
    if (talk.speaking) lines.push(`${talk.speaking}: ${el('#speech').textContent}`);
  }).observe(el('#speech'), { childList: true });
  let picks = [],
    problem = '';
  const answer = () => {
    const over = el('#over');
    if (!over.hidden) return over.querySelector('.big')?.click();
    if (!el('#panel').classList.contains('talking')) return;
    const all = [...document.querySelectorAll('#choices button')];
    if (!all.length) return;
    if (!picks.length) return all.at(-1).click(); // nothing left to ask: say goodbye
    const want = picks.shift(),
      b = all.find(q => q.textContent.includes(want));
    if (!b) problem ||= `no reply containing "${want}" among: ${all.map(q => q.textContent).join(' | ')}`;
    (b || all.at(-1)).click();
  };
  async function settle() {
    for (let i = 0, calm = 0; i < 8000; i++) {
      answer();
      calm = state.busy || actor.walk || !el('#over').hidden ? 0 : calm + 1;
      if (calm > 2) return;
      await realSleep(2);
    }
    throw Error(`never finished. Last line: ${lines.at(-1)}`);
  }
  // a point on the hotspot that no other hotspot covers, scrolled into view
  function click(id) {
    const s = spots().find(q => q[0] === id);
    if (!s) throw Error(`no hotspot "${id}" here`);
    const [, , x, y, w, h] = s,
      r = cv.getBoundingClientRect(),
      d = cv.width / r.width;
    for (const v of [0.5, 0.3, 0.7, 0.1, 0.9])
      for (const u of [0.5, 0.3, 0.7, 0.1, 0.9]) {
        const px = x + w * u,
          py = y + h * v;
        view.x = Math.max(0, Math.min(ROOMS[state.G.room].w - view.w, px - view.w / 2));
        const e = { clientX: r.left + ((px - view.x) * view.s) / d, clientY: r.top + (py * view.s - view.y) / d };
        if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && at(e)[2] === s)
          return cv.dispatchEvent(new MouseEvent('click', { ...e, bubbles: true }));
      }
    throw Error(`hotspot "${id}" cannot be clicked: covered or off screen`);
  }
  function hold(i) {
    const n = state.G.inv.indexOf(i);
    if (n < 0) throw Error(`not carrying "${i}"`);
    el('#inv').children[n + 1].click();
  } // the ledger is always first
  const owed = i => {
    const l = state.G.led.find(q => q[0] === i);
    return l ? !l[1] : null;
  };
  const CHECK = {
    has: i => has(i),
    lacks: i => !has(i),
    chapter: n => chapter() === +n,
    room: r => state.G.room === r,
    owed: i => owed(i) === true,
    returned: i => owed(i) === false,
    said: t => lines.some(l => l.includes(t)),
  };
  async function step(line) {
    const [what, ...replies] = line.split(' > ').map(q => q.trim());
    picks = replies;
    problem = '';
    let m;
    if ((m = /^expect (\w+) (.+)$/.exec(what))) {
      if (!CHECK[m[1]](m[2])) throw Error('not true');
      return;
    }
    if ((m = /^watch (\d+)$/.exec(what))) {
      const t = draw.T + +m[1];
      for (let i = 0; draw.T < t; i++) {
        if (i > 5000) throw Error('the picture has frozen');
        await realSleep(2);
      }
      return;
    }
    if ((m = /^(\w+) \+ (\w+)$/.exec(what))) {
      hold(m[1]);
      hold(m[2]);
    } else if ((m = /^(\w+) on (\w+)$/.exec(what))) {
      if (!spotRule(m[2], 'use', m[1])) throw Error('the game has no such action');
      hold(m[1]);
      click(m[2]);
    } else if ((m = /^(look|talk|take|use) (\w+)$/.exec(what))) {
      const named = input.shown();
      if (named && named[0] !== m[2]) input.forget(); // as tapping the floor does
      el(`#verbs [data-v=${m[1]}]`).click();
      if (named?.[0] !== m[2]) click(m[2]);
    } else throw Error('cannot read this step');
    await settle();
    {
      const had = [...state.G.inv];
      game.mend();
      const extra = state.G.inv.filter(i => !had.includes(i));
      if (extra.length) throw Error(`repairing a healthy save handed over ${extra}`);
    }
    if (problem) throw Error(problem);
    if (picks.length) throw Error(`never offered: ${picks}`);
  }
  window.play = {
    async start(button) {
      el(button).click();
      for (let i = 0; !game.started && i < 4000; i++) await realSleep(2);
      await settle();
    },
    async steps(list) {
      for (const l of list)
        try {
          await step(l);
        } catch (e) {
          return `"${l}": ${e.message}\n  room ${state.G.room}, chapter ${chapter()}, carrying ${state.G.inv}\n  last lines:\n    ${lines.slice(-4).join('\n    ')}`;
        }
      return '';
    },
    state: () => ({
      room: state.G.room,
      chapter: chapter(),
      inv: [...state.G.inv],
      borrowed: state.G.led.length,
      unpaid: state.G.led.filter(l => !l[1]).map(l => l[0]),
      ended: !!state.G.f.end,
      title: !el('#title').hidden,
      needle: anim.needle ?? state.G.f.needle ?? 0,
    }),
  };
}
