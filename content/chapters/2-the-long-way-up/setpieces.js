/* The parts of chapter two that move things about. The scenes call these with "run NAME". */
import { sfx } from '../../../src/engine/sound.js';
import { anim, wait } from '../../../src/engine/state.js';

const pieces = {
  'full-speed': () => { anim.speed = 1; },
  // Cold Halt
  'ox-stands': () => { anim.ox = 1; },
  'ox-lies-down': () => { anim.ox = 0; },
  sawing: async () => { for (let i = 0; i < 4; i++) { sfx('scrub'); await wait(360); } }
};

export { pieces };
