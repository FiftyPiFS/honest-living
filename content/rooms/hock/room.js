/* Mother Sallow's */
import { npc, tween } from '../../../src/engine/move.js';
import { F } from '../../../src/engine/state.js';

const room_hock = { name: "Mother Sallow's", w: 2100, bg: 'hock.webp', mid: 'hock_mid.webp', fg: 'hock_fg.webp', y0: 815, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(255,214,150,.12)', 'rgba(50,28,30,.40)'], rim: '#ffd08a', tune: 'market', glows: [[546, 372, 110], [1406, 380, 110], [1880, 350, 90]],
  first: `t: Mother Sallow's. Half of Solgram's in here, waiting for somebody to come back for it.
    s: Don't touch anything. ...You're a Latch. Don't LOOK at anything.`,
  npcs: [{ who: 'sallow', x: 975, y: 800, s: .88, h: 335, back: 1 }, { who: 'evidence', fn: 'cat', x: 116, y: 706, s: .72, base: 90, shadow: false, when: () => !F().ch2 && F().skim && F().crab && !F().wick, pose: () => ({ has: '' }) }, { who: 'cuthbert', x: 1560, y: 850, s: .9, h: 335, when: () => F().guard, pose: () => ({}) }],
  pieces: {
    'cat-jumps-up': async () => { const c = npc('hock', 'evidence'); c.s = .66; await tween(v => { c.x = 420 + 760 * v; c.y = 706 - 200 * Math.sin(v * Math.PI) - 62 * v; }, 0, 1, 700); },
    'cat-runs-off': () => { const c = npc('hock', 'evidence'); tween(v => { c.x = 1180 + 900 * v; c.y = 644 + 190 * v * v; }, 0, 1, 800); },
    'cat-comes-back': () => { const c = npc('hock', 'evidence'); c.x = 116; c.y = 706; c.s = .72; }
  },
  spots: [['pcat', 'Evidence', 40, 580, 170, 130, [260, 870], () => !F().ch2 && F().skim && F().crab && !F().wick], ['sallow', 'Mother Sallow', 860, 470, 230, 190, [975, 860]], ['rings', 'three rings', 1130, 580, 160, 80, [1200, 860]], ['pcuth', 'Small Cuthbert', 1450, 480, 220, 380, [1380, 880], () => F().guard], ['hhands', 'pair of hands', 1750, 280, 130, 260, [1800, 860], () => !F().ch5], ['hcoat', 'coat', 1570, 430, 220, 330, [1560, 870], () => !F().coat], ['humb', 'umbrellas', 240, 590, 130, 190, [330, 860]], ['hcrate', 'crate', 20, 640, 170, 130, [220, 870]], ['shelfl', 'shelves', 90, 190, 370, 390, [330, 860]], ['shelfm', 'shelves', 500, 160, 1220, 250, [1000, 860]], ['hout', 'door', 1950, 470, 150, 290, [1940, 860]]] };

export { room_hock };
