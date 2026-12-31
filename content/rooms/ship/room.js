/* The Second Thoughts */
import { G } from '../../../src/engine/state.js';

const room_ship = {
  name: 'The Second Thoughts',
  w: 2100,
  sky: 'sky_ship.webp',
  drift: [
    { im: 'cloud_a.webp', y: -130, v: 9 },
    { im: 'cloud_b.webp', y: 150, v: 26 },
    { im: 'cloud_c.webp', y: 360, v: 70 },
  ],
  over: 'ship.webp',
  fg: 'ship_fg.webp',
  y0: 820,
  y1: 990,
  x0: 130,
  x1: 1960,
  tint: ['rgba(255,240,200,.12)', 'rgba(40,40,110,.26)'],
  rim: '#fff0cc',
  tune: 'ship',
  bob: 1,
  npcs: [
    { who: 'teal', x: 686, y: 848, s: 0.84, pose: () => ({ brave: G.f.trust, brush: !G.f.brush || G.f.brushback }) },
    { fn: 'cat', x: 1840, y: 505, s: 0.7, pose: () => ({ has: '' }), flip: 1 },
  ],
  glows: [[1390, 675, 190, 'rgba(120,220,255,.55)']],
  spots: [
    ['teal', 'Captain Teal', 590, 510, 190, 340, [860, 880]],
    ['whale', 'sky-whale', 800, 400, 480, 220, [960, 860]],
    ['gap', 'gap in the rail', 790, 590, 340, 130, [960, 860]],
    ['scat', 'Evidence', 1750, 380, 180, 130, [1800, 880]],
    ['helm', "ship's wheel", 180, 520, 190, 290, [330, 880]],
    ['compass', 'compass', 400, 625, 85, 190, [450, 880]],
    ['core', 'buoyancy core', 1270, 550, 240, 260, [1390, 890]],
    ['bucket', 'bucket', 1580, 690, 90, 120, [1640, 880]],
    ['house', 'deckhouse', 1660, 500, 440, 320, [1860, 890]],
    ['sail', 'sail', 640, 0, 900, 220, [1100, 880]],
    ['clouds', 'cloud-sea', 0, 230, 2100, 350, [1150, 870]],
  ],
};

export { room_ship };
