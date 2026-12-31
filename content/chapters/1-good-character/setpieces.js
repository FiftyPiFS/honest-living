/* The parts of chapter one that move things about. The scenes call these with "run NAME". */
import { move } from '../../../src/engine/move.js';
import { sfx } from '../../../src/engine/sound.js';
import { overlay } from '../../../src/engine/speech.js';
import { actor, cat2, crab } from '../../../src/engine/state.js';

const pieces = {
  // the cat gets the wool and the crab gets the bun
  'crab-takes-bun': () => {
    crab.show = 1;
    crab.bun = 1;
    crab.x = 1456;
    crab.y = 822;
  },
  'cat-chases-crab': async () => {
    cat2.show = 1;
    cat2.x = 60;
    cat2.y = 880;
    cat2.has = 'wool';
    move(cat2, 1000, 420);
    await move(crab, 1200, 110, 900);
    sfx('meow');
    cat2.has = '';
  },
  'crab-escapes': async () => {
    move(cat2, -160, 640);
    await move(crab, -120, 430);
    cat2.show = crab.show = 0;
  },
  // Lamp Seven
  'raise-pole': () => {
    actor.pole = 1;
  },
  'lower-pole': () => {
    actor.pole = 0;
  },
  'end-card': () =>
    overlay(
      `<div class="end"><h2>To be continued yesterday</h2><p>Tobin has his first honest job, starting on a day that has been abolished. By morning the whole undercity will owe a day's rent it never got to earn.</p><p>Somebody will have to go and fetch tomorrow back.</p></div>`,
      'On to chapter two',
    ),
};

export { pieces };
