/* Chapter four: The Putting-Back Job. */
import { G, ledger } from '../../../src/engine/state.js';
import { chapter as before } from '../3-the-family-business/chapter.js';
import { checks, pieces } from './setpieces.js';

const chapter = {
  number: 4,
  folder: '4-the-putting-back-job',
  card: ['Chapter four', 'The Putting-Back Job'],
  scenes: ['cistern', 'clink', 'clocks', 'edge', 'falls', 'hall', 'harbour', 'hock', 'market', 'shared', 'terraces'],
  // what is true by the time this chapter begins, so that it can also be started from the title screen
  start() {
    before.start();
    Object.assign(G.f, {
      badge: 1,
      climbed: 1,
      tram: 1,
      guard: 1,
      goosecorner: 1,
      dsing: 1,
      coat: 1,
      coatback: 1,
      spoonok: 1,
      form12: 1,
      put: 1,
      thimbled: 1,
      granin: 1,
      fenin: 1,
      metfen: 1,
      ladyhappy: 1,
      gotparrot: 1,
      parrotseen: 1,
      phrase: 1,
      freed: 1,
      boardseen: 1,
      ch4: 1,
    });
    ledger({ trambell: 1, coat: 1, spoon: 1, thimble: 1, parrot: 1, goose: 0 });
    G.inv = ['pole', 'order', 'key', 'badge', 'gran', 'maddock', 'fen', 'evidence'];
  },
  at: ['terraces', 700, 890],
  checks,
  pieces,
};

export { chapter };
