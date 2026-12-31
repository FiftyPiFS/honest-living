/* The High Observatory */
import { ctx } from '../../../src/engine/dom.js';
import { F, G, view } from '../../../src/engine/state.js';

const room_dome = { name: 'The High Observatory', w: 2100, bg: 'dome.webp', fg: 'dome_fg.webp', y0: 830, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(200,205,255,.12)', 'rgba(28,24,84,.42)'], rim: '#ffd890', tune: 'rock', glows: [[1050, 490, 260], [470, 505, 80], [1850, 530, 80]], npcs: [], after: () => dials(),
  first: `t: Oh.
    t: Somebody's built the sky indoors.`,
  spots: [['dial1', 'dial marked ISLE', 590, 620, 160, 190, [668, 880]], ['dial2', 'dial marked MOON', 970, 640, 160, 190, [1050, 890]], ['dial3', 'dial marked HOUSE', 1352, 620, 160, 190, [1432, 880]], ['orrery', 'orrery', 740, 290, 620, 330, [1180, 870]], ['dbooks', 'almanacs', 215, 470, 300, 300, [420, 870]], ['dscope', 'great telescope', 1390, 60, 380, 720, [1650, 880]], ['ddesk', 'desk', 1810, 610, 190, 170, [1840, 870]], ['dout', 'way out', 20, 500, 160, 300, [170, 870]]] };

const DIAL = [['SOLGRAM', 'CANTLE', 'ROPEWIND', 'HIGH REACH'], ['FULL', 'HALF', 'NEW', 'THIN'], ['WHALE', 'KEY', 'HARE', 'CROWN']], RIGHT = [1, 3, 2];
const dset = i => G.f['dial' + i] || 0;
function dials() { ctx.save(); ctx.textAlign = 'center'; ctx.font = `${26 * view.s}px "Chelsea Market",serif`; [[668, 660], [1050, 676], [1432, 660]].forEach(([x, y], i) => { const t = DIAL[i][dset(i)], w = ctx.measureText(t).width / view.s + 26, X = (x - view.x) * view.s, Y = y * view.s - view.y; ctx.fillStyle = 'rgba(26,15,30,.88)'; ctx.fillRect(X - w / 2 * view.s, Y - 26 * view.s, w * view.s, 36 * view.s); ctx.fillStyle = F().orrery ? '#bff5a0' : '#ffdf9a'; ctx.fillText(t, X, Y); }); ctx.restore(); }

export { DIAL, RIGHT, dset, room_dome };
