/* The Number Seven */
import { G } from '../../../src/engine/state.js';

const room_train = {
  name: 'The Number Seven',
  w: 2100,
  sky: 'sky_train.webp',
  drift: [
    { im: 'train_far.webp', y: 0, v: -46 },
    { im: 'train_near.webp', y: 0, v: -640 },
  ],
  over: 'train.webp',
  fg: 'train_fg.webp',
  y0: 830,
  y1: 985,
  x0: 130,
  x1: 1960,
  tint: ['rgba(190,215,255,.10)', 'rgba(18,24,74,.42)'],
  rim: '#b9d8ff',
  tune: 'train',
  snow: 1,
  shake: 1,
  npcs: [
    { who: 'rime', x: 1765, y: 850, s: 0.88, bw: 380, pose: () => ({ nomug: G.f.mug && !G.f.mugback }) },
    { fn: 'cat', x: 1010, y: 520, s: 0.72, pose: () => ({ has: '' }) },
  ],
  props: [{ im: 'train_brakeice.webp', at: [1440, 540], when: () => !G.f.thaw }],
  glows: [
    [410, 525, 110],
    [1702, 495, 110],
    [1870, 650, 160],
  ],
  spots: [
    ['tcat', 'Evidence', 920, 390, 190, 125, [1010, 870]],
    ['rime', 'Hanneke Rime', 1660, 480, 210, 370, [1580, 890]],
    ['brake', 'brake wheel', 1460, 530, 160, 280, [1470, 870]],
    ['salt', 'barrel', 1270, 650, 130, 170, [1300, 880]],
    ['mail', 'mail sack', 635, 690, 180, 145, [760, 880]],
    ['fish', 'block of ice', 465, 600, 160, 215, [560, 880]],
    ['tlamp', 'lantern', 370, 440, 80, 110, [420, 880]],
    ['ice', 'ice', 40, 470, 1160, 350, [900, 890]],
    ['van', 'brake van', 1610, 310, 490, 500, [1900, 890]],
    ['view', 'mountains', 0, 40, 1600, 420, [1100, 880]],
  ],
};

export { room_train };
