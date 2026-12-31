/* Chapter five: The Last Bell. */
import { chapter as before } from '../4-the-putting-back-job/chapter.js';
import { checks, pieces } from './setpieces.js';
import { paid } from '../../../src/engine/bag.js';
import { G, anim, ledger } from '../../../src/engine/state.js';

const chapter = {
  number: 5,
  folder: '5-the-last-bell',
  card: ['Chapter five', 'The Last Bell'],
  scenes: ['belfry', 'cistern', 'clink', 'drill', 'edge', 'falls', 'harbour', 'hock', 'market', 'shared', 'terraces'],
  // what is true by the time this chapter begins, so that it can also be started from the title screen
  start() {
    before.start();
    Object.assign(G.f, {
      inside: 1,
      hatted: 1,
      inspector: 1,
      served: 1,
      ticketed: 1,
      docketed: 1,
      tubeseen: 1,
      keyed: 1,
      vkeyed: 1,
      quiet: 1,
      vaulted: 1,
      geared: 0,
      chimed: 1,
      caged: 1,
      holmin: 1,
      holmwhy: 1,
      penpicked: 1,
      wrote: 1,
      moon: 3,
      ch5: 1,
    });
    ledger({ quill: 0 });
    paid('tophat');
    paid('guardkey');
    G.inv = ['pole', 'order', 'key', 'badge', 'quill'];
    anim.speed = 1;
  },
  at: ['terraces', 900, 890],
  checks,
  pieces,
};

export { chapter };
