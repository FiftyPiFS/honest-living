/* Chapter three: The Family Business. */
import { G, anim, ledger } from '../../../src/engine/state.js';
import { chapter as before } from '../2-the-long-way-up/chapter.js';
import { checks, pieces } from './setpieces.js';

const chapter = {
  number: 3,
  folder: '3-the-family-business',
  card: ['Chapter three', 'The Family Business'],
  scenes: ['cistern', 'clink', 'edge', 'falls', 'harbour', 'hock', 'market', 'shared', 'terraces'],
  // what is true by the time this chapter begins, so that it can also be started from the title screen
  start() {
    before.start();
    Object.assign(G.f, {
      applied: 1,
      slipsigned: 1,
      goosesleep: 1,
      wicked: 1,
      wick: 1,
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
      seenfalls: 1,
      done: 1,
      form: 1,
      scarf: 1,
      metmarl: 1,
      glass: 1,
      sail: 1,
      order: 1,
      metkeel: 1,
      signed: 1,
      back: 1,
      wet: 1,
      done2: 1,
      ch3: 1,
    });
    ledger({
      slip: 1,
      wick: 1,
      pole: 1,
      wool: 1,
      skimmer: 1,
      fire: 1,
      pole2: 0,
      glass: 1,
      line: 1,
      beater: 1,
      icesaw: 1,
      letters: 1,
      mug: 1,
      gap: 0,
      brush: 1,
      flame2: 1,
      ink: 1,
      key: 0,
    });
    G.inv = ['pole', 'order', 'key'];
    anim.water = anim.umb = 1;
  },
  at: ['market', 960, 870],
  checks,
  pieces,
};

export { chapter };
