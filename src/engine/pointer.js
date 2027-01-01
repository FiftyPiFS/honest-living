/* The pointer is a brass crosshair, like the sight on the Astronomer's telescope. Over anything you can
   interact with it opens, lights up, pulses and shows what a click would do. Taps leave a mark on the floor. */
import { PEOPLE } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { Cast, INK } from '../art/cast.js';
import { tapKind } from '../script/book.js';
import { calm, ctx, stage } from './dom.js';
import { at, tapVerb } from './hotspots.js';
import { LIFE } from './life.js';
import { scaleAt } from './paint.js';
import { sfx } from './sound.js';
import { G, T, actor, busy, item, started, verb, view } from './state.js';

const Hand = (() => {
  const SZ = 68,
    HOT = SZ / 2,
    FR = 8,
    GLOW = { look: '#ffd35e', talk: '#6fe3d0', go: '#a8e86a', take: '#ff9d5c', use: '#ff9d5c', '': '#ffd35e' },
    COAT = '#d9a441',
    PAPER = '#f6e6c0';
  const { line: ln, oval: ov, blob: bl } = Cast,
    made = {};
  const round = (c, x, y, w, h, r, f, lw = 6) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.lineJoin = 'round';
    c.lineWidth = lw;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = f;
    c.fill();
  };
  const badge = {
    look: c => {
      bl(
        c,
        [
          [-21, 0],
          [-9, -13],
          [9, -13],
          [21, 0],
          [9, 13],
          [-9, 13],
        ],
        '#fff6e2',
        6,
      );
      ov(c, 0, 0, 7.5, 7.5, '#2f7f74', 4);
      ov(c, 0, 0, 2.5, 2.5, INK, 0);
    },
    talk: c => {
      c.beginPath();
      c.moveTo(-9, 6);
      c.lineTo(-13, 21);
      c.lineTo(4, 9);
      c.closePath();
      c.lineWidth = 6;
      c.lineJoin = 'round';
      c.strokeStyle = INK;
      c.stroke();
      round(c, -20, -15, 40, 26, 11, '#fff6e2');
      c.fillStyle = '#fff6e2';
      c.beginPath();
      c.moveTo(-8, 5);
      c.lineTo(-11, 17);
      c.lineTo(3, 8);
      c.fill();
      for (const x of [-9, 0, 9]) ov(c, x, -2, 2.6, 2.6, INK, 0);
    },
    go: c => {
      c.beginPath();
      [
        [-19, -7],
        [1, -7],
        [1, -18],
        [20, 0],
        [1, 18],
        [1, 7],
        [-19, 7],
      ].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
      c.closePath();
      c.lineJoin = 'round';
      c.lineWidth = 7;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = COAT;
      c.fill();
    },
    take: c => {
      ln(
        c,
        [
          [-11, -4],
          [-10, -19],
          [10, -19],
          [11, -4],
        ],
        10,
      );
      ln(
        c,
        [
          [-11, -4],
          [-10, -19],
          [10, -19],
          [11, -4],
        ],
        4,
        COAT,
      );
      round(c, -19, -7, 38, 25, 6, '#7c5a34');
      ov(c, 0, 5, 3.4, 3.4, COAT, 3);
    },
    use: c => {
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * Math.PI) / 4);
        round(c, -4.5, -20, 9, 12, 2, COAT, 5);
        c.restore();
      }
      ov(c, 0, 0, 13, 13, COAT, 5);
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * Math.PI) / 4);
        c.fillStyle = COAT;
        c.fillRect(-4, -17, 8, 8);
        c.restore();
      }
      ov(c, 0, 0, 4.5, 4.5, INK, 0);
    },
    wait: c => {
      ov(c, 0, -19, 4, 4, COAT, 5);
      ov(c, 0, 2, 17, 17, COAT, 6);
      ov(c, 0, 2, 12, 12, PAPER, 0);
      ln(
        c,
        [
          [0, 2],
          [0, -6],
        ],
        3,
      );
      ln(
        c,
        [
          [0, 2],
          [6, 5],
        ],
        3,
      );
    },
  };
  function paint(kind, hot, it, f = 0) {
    const c = document.createElement('canvas');
    c.width = c.height = SZ * 2;
    const k = c.getContext('2d'),
      w = kind === 'wait',
      p = hot ? 0.5 - 0.5 * Math.cos((f / FR) * Math.PI * 2) : 0,
      col = hot ? GLOW[kind] || GLOW[''] : w ? '#b9a88a' : PAPER;
    k.translate(SZ, SZ);
    k.lineCap = 'round';
    if (hot) {
      const g = k.createRadialGradient(0, 0, 6, 0, 0, 58);
      g.addColorStop(0, col + '88');
      g.addColorStop(1, col + '00');
      k.globalAlpha = 0.55 + 0.45 * p;
      k.fillStyle = g;
      k.fillRect(-60, -60, 120, 120);
      k.globalAlpha = 1;
    }
    const r = hot ? 27 + 5 * p : 0,
      i0 = hot ? r - 7 : 9,
      i1 = hot ? r + 13 : 25;
    for (const [lw, ink] of [
      [11, INK],
      [5, col],
    ]) {
      k.lineWidth = lw;
      k.strokeStyle = ink;
      k.beginPath();
      if (hot)
        for (let q = 0; q < 4; q++) {
          const m = (q * Math.PI) / 2 + Math.PI / 4 + ((f / FR) * Math.PI) / 2;
          k.moveTo(Math.cos(m - 0.5) * r, Math.sin(m - 0.5) * r);
          k.arc(0, 0, r, m - 0.5, m + 0.5);
        } // the ring turns a quarter per pulse
      for (const [x, y] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        k.moveTo(x * i0, y * i0);
        k.lineTo(x * i1, y * i1);
      }
      k.stroke();
    }
    ov(k, 0, 0, hot ? 5 : 3.5, hot ? 5 : 3.5, hot ? '#fff' : col, 5);
    if (it) {
      k.save();
      k.translate(38, 38);
      k.scale(0.46, 0.46);
      k.shadowColor = '#fff1c4';
      k.shadowBlur = 5;
      Cast.Items[it](k);
      k.restore();
    } else if (badge[kind]) {
      k.save();
      k.translate(42, 42);
      k.scale(0.98, 0.98);
      badge[kind](k);
      k.restore();
    }
    return c;
  }
  const css = (kind = '', hot = false, it = '', f = 0) =>
    (made[[kind, hot, it, f]] ||= (() => {
      const u = `url(${paint(kind, hot, it, f).toDataURL()})`;
      const v = `image-set(${u} 2x) ${HOT} ${HOT}, ${hot ? 'pointer' : 'crosshair'}`;
      return CSS.supports('cursor', v) ? v : `-webkit-${v}`;
    })());
  document.documentElement.style.setProperty('--hand', css());
  document.documentElement.style.setProperty('--tap', css('', true));

  // ---- what the crosshair says
  let mouse = null,
    now = '',
    tick = 0;
  function want() {
    // [kind, lit, item]
    if (busy) return ['wait', false];
    const [x, y, s] = at(mouse),
      who = (!s || (!PEOPLE.has(s[0]) && s[4] * s[5] > 90000)) && !item && LIFE.over(x, y);
    if (item) return ['', !!s, item];
    if (verb) return [verb, !!(s || who)];
    if (who) return ['talk', true];
    if (!s) return ['', false];
    return [tapKind(s[0]) === 'exit' ? 'go' : tapVerb(s[0]), true];
  }
  function aim() {
    const [k, hot, it] = want(),
      c = css(k, hot, it, hot && !calm ? Math.floor(T * 9) % FR : 0);
    if (c !== now) stage.style.cursor = now = c;
  }
  const move = e => {
    mouse = e?.pointerType === 'mouse' ? { clientX: e.clientX, clientY: e.clientY } : null;
    if (mouse && started) aim();
  };

  // ---- marks on the floor: a chalk cross until he gets there, and whatever the floor is made of
  const KIND = {
    coldstore: 'snow',
    rock: 'snow',
    truck: 'dust',
    market: 'muck',
    edge: 'muck',
    cistern: 'muck',
    hock: 'dust',
    clocks: 'spark',
    drill: 'mote',
    harbour: 'muck',
  };
  const LOOK = {
    snow: ['#ffffff', '#cfe6ff'],
    muck: ['#7d8f6a', '#a9b58c', '#5b6a55'],
    dust: ['#e6cfa4', '#bfa27c'],
    spark: ['#ffe08a', '#ff9b2e'],
    mote: ['#9ff0ea', '#d8fffb'],
  };
  let bits = [],
    cross = null,
    flare = null;
  const kindNow = () => (G.room === 'falls' && G.f.wet ? 'muck' : KIND[G.room] || 'dust');
  function floor(x, y) {
    const r = ROOMS[G.room];
    x = Math.max(r.x0, Math.min(r.x1, x));
    y = Math.max(r.y0, Math.min(r.y1, y));
    cross = { x, y, t: T, id: 0, out: 0, room: G.room };
    const k = kindNow();
    if (!calm)
      for (let i = 0; i < 13; i++) {
        const a = Math.PI * (1 + (i + Math.random()) / 13),
          v = 150 + Math.random() * 170;
        bits.push({
          x: x + Math.cos(a) * 16,
          y,
          f: y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v * (k === 'dust' ? 0.55 : 1.5),
          g: k === 'dust' ? 40 : k === 'snow' ? 260 : k === 'mote' ? -30 : 620,
          r: (k === 'dust' ? 11 : 7) + Math.random() * 6,
          t: T,
          d: 0.55 + Math.random() * 0.35,
          c: LOOK[k][i % LOOK[k].length],
          k,
        });
      }
    sfx(k === 'muck' ? 'plop' : 'pat');
  }
  const touch = (x, y) => {
    flare = { x, y, t: T, room: G.room };
    sfx('tick');
  };
  function under() {
    // drawn on the floor, before anyone stands on it
    if (++tick % 3 === 0 && mouse && started) aim();
    if (cross && cross.room !== G.room) cross = null;
    bits = bits.filter(b => T - b.t < b.d);
    if (!cross) return;
    if (!cross.out && T - cross.t > 0.15 && !actor.walk) cross.out = T;
    const fade = cross.out ? 1 - (T - cross.out) / 0.35 : 1;
    if (fade <= 0) return (cross = null);
    const q = calm ? 1 : Math.min(1, (T - cross.t) / 0.22),
      k = scaleAt(cross.y);
    ctx.save();
    ctx.translate((cross.x - view.x) * view.s, cross.y * view.s - view.y);
    ctx.scale(view.s * k, view.s * k * 0.42);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 80);
    g.addColorStop(0, 'rgba(255,205,110,.5)');
    g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.globalAlpha = fade * q;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, 7);
    ctx.fill();
    if (!calm && T - cross.t < 0.5) {
      const e = (T - cross.t) / 0.5;
      ctx.globalAlpha = (1 - e) * 0.9;
      ctx.lineWidth = 6 * (1 - e) + 1;
      ctx.strokeStyle = LOOK[kindNow()][0];
      ctx.beginPath();
      ctx.arc(0, 0, 22 + 72 * e, 0, 7);
      ctx.stroke();
    }
    ctx.globalAlpha = fade;
    ctx.lineCap = 'round';
    const a = Math.min(1, q * 2),
      b = Math.max(0, q * 2 - 1);
    for (const [w, col] of [
      [15, 'rgba(26,15,30,.55)'],
      [8, '#fff3d6'],
    ]) {
      ctx.lineWidth = w;
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.moveTo(-25, -24);
      ctx.lineTo(-25 + 50 * a, -24 + 47 * a);
      if (b) {
        ctx.moveTo(24, -26);
        ctx.lineTo(24 - 47 * b, -26 + 51 * b);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function over() {
    // drawn above everyone
    for (const b of bits) {
      const t = T - b.t,
        e = t / b.d,
        y = Math.min(b.f + 8, b.y + b.vy * t + (b.g * t * t) / 2);
      ctx.globalAlpha = (1 - e) * (b.k === 'dust' ? 0.5 : 0.95);
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.arc(
        (b.x + b.vx * t - view.x) * view.s,
        y * view.s - view.y,
        b.r * (b.k === 'dust' ? 1 + e * 2 : 1 - e * 0.6) * view.s,
        0,
        7,
      );
      ctx.fill();
    }
    if (flare && flare.room === G.room) {
      const e = (T - flare.t) / (calm ? 0.3 : 0.55);
      if (e >= 1) flare = null;
      else {
        ctx.save();
        ctx.translate((flare.x - view.x) * view.s, flare.y * view.s - view.y);
        ctx.scale(view.s, view.s);
        ctx.globalAlpha = 1 - e ** 3;
        ctx.lineCap = 'round';
        const o = calm ? 0.5 : 1 - (1 - e) ** 3;
        for (const [w, col] of [
          [13, INK],
          [6, '#ffd97a'],
        ]) {
          ctx.lineWidth = w;
          ctx.strokeStyle = col;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4 + 0.2,
              r0 = 16 + 26 * o,
              r1 = r0 + 20 * (1 - e) + 2;
            ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
            ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
  return { css, paint, move, floor, touch, under, over };
})();

export { Hand };
