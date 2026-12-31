/* Sump Street */
import { Cast, INK } from '../../../src/art/cast.js';
import { X, Y, crowdsFar, lane, pick, puff, rnd, small, windows } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { glow, lookAt, pose, sprite } from '../../../src/engine/paint.js';
import { F, G, T, view } from '../../../src/engine/state.js';

const boat = { L: { ...Cast.look('oldboy', 1), prop: null }, s: 0.28, v: 0, dir: 1, x: 0, haze: 'rgba(44,88,92,.3)' };

function far(dt) {
  windows(
    [
      [1115, 256, 24, 26],
      [1171, 256, 24, 26],
      [1364, 262, 24, 26],
      [1171, 385, 24, 28],
      [1414, 395, 24, 28],
      [1234, 498, 22, 26],
      [1394, 510, 22, 26],
      [1464, 510, 22, 26],
      [1510, 490, 20, 26],
    ],
    'rgba(16,30,36,.88)',
  );
  puff(1130, 235, '#9fc4bc', 4, 70, 0.8);
  puff(1420, 340, '#9fc4bc', 4, 60, 0.7);
  crowdsFar(dt);
  const b = lane(26, 0, 1500) + 900;
  if (b > 960 && b < 1620) {
    ctx.save();
    ctx.fillStyle = '#4a2f22';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4 * view.s;
    ctx.beginPath();
    ctx.moveTo(X(b - 62), Y(652));
    ctx.lineTo(X(b + 66), Y(652));
    ctx.lineTo(X(b + 50), Y(668));
    ctx.lineTo(X(b - 50), Y(668));
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,220,210,.35)';
    ctx.lineWidth = 2 * view.s;
    for (let i = 0; i < 3; i++) {
      const k = (T * 0.5 + i / 3) % 1;
      ctx.globalAlpha = 1 - k;
      ctx.beginPath();
      ctx.ellipse(X(b - 50 - k * 46), Y(670), (18 + 50 * k) * view.s, (2 + 5 * k) * view.s, 0, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
    boat.x = b - 18;
    small(boat, 654);
    ctx.save();
    ctx.lineCap = 'round';
    for (const [q, c] of [
      [7, INK],
      [3, '#a87a4c'],
    ]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = q * view.s;
      ctx.beginPath();
      ctx.moveTo(X(b + 6), Y(560));
      ctx.lineTo(X(b - 40 + Math.sin(T) * 10), Y(690));
      ctx.stroke();
    }
    ctx.restore();
    glow(b + 48, 636, 46, 'rgba(255,180,90,.9)', 0.7);
  }
}

function fill(add) {
  add(15, i => ({
    L: Cast.look(pick(['matron', 'matron', 'oldboy', 'urchin', 'ragpicker', 'tough', 'lookout', 'parent']), 1),
    x: rnd(1030, 1530),
    y: [566, 448, 319][i % 3],
    s: 0.245,
    v: i % 5 === 0 ? 0 : rnd(16, 34),
    a: 1015,
    b: 1548,
    haze: 'rgba(44,98,102,.42)',
  }));
}

// the street lamps burn a little redder than most
const LAMPS = [
  [531, 420, 90],
  [1177, 320, 60],
  [1332, 456, 60],
  [1673, 320, 80],
  [1776, 460, 100],
  [2058, 690, 120],
];
function behind() {
  for (const [x, y, r] of LAMPS)
    glow(x, y, r, 'rgba(255,150,60,.55)', 0.28 + 0.1 * Math.sin(T * 9 + x) * Math.sin(T * 5.3 + y));
}
// the stallholders, and Evidence on her ledge
function middle() {
  sprite(Cast.quibb, pose('quibb', 1.3, { look: lookAt(752, 500) }), 752, 596, 0.8, {
    clip: [664, 446, 178, 152],
    shadow: false,
    rim: -1,
  });
  sprite(Cast.tull, pose('tull', 2.2, { look: lookAt(1925, 550), skim: G.f.tull }), 1912, 612, 0.84, {
    clip: [1780, 400, 260, 214],
    shadow: false,
  });
  if (!(G.f.skim && G.f.crab))
    sprite(Cast.cat, pose('', 0.7, { has: G.f.skim ? 'wool' : 'skimmer', walk: 0 }), 1412, 367, 0.72, {
      shadow: false,
      base: 90,
    });
  sprite(Cast.pel, pose('pel', 1.9, { look: lookAt(1012, 540) }), 1012, 806, 0.84, { sh: 96, base: 30 });
  // fryer steam
  for (let i = 0; i < 6; i++) {
    const q = (T * 0.33 + i / 6) % 1;
    ctx.globalAlpha = 0.13 * Math.sin(q * Math.PI);
    ctx.fillStyle = '#ffe9d0';
    ctx.beginPath();
    ctx.arc(
      (2037 + Math.sin(q * 5 + i) * 18 - view.x) * view.s,
      (560 - q * 170) * view.s - view.y,
      (14 + q * 44) * view.s,
      0,
      7,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

const room_market = {
  name: 'Sump Street',
  w: 2400,
  bg: 'market.webp',
  mid: 'market_mid.webp',
  fg: 'market_fg.webp',
  y0: 790,
  y1: 1005,
  x0: 250,
  x1: 2190,
  tint: ['rgba(255,196,130,.10)', 'rgba(38,20,66,.38)'],
  rim: '#ffcf8a',
  glows: [],
  npcs: [
    {
      who: 'cuthbert',
      x: 1500,
      y: 846,
      s: 0.88,
      h: 335,
      when: () => F().ch3 && !F().guard && !F().ch5,
      pose: () => ({}),
    },
    {
      who: 'goose',
      x: 1500,
      y: 850,
      s: 1.0,
      h: 120,
      bw: 220,
      bh: 200,
      base: 24,
      when: () => F().goosecorner && !F().ch5 && F().guard,
    },
    { who: 'holm', x: 1240, y: 838, s: 0.84, h: 370, when: () => F().ending, pose: () => ({ nopen: 1 }) },
    { who: 'maddock', x: 700, y: 846, s: 0.9, h: 350, when: () => F().ending, pose: () => ({ coat: 1 }) },
  ],
  props: [
    { im: 'market_nored.webp', at: [1060, 690], when: () => F().wool && !F().woolback },
    { im: 'market_clockgoing.webp', at: [890, 260], when: () => F().clockback },
    { im: 'market_nostar.webp', at: [1760, 400], when: () => F().ch5 && !F().starback },
  ],
  signs: [['city', 1190, 150, 210, 155]],
  spots: [
    ['cuthbert', 'Small Cuthbert', 1420, 480, 165, 370, [1360, 880], () => F().ch3 && !F().guard && !F().ch5],
    ['mgoose', 'the Admiral', 1430, 720, 150, 130, [1360, 880], () => F().goosecorner && !F().ch5],
    ['huddle', 'someone under a blanket', 105, 690, 165, 130, [320, 870]],
    ['lodge', 'lodgings sign', 1615, 500, 160, 110, [1700, 850]],
    ['heap', 'rubbish', 1545, 670, 220, 120, [1600, 860], () => !F().wet],
    ['cat', 'Evidence', 1330, 270, 190, 120, [1400, 850], () => !(F().skim && F().crab)],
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
    ['city', 'way to the Second Cistern', 1030, 190, 500, 510, [1290, 840]],
  ],
  squalor: {
    rats: [796, 130, 2280],
    flies: [
      [1655, 690],
      [458, 752],
      [2300, 742],
    ],
    drips: [
      [340, 70, 850],
      [1010, 74, 905],
      [1560, 72, 838],
      [2010, 74, 930],
    ],
    huddle: [[172, 818, 0.8, 0]],
  },
  far,
  fill,
  behind,
  middle,
};

export { room_market };
