/* Sump Street */
import { F } from '../../../src/engine/state.js';

const room_market = {
  name: 'Sump Street', w: 2400, bg: 'market.webp', mid: 'market_mid.webp', fg: 'market_fg.webp', y0: 790, y1: 1005, x0: 250, x1: 2190,
  tint: ['rgba(255,196,130,.10)', 'rgba(38,20,66,.38)'], rim: '#ffcf8a',
  glows: [[531, 420, 90], [1177, 320, 60], [1332, 456, 60], [1673, 320, 80], [1776, 460, 100], [2058, 690, 120]],
  npcs: [
    { who: 'cuthbert', x: 1500, y: 846, s: .88, h: 335, when: () => F().ch3 && !F().guard && !F().ch5, pose: () => ({}) },
    { who: 'goose', x: 1500, y: 850, s: 1.0, h: 120, bw: 220, bh: 200, base: 24, when: () => F().goosecorner && !F().ch5 && F().guard },
    { who: 'holm', x: 1240, y: 838, s: .84, h: 370, when: () => F().ending, pose: () => ({ nopen: 1 }) },
    { who: 'maddock', x: 700, y: 846, s: .9, h: 350, when: () => F().ending, pose: () => ({ coat: 1 }) }
  ],
  props: [
    { im: 'market_nored.webp', at: [1060, 690], when: () => F().wool && !F().woolback },
    { im: 'market_clockgoing.webp', at: [890, 260], when: () => F().clockback },
    { im: 'market_nostar.webp', at: [1760, 400], when: () => F().ch5 && !F().starback }
  ],
  signs: [['city', 1190, 150, 210, 155]],
  spots: [
    ['cuthbert', 'Small Cuthbert', 1420, 480, 165, 370, [1360, 880], () => F().ch3 && !F().guard && !F().ch5],
    ['mgoose', 'the Admiral', 1430, 720, 150, 130, [1360, 880], () => F().goosecorner && !F().ch5],
    ['huddle', 'someone under a blanket', 105, 690, 165, 130, [320, 870]],
    ['lodge', 'lodgings sign', 1615, 500, 160, 110, [1700, 850]],
    ['heap', 'rubbish', 1545, 670, 220, 120, [1600, 860]],
    ['cat', 'Evidence', 1330, 270, 190, 120, [1400, 850]],
    ['wool', 'basket of wool', 1078, 715, 92, 78, [1150, 850]],
    ['pel', 'Aunt Pel', 915, 490, 180, 300, [1160, 850]],
    ['quibb', 'Mrs Quibb', 645, 428, 215, 160, [760, 850]],
    ['bell', 'bell', 795, 575, 70, 50, [800, 850]],
    ['notices', 'notices', 595, 640, 310, 100, [740, 850]],
    ['clock', 'clock', 912, 278, 100, 100, [960, 850]],
    ['washing', 'washing', 1010, 350, 95, 115, [1070, 860]],
    ['fryer', 'fryer', 1978, 545, 130, 85, [2060, 860]],
    ['buns', 'buns', 1742, 565, 155, 55, [1810, 860]],
    ['tull', 'Bosko Tull', 1830, 440, 160, 170, [1910, 860]],
    ['asterisk', 'small print', 1808, 645, 150, 50, [1870, 860]],
    ['stairs', 'stairs up', 215, 330, 265, 395, [380, 815]],
    ['edge', 'way to the Edge', 2115, 270, 200, 460, [2170, 810]],
    ['city', 'way to the Second Cistern', 1030, 190, 500, 510, [1290, 840]]
  ]
};

export { room_market };
