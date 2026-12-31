/* The Clink */
import { T } from '../../../src/engine/draw.js';
import { F } from '../../../src/engine/state.js';

const room_clink = {
  name: 'The Clink',
  w: 2100,
  bg: 'clink.webp',
  get mid() {
    return F().ch5 ? 'clink_mid_open.webp' : 'clink_mid.webp';
  },
  y0: 825,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(210,205,255,.10)', 'rgba(24,22,52,.44)'],
  rim: '#ffc890',
  tune: 'edge',
  glows: [
    [63, 440, 90],
    [1380, 440, 90],
    [1935, 440, 90],
    [506, 560, 160],
  ],
  npcs: [
    {
      who: 'gran',
      x: 506,
      y: 762,
      s: 0.8,
      h: 335,
      back: 1,
      when: () => !F().freed || F().ch5,
      pose: () => ({ laugh: F().telling > T && !F().thimbled }),
    },
    {
      who: 'maddock',
      x: 1050,
      y: 762,
      s: 0.82,
      h: 350,
      back: 1,
      when: () => !F().freed,
      pose: () => ({ coat: F().coatback }),
    },
    {
      who: 'grice',
      x: 1660,
      y: 830,
      s: 0.9,
      h: 380,
      clip: [1480, 200, 380, 450],
      shadow: false,
      pose: () => ({ nokeys: F().ch5 && !F().keysback }),
    },
  ],
  props: [
    { im: 'clink_open.webp', at: [200, 280], back: 1, when: () => F().ch5 },
    { im: 'clink_nokeys.webp', at: [1770, 460], when: () => F().ch5 && !F().keysback },
  ],
  spots: [
    ['gran', 'Gran', 400, 450, 220, 290, [520, 860], () => !F().freed || F().ch5],
    ['maddock', 'Uncle Maddock', 940, 450, 220, 290, [1080, 860], () => !F().freed],
    ['grice', 'Mr Grice', 1560, 420, 210, 250, [1640, 880]],
    ['dayboard', 'board', 1430, 300, 400, 210, [1620, 880]],
    ['jkeys', 'keys', 1810, 480, 110, 90, [1820, 870], () => !F().ch5 || F().keysback],
    ['cellg', 'cell', 300, 380, 400, 380, [500, 860]],
    ['cellm', 'cell', 850, 380, 400, 380, [1050, 860]],
    ['vsign', 'sign', 620, 290, 260, 80, [740, 860]],
    ['gout', 'way out', 1950, 430, 150, 370, [1930, 870]],
  ],
  squalor: { rats: [812, 760, 1500], flies: [], drips: [[790, 60, 880]], huddle: [] },
};

export { room_clink };
