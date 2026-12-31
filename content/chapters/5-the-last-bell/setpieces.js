/* The parts of chapter five that move things about. The scenes call these with "run NAME", and ask the checks with "is NAME". */
import { overlay } from '../../../src/engine/covers.js';
import { toTitle } from '../../../src/engine/menu.js';
import { move } from '../../../src/engine/move.js';
import { sfx } from '../../../src/engine/sound.js';
import { say } from '../../../src/engine/speech.js';
import { G, actor, anim, crab, has, tween } from '../../../src/engine/state.js';
import { LEDGER } from '../../items.js';
import { holmDown, holmUp } from '../../rooms/belfry/room.js';

const HAUL = ['hands', 'trumpet', 'tiara', 'jailkeys', 'asterisk']; // what the family "picked up"
const outstanding = () => G.led.filter(l => !l[1] && LEDGER[l[0]] && l[0] !== 'goose'); // the goose gives herself back, at the end
const pieces = {
  'facing-the-family': () => {
    actor.x = 1240;
  },
  // under Lamp Seven
  'buns-roll-in': async () => {
    for (let i = 0; i < 5; i++) {
      anim.buns = [0];
      await tween(
        v => {
          anim.buns = [v];
        },
        0,
        1,
        420,
        q => q,
      );
      sfx('step');
    }
    anim.buns = [];
  },
  'crab-moves-out': async () => {
    crab.show = 1;
    crab.bun = 1;
    crab.x = 1721;
    crab.y = 601;
    sfx('snip');
    const down = tween(
      v => {
        crab.x = 1721 + 40 * v;
        crab.y = 601 + 319 * v * v - 60 * Math.sin(v * Math.PI);
      },
      0,
      1,
      750,
      q => q,
    )
      .then(() => {
        sfx('step');
        return move(crab, 2160, 170, 930);
      })
      .then(() => (crab.show = 0));
    await Promise.all([down, tween(v => (anim.needle = v), 0, 1, 2600)]);
    G.f.needle = 1;
  },
  // the last bell
  'holm-arrives': holmUp,
  'holm-goes-down': holmDown,
  'bell-swings': () => {
    anim.ring = 1;
  },
  'bell-still': () => {
    anim.ring = 0;
  },
  'what-is-owed': async () => {
    await say('tobin', "Not yet. I've still got things in the ledger.");
    await say(
      'tobin',
      outstanding()
        .slice(0, 3)
        .map(l => `'${LEDGER[l[0]][0]}, owed to ${LEDGER[l[0]][1]}.'`)
        .join(' '),
    );
  },
  credits: async () => {
    const n = G.led.length;
    await overlay(
      `<div class="end"><h2>An Honest Living</h2><p>The rent fell due the day after tomorrow, as it was always meant to. Most of it got paid. Lady Pettibone came down two hundred and twelve steps to see where she'd been living, and has been told she may visit again if she brings a mop.</p><p>The Edge-fall runs every Gratia now. Mr Marl has had to order more glasses. The Number Four tram stops on the viaduct. It isn't on the timetable.</p><p>Tobin Latch kept Lamp Seven for a great many years, and never missed a night.</p><p><b>${n} things borrowed. ${n} returned.</b></p></div>`,
      'Back to the start',
    );
    toTitle();
  },
};
const checks = { owing: () => outstanding().length > 0, 'carrying-the-haul': () => HAUL.some(has) };

export { checks, pieces };
