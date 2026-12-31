/* Cantle Rock */
import { G, anim } from '../../../src/engine/state.js';

const room_rock = {
  name: 'Cantle Rock', w: 2100, bg: 'rock.webp', mid: 'rock_mid.webp', fg: 'rock_fg.webp', y0: 835, y1: 990, x0: 150, x1: 1940, tint: ['rgba(220,225,255,.12)', 'rgba(30,26,100,.36)'], rim: '#dfe6ff', tune: 'rock', snow: .4,
  npcs: [{ who: 'dame', x: 1200, y: 676, s: .74, clip: [1040, 440, 320, 238], shadow: false, pose: () => ({ warm: G.f.warm, quill: anim.quill }) }, { fn: 'cat', x: 960, y: 862, s: .74, pose: () => ({ has: '', blink: anim.sit ? 1 : undefined }) }],
  glows: [[288, 505, 90], [1360, 520, 100], [1500, 640, 110], [1862, 640, 110]],
  spots: [['blamp', "ship's lantern", 240, 440, 95, 130, [300, 870]], ['dame', 'Dame Isolde Ferrant', 1110, 450, 180, 215, [1390, 890]], ['inkwell', 'inkwell', 1250, 630, 80, 75, [1300, 880]], ['chart', 'star chart', 1080, 690, 150, 120, [1150, 880]], ['globe', 'globe', 1020, 570, 80, 100, [1060, 880]], ['rcat', 'Evidence', 860, 720, 190, 150, [960, 920]], ['tally', 'tally stone', 375, 490, 200, 310, [500, 880]], ['bigscope', 'telescope', 580, 440, 320, 360, [760, 880]], ['rsign', 'sign', 1490, 630, 190, 110, [1560, 880]], ['dome', 'observatory', 1420, 20, 660, 760, [1700, 880]], ['packet', 'way back to the ship', 0, 240, 340, 590, [230, 880]], ['rsky', 'sky', 340, 0, 1080, 430, [900, 880]]]
};

export { room_rock };
