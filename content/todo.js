/* The to-do page at the back of the ledger. Each entry can be asked for hints, one at a time, vaguest first. */
import { HAUL, outstanding } from './chapters/5-the-last-bell/script.js';
import { G, has } from '../src/engine/state.js';
import { TODO } from '../src/script/tables.js';

function setupTodo() {
const t = (id, ch, when, what, ...h) => TODO.push([id, ch, () => when(G.f), what, ...h]), at = r => G.room === r, any = (...r) => r.includes(G.room), owed = i => G.led.some(l => l[0] === i && !l[1]);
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
// two
t('form', 2, f => !f.form, "Find out how you un-cancel a day.", "Mrs Quibb knows all the forms.");
t('scarf', 2, f => f.form && !f.scarf, "See Aunt Pel before I go.");
t('go2', 2, f => f.scarf && any('market', 'edge'), "Get to the old Edge-fall.", "There's a pipe path at the Edge, past the notice, on the far right.");
t('train', 2, f => at('falls') && !f.back, "Stop the ice train.", "It's a request stop. The signal has to show RED.", "The red glass has gone. Mr Marl gives you a souvenir if you let him do his tour.", "Put the red glass in the signal, light the pole at Mr Marl's stove, then light the signal.");
t('ox', 2, f => at('summit') && !f.fed, "Get Dorothy off the line.", "Ulla says she only moves for dinner. That means the gong AND something in the trough.");
t('beat', 2, f => at('summit') && !f.propped, "Get the gong beater.", "It's holding the stove shut. Something else will have to do that instead: stiff, and not wood.", "Things freeze solid the moment they come out of the water here.", "Take the line from the crate, tie it to the pole, and fish in the hole. Then use the fish on the stove.");
t('hay', 2, f => at('summit') && !f.troughful, "Put something in the trough.", "The hay's frozen solid. It wants a saw.", "Ulla will lend her saw if I do her sum. Look at the Number Seven to count the blocks on a truck.", "Seven blocks, three trucks, four hundredweight each: eighty-four. Then saw the hay and put it in the trough.");
t('brake', 2, f => at('train') && !f.thaw, "Free the brake.", "Salt melts ice. That barrel's full of brine.", "Ask Miss Rime if there's anything to carry it in.", "Use the mug on the barrel, then the brine on the brake.");
t('brake2', 2, f => at('train') && f.thaw, "Use the brake!");
t('harb', 2, f => at('harbour') && !f.sail, "Find out why nobody can sail.", "There's a notice board by the harbour office.", "Look at the DATE on that order. Then talk to the harbourmaster about it.");
t('harb2', 2, f => at('harbour') && f.sail, "Up the gangplank, berth four.");
t('whale', 2, f => at('ship') && !f.scrubbed, "Get the ship moving.", "Look over the gap in the rail.", "She's got an itch. The Captain's holding a brush, but he'll only let go if somebody's honest with him about what's down there.", "The brush is too short. Tie it to the pole.");
t('dame', 2, f => at('rock') && !f.letters2, "Give Dame Ferrant her letters.");
t('warm', 2, f => any('rock', 'dome') && f.asked && !f.warm, "Warm up Dame Ferrant's hands.", "Aunt Pel gave me something for whoever's cold.");
t('ink', 2, f => any('rock', 'dome') && f.asked && !f.inkok, "Thaw the ink.", "It wants something warm to sit on it.", "Somebody on this island likes sitting on things. She's got four legs.");
t('dome', 2, f => any('rock', 'dome') && f.asked && !f.domeopen, "Get into the Observatory.", "The door's a block of ice. A flame would do it.", "There's a lantern on the front of the ship. Light the pole at that.");
t('orr', 2, f => any('rock', 'dome') && f.domeopen && !f.orrery, "Set the great orrery.", "Read the plate on the orrery. It wants three things: where I am, how the moon looks, and where the sun's lodging.", "The almanacs say where the sun lodges in each month. It's Niveus. For the moon, look at the sky outside.", "ISLE: Cantle. MOON: Thin. HOUSE: Hare. Tap a dial to turn it.");
t('sign2', 2, f => any('rock', 'dome') && f.warm && f.inkok && f.orrery && !f.signed, "Get the form signed!", "Talk to Dame Ferrant.");
t('home', 2, f => any('rock', 'dome') && f.signed, "Back to the ship, and home.");
t('sluice', 2, f => at('falls') && f.back, "Make the city notice today.", "I've got a key.", "Use the key on the sluice wheel.");
// three
t('q3', 3, f => !f.badge, "Find out where a signed day goes.", "Mrs Quibb.");
t('up', 3, f => f.badge && !f.climbed, "Go up the stairs. All two hundred and twelve.", "On the left of Sump Street.");
t('crew', 3, f => f.climbed && !(f.freed && f.fenin), "Get the family together: Gran, Uncle Maddock and Auntie Fen.", "Gran and Uncle Maddock are in the Clink. You need the tram for that.", "Auntie Fen's on the terraces, pretending not to be.");
t('tram', 3, f => f.climbed && !f.tram, "Get the tram running.", "It hasn't got a driver. Ask at the tram stop.", "The man who was asleep at the Edge-fall used to drive it. The water's woken him up.", "He needs his bell back from the pawnshop. He's got the ticket.");
t('shop3', 3, f => f.sallowknow && !f.guard, "Get Mother Sallow to open up.", "She wants somebody very large on the door.", "Small Cuthbert's on Sump Street. He can't leave his corner unless somebody scarier minds it.", "The scariest thing in the undercity is a goose. Ask Mr Dennick. There aren't any rules today, so he can SING.");
t('gran', 3, f => f.put && !f.thimbled, "Put Gran's thimble back in her pocket.", "She'll notice unless she's distracted.", "She can't help laughing at the one about the Bishop. Get Uncle Maddock to tell it, then use the thimble on her straight after.");
t('gran0', 3, f => f.v_clink && !f.put, "Talk Gran into it.");
t('form12', 3, f => f.v_clink && !f.form12, "Get them out of the Clink. Properly.", "Look at the board behind Mr Grice.", "Nobody's served any days today, because there isn't one. Tell Mr Grice.");
t('sig12', 3, f => f.form12 && !f.freed && !has('signedrelease'), "Get Form Twelve signed by somebody respectable.", "Mr Grice would believe Aunt Pel.", "She won't sign for Uncle Maddock until he's done with being a thief. He misses his coat.", "Borrow the coat from Mother Sallow, give it to him, and ask what's the matter. Then take what he gives you to Aunt Pel.");
t('rel', 3, f => has('signedrelease'), "Give Mr Grice the signed form.", "Gran has to agree to come first.");
t('fen', 3, f => f.metfen && !f.fenin, "Get Auntie Fen out of the hat business.", "She's stuck making a hat for Lady Pettibone, who's lost her parrot.", "Harbourmaster Keel has a parrot. Remember the notice board: one lost, one found.", "Ask Lady Pettibone what he says. Then try it on the parrot, at the harbour.", "Give the parrot to Lady Pettibone, then talk to Auntie Fen.");
t('meet', 3, f => f.freed && f.fenin, "Everybody's waiting at home.", "The Second Cistern.");
// four
t('door', 4, f => !f.inside, "Get into the Office of Days.", "The doorman lets in staff and inspectors. Tap a member of the family, then tap what they should deal with. Pick 'Talk to' and tap one of them for advice.", "Uncle Maddock could be an inspector, if he had the right hat. Auntie Fen owns a hat shop.", "Fen on the hat shop. Hat on Maddock. Maddock on the doorman.");
t('numb', 4, f => f.inside && !f.served, "Get served.", "Take a number. Then look at which number they're on.", "Somebody who can climb could change that board. Use Fen on it.");
t('dock', 4, f => f.served && !has('vaultslip') && !f.vkeyed, "Get a vault slip from Miss Pym.", "She wants the docket stamped by Weather. Mr Vane wants to see something with today's weather actually on it.", "What have I been carrying all day, that's been snowed on, and dripped on, and sat near a waterfall?", "Show Mr Vane the signed order. Then take the stamped docket to Miss Pym.");
t('vkey', 4, f => has('vaultslip') && !f.vkeyed && !has('guardkey'), "Get the vault key.", "It's in the Evidence Room. They can't send a person to Evidence.", "They can only send evidence. I've GOT Evidence.", "Use Evidence on the tubes. Tube three.");
t('vlt', 4, f => (has('guardkey') || f.vkeyed) && !f.vaulted, "Open the vault.", "The key's half of it. Gran does the other half by ear, so it needs to be quiet.", "Ask Miss Pym or Mr Vane when they last went home.", "Key on the vault, send the clerks home, then Gran on the vault.");
t('cage', 4, f => f.vaulted && !f.caged, "Open the cage.", "Read the plate on it. Nothing turning, nothing ringing, nothing weighing, and no moon.", "The order matters. Everything's driven by the big gold wheel, so stop that first.", "Fen up the ladder. Gran on the chimes. Maddock on the weight. Then turn the moon dial to DARK, and try the cage.");
t('pen', 4, f => f.holmin && !f.penpicked, "Get the pen.", "Mr Holm keeps it behind his ear. One of us is very good at that sort of thing.", "Use Gran on Mr Holm.");
t('write', 4, f => f.penpicked, "Write the day in.", "Use the pen on the book.");
// five
t('haul', 5, f => HAUL.some(has), "Put back what the family 'picked up'.", "Look at each thing properly. The description says something about whose it is.", "Clock hands: Sump Street. Trumpet: somebody at the harbour who's gone very quiet. Sparkly thing: somebody who keeps patting her head. Keys: the Clink. Wooden star: it's a footnote.");
t('bell', 5, f => !f.muffled && !f.holmdone && !f.holmrun, "Stop Mr Holm ringing the last bell early.", "The way up is through the Office of Days, on the terraces.", "You can't stop a bell. You could make it quieter, with something big and soft.", "Ask Aunt Pel. Then put it on the bell.");
t('drill', 5, f => f.holmrun && !f.jammed, "Stop the drill.", "It's under Lamp Seven. Somebody lives on top of the way in. Ask nicely.", "There's a hopper that says GRIT ONLY. What's the toughest thing on Sump Street?", "Mr Tull gives you a bag of buns when he gets his asterisk back. Put them in the hopper.");
t('gau', 5, f => f.jammed && !f.crabout, "Look at that gauge.", "Tap it. Then look a bit harder.", "He's lived in worse, and he likes a fresh bun.");
t('led5', 5, f => f.holmdone && outstanding().filter(l => l[0] !== 'goose').length > 0, "Clear the ledger. Every line.", "The front half of this book says what's still owed, and who to.", "The gap in the log: show Harbourmaster Keel the order. The key and the pen: the Captain at berth four will take them to Cantle Rock. The pole: Mrs Quibb. The cosy comes off the bell when it's time, and goes back to Aunt Pel.");
t('ring', 5, f => f.holmdone && !outstanding().filter(l => l[0] !== 'goose').length, "Ring the last bell.", "Properly, this time.");
}

export { setupTodo };
