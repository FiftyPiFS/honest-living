/* The High Observatory */
import { calm, ctx } from '../../../src/engine/dom.js';
import { piece } from '../../../src/engine/paint.js';
import { F, G, T, img, view } from '../../../src/engine/state.js';

const room_dome = {
  name: 'The High Observatory',
  w: 2100,
  bg: 'dome.webp',
  y0: 830,
  y1: 1000,
  x0: 120,
  x1: 1960,
  tint: ['rgba(200,205,255,.12)', 'rgba(28,24,84,.42)'],
  rim: '#ffd890',
  tune: 'rock',
  glows: [
    [1050, 490, 260],
    [470, 505, 80],
    [1850, 530, 80],
  ],
  npcs: [{ who: 'hobday', x: 520, y: 872, s: 0.9, flip: true }],
  extra: [
    'dome_still.webp',
    'dome_flag.webp',
    'dome_planet0.webp',
    'dome_planet1.webp',
    'dome_planet2.webp',
    'dome_planet3.webp',
  ],
  after: () => {
    orrery();
    dials();
  },
  spots: [
    ['hobday', 'butler', 385, 480, 190, 395, [300, 890]],
    ['heads', 'portraits', 505, 310, 800, 125, [860, 870]],
    ['dial1', 'dial marked ISLE', 590, 620, 160, 190, [668, 880]],
    ['dial2', 'dial marked MOON', 970, 640, 160, 190, [1050, 890]],
    ['dial3', 'dial marked HOUSE', 1352, 620, 160, 190, [1432, 880]],
    ['orrery', 'orrery', 740, 290, 620, 330, [1180, 870]],
    ['hearth', 'fireplace', 725, 610, 210, 180, [830, 870]],
    ['sofa', 'sofa', 1165, 645, 215, 170, [1260, 870]],
    ['board', 'blackboard', 1610, 400, 190, 130, [1710, 880]],
    ['bust', 'bust', 1970, 530, 110, 345, [1930, 890]],
    ['dbooks', 'almanacs', 215, 470, 300, 300, [420, 870]],
    ['dscope', 'great telescope', 1390, 60, 380, 720, [1650, 880]],
    ['ddesk', 'desk', 1810, 610, 190, 170, [1840, 870]],
    ['dout', 'way out', 20, 500, 160, 300, [170, 870]],
  ],
};

const DIAL = [
    ['SOLGRAM', 'CANTLE', 'ROPEWIND', 'HIGH REACH'],
    ['FULL', 'HALF', 'NEW', 'THIN'],
    ['WHALE', 'KEY', 'HARE', 'CROWN'],
  ],
  RIGHT = [1, 3, 2];
const dset = i => G.f['dial' + i] || 0;
function dials() {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `${26 * view.s}px "Chelsea Market",serif`;
  [
    [668, 660],
    [1050, 676],
    [1432, 660],
  ].forEach(([x, y], i) => {
    const t = DIAL[i][dset(i)],
      w = ctx.measureText(t).width / view.s + 26,
      X = (x - view.x) * view.s,
      Y = y * view.s - view.y;
    ctx.fillStyle = 'rgba(26,15,30,.88)';
    ctx.fillRect(X - (w / 2) * view.s, Y - 26 * view.s, w * view.s, 36 * view.s);
    ctx.fillStyle = F().orrery ? '#bff5a0' : '#ffdf9a';
    ctx.fillText(t, X, Y);
  });
  ctx.restore();
}

/* The great orrery. The rings, planets and camera are where tools/backgrounds/rooms.py puts them, so each planet runs along its own ring. */
const RINGS = [
    [1, 0.25, 0.1, 0],
    [1.55, -0.2, 0.22, 0.4],
    [2.15, 0.16, -0.2, 1],
    [2.7, -0.1, 0.12, 2],
  ],
  SUN = [0, 3, 2.75],
  EYE = [0, -11.5, 3],
  PITCH = Math.atan2(-0.65, 14.5),
  LENS = (31 / 36) * 2100;
const seen = (x, y, z) => {
  const dy = y - EYE[1],
    dz = z - EYE[2],
    deep = dy * Math.cos(PITCH) + dz * Math.sin(PITCH),
    up = dz * Math.cos(PITCH) - dy * Math.sin(PITCH);
  return [1050 + (x / deep) * LENS, 540 - (up / deep) * LENS, deep];
};
function planet([r, a, b, c], turned) {
  // the tilts are about x, then y, then z
  const q = r * 2.3 + 3.6 + turned,
    x = r * Math.cos(q),
    y = r * Math.sin(q),
    y1 = y * Math.cos(a),
    z1 = y * Math.sin(a),
    x2 = x * Math.cos(b) + z1 * Math.sin(b),
    z2 = z1 * Math.cos(b) - x * Math.sin(b);
  return seen(SUN[0] + x2 * Math.cos(c) - y1 * Math.sin(c), SUN[1] + x2 * Math.sin(c) + y1 * Math.cos(c), SUN[2] + z2);
}
let turned = 0,
  speed = 0,
  risen = 0,
  was = 1,
  last = 0;
function orrery() {
  const dt = Math.min(0.05, T - last);
  last = T;
  if (!F().orrery) {
    turned = speed = risen = was = 0;
    return;
  }
  if (was) speed = risen = 1; // it was already going when he came in
  speed = Math.min(1, speed + dt / 2.5);
  if (speed === 1) risen = Math.min(1, risen + dt / 1.2);
  turned += dt * speed * (calm ? 0.06 : 0.3);
  piece('dome_still.webp', [560, 300]);
  const sun = seen(...SUN),
    s = view.s,
    X = x => (x - view.x) * s,
    Y = y => y * s - view.y;
  RINGS.map((ring, i) => [i, planet(ring, (turned * 1.9) / ring[0]), planet(ring, 0)])
    .sort((a, b) => b[1][2] - a[1][2])
    .forEach(([i, now, then]) => {
      const im = img[`dome_planet${i}.webp`];
      if (!im?.naturalWidth) return;
      const k = ((96 * then[2]) / now[2]) * s;
      ctx.save();
      if (now[2] > sun[2]) {
        ctx.beginPath();
        ctx.rect(X(500), Y(200), 1100 * s, 700 * s);
        ctx.arc(X(sun[0]), Y(sun[1]), 53 * s, 0, 7);
        ctx.clip('evenodd');
      } // behind the sun
      ctx.translate(X(now[0]), Y(now[1]));
      ctx.rotate(Math.atan2(sun[1] - now[1], sun[0] - now[0]) - Math.atan2(sun[1] - then[1], sun[0] - then[0]));
      ctx.drawImage(im, -k / 2, -k / 2, k, k);
      ctx.restore(); // the bright side always faces the sun
    });
  if (risen) {
    const floor = 826;
    ctx.save();
    ctx.beginPath();
    ctx.rect(X(1060), Y(400), 300 * s, (floor - 400) * s);
    ctx.clip();
    piece('dome_flag.webp', [1080, 480 + (1 - risen) ** 2 * 330]);
    ctx.restore();
  } // up out of the floor
}

export { DIAL, RIGHT, dset, room_dome };
