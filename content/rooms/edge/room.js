/* The Edge */
import { Cast } from '../../../src/art/cast.js';
import { overlay } from '../../../src/engine/covers.js';
import { HULL, X, Y, flock, lane, seen, skiff } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { draw, glow, lookAt, pose, scaleAt, sprite, tile } from '../../../src/engine/paint.js';
import { F, G, T, actor, anim, img, litA, view } from '../../../src/engine/state.js';

function far(dt) {
  flock(lane(34, 300), 330 + Math.sin(T * 0.3) * 30, 7, 0.8, '#5a3f70');
  flock(lane(-22, 1500), 440, 5, 0.55, '#7a5486');
  skiff(lane(7, 900), 470, 0.34, 1, 0.6, HULL[1]);
  skiff(lane(11, 400), 420, 0.46, 1, 0.72, HULL[2]);
  skiff(lane(5, 1500), 540, 0.26, 1, 0.5, HULL[1], 0);
  skiff(lane(9, 2100), 500, 0.3, 1, 0.55, HULL[0]);
  {
    const x = lane(6, 700, 3400),
      y = 560 + Math.sin(T * 0.3) * 8;
    if (seen(x)) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.translate(X(x), Y(y));
      ctx.scale(view.s * 0.13, view.s * 0.13);
      Cast.whale(ctx, { t: T, happy: 1 });
      ctx.restore();
    }
  }
  airship();
  ctx.globalAlpha = 0.5;
  tile(img['cloud_c.webp'], 470, T * 11);
  ctx.globalAlpha = 1;
  skiff(lane(24, 1300, 3600), 640, 1.25, 1, 0.96, HULL[0], 2);
}

function airship() {
  const x = ((T * 9) % 2300) - 100,
    y = 505 + Math.sin(T * 0.5) * 5;
  ctx.save();
  ctx.translate((x - view.x) * view.s, y * view.s - view.y);
  ctx.scale(view.s * 0.62, view.s * 0.62);
  ctx.fillStyle = '#5a406e';
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.quadraticCurveTo(-52, 26, -20, 28);
  ctx.lineTo(34, 28);
  ctx.quadraticCurveTo(58, 22, 74, -6);
  ctx.lineTo(-52, -4);
  ctx.fill();
  ctx.fillStyle = '#e8a08c';
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.quadraticCurveTo(-52, -44, -8, -92);
  ctx.quadraticCurveTo(12, -50, -6, -10);
  ctx.moveTo(40, -10);
  ctx.quadraticCurveTo(-2, -46, 32, -104);
  ctx.quadraticCurveTo(62, -50, 40, -10);
  ctx.fill();
  ctx.strokeStyle = '#4a3462';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(-8, -98);
  ctx.moveTo(40, 0);
  ctx.lineTo(34, -112);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  for (const q of [-34, -14, 6, 26]) ctx.fillRect(q, 6, 7, 6);
  ctx.fillStyle = 'rgba(140,220,255,.75)';
  ctx.fillRect(-22, 28, 40, 5);
  ctx.restore();
}
const motes = Array.from({ length: 46 }, (_, i) => ({
  a: i * 2.4,
  r: 20 + ((i * 37) % 150),
  v: 0.2 + (i % 7) * 0.06,
  p: i * 1.7,
  y: (i * 53) % 420,
}));
// a truck on the incline, stopping for the call lamp. anim.truck is how far up the slope it still is; null is not there
const TRUCK = [560, 420],
  RAIL = [520, 60];
const bit = (name, x, y) => {
  const i = img[name];
  if (i?.naturalWidth)
    ctx.drawImage(i, (x - view.x) * view.s, y * view.s - view.y, i.naturalWidth * view.s, i.naturalHeight * view.s);
};
function incline() {
  if (anim.truck !== null) {
    const x = anim.truck,
      y = -anim.truck * 0.27;
    bit('edge_truck.webp', TRUCK[0] + x, TRUCK[1] + y);
    sprite(Cast.rime, pose('rime', 0.3, {}), 752 + x, 652 + y, 0.66, { bw: 380, shadow: false });
    bit('edge_rail.webp', ...RAIL); // everything that stands in front of it
  }
  if (!G.f.glassup || G.f.back) return;
  ctx.save();
  ctx.translate((992 - view.x) * view.s, 458 * view.s - view.y);
  ctx.scale(view.s, view.s);
  Cast.oval(ctx, 0, 0, 17, 17, anim.red ? '#ff5a48' : '#8c2a28', 4);
  Cast.oval(ctx, -5, -6, 4, 3, '#ffb0a0', 0);
  ctx.restore();
  if (anim.red) glow(992, 458, 300, 'rgba(255,50,40,.75)', 0.75 + 0.06 * Math.sin(T * 12));
}
function behind() {
  draw(img['edge_near_off.webp']);
  draw(img['edge_near_on.webp'], litA);
  if (litA) glow(1310, 325, 330, 'rgba(255,190,90,.6)', litA * (0.5 + 0.05 * Math.sin(T * 11)));
  incline();
}
function front() {
  if (!G.f.crab) {
    ctx.save();
    const R = 26;
    ctx.beginPath();
    ctx.ellipse((1456 - view.x) * view.s, 767 * view.s - view.y, R * view.s, (R + 1) * view.s, 0, 0, 7);
    ctx.clip();
    sprite(Cast.crab, pose('', 0.4, { look: lookAt(1456, 700) }), 1456, 795 + Math.sin(T * 1.5) * 3, 0.42, {
      shadow: false,
      base: 60,
    });
    ctx.restore();
  }
  if (G.f.woolfloor)
    sprite(
      c => {
        c.translate(0, -28);
        Cast.Items.wool(c);
      },
      {},
      1130,
      905,
      0.85,
      { sh: 34 },
    );
}
// sparks round the lamp
function air() {
  if (!litA) return;
  for (const m of motes) {
    const y = 760 - ((m.y + T * 16 * m.v * 3) % 430),
      x = 1310 + Math.cos(m.a + T * m.v) * m.r * 0.8,
      a = litA * (0.35 + 0.65 * Math.abs(Math.sin(T * 1.8 + m.p))) * Math.sin(((760 - y) / 430) * Math.PI);
    ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = m.a % 3 < 1 ? '#fff6d8' : '#ffd988';
    ctx.beginPath();
    ctx.arc((x - view.x) * view.s, y * view.s - view.y, 2.4 * view.s, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
// from his fists up to the lamp
function pole() {
  const k = scaleAt(actor.y);
  ctx.save();
  ctx.translate(-view.x * view.s, -view.y);
  ctx.scale(view.s, view.s);
  const P = [
    [actor.x + 40 * k, actor.y - 62 * k],
    [actor.x + 62 * k, actor.y - 190 * k],
    [1304, 352],
  ];
  Cast.line(ctx, P, 13);
  Cast.line(ctx, P, 7, '#9a6a3a');
  if (!G.f.lit) {
    ctx.translate(1304, 346);
    const f = Math.sin(T * 17) * 3;
    Cast.blob(
      ctx,
      [
        [-9, 4],
        [f, -34],
        [9, 2],
        [5, 12],
        [-5, 12],
      ],
      '#ff9b2e',
      5,
    );
  }
  ctx.restore();
}
// Lamp Seven, once it is lit, shines on whoever is near it
const lamp = () => litA > 0.02 && { x: 1310, a: litA, rim: '#ffd48a', tint: 'rgba(255,200,120,.16)' };

const room_edge = {
  name: 'The Edge',
  w: 2100,
  bg: 'edge.webp',
  fg: 'edge_fg.webp',
  near: ['edge_near_off.webp', 'edge_near_on.webp'],
  y0: 815,
  y1: 1000,
  x0: 110,
  x1: 1960,
  tint: ['rgba(255,150,130,.10)', 'rgba(44,26,92,.42)'],
  rim: '#ff9f86',
  glows: [],
  npcs: [{ who: 'nobby', x: 250, y: 852, s: 0.86, h: 360, when: () => F().ch5 && !F().ending, pose: () => ({}) }],
  pieces: {
    notice: () =>
      overlay(
        `<div class="bill"><h3>By proclamation of the Astronomer Royal</h3><h2>The Day of Filius is cancelled</h2><p>For the better alignment of the heavens, tomorrow shall not take place.</p><p>All rents, debts and leases falling due the day after shall be due <b>tomorrow</b>, which is now the day after.</p><p>Persons of the lower levels unable to pay shall vacate the lower levels.</p><p class="seal">Office of Days, Solgram<br>By order, C. Holm, Deputy Registrar</p></div>`,
        'Put it down',
      ),
  },
  signs: [
    ['exit', 5, 350, 185, 150],
    ['pipepath', 1930, 590, 170, 75],
  ],
  spots: [
    ['nobby', 'the resident', 175, 520, 150, 340, [420, 880], () => F().ch5 && !F().ending],
    ['valve', 'valve box', 1375, 640, 150, 190, [1500, 880]],
    ['woolfloor', 'ball of wool', 1090, 850, 90, 80, [1080, 890], () => F().woolfloor],
    ['lamp', 'Lamp Seven', 1240, 230, 140, 590, [1235, 860]],
    ['pipepath', 'path to the Edge-fall', 1935, 640, 165, 230, [1950, 870]],
    ['notice', 'notice', 1735, 425, 195, 235, [1790, 850]],
    ['hole', 'chalk mark', 1600, 495, 130, 190, [1660, 850]],
    ['bench', 'bench', 350, 640, 245, 150, [480, 850]],
    ['crates', 'crates', 130, 605, 170, 200, [320, 860]],
    ['calllamp', 'call lamp', 950, 415, 145, 365, [930, 850]],
    ['gap', 'gap in the railing', 740, 615, 210, 110, [830, 850]],
    ['exit', 'way back', 0, 380, 120, 470, [130, 870]],
    ['incline', 'ice incline', 1100, 560, 140, 170, [1130, 850]],
    ['isles', 'isles', 600, 300, 660, 330, [900, 850]],
  ],
  squalor: {
    rats: [806, 60, 1900],
    flies: [
      [1985, 742],
      [640, 786],
    ],
    drips: [
      [560, 250, 880],
      [1150, 262, 915],
      [1700, 250, 862],
    ],
    huddle: [],
  },
  far,
  extra: ['cloud_c.webp', 'edge_truck.webp', 'edge_rail.webp'],
  still: airship,
  behind,
  front,
  air,
  pole,
  lamp,
};

export { room_edge };
