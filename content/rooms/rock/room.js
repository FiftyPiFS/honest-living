/* Cantle Rock */
import { Cast } from '../../../src/art/cast.js';
import { HULL, X, Y, distant, flock, lane, rnd, skiff } from '../../../src/engine/distance.js';
import { ctx } from '../../../src/engine/dom.js';
import { tile } from '../../../src/engine/paint.js';
import { G, T, anim, img, view } from '../../../src/engine/state.js';

let shooting = null,
  star = 4; // shooting stars

function far(dt) {
  ctx.globalAlpha = 0.55;
  tile(img['cloud_c.webp'], 430, T * 9);
  ctx.globalAlpha = 1;
  skiff(lane(8, 700), 470, 0.3, 1, 0.6, HULL[1]);
  skiff(lane(-6, 300), 505, 0.22, -1, 0.5, HULL[2]);
  flock(lane(46, 900), 130 + Math.sin(T * 0.4) * 40, 7, 0.9, '#cfdcff');
  flock(lane(-30, 0), 380, 4, 0.6, '#a9bdf0');
  if (T > star) {
    star = T + rnd(3, 8);
    shooting = { x: rnd(350, 1300), y: rnd(20, 200), t: T };
  }
  if (shooting && T - shooting.t < 0.8) {
    const k = (T - shooting.t) / 0.8;
    ctx.strokeStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3.4 * view.s;
    ctx.globalAlpha = Math.sin(k * Math.PI);
    ctx.beginPath();
    ctx.moveTo(X(shooting.x + k * 330), Y(shooting.y + k * 120));
    ctx.lineTo(X(shooting.x + k * 330 - 90), Y(shooting.y + k * 120 - 33));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function fill() {
  for (let i = 0; i < 7; i++)
    distant.push({
      gull: 1,
      x: rnd(180, 1900),
      y: rnd(845, 975),
      dir: Math.random() < 0.5 ? 1 : -1,
      phase: 0,
      rest: rnd(0, 4),
      goal: rnd(180, 1900),
    });
}

const room_rock = {
  name: 'Cantle Rock',
  w: 2100,
  bg: 'rock.webp',
  mid: 'rock_mid.webp',
  fg: 'rock_fg.webp',
  y0: 835,
  y1: 990,
  x0: 150,
  x1: 1940,
  tint: ['rgba(220,225,255,.12)', 'rgba(30,26,100,.36)'],
  rim: '#dfe6ff',
  tune: 'rock',
  snow: 0.4,
  npcs: [
    {
      who: 'dame',
      x: 1200,
      y: 676,
      s: 0.74,
      clip: [1040, 440, 320, 238],
      shadow: false,
      pose: () => ({ warm: G.f.warm, quill: anim.quill }),
    },
    { fn: 'cat', x: 960, y: 862, s: 0.74, pose: () => ({ has: '', sit: anim.sit, blink: anim.sit ? 1 : undefined }) },
  ],
  props: [
    { im: 'rock_dooropen.webp', at: [1500, 460], when: () => G.f.domeopen },
    { im: 'rock_noink.webp', at: [1240, 620], when: () => G.f.ink && !G.f.signed },
  ],
  after: () => {
    if (!anim.sit) return;
    ctx.save();
    ctx.translate((962 - view.x) * view.s, 846 * view.s - view.y);
    ctx.scale(view.s * 0.5, view.s * 0.5);
    Cast.Items.inkice(ctx);
    ctx.restore();
  }, // the ink she is hatching
  glows: [
    [288, 505, 90],
    [1360, 520, 100],
    [1500, 640, 110],
    [1862, 640, 110],
  ],
  spots: [
    ['blamp', "ship's lantern", 240, 440, 95, 130, [300, 870]],
    ['dame', 'Dame Isolde Ferrant', 1110, 450, 180, 215, [1390, 890]],
    ['inkwell', 'inkwell', 1250, 630, 80, 75, [1300, 880]],
    ['chart', 'star chart', 1080, 690, 150, 120, [1150, 880]],
    ['globe', 'globe', 1020, 570, 80, 100, [1060, 880]],
    ['rcat', 'Evidence', 860, 720, 190, 150, [960, 920]],
    ['tally', 'tally stone', 375, 490, 200, 310, [500, 880]],
    ['moon', 'moon', 655, 220, 125, 135, [800, 880]],
    ['sentry', 'sentry box', 862, 370, 112, 230, [910, 880]],
    ['bigscope', 'telescope', 580, 440, 320, 360, [760, 880]],
    ['rsign', 'sign', 1490, 630, 190, 110, [1560, 880]],
    ['dome', 'observatory', 1420, 20, 660, 760, [1700, 880]],
    ['packet', 'way back to the ship', 0, 240, 340, 590, [230, 880]],
    ['rsky', 'sky', 340, 0, 1080, 430, [900, 880]],
  ],
  far,
  fill,
  extra: ['cloud_c.webp'],
};

export { room_rock };
