/* The Office of Days */
import { Cast } from '../../../src/art/cast.js';
import { X, Y } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { T } from '../../../src/engine/draw.js';
import { F, chapter, view } from '../../../src/engine/state.js';

const inHall = () => chapter() === 4;
function far(dt) {
  for (let i = 0; i < 4; i++) {
    const k = (T * (0.1 + i * 0.02) + i * 0.27) % 1,
      y = [132, 160, 190][i % 3];
    Cast.oval(ctx, X(200 + 1500 * k), Y(y), 13 * view.s, 9 * view.s, '#e8c25a', 3 * view.s);
  }
}

const room_hall = {
  name: 'The Office of Days',
  w: 2100,
  bg: 'hall.webp',
  mid: 'hall_mid.webp',
  y0: 825,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(230,225,255,.12)', 'rgba(40,34,80,.34)'],
  rim: '#fff0d0',
  tune: 'end',
  glows: [
    [160, 470, 80],
    [1620, 470, 80],
  ],
  npcs: [
    { who: 'pym', x: 350, y: 800, s: 0.69, h: 350, back: 1, when: () => !F().quiet, pose: () => ({}) },
    { who: 'vane', x: 1737, y: 800, s: 0.69, h: 390, back: 1, when: () => !F().quiet, pose: () => ({}) },
    { who: 'gran', x: 1215, y: 880, s: 0.86, h: 335, when: inHall, pose: () => ({}) },
    { who: 'maddock', x: 1350, y: 892, s: 0.9, h: 372, when: inHall, pose: () => ({ coat: 1, hat: 1 }) },
    { who: 'fen', x: 1480, y: 880, s: 0.86, h: 372, when: inHall, pose: () => ({}) },
  ],
  props: [{ im: 'hall_vaultopen.webp', at: [860, 540], when: () => F().vaulted }],
  after: () => board(),
  signs: [['hexit', 0, 340, 125, 75]],
  spots: [
    ['pym', 'Miss Pym, Losses', 230, 430, 250, 260, [520, 880], () => !F().quiet],
    ['vane', 'Mr Vane, Weather', 1610, 430, 200, 260, [1580, 880], () => !F().quiet],
    ['tubes', 'tubes', 1825, 480, 170, 290, [1820, 880]],
    ['ticketm', 'ticket machine', 585, 555, 150, 260, [720, 880]],
    ['number', 'now serving', 1250, 410, 230, 190, [1330, 900]],
    ['gapday', 'gap in the calendar', 920, 405, 110, 100, [1000, 880]],
    ['calendar', 'calendar', 650, 180, 800, 220, [1050, 880]],
    ['vault', 'vault', 930, 560, 240, 225, [1050, 860]],
    ['asign4', 'sign', 760, 600, 165, 100, [860, 870]],
    ['hexit', 'way out', 0, 400, 130, 420, [170, 880]],
  ],
  far,
};

function board() {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `${58 * view.s}px "Chelsea Market",serif`;
  ctx.fillStyle = F().served ? '#bff5a0' : '#ffb35a';
  ctx.fillText(F().served ? '9,411' : '12', (1360 - view.x) * view.s, 533 * view.s - view.y);
  ctx.restore();
}

export { room_hall };
