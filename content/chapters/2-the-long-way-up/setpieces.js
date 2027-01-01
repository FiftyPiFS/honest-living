/* The parts of chapter two that move things about. The scenes call these with "run NAME". */
import { overlay } from '../../../src/engine/covers.js';
import { move } from '../../../src/engine/move.js';
import { sfx } from '../../../src/engine/sound.js';
import { say } from '../../../src/engine/speech.js';
import { G, actor, anim, tween, wait } from '../../../src/engine/state.js';
import { DIAL, RIGHT, dset } from '../../rooms/dome/room.js';

const pieces = {
  // the ice incline and the ship
  'red-light': () => {
    anim.red = 1;
  },
  'truck-stops': async () => {
    await tween(
      v => (anim.truck = v),
      1000,
      0,
      3800,
      q => 1 - (1 - q) ** 3,
    );
  },
  'truck-gone': () => {
    anim.truck = null;
  },
  'going-down': () => {
    anim.speed = -1;
  },
  'short-brake': () => tween(v => (anim.speed = v), anim.speed, 0, 1800),
  'long-brake': () => tween(v => (anim.speed = v), 1, 0, 3600),
  'full-speed': () => {
    anim.speed = 1;
  },
  'cat-sits': () => tween(v => (anim.sit = v), 0, 1, 400),
  'cat-gets-up': () => tween(v => (anim.sit = v), 1, 0, 400),
  'scrub-whale': async () => {
    actor.x = 1010;
    actor.tool = 'longbrush';
    actor.reach = 1;
    for (let i = 0; i < 6; i++) {
      sfx('scrub');
      await wait(330);
    }
    actor.reach = 0;
    actor.tool = '';
  },
  'whale-smiles': () => {
    anim.happy = 1;
  },
  'whale-pushes': () => {
    tween(v => (anim.speed = v), 1, 9, 2600);
  },
  // the Cold Store
  'ox-stands': () => {
    anim.ox = 1;
  },
  'ox-lies-down': () => {
    anim.ox = 0;
  },
  sawing: async () => {
    actor.tool = 'icesaw';
    for (let i = 0; i < 5; i++) {
      sfx('scrub');
      await wait(360);
    }
    actor.tool = '';
  },
  'land-fish': () => tween(v => (anim.landed = v), 0, 1, 700),
  'freeze-fish': () => {
    anim.landed = 2;
  },
  // the Observatory
  'quill-up': () => {
    anim.quill = 1;
  },
  'quill-down': () => {
    anim.quill = 0;
  },
  'read-dial': n => say('tobin', `It's pointing at ${DIAL[n - 1][dset(n - 1)]}. If I use it, it'll go round one.`),
  'turn-dial': async n => {
    G.f['dial' + (n - 1)] = (dset(n - 1) + 1) % 4;
    sfx('snip');
    await wait(350);
  },
  'what-she-needs': () =>
    say(
      'dame',
      `Nearly. But ${[!G.f.warm && 'my hands are still perished', !G.f.inkok && "the ink's still a paperweight", !G.f.orrery && "nobody's set the orrery"].filter(Boolean).join(', and ')}.`,
    ),
  // the Edge-fall comes back on
  'to-the-wheel': () => {
    actor.x = 1800;
  },
  'water-falls': () => tween(v => (anim.water = v), 0, 1, 3200),
  'back-away': () => {
    move(actor, 1240, 420, 880);
  },
  'umbrella-up': () => {
    tween(v => (anim.umb = v), 0, 1, 700);
  },
  meanwhile: () =>
    overlay(
      `<div class="end"><h2>Meanwhile, today</h2><p>The Edge-fall ran, on a day that officially wasn't there. All of Solgram heard it.</p><p>Tobin has a signed order, a borrowed key, and until the last bell to write one day into the most closely guarded book in the city.</p><p>It's time to visit his gran.</p></div>`,
      'On to chapter three',
    ),
};
const checks = { 'sky-set': () => [0, 1, 2].every(i => dset(i) === RIGHT[i]) };

export { checks, pieces };
