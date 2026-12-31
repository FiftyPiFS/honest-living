/* The to-do page at the back of the ledger. Each entry can be asked for hints, one at a time, vaguest first. */
import { G, has } from '../src/engine/state.js';
import { TODO } from '../src/script/tables.js';

function setupTodo() {
const t = (id, ch, when, what, ...h) => TODO.push([id, ch, () => when(G.f), what, ...h]), at = r => G.room === r, any = (...r) => r.includes(G.room);
// one
t('job', 1, f => !f.applied, "Get a job. An honest one.", "The Lamp Office is hiring.", "Talk to Mrs Quibb in the hatch on Sump Street.");
t('addr', 1, f => f.applied && !f.job && !has('signedslip'), "Get a neighbour to sign for my address.", "I live in the Second Cistern, through the big arch in the middle of Sump Street.", "Mrs Abbot could sign, but there's a goose on her step.");
t('goose', 1, f => f.applied && !f.goosesleep && f.v_cistern, "Do something about the goose.", "It's Mr Dennick's goose. Ask him what's wrong with her.", "He's banned from singing. Read what the notice says about humming, and ask Mrs Quibb about it.", "Humming WITH INTENT is forbidden. Ask Mrs Quibb about the other kind, then tell Mr Dennick.");
t('sign', 1, f => f.goosesleep && !f.slipsigned, "Get Mrs Abbot to sign, now it's quiet.", "Tap her door.");
t('slip2', 1, () => has('signedslip'), "Take the signed slip back to Mrs Quibb.");
t('lamp', 1, f => f.job && !f.lit, "Light Lamp Seven, out at the Edge.", "It needs a wick, a flame, and gas. There's something living in the gas valve.", "The Edge is through the arch on the far right of Sump Street.");
t('skim', 1, f => f.job && !f.tull, "Mr Tull won't let me near his fire.", "He's lost his skimmer. Look up.", "Evidence has it. She'll only swap it for something she likes better.", "Cats like wool. Aunt Pel lends things, if you ask.", "Borrow wool from Aunt Pel, use it on Evidence, and take the skimmer to Mr Tull.");
t('crab', 1, f => f.job && !f.crab, "Get the crab out of Seven's valve.", "He wants somewhere better to live.", "Something round, hollow and roomy. Mr Tull gives you one when he gets his skimmer back.", "Use the bun on the valve box.");
t('wick', 1, f => f.job && !f.wick, "Find the wick for the pole.", "Uncle Maddock pawned it. The pawnshop's at the far end of the Second Cistern.", "Mother Sallow wants to know which ring is real. Somebody I know only ever steals things worth stealing.", "Evidence turns up in the pawnshop once she's finished at the Edge. Sort the crab out first, then use Evidence on the rings: just tap her and choose Use or Talk.");
t('wick2', 1, f => f.wick && !f.wicked, "Put the wick on the pole.", "Tap the wick, then tap the pole.");
t('flame', 1, f => f.wicked && !f.lit && !has('litpole'), "Light the pole.", "Mr Tull's fryer, once he's happy.");
t('wool', 1, f => f.lit && !f.woolback, "Take Aunt Pel's wool back.", "It's on the ground at the Edge if I haven't picked it up.");
t('ref', 1, f => f.woolback && !f.ref, "Ask Aunt Pel for a reference.");
t('fin1', 1, f => f.ref, "Take the reference and the pole to Mrs Quibb.");
}

export { setupTodo };
