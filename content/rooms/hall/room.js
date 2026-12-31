/* The Office of Days */
import { inHall } from '../../chapters/4-the-putting-back-job/script.js';
import { ctx } from '../../../src/engine/dom.js';
import { F, view } from '../../../src/engine/state.js';

const room_hall = { name: 'The Office of Days', w: 2100, bg: 'hall.webp', mid: 'hall_mid.webp', fg: 'hall_fg.webp', y0: 825, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(230,225,255,.12)', 'rgba(40,34,80,.34)'], rim: '#fff0d0', tune: 'end', glows: [[160, 470, 80], [1620, 470, 80]],
  first: `t: It's like being inside a wedding cake.
    f: Look at them chandeliers.
    g: Fen.
    f: I'm only LOOKIN', Mam.
    t: There's people working. I thought it was shut?
    o: It is shut. I don't think anyone's told them.`,
  npcs: [{ who: 'pym', x: 350, y: 800, s: 0.69, h: 350, back: 1, when: () => !F().quiet, pose: () => ({}) }, { who: 'vane', x: 1737, y: 800, s: 0.69, h: 390, back: 1, when: () => !F().quiet, pose: () => ({}) }, { who: 'gran', x: 1215, y: 880, s: .86, h: 335, when: inHall, pose: () => ({}) }, { who: 'maddock', x: 1350, y: 892, s: .9, h: 372, when: inHall, pose: () => ({ coat: 1, hat: 1 }) }, { who: 'fen', x: 1480, y: 880, s: .86, h: 372, when: inHall, pose: () => ({}) }],
  after: () => board(),
  spots: [['pym', 'Miss Pym, Losses', 230, 430, 250, 260, [520, 880], () => !F().quiet], ['vane', 'Mr Vane, Weather', 1610, 430, 200, 260, [1580, 880], () => !F().quiet], ['tubes', 'tubes', 1825, 480, 170, 290, [1820, 880]], ['ticketm', 'ticket machine', 585, 555, 150, 260, [720, 880]], ['number', 'now serving', 1250, 410, 230, 190, [1330, 900]], ['gapday', 'gap in the calendar', 920, 405, 110, 100, [1000, 880]], ['calendar', 'calendar', 650, 180, 800, 220, [1050, 880]], ['vault', 'vault', 930, 560, 240, 225, [1050, 860]], ['asign4', 'sign', 760, 600, 165, 100, [860, 870]], ['hexit', 'way out', 0, 400, 130, 420, [170, 880]]] };

function board() { ctx.save(); ctx.textAlign = 'center'; ctx.font = `${58 * view.s}px "Chelsea Market",serif`; ctx.fillStyle = F().served ? '#bff5a0' : '#ffb35a'; ctx.fillText(F().served ? '9,411' : '12', (1360 - view.x) * view.s, 533 * view.s - view.y); ctx.restore(); }

export { room_hall };
