/* Chapter two: The Long Way Up. */
import { G, ledger } from '../../../src/engine/state.js';
import { checks, pieces } from './setpieces.js';

const chapter = {
  number: 2,
  folder: '2-the-long-way-up',
  card: ['Chapter two', 'The Long Way Up'],
  scenes: [
    'cistern',
    'coldstore',
    'dome',
    'edge',
    'falls',
    'harbour',
    'hock',
    'market',
    'rock',
    'shared',
    'ship',
    'truck',
  ],
  // what is true by the time this chapter begins, so that it can also be started from the title screen
  start() {
    Object.assign(G.f, {
      job: 1,
      lit: 1,
      crab: 1,
      skim: 1,
      tull: 1,
      read: 1,
      wool: 1,
      metpel: 1,
      woolback: 1,
      ref: 1,
      seen: 1,
      done: 1,
      ch2: 1,
      woolfloor: 0,
    });
    ledger({ slip: 1, wick: 1, pole: 1, wool: 1, skimmer: 1, fire: 1 });
    G.inv = [];
  },
  checks,
  pieces,
};

export { chapter };
