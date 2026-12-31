/* The parts of chapter four that move things about. The scenes call these with "run NAME", and ask the checks with "is NAME". */
import { overlay } from '../../../src/engine/covers.js';
import { npc } from '../../../src/engine/move.js';
import { sfx } from '../../../src/engine/sound.js';
import { say } from '../../../src/engine/speech.js';
import { G, anim, tween, wait } from '../../../src/engine/state.js';
import { MOON, mset } from '../../rooms/clocks/room.js';

async function climb(room, from, to, ms) {
  const fen = npc(room, 'fen');
  Object.assign(fen, { climb: 1, walk: 1, flip: false, shadow: false });
  await tween(
    v => {
      fen.y = from + (to - from) * v;
      fen.phase = v * Math.abs(to - from) * 0.06;
    },
    0,
    1,
    ms,
    q => q,
  );
  const down = to > from;
  Object.assign(fen, { climb: down ? 0 : 1, walk: 0, shadow: down ? undefined : false });
}
const stillMoving = () =>
  [
    !G.f.geared && "something's still turning",
    !G.f.chimed && 'something could still ring',
    !G.f.lifted && "that weight's still hanging",
    mset() !== 3 && "there's still a moon",
  ].filter(Boolean);
const pieces = {
  // Auntie Fen goes up things
  'fen-up-to-board': () => climb('hall', 880, 670, 1100),
  'fen-down-from-board': () => climb('hall', 670, 880, 800),
  'fen-up-to-wheel': () => climb('clocks', 880, 430, 1800),
  'fen-down-from-wheel': () => climb('clocks', 430, 880, 1200),
  // the Works
  'cage-opens': async () => {
    for (let n = 1; n <= 6; n++) {
      anim.cage = n;
      await wait(170);
    }
  },
  'clock-stops': () => {
    anim.speed = 0.01;
  },
  'clock-starts': () => {
    anim.speed = 1;
  },
  'read-moon': () => say('tobin', `The moon dial. It says ${MOON[mset()]}. There's a little handle.`),
  'turn-moon': async () => {
    G.f.moon = (mset() + 1) % 4;
    sfx('snip');
    await wait(200);
  },
  'moon-springs-back': async () => {
    G.f.moon = 1;
    sfx('snip');
    await wait(600);
    G.f.moon = 0;
  },
  'what-still-moves': async () => {
    await say('tobin', "It won't budge. 'Nothing turns, nothing rings, nothing weighs, and no moon to see by.'");
    await say('tobin', `And ${stillMoving().join(', and ')}.`);
  },
  'holm-appears': () => {
    npc('clocks', 'holm').x = 2080;
  },
  'back-by-midnight': () =>
    overlay(
      `<div class="end"><h2>Everything back by midnight</h2><p>The Day of Filius is in the book, in ink, with a hair in it. That makes everything done on it a crime again.</p><p>Tobin has a family with full pockets, a man running up a tower, and a ledger.</p><p>It's a good job he kept a ledger.</p></div>`,
      'On to chapter five',
    ),
};
const checks = { moonless: () => mset() === 3, 'still-and-dark': () => !stillMoving().length };

export { checks, pieces };
