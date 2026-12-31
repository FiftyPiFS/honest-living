/* The Edge-fall */
import { F, G, anim } from '../../../src/engine/state.js';

const room_falls = {
  name: 'The Edge-fall',
  w: 2100,
  get bg() {
    return G.f.back ? 'falls_dusk.webp' : 'falls_night.webp';
  },
  get over() {
    return G.f.back ? 'falls_dusk_near.webp' : 'falls_night_near.webp';
  },
  get fg() {
    return G.f.back ? 'falls_dusk_fg.webp' : 'falls_night_fg.webp';
  },
  y0: 815,
  y1: 1000,
  x0: 110,
  x1: 1960,
  get tint() {
    return G.f.back ? ['rgba(255,160,120,.10)', 'rgba(52,26,86,.36)'] : ['rgba(140,190,255,.10)', 'rgba(14,20,66,.46)'];
  },
  get rim() {
    return G.f.back ? '#ffb088' : '#9cc8ff';
  },
  tune: 'edge',
  npcs: [
    { who: 'marl', x: 690, y: 838, s: 0.84, bw: 640, bh: 620, pose: () => ({ open: anim.umb }) },
    { who: 'harbin', x: 1392, y: 846, s: 0.86, h: 340, when: () => F().ch3 && !F().tram, pose: () => ({}) },
  ],
  glows: [
    [433, 530, 90],
    [525, 760, 110],
  ],
  signs: [['fleft', 15, 222, 185, 98]],
  spots: [
    ['harbin', 'the man who was asleep', 1310, 520, 165, 330, [1250, 880], () => F().ch3 && !F().tram],
    ['sleeper', 'someone asleep', 1330, 705, 160, 110, [1300, 870]],
    ['marl', 'Gethin Marl', 610, 520, 170, 320, [830, 870]],
    ['glasses', 'souvenirs', 160, 505, 260, 75, [300, 860]],
    ['stove', 'stove', 480, 650, 90, 160, [560, 870]],
    ['ticket', 'ticket booth', 70, 390, 380, 420, [270, 860]],
    ['scope', 'telescope', 760, 610, 130, 190, [880, 860]],
    ['signal', 'signal lamp', 1480, 300, 175, 510, [1500, 865]],
    ['fsign', 'sign', 1110, 610, 300, 85, [1250, 860]],
    ['heap', 'rubbish', 1640, 710, 165, 100, [1660, 870]],
    ['sluice', 'sluice wheel', 1820, 530, 220, 290, [1800, 870]],
    ['pipes', 'pipes', 1130, 270, 640, 190, [1380, 860]],
    ['channel', 'the Edge-fall', 880, 280, 420, 330, [1080, 860]],
    ['via', 'viaduct', 150, 90, 1800, 190, [1050, 860]],
    ['fleft', 'way to the Edge', 0, 380, 70, 460, [130, 860]],
  ],
};

export { room_falls };
