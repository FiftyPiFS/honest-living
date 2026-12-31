/* The Second Cistern */
import { F } from '../../../src/engine/state.js';

const room_cistern = { name: 'The Second Cistern', w: 2100, bg: 'cistern.webp', mid: 'cistern_mid.webp', fg: 'cistern_fg.webp', y0: 815, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(150,220,200,.10)', 'rgba(20,30,46,.44)'], rim: '#a8e0c8', tune: 'market', glows: [[285, 455, 80], [1658, 445, 80], [1021, 570, 60]],
  first: `t: Home. The Second Cistern. It used to be full of water. Now it's full of us.
    t: That's our door. The one with the curtain. We did have a door, but Uncle Maddock sold it.`,
  npcs: [{ who: 'dennick', x: 1640, y: 835, s: .86, h: 335, when: () => !F().dsing, pose: () => ({}) }, { who: 'goose', x: 668, y: 768, s: .95, h: 120, bw: 220, bh: 200, base: 24, when: () => !F().goosecorner, pose: () => ({ peck: 0, walk: 0, shut: F().goosesleep && !F().ch3 }) }, { who: 'gran', x: 330, y: 850, s: 0.84, h: 335, when: () => F().council }, { who: 'maddock', x: 500, y: 856, s: 0.88, h: 350, pose: () => ({ coat: 1 }), when: () => F().council }, { who: 'fen', x: 880, y: 850, s: 0.86, h: 400, when: () => F().council }],
  spots: [['goose', 'goose', 590, 650, 160, 120, [840, 850], () => !F().goosecorner], ['dennick', 'Mr Dennick', 1560, 540, 160, 300, [1430, 870], () => !F().dsing], ['latch', 'our door', 175, 480, 140, 270, [300, 860]], ['beds', 'beds', 0, 695, 170, 90, [220, 870]], ['lwin', 'window', 350, 500, 90, 90, [430, 850]], ['abbot', "Mrs Abbot's door", 605, 510, 130, 225, [840, 850]], ['asign', 'sign', 738, 540, 80, 80, [840, 850]], ['wheap', 'rubbish', 1230, 690, 160, 95, [1260, 860]], ['tub', 'washtub', 1745, 685, 180, 115, [1800, 870]], ['lines', 'washing', 1470, 430, 350, 120, [1560, 870]], ['hockin', 'pawnshop', 1955, 490, 140, 270, [1950, 860]], ['cout', 'way to Sump Street', 0, 380, 150, 300, [160, 860]], ['stacks', 'the stacks', 830, 60, 440, 590, [1040, 850]]] };

export { room_cistern };
