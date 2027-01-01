/* The Cold Store, under the city */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, crowdsFar, pick, puff, rnd } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { F, T, anim, view } from '../../../src/engine/state.js';

// blocks coming down the slide from the harbour. The board along its near side hides the bottom of them
const SLIDE = { x0: 1760, y0: 78, x1: 1350, y1: 292 };
function far(dt) {
  const { x0, y0, x1, y1 } = SLIDE,
    k = ((T % 7) / 1.9) ** 1.6;
  if (k < 1) {
    ctx.save();
    ctx.translate(X(x0 + (x1 - x0) * k), Y(y0 + (y1 - y0) * k));
    ctx.scale(view.s, view.s);
    ctx.rotate(Math.atan2(y0 - y1, x0 - x1));
    ctx.beginPath();
    ctx.rect(-80, -120, 160, 120);
    ctx.clip();
    const g = ctx.createLinearGradient(0, -78, 0, 20);
    g.addColorStop(0, '#cfeaf6');
    g.addColorStop(1, '#4f9cc4');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-48, -72, 92, 96, 8);
    ctx.fill();
    ctx.restore();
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

const room_coldstore = {
  name: 'The Cold Store',
  w: 2100,
  bg: 'coldstore.webp',
  mid: 'coldstore_mid.webp',
  y0: 825,
  y1: 995,
  x0: 130,
  x1: 1940,
  tint: ['rgba(190,225,255,.12)', 'rgba(20,28,84,.36)'],
  rim: '#c4e4ff',
  tune: 'rock',
  snow: 0.3,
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
    { im: 'coldstore_fishdoor.webp', at: [1400, 600], when: () => F().propped },
    { im: 'coldstore_dinner.webp', at: [570, 600], when: () => F().troughful },
    { im: 'coldstore_bite.webp', at: [1850, 640], when: () => F().hayed },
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
    ['strain', 'ice truck', 0, 380, 390, 300, [330, 860]],
    ['winch', 'winch', 1200, 455, 275, 250, [1290, 860]],
    ['hutdoor', 'hut', 1570, 420, 480, 340, [1640, 870]],
    ['slide', 'ice slide', 1320, 40, 560, 300, [1400, 860]],
    ['iceface', 'stacks of ice', 0, 60, 1450, 400, [1200, 860]],
  ],
  far,
  fill,
};

export { room_coldstore };
