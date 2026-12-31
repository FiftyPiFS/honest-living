/* The Edge */
import { overlay } from '../../../src/engine/speech.js';
import { F } from '../../../src/engine/state.js';

const room_edge = {
  name: 'The Edge', w: 2100, bg: 'edge.webp', fg: 'edge_fg.webp', near: ['edge_near_off.webp', 'edge_near_on.webp'], y0: 815, y1: 1000, x0: 110, x1: 1960,
  tint: ['rgba(255,150,130,.10)', 'rgba(44,26,92,.42)'], rim: '#ff9f86', glows: [],
  npcs: [{ who: 'nobby', x: 250, y: 852, s: .86, h: 360, when: () => F().ch5 && !F().ending, pose: () => ({}) }],
  pieces: { notice: () => overlay(`<div class="bill"><h3>By proclamation of the Astronomer Royal</h3><h2>The Day of Filius is cancelled</h2><p>For the better alignment of the heavens, tomorrow shall not take place.</p><p>All rents, debts and leases falling due the day after shall be due <b>tomorrow</b>, which is now the day after.</p><p>Persons of the lower levels unable to pay shall vacate the lower levels.</p><p class="seal">Office of Days, Solgram<br>By order, C. Holm, Deputy Registrar</p></div>`, 'Put it down') },
  signs: [{ to: 'exit', at: [112, 440], w: 212, text: 'SUMP STREET', small: 'away from the edge', points: 'left', tilt: -.03 }, { to: 'pipepath', at: [2008, 575], w: 172, text: 'EDGE-FALL', small: 'along the pipe', points: 'right', tilt: .03 }],
  spots: [
    ['nobby', 'the resident', 175, 520, 150, 340, [420, 880], () => F().ch5 && !F().ending],
    ['valve', 'valve box', 1375, 640, 150, 190, [1500, 880]],
    ['woolfloor', 'ball of wool', 1090, 850, 90, 80, [1080, 890]],
    ['lamp', 'Lamp Seven', 1240, 230, 140, 590, [1235, 860]],
    ['pipepath', 'path to the Edge-fall', 1935, 640, 165, 230, [1950, 870]],
    ['notice', 'notice', 1735, 425, 195, 235, [1790, 850]],
    ['hole', 'chalk mark', 1600, 495, 130, 190, [1660, 850]],
    ['bench', 'bench', 350, 640, 245, 150, [480, 850]],
    ['crates', 'crates', 130, 605, 170, 200, [320, 860]],
    ['gap', 'gap in the railing', 720, 615, 210, 110, [830, 850]],
    ['exit', 'way back', 0, 380, 120, 470, [130, 870]],
    ['isles', 'isles', 600, 300, 660, 330, [900, 850]]
  ]
};

export { room_edge };
