/* Solgram Harbour */
import { Cast } from '../../../src/art/cast.js';
import { X, Y, flock, lane, puff, rnd, seen, skiff } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { glow, tile } from '../../../src/engine/paint.js';
import { F, G, T, img, view } from '../../../src/engine/state.js';

let flash = null,
  flashT = 3; // lightning

function far(dt) {
  // everybody making for the gap between the lights
  if (T > flashT) {
    flashT = T + rnd(4, 9);
    flash = { t: T, x: rnd(560, 1620), s: Math.random() * 99 };
  }
  const ft = flash ? T - flash.t : 9;
  if (ft < 0.5) {
    const a = ft < 0.08 || (ft > 0.16 && ft < 0.24) ? 0.95 : 0.3 * (1 - ft * 2);
    glow(flash.x, 300, 330, 'rgba(214,214,255,.8)', a * 0.6);
    if (a > 0.4) {
      ctx.strokeStyle = '#f3efff';
      ctx.lineWidth = 3 * view.s;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let bx = flash.x;
      ctx.moveTo(X(bx), Y(250));
      for (let i = 1; i < 8; i++) {
        bx += Math.sin(flash.s * i * 7.7) * 24;
        ctx.lineTo(X(bx), Y(250 + i * 23));
      }
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 0.55;
  tile(img['cloud_c.webp'], 455, T * 7);
  ctx.globalAlpha = 1;
  for (const [x, y, o] of [
    [856, 233, 0],
    [1362, 231, 2.2],
  ]) {
    const a = T * 0.55 + o,
      w = Math.cos(a),
      f = Math.max(0, Math.sin(a)),
      L = 760 * Math.abs(w) + 40;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(X(x), 0, X(x + Math.sign(w) * L), 0);
    g.addColorStop(0, 'rgba(255,236,180,.26)');
    g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(X(x), Y(y - 5));
    ctx.lineTo(X(x + Math.sign(w) * L), Y(y - 34));
    ctx.lineTo(X(x + Math.sign(w) * L), Y(y + 26));
    ctx.lineTo(X(x), Y(y + 5));
    ctx.fill();
    ctx.restore();
    glow(x, y, 34 + 62 * f ** 6, 'rgba(255,236,186,.8)', 0.34 + 0.22 * f);
  }
  const out = G.f.sail;
  for (let i = 0; i < 6; i++) {
    let k = (T * 0.014 * (1 + (i % 3) * 0.25) + i / 6) % 1;
    const go = out && i % 2;
    if (go) k = 1 - k;
    const e = k * k,
      sd = i % 2 ? 1 : -1;
    ctx.globalAlpha = 1;
    skiff(
      1104 + sd * (24 + 210 * e) + Math.sin(i * 4) * 20,
      498 + 74 * e + Math.sin(T * 0.9 + i) * 3,
      0.13 + 0.5 * e,
      go ? sd : -sd,
      Math.min(1, 0.45 + k) * Math.min(1, (1 - k) * 8, k * 12),
      [
        ['#7a4a3c', '#f4e2bc', '#4d3024'],
        ['#4a5a80', '#fff0d8', '#33405e'],
        ['#6f3a48', '#f0cfa8', '#472430'],
      ][i % 3],
      i % 3,
    );
  }
  flock(lane(38, 400), 300 + Math.sin(T * 0.3) * 26, 7, 0.8, '#fdf6ec');
  flock(lane(-26, 1700), 420, 5, 0.6, '#efe2e4');
  for (const [x, y] of [
    [180, 60],
    [330, 130],
    [620, 285],
    [700, 330],
    [1540, 300],
    [1600, 250],
  ])
    puff(x, y, '#e9dfe6', 4, 70, 0.8);
}

function nearby() {
  // working boats inside the bowl, in front of the moored ships and behind the quay
  for (const [v, o, y, s] of [
    [20, 300, 652, 0.92],
    [-15, 1500, 622, 0.66],
  ]) {
    const x = lane(v, o, 2700);
    if (!seen(x, 120)) continue;
    const by = y + Math.sin(T * 1.1 + o) * 3;
    puff(x - Math.sign(v) * 12 * s, by - 80 * s, '#f2ecf0', 6, 110, 1.3 * s);
    ctx.save();
    ctx.translate(X(x), Y(by));
    ctx.scale(view.s * s * Math.sign(v), view.s * s);
    Cast.tug(ctx, T);
    ctx.restore();
  }
  for (let i = 0; i < 3; i++) {
    const x = lane(i % 2 ? -92 : 78, i * 830, 2900),
      y = 430 + i * 60 + Math.sin(T * 0.8 + i * 2) * 46;
    if (!seen(x)) continue;
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.scale(view.s * 2.3, view.s * 2.3);
    ctx.strokeStyle = '#3f3a52';
    ctx.lineWidth = 6;
    Cast.bird(ctx, T * 0.8 + i);
    ctx.strokeStyle = '#fbf7f2';
    Cast.bird(ctx, T * 0.8 + i);
    ctx.restore();
  }
}

const room_harbour = {
  name: 'Solgram Harbour',
  w: 2100,
  bg: 'harbour.webp',
  mid: 'harbour_mid.webp',
  over: 'harbour_near.webp',
  fg: 'harbour_fg.webp',
  y0: 822,
  y1: 990,
  x0: 120,
  x1: 1960,
  tint: ['rgba(255,224,190,.12)', 'rgba(52,40,100,.32)'],
  rim: '#ffe2b4',
  tune: 'market',
  npcs: [
    { who: 'keel', x: 690, y: 842, s: 0.86, bw: 420, bh: 520, pose: () => ({ notrumpet: F().ch5 && !F().trumpback }) },
    { fn: 'cat', x: 1192, y: 628, s: 0.66, pose: () => ({ has: '' }) },
    {
      who: 'parrot',
      x: 342,
      y: 648,
      s: 0.8,
      h: 110,
      bw: 200,
      bh: 180,
      base: 20,
      shadow: false,
      when: () => F().ch3 && !F().gotparrot,
      pose: () => ({}),
    },
  ],
  glows: [
    [346, 600, 150],
    [1452, 455, 70],
  ],
  signs: [['htram', 36, 668, 208, 94, () => F().ch3]],
  props: [{ im: 'harbour_tram.webp', when: () => F().ch3 }],
  spots: [
    ['parrot', 'parrot', 275, 535, 135, 125, [380, 870], () => F().ch3 && !F().gotparrot],
    ['htram', 'tram to the terraces', 0, 720, 170, 150, [180, 880], () => F().ch3],
    ['keel', 'Bett Keel', 620, 460, 150, 385, [860, 870]],
    ['hcat', 'Evidence', 1110, 520, 180, 100, [1190, 870]],
    ['plank', 'gangplank', 1720, 440, 330, 360, [1700, 860]],
    ['berth', 'berth sign', 1570, 550, 150, 260, [1620, 870]],
    ['hboard', 'notice board', 45, 520, 185, 200, [200, 870]],
    ['cone', 'storm cones', 440, 50, 230, 280, [560, 870]],
    ['light1', 'lighthouse', 825, 190, 70, 290, [900, 860]],
    ['light2', 'lighthouse', 1325, 190, 75, 290, [1300, 860]],
    ['hrig', 'deep-rig', 1270, 480, 330, 150, [1400, 860]],
    ['goods', 'crates', 1100, 630, 270, 180, [1230, 870]],
    ['hoffice', 'harbour office', 0, 360, 540, 450, [380, 870]],
    ['hcity', 'city', 0, 0, 800, 360, [700, 860]],
    ['hcity2', 'city', 1400, 180, 300, 260, [1450, 860]],
    ['bay', 'harbour mouth', 860, 180, 480, 460, [1080, 860]],
  ],
  far,
  nearby,
  extra: ['cloud_c.webp'],
};

export { room_harbour };
