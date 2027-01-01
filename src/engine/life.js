/* Passers-by, sharing the pavement with Tobin: coming and going, what they say, and what happens when they're tapped.
   Who they are and their words are in content/passers-by.js. What is far away is drawn by each room, with distance.js. */
import { BARKS, CHAT, CROWD, LOOKS, SCENES } from '../../content/passers-by.js';
import { talkers } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { Cast, STRIDE } from '../art/cast.js';
import { X, Y, distant, drop, forget, label, pick, rnd, seen } from './distance.js';
import { calm, ctx } from './dom.js';
import { scaleAt, sprite } from './paint.js';
import { ac, master, sfx, sound, tone } from './sound.js';
import { headOf, passer, say } from './speech.js';
import { squalor } from './squalor.js';
import { G, T, actor, anim, busy, litA, speaking, started, verb, view, wait } from './state.js';

let folk = [],
  room = '',
  clock = 0,
  last = -9,
  nextBark = 3,
  scene = null,
  chat = null,
  crowded = false,
  lastHead,
  st = null;
const bag = {};
const deal = (k, a) => {
  if (!bag[k]?.length)
    bag[k] = a
      .map((x, i) => [Math.random(), i])
      .sort((p, q) => p[0] - q[0])
      .map(q => q[1]);
  return a[bag[k].pop()];
}; // no repeats until the pack runs out
const size = w => scaleAt(w.y) * w.L.s * (w.L.kind === 'urchin' ? 1.02 : 1.15) * (w.k || 1);
const headY = w =>
  w.y -
  (/child|parasol/.test(w.L.prop)
    ? 470
    : w.L.prop === 'tray'
      ? 385
      : /top|bowler|kepi|lady/.test(w.L.hat)
        ? 385
        : 345) *
    size(w);

const OWN = /servant|watch|toff|lady|hollow/,
  lines = w => SCENES[w.stop[0]].filter(s => (s.k ? s.k === w.L.kind : !OWN.test(w.L.kind))); // some people only ever say their own sort of thing
// ---- arriving and leaving
function spawn(inside) {
  const C = CROWD[room],
    W = ROOMS[room].w,
    kinds = C.kinds.split(' '),
    kind = pick(kinds),
    under = C.under;
  if (/ladder|goose|pieman|pipe|hawker|servant|watch|toff|lady|hollow/.test(kind) && folk.some(f => f.L.kind === kind))
    return;
  const L = Cast.look(kind, under, C.abroad),
    dir = Math.random() < 0.5 ? 1 : -1,
    front = Math.random() < 0.26,
    y = rnd(...(front && !crowded ? C.front : C.y)),
    w = {
      L,
      dir,
      y,
      x: inside ? rnd(60, W - 60) : dir > 0 ? -190 : W + 190,
      phase: Math.random() * 6,
      v: L.hollow ? rnd(30, 42) : L.fast ? rnd(270, 340) : L.slow ? rnd(62, 84) : rnd(112, 172),
      wait: 0,
      said: 0,
      voice: L.fast ? 420 : rnd(120, 260),
    };
  if (
    !inside &&
    C.stairs &&
    Math.random() < 0.3 &&
    !folk.some(f => f.stair > 0) &&
    !/ladder|pipe/.test(L.prop) &&
    !L.hollow
  ) {
    w.stair = 1;
    w.dir = 1;
    w.y = rnd(...C.y);
    w.x = 420;
    w.k = 0.62;
  }
  const S = C.stops;
  if (S && !front && !G.f.wet && !/ladder|goose|pipe|hollow/.test(kind) && Math.random() < 0.62) {
    let r = Math.random() * S.reduce((a, q) => a + q[4], 0);
    w.stop = S.find(q => (r -= q[4]) < 0);
    if (w.stop && (w.stair ? w.stop[1] < 420 : (w.stop[1] - w.x) * w.dir < 0)) w.stop = null;
    if (w.stop && (folk.some(f => f.stop === w.stop) || !lines(w).length)) w.stop = null;
  }
  folk.push(w);
}
function gather(now) {
  // word gets out: the Edge-fall is running
  crowded = true;
  const at = [130, 235, 330, 545, 905, 985, 1420, 1500, 1590, 1680, 1775, 1850];
  at.forEach((x, i) => {
    const L = Cast.look(
      [
        'parent',
        'matron',
        'docker',
        'urchin',
        'urchin',
        'urchin',
        'oldboy',
        'parent',
        'matron',
        'servant',
        'parent',
        'tough',
      ][i],
      1,
    );
    if (L.prop !== 'child') L.prop = null;
    const from = x < 1000 ? -200 - i * 40 : 2300 + i * 40;
    folk.push({
      L,
      y: 836 + ((i * 7) % 26),
      x: now ? x : from,
      goal: x,
      dir: x < 1000 ? 1 : -1,
      phase: i,
      v: rnd(230, 330),
      wait: 0,
      said: 0,
      fan: 1,
      voice: rnd(130, 420),
    });
  });
  for (let i = 0; i < 30; i++)
    distant.push({
      L: Cast.look(pick(['lady', 'toff', 'toff', 'clerk', 'parent', 'matron'])),
      x: rnd(140, 1950),
      y: 152,
      s: 0.25,
      v: 0,
      dir: Math.random() < 0.5 ? 1 : -1,
      fan: 1,
      phase: Math.random() * 6,
    });
}
function reset() {
  room = G.room;
  for (const w of folk) drop(Object.values(w.c || {}));
  forget();
  folk = [];
  distant.length = 0;
  scene = chat = null;
  crowded = false;
  nextBark = 2.5;
  clock = last = 0;
  ROOMS[room].enter?.();
  const C = CROWD[room];
  if (!C) return;
  const n = calm ? Math.min(1, C.max) : Math.ceil(C.max * 0.7);
  for (let i = 0; i < n; i++) spawn(true);
  ROOMS[room].fill?.((n, f) => {
    if (!calm)
      for (let i = 0; i < n; i++)
        distant.push({ phase: Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1, ...f(i) });
  });
  if (room === 'falls' && G.f.wet) gather(true);
}

// ---- talk
const quiet = () => busy || !started || speaking || verb;
function bark(w, text, who) {
  w.text = text;
  w.until = T + 1.5 + text.length * 0.052;
  w.who = who;
  if (w.x === undefined || seen(w.x, -40)) murmur(w.voice || 200, text);
}
function murmur(f, text) {
  if (!ac || !sound) return;
  for (let i = 0; i < Math.min(9, text.length / 4); i++)
    tone(
      f * (1 + 0.2 * Math.sin(i * 2.3 + text.length)),
      ac.currentTime + i * 0.085,
      0.07,
      0.022,
      'triangle',
      master,
      0,
      1100,
    );
}
function heckle(w) {
  const pool = [];
  const add = (k, n) => BARKS[k] && pool.push(...Array(n).fill(k));
  add('any', 3);
  add(w.L.kind, 4);
  if (CROWD[room].under) {
    if (!w.L.calm) {
      add('under', 3);
      if (w.L.kind !== 'urchin') add('kin', 3);
    }
  } else if (/docker|clerk|fishwife|watch/.test(w.L.kind)) add('latch', 2);
  if (w.L.calm && !w.fan) return bark(w, deal('servant', BARKS.servant));
  if (OWN.test(w.L.kind)) {
    const xs = room === 'terraces' && Math.random() < 0.5 ? 'terr' : w.L.kind;
    return bark(w, deal(xs, BARKS[xs]));
  }
  if (G.f.ch5) {
    if (room !== 'ship' && !w.L.calm) add('givingback', 9);
  } else if (G.f.ch3 && !OWN.test(w.L.kind)) add('lawless', 8);
  const local = CROWD[room].says?.(w);
  if (local) add(...local);
  const k = pick(pool);
  if (k === 'latch') w.clutch = T + 2.6;
  if (w.L.kind === 'urchin' && Math.random() < 0.5) w.tongue = T + 2;
  bark(w, deal(k, BARKS[k]));
}

// ---- each frame
function step(dt) {
  if (room !== G.room) reset();
  const C = CROWD[room];
  if (!C) return;
  clock += dt;
  const W = ROOMS[room].w;
  if (G.f.wet && room === 'falls' && !crowded && anim.water > 0.55) gather(false);
  const max = calm ? Math.min(1, C.max) : crowded ? 1 : C.max;
  if (!busy && clock - last > 1.1 && folk.filter(f => !f.fan).length < max) {
    last = clock + (folk.length < max * 0.7 ? -0.6 : rnd(0, 1.2));
    spawn();
  }
  for (const w of folk) {
    if (w === chat) {
      w.walk = 0;
      continue;
    }
    if (w.fan) {
      const d = w.goal - w.x;
      if (Math.abs(d) > 8) {
        w.dir = d > 0 ? 1 : -1;
        w.walk = 1;
        w.x += w.dir * w.v * dt;
        w.phase += (w.v * dt * 0.6 * Math.PI) / (STRIDE * size(w));
      } else {
        w.walk = 0;
        w.cheer = Math.sin(T * 0.7 + w.goal) > 0.1;
        w.dir = w.x < 1090 ? 1 : -1;
      }
    } else if (w.wait > 0) {
      w.walk = 0;
      if (!busy) w.wait -= dt;
      if (w.wait <= 0) {
        if (scene?.w === w) scene = null;
        w.stop = null;
      }
    } else if (w.stair > 0) {
      w.stair -= dt * 0.3;
      const q = Math.max(0, w.stair);
      w.x = 335 + 88 * q;
      w.y0 = w.y0 || w.y;
      w.yy = 735 - 330 * q;
      w.k = 1 - 0.3 * q;
      w.walk = 1;
      w.phase += dt * 6;
      if (w.stair <= 0) {
        w.k = 1;
        w.off = w.y0 - 745;
        w.stair = 0;
      }
    } else {
      let v = w.v;
      for (const o of folk)
        if (
          o !== w &&
          !o.fan &&
          !o.L.hollow &&
          Math.abs(o.y - w.y) < 16 &&
          o.dir === w.dir &&
          (o.x - w.x) * w.dir > 0 &&
          (o.x - w.x) * w.dir < 120 &&
          !(o.wait > 0)
        )
          v = Math.min(v, o.v * 0.9);
      if (w.off) {
        w.off = Math.max(0, w.off - dt * 90);
      }
      w.walk = 1;
      w.x += w.dir * v * dt;
      if (w.L.hollow && Math.random() < dt * 0.16) {
        w.face = w.dir;
        w.wait = rnd(2.5, 6);
      }
      w.phase += (v * dt * 0.6 * Math.PI) / (STRIDE * size(w));
      if (w.stop && (w.x - w.stop[1]) * w.dir >= 0) {
        const q = lines(w),
          s = deal(w.stop[0] + '|' + w.L.kind, q);
        w.wait = s.reduce((a, l) => a + 1.9 + l[1].length * 0.05, 0.8);
        w.dir0 = w.dir;
        w.y = w.stop[2];
        w.face = w.stop[3];
        if (!scene) scene = { w, s, i: 0, at: T + 0.5, npc: w.stop[0] };
      }
    }
    // passing Tobin
    const dx = w.x - actor.x,
      d = Math.abs(dx);
    if (!w.L.hollow && !quiet() && !w.stair && !(w.wait > 0) && !w.met && d < 210 && (w.fan || dx * w.dir < 0)) {
      w.met = 1;
      if (T > nextBark && Math.random() < (w.fan ? 0.35 : 0.72)) {
        nextBark = T + 2.6;
        heckle(w);
      } else if (Math.random() < 0.5) w.clutch = T + 2.4;
    }
    if (w.fan && w.met && d > 400) w.met = 0;
    if (
      !w.L.hollow &&
      !quiet() &&
      !w.bumped &&
      !w.fan &&
      w.walk &&
      !w.stair &&
      d < 34 &&
      Math.abs(w.y - actor.y) < 30
    ) {
      w.bumped = 1;
      actor.jolt = 1;
      actor.joltDir = w.dir;
      sfx('step');
      if (T > (w.until || 0)) {
        nextBark = T + 3;
        bark(
          w,
          pick(
            w.L.calm
              ? ['Sorry, child.', 'My fault.']
              : /ladder|pipe/.test(w.L.kind)
                ? ['Mind your... ah.', "That'll be your head, then."]
                : ['Oof. MIND OUT.', 'Do you MIND?', 'Walk much?', 'Excuse YOU.'],
          ),
        );
      }
    }
  }
  folk = folk.filter(
    w => w.fan || w.stair > 0 || w === chat || (w.x > -260 && w.x < W + 260) || drop(Object.values(w.c || {})),
  );
  if (scene && !busy && T > scene.at) {
    const l = scene.s[scene.i++];
    if (!l || !folk.includes(scene.w)) scene = null;
    else {
      const len = 1.7 + l[1].length * 0.05;
      if (l[0] === 'x') bark(scene.w, l[1]);
      else {
        const h = headOf(l[0]);
        st = { x: h[0], y: h[1], text: l[1], until: T + len, who: l[0] };
        if (seen(h[0], 0)) murmur(190, l[1]);
      }
      scene.at = T + len;
    }
  }
  for (const w of folk) {
    // step aside, visually, for whoever is talking
    const h = busy && w !== chat ? [actor.x, speaking && speaking !== 'tobin' ? headOf(speaking)[0] : lastHead] : null,
      hide = h && h.some(x => x !== undefined && Math.abs(w.x - x) < 135) && w.y > 826;
    w.fade = Math.max(0, Math.min(1, (w.fade ?? 1) + (hide ? -dt * 5 : dt * 3)));
  }
  if (busy && speaking && speaking !== 'tobin') lastHead = headOf(speaking)[0];
  if (!busy) lastHead = undefined;
  actor.jolt = Math.max(0, (actor.jolt || 0) - dt * 2.6);
  ROOMS[room].step?.(dt);
  for (const g of distant)
    if (g.gull) {
      if (g.rest > 0) {
        g.rest -= dt;
        g.walk = 0;
      } else {
        const d = g.goal - g.x;
        if (Math.abs(d) < 6) {
          g.rest = rnd(1.5, 6);
          g.goal = Math.max(170, Math.min(1920, g.x + rnd(-320, 320)));
          g.peck = Math.random() < 0.5;
        } else {
          g.dir = d > 0 ? 1 : -1;
          g.walk = 1;
          g.x += g.dir * 52 * dt;
          g.phase += dt * 9;
        }
      }
      if (Math.abs(g.x - actor.x) < 70 && Math.abs(g.y - actor.y) < 60 && g.rest > 0) {
        g.rest = 0;
        g.goal = Math.max(170, Math.min(1920, g.x + (g.x < actor.x ? -240 : 240)));
      }
    }
}

// a walker is painted once for each of twelve steps, then stamped: a crowd costs about as much as a few pictures
function stamp(w, y, p, flip) {
  const s = size(w),
    live = w.stair > 0 || p.mouth > 0,
    o = {
      flip,
      bw: { ladder: 620, pipe: 620, sack: 380, saw: 400, goose: 300, cudgel: 360, parasol: 330 }[w.L.prop] || 290,
      bh: /child|parasol/.test(w.L.prop) ? 530 : 440,
      sh: 74,
    };
  if (live) return sprite(Cast.person, p, w.x, y, s, o);
  const K = view.s + G.room + (litA > 0.5 ? Math.sign(1310 - w.x) : 0);
  if (w.ck !== K) {
    w.ck = K;
    drop(Object.values(w.c || {}));
    w.c = {};
  }
  const hop = p.hop ? Math.abs(Math.sin(T * 7 + w.L.seed)) * 20 * s : 0,
    n = p.walk ? (((((p.phase / 6.2832) % 1) + 1) % 1) * 12) | 0 : p.cheer ? 13 + ((T * 6 + w.L.seed) & 1) : 12,
    key =
      n +
      (flip ? 'f' : '') +
      (p.clutch ? 'c' : '') +
      (p.side ? 's' : '') +
      (p.tongue ? 't' : '') +
      (n > 11 && p.blink ? 'b' : '');
  const c = (w.c[key] =
    w.c[key] ||
    sprite(
      Cast.person,
      { ...p, t: n > 12 ? n * 0.5 : 1, hop: 0, blink: n > 11 && p.blink, phase: ((n + 0.5) / 12) * 6.2832 },
      w.x,
      y,
      s,
      { ...o, bake: 1 },
    ));
  if (!c) return;
  const px = X(w.x),
    py = Y(y),
    R = 74 * view.s * s,
    breathe = n === 12 ? 1 + Math.sin(T * 1.9 + w.L.seed) * 0.005 : 1;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(1, 0.22);
  ctx.fillStyle = 'rgba(8,4,16,.34)';
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.72, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.drawImage(c, px - c.width / 2, py - c.oy * breathe - hop * view.s, c.width, c.height * breathe);
}
// ---- the pavement: handed to the engine to sort with everyone else by depth
function acts() {
  const out = [];
  for (const w of folk) {
    if (!seen(w.x, /ladder|pipe/.test(w.L.prop) ? 330 : 170)) continue;
    const y = w.stair ? w.yy : w.y - (w.off || 0);
    out.push([
      w.stair ? 0 : y,
      () => {
        ctx.globalAlpha = w.fade ?? 1;
        if (w.fade === 0) return void (ctx.globalAlpha = 1);
        const go = () =>
          stamp(
            w,
            y,
            {
              L: w.L,
              t: T + w.L.seed,
              walk: w.walk,
              phase: w.phase,
              blink: (T + w.L.seed) % 3.7 < 0.13,
              mouth:
                (w.text && T < w.until && !busy) || (speaking === 'crowd' && w === chat)
                  ? 0.25 + 0.7 * Math.abs(Math.sin(T * 13))
                  : 0,
              clutch: w.clutch > T && !w.L.prop,
              side: w.clutch > T,
              tilt: w.L.hollow ? 0.22 : 0,
              tongue: w.tongue > T,
              cheer: w.cheer,
              hop: w.cheer && !w.walk && w.L.kind !== 'oldboy',
            },
            (w.wait > 0 ? w.face : w.dir) < 0,
          );
        if (w.stair) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(X(214), Y(752));
          ctx.lineTo(X(214), Y(452));
          ctx.quadraticCurveTo(X(240), Y(346), X(345), Y(344));
          ctx.quadraticCurveTo(X(440), Y(350), X(455), Y(452));
          ctx.lineTo(X(455), Y(640));
          ctx.lineTo(X(403), Y(646));
          ctx.lineTo(X(403), Y(752));
          ctx.closePath();
          ctx.clip();
          go();
          ctx.restore();
        } else go();
        if (w.L.kind === 'goose')
          sprite(Cast.goose, { t: T, walk: w.walk, phase: w.phase }, w.x + w.dir * 135, y + 6, size(w) * 0.92, {
            flip: w.dir < 0,
            bw: 220,
            bh: 190,
            sh: 46,
          });
        ctx.globalAlpha = 1;
      },
    ]);
  }
  for (const g of distant)
    if (g.gull && seen(g.x))
      out.push([
        g.y,
        () =>
          sprite(
            Cast.gull,
            { t: T + g.goal, walk: g.walk, phase: g.phase, peck: g.peck && !g.walk },
            g.x,
            g.y,
            0.72 * scaleAt(g.y),
            { flip: g.dir < 0, bw: 200, bh: 130, sh: 40 },
          ),
      ]);
  squalor(out);
  return out;
}

function words() {
  if (busy || !started) return;
  for (const w of folk)
    if (w.text && T < w.until && seen(w.x, 0)) label(w.text, w.x, headY(w) - (w.off || 0) - 8, '#f1e6d8');
  if (st && T < st.until && seen(st.x, 40)) label(st.text, st.x, st.y - 6, talkers[st.who]);
}

// ---- being tapped
const over = (x, y) =>
  [...folk]
    .sort((a, b) => b.y - a.y)
    .find(w => !w.stair && Math.abs(x - w.x) < 62 * size(w) && y < w.y && y > w.y - 335 * size(w)) ||
  distant.find(g => g.gull && Math.abs(x - g.x) < 60 && y < g.y + 8 && y > g.y - 70);
async function meet(w, v, it) {
  actor.dir = w.x < actor.x ? -1 : 1;
  if (w.gull) {
    if (v === 'talk') {
      await say('tobin', 'Hello, bird.');
      w.dir = w.x < actor.x ? -1 : 1;
      w.rest = 3;
      return say('tobin', "It turned its back. I've been snubbed by a GULL.");
    }
    return say(
      'tobin',
      v === 'take'
        ? "I'd get one step. It's got a face like Mrs Quibb."
        : "High Reach gulls. They've got a whole sky to themselves, and they still think I'm in the way.",
    );
  }
  if (w.L.hollow) {
    w.wait = Math.max(w.wait, 6);
    w.face = w.dir;
    if (it) {
      await say('tobin', 'Would you like...');
      await wait(700);
      return say('tobin', "I'll keep that. It's not a thing they want. It's more that there isn't a they.");
    }
    if (v === 'take') return say('tobin', "No. There isn't a lot left to take.");
    if (v === 'use') {
      if (G.f.crust) return say('tobin', "The crust's gone. So that's something. I hope it was them and not a rat.");
      G.f.crust = 1;
      await say('tobin', "I've got half the crust Aunt Pel gave me.");
      await wait(300);
      return say(
        'tobin',
        "I'll put it down by the wall. They'll find it. They won't know it was me, but that's all right.",
      );
    }
    if (v === 'look') {
      await say('tobin', LOOKS.hollow);
      return say('tobin', "Nobody'll tell you how it happens. They say 'went wrong', and they walk a bit quicker.");
    }
    await say('tobin', 'Hello?');
    await wait(900);
    return say('tobin', "It's like knocking at a house with the door open.");
  }
  chat = w;
  w.text = '';
  const k = w.L.kind;
  try {
    if (it) {
      await say('tobin', 'Would you like...');
      return await say(
        'crowd',
        pick(
          CROWD[room].under
            ? ['No.', 'Is it stolen? ...No? Pity.', "From a Latch? I'd only have to give it back to somebody."]
            : ['No.', 'Not from a Latch.', 'Is it stolen?', "I've got one. It's better."],
        ),
      );
    }
    if (v === 'look') return await say('tobin', LOOKS[k]);
    if (v === 'take')
      return await say(
        'tobin',
        pick([
          'Pick a pocket? In front of everybody? ...No. And not behind them, either.',
          "People aren't for picking up. Uncle Maddock tried it once with a bishop.",
          "I'm going straight. I'm not even going to stand near a pocket.",
        ]),
      );
    if (v === 'use') {
      await say('tobin', 'Excuse me, could you...');
      return await say('crowd', pick(['No.', "I could. I shan't.", 'Ask someone with less on.']));
    }
    const pool = w.fan ? CHAT.wet : [...(CHAT[k] || []), ...(CHAT[k] || []), ...(w.L.calm ? [] : CHAT.any)],
      c = deal(w.fan ? 'wet' : k, pool);
    await say('tobin', c[0]);
    if (c[1]) await say('crowd', c[1]);
    else {
      chat = null;
      w.v *= 1.5;
      await wait(700);
    }
    if (c[2]) await say('tobin', c[2]);
    if (c[3]) await say('crowd', c[3]);
  } finally {
    chat = null;
    w.met = 1;
  }
}

const LIFE = {
  step,
  acts,
  words,
  over,
  meet,
};
Object.assign(passer, {
  head: () => (chat ? [chat.x, headY(chat)] : [actor.x, 480]),
  pitch: () => chat?.voice || 200,
});

export { LIFE };
