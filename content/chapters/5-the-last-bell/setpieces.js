/* The parts of chapter five that move things about. The scenes call these with "run NAME", and ask the checks with "is NAME". */
import { LEDGER } from '../../items.js';
import { toTitle } from '../../../src/engine/game.js';
import { move, npc, tween } from '../../../src/engine/move.js';
import { sfx } from '../../../src/engine/sound.js';
import { overlay, say } from '../../../src/engine/speech.js';
import { G, actor, anim, crab, has, wait } from '../../../src/engine/state.js';

const HAUL = ['hands', 'trumpet', 'tiara', 'jailkeys', 'asterisk']; // what the family "picked up"
const outstanding = () => G.led.filter(l => !l[1] && LEDGER[l[0]] && l[0] !== 'goose'); // the goose gives herself back, at the end
const pieces = {
  'facing-the-family': () => { actor.x = 1240; },
  // under Lamp Seven
  'buns-roll-in': async () => { for (let i = 0; i < 5; i++) { sfx('step'); await wait(260); } },
  'crab-moves-out': async () => { crab.show = 1; crab.bun = 1; crab.x = 1721; crab.y = 800; sfx('snip'); move(crab, 1980, 170, 930).then(() => crab.show = 0); await tween(v => anim.needle = v, 0, 1, 2600); G.f.needle = 1; },
  // the last bell
  'holm-arrives': () => { npc('belfry', 'holm').x = 330; },
  'bell-swings': () => { anim.ring = 1; },
  'bell-still': () => { anim.ring = 0; },
  'what-is-owed': async () => { await say('tobin', "Not yet. I've still got things in the ledger."); await say('tobin', outstanding().slice(0, 3).map(l => `'${LEDGER[l[0]][0]}, owed to ${LEDGER[l[0]][1]}.'`).join(' ')); },
  credits: async () => { const n = G.led.length; await overlay(`<div class="end"><h2>An Honest Living</h2><p>The rent fell due the day after tomorrow, as it was always meant to. Most of it got paid. Lady Pettibone came down two hundred and twelve steps to see where she'd been living, and has been told she may visit again if she brings a mop.</p><p>The Edge-fall runs every Gratia now. Mr Marl has had to order more glasses. The Number Four tram stops on the viaduct. It isn't on the timetable.</p><p>Tobin Latch kept Lamp Seven for a great many years, and never missed a night.</p><p><b>${n} things borrowed. ${n} returned.</b></p></div>`, 'Back to the start'); toTitle(); }
};
const checks = { owing: () => outstanding().length > 0, 'carrying-the-haul': () => HAUL.some(has) };

export { checks, pieces };
