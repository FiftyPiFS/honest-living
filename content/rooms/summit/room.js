/* Cold Halt */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, crowdsFar, pick, puff, rnd } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { T } from '../../../src/engine/draw.js';
import { F, anim, view } from '../../../src/engine/state.js';

function far(dt) {
  for (let i = 0; i < 26; i++) {
    const x = ((i * 91 + T * 5) % 2300) - 100,
      h = 120 + 70 * Math.sin(i * 1.7 + T * 0.3);
    const g = ctx.createLinearGradient(0, Y(20), 0, Y(20 + h));
    const c = i % 3 ? '80,255,190' : '150,140,255';
    g.addColorStop(0, `rgba(${c},0)`);
    g.addColorStop(0.6, `rgba(${c},.13)`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(X(x), Y(0), 120 * view.s, (h + 30) * view.s);
  }
  crowdsFar(dt);
  puff(1920, 300, '#dfe8ff', 5, 90, 1.2);
}

function fill(add) {
  [
    [120, 1400, 664, 0.32],
    [300, 1380, 560, 0.24],
    [300, 1200, 470, 0.22],
    [200, 1000, 385, 0.2],
  ].forEach(([p0, p1, y, s]) =>
    add(3, () => ({
      L: { ...Cast.look('cutter'), prop: pick(['saw', 'sack', null]) },
      x: rnd(p0, p1),
      a: p0,
      b: p1,
      y,
      s,
      v: rnd(6, 14),
      haze: 'rgba(150,200,240,.35)',
    })),
  );
}

const room_summit = {
  name: 'Cold Halt',
  w: 2100,
  bg: 'summit.webp',
  mid: 'summit_mid.webp',
  y0: 825,
  y1: 995,
  x0: 130,
  x1: 1940,
  tint: ['rgba(190,225,255,.12)', 'rgba(20,28,84,.36)'],
  rim: '#c4e4ff',
  tune: 'rock',
  snow: 0.4,
  glows: [
    [1523, 720, 130],
    [1590, 520, 80],
    [565, 560, 80],
  ],
  npcs: [
    {
      who: 'dorothy',
      x: 560,
      y: 742,
      s: 0.92,
      bw: 700,
      bh: 372,
      back: 1,
      base: 60,
      shadow: false,
      when: () => !F().fed,
      pose: () => ({ up: anim.ox }),
    },
    {
      who: 'dorothy',
      x: 545,
      y: 762,
      s: 0.92,
      bw: 700,
      bh: 372,
      back: 1,
      base: 60,
      shadow: false,
      when: () => F().fed,
      pose: () => ({ up: 1, eat: 1 }),
    },
    { who: 'ulla', x: 1800, y: 842, s: 0.79, h: 350, pose: () => ({}) },
  ],
  props: [
    { im: 'summit_fishdoor.webp', at: [1400, 600], when: () => F().propped },
    { im: 'summit_dinner.webp', at: [570, 600], when: () => F().troughful },
    { im: 'summit_bite.webp', at: [1850, 640], when: () => F().hayed },
  ],
  spots: [
    ['stove', 'stove', 1450, 560, 135, 230, [1500, 870]],
    ['ulla', 'Ulla Brill', 1710, 510, 190, 340, [1640, 880]],
    ['hay', 'frozen hay', 1930, 690, 170, 150, [1880, 890]],
    ['trough', 'trough', 610, 675, 290, 105, [860, 860]],
    ['gong', 'dinner gong', 990, 460, 190, 320, [1090, 860]],
    ['shole', 'fishing hole', 170, 765, 215, 90, [400, 880]],
    ['scrate', 'crate', 90, 690, 125, 110, [260, 890]],
    ['dorothy', 'large hairy thing', 340, 540, 460, 200, [880, 870]],
    ['strain', 'the Number Seven', 0, 380, 390, 300, [330, 860]],
    ['hutdoor', 'hut', 1570, 420, 480, 340, [1640, 870]],
    ['iceface', 'ice face', 0, 60, 1450, 400, [1200, 860]],
  ],
  far,
  fill,
};

export { room_summit };
