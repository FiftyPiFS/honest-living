/* The Cold Store, under the city */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, crowdsFar, pick, puff, rnd } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { piece } from '../../../src/engine/paint.js';
import { F, T, anim, img, view } from '../../../src/engine/state.js';

// Blocks coming down the slide from the harbour. Each runs off the end, levels out, and comes to rest in a gap in the stack.
// The block's picture is as it looks on the slide at "at", by its middle
const BLOCK = { at: [1516, 176], from: [2081, -130], off: [1325, 281], rest: [1197, 331], lean: 0.5 };
const easeOut = k => 1 - (1 - k) ** 2;
function block(t) {
  const im = img['coldstore_block.webp'],
    { at, from, off, rest, lean } = BLOCK,
    down = Math.min(1, t / 1.9) ** 1.6,
    level = easeOut(Math.max(0, Math.min(1, (t - 1.9) / 0.42))),
    fade = Math.max(0, Math.min(1, (4.4 - t) / 0.9));
  if (!im?.naturalWidth || !fade) return;
  const on = i => from[i] + (off[i] - from[i]) * down + (rest[i] - off[i]) * level,
    size = view.s * (0.94 + 0.08 * down); // it comes nearer as it comes down
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(X(on(0)), Y(on(1)));
  ctx.scale(size, size);
  ctx.rotate(lean * level);
  ctx.drawImage(im, 1420 - at[0], 80 - at[1]);
  ctx.restore();
}
function far(dt) {
  block(T % 7);
  piece('coldstore_slide.webp', [1100, 0]); // the near board, the posts and the icicles, which it goes behind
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
  extra: ['coldstore_block.webp', 'coldstore_slide.webp'],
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
