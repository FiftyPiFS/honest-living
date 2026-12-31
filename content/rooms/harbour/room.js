/* Solgram Harbour */
import { F } from '../../../src/engine/state.js';

const room_harbour = {
  name: 'Solgram Harbour', w: 2100, bg: 'harbour.webp', mid: 'harbour_mid.webp', over: 'harbour_near.webp', fg: 'harbour_fg.webp', y0: 822, y1: 990, x0: 120, x1: 1960, tint: ['rgba(255,224,190,.12)', 'rgba(52,40,100,.32)'], rim: '#ffe2b4', tune: 'market',
  npcs: [{ who: 'keel', x: 690, y: 842, s: .86, bw: 420, bh: 520, pose: () => ({}) }, { fn: 'cat', x: 1192, y: 628, s: .66, pose: () => ({ has: '' }) }, { who: 'parrot', x: 342, y: 648, s: .8, h: 110, bw: 200, bh: 180, base: 20, shadow: false, when: () => F().ch3 && !F().gotparrot, pose: () => ({}) }],
  glows: [[346, 600, 150], [1452, 455, 70]],
  signs: [{ to: 'htram', at: [130, 752], w: 210, text: 'TRAM', small: 'Terraces & Clink', points: 'left', post: 890, wood: '#3c4a3a', when: () => F().ch3 }],
  spots: [['parrot', 'parrot', 275, 535, 135, 125, [380, 870], () => F().ch3 && !F().gotparrot], ['htram', 'tram to the terraces', 0, 720, 170, 150, [180, 880], () => F().ch3], ['keel', 'Bett Keel', 620, 460, 150, 385, [860, 870]], ['hcat', 'Evidence', 1110, 520, 180, 100, [1190, 870]], ['plank', 'gangplank', 1720, 440, 330, 360, [1700, 860]], ['berth', 'berth sign', 1570, 550, 150, 260, [1620, 870]], ['hboard', 'notice board', 45, 520, 185, 200, [200, 870]], ['cone', 'storm cones', 440, 50, 230, 280, [560, 870]], ['light1', 'lighthouse', 825, 190, 70, 290, [900, 860]], ['light2', 'lighthouse', 1325, 190, 75, 290, [1300, 860]], ['hrig', 'deep-rig', 1270, 480, 330, 150, [1400, 860]], ['goods', 'crates', 1100, 630, 270, 180, [1230, 870]], ['hoffice', 'harbour office', 0, 360, 540, 450, [380, 870]], ['hcity', 'city', 0, 0, 800, 360, [700, 860]], ['hcity2', 'city', 1400, 180, 300, 260, [1450, 860]], ['bay', 'harbour mouth', 860, 180, 480, 460, [1080, 860]]]
};

export { room_harbour };
