/* The Office of Days */
import { ctx } from '../../../src/engine/dom.js';
import { F, chapter, view } from '../../../src/engine/state.js';

const inHall = () => chapter() === 4;
const room_hall = { name: 'The Office of Days', w: 2100, bg: 'hall.webp', mid: 'hall_mid.webp', fg: 'hall_fg.webp', y0: 825, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(230,225,255,.12)', 'rgba(40,34,80,.34)'], rim: '#fff0d0', tune: 'end', glows: [[160, 470, 80], [1620, 470, 80]],
  npcs: [{ who: 'pym', x: 350, y: 800, s: 0.69, h: 350, back: 1, when: () => !F().quiet, pose: () => ({}) }, { who: 'vane', x: 1737, y: 800, s: 0.69, h: 390, back: 1, when: () => !F().quiet, pose: () => ({}) }, { who: 'gran', x: 1215, y: 880, s: .86, h: 335, when: inHall, pose: () => ({}) }, { who: 'maddock', x: 1350, y: 892, s: .9, h: 372, when: inHall, pose: () => ({ coat: 1, hat: 1 }) }, { who: 'fen', x: 1480, y: 880, s: .86, h: 372, when: inHall, pose: () => ({}) }],
  after: () => { board(); door(); },
  signs: [{ to: 'hexit', at: [70, 372], w: 138, text: 'WAY OUT', small: 'if finished', points: 'left', wood: '#274536' }],
  spots: [['pym', 'Miss Pym, Losses', 230, 430, 250, 260, [520, 880], () => !F().quiet], ['vane', 'Mr Vane, Weather', 1610, 430, 200, 260, [1580, 880], () => !F().quiet], ['tubes', 'tubes', 1825, 480, 170, 290, [1820, 880]], ['ticketm', 'ticket machine', 585, 555, 150, 260, [720, 880]], ['number', 'now serving', 1250, 410, 230, 190, [1330, 900]], ['gapday', 'gap in the calendar', 920, 405, 110, 100, [1000, 880]], ['calendar', 'calendar', 650, 180, 800, 220, [1050, 880]], ['vault', 'vault', 930, 560, 240, 225, [1050, 860]], ['asign4', 'sign', 760, 600, 165, 100, [860, 870]], ['hexit', 'way out', 0, 400, 130, 420, [170, 880]]] };

function board() { ctx.save(); ctx.textAlign = 'center'; ctx.font = `${58 * view.s}px "Chelsea Market",serif`; ctx.fillStyle = F().served ? '#bff5a0' : '#ffb35a'; ctx.fillText(F().served ? '9,411' : '12', (1360 - view.x) * view.s, 533 * view.s - view.y); ctx.restore(); }

// the way out: one leaf of a pair, the other being off to the left
function door() {
  ctx.save(); ctx.translate(-view.x * view.s, -view.y); ctx.scale(view.s, view.s);
  const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }, wood = ctx.createLinearGradient(0, 0, 122, 0); wood.addColorStop(0, '#2b1c26'); wood.addColorStop(.6, '#54343a'); wood.addColorStop(1, '#3a242e');
  box(0, 420, 136, 376, 'rgba(18,10,40,.35)'); box(0, 414, 128, 380, '#8a6a3c'); box(0, 414, 128, 5, '#d8b468'); box(123, 414, 5, 380, '#5d4426'); box(0, 428, 114, 366, wood);
  for (const [y, h] of [[446, 128], [600, 174]]) { box(12, y, 84, h, 'rgba(12,6,16,.45)'); box(16, y + 4, 80, h - 4, '#5e3c40'); box(20, y + 8, 72, h - 12, '#482d35'); }
  box(0, 428, 3, 366, 'rgba(8,4,12,.8)'); ctx.fillStyle = 'rgba(8,4,12,.5)'; ctx.beginPath(); ctx.arc(107, 593, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#e0b85c'; ctx.beginPath(); ctx.arc(105, 590, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.arc(103, 587, 2.6, 0, 7); ctx.fill();
  ctx.restore();
}

export { room_hall };
