/* Chapter two, the longer road: Cold Halt, with an ox on the line, and the inside of the Observatory. */
import { dameTalk, signScene } from './script.js';
import { DIAL, RIGHT, dset } from '../../rooms/dome/room.js';
import { give, take } from '../../../src/engine/bag.js';
import { $fade, enter, tween } from '../../../src/engine/move.js';
import { music, sfx } from '../../../src/engine/sound.js';
import { say, voyage } from '../../../src/engine/speech.js';
import { F, G, actor, anim, has, wait } from '../../../src/engine/state.js';
import { A, C, D, U, menu } from '../../../src/script/dsl.js';
import { ACT, COMBO, USE } from '../../../src/script/tables.js';

// ---- the train stops short
async function signalScene() {
  actor.dir = 1; actor.reach = 1; await wait(700); sfx('whoomp'); anim.red = 1; await wait(900); actor.reach = 0; await say('tobin', "Red as anything. Now what?"); sfx('chug'); await say('marl', "Now you hear THAT."); anim.trainX = 2400; await tween(v => anim.trainX = v, 2400, 700, 4200, q => 1 - (1 - q) ** 3); sfx('hiss'); await wait(300);
  await D(`m: She's stopped! She's actually STOPPED! Somebody's getting ON! Here! At MY waterfall!
    t: Thank you, Mr Marl! I'll be back!
    m: Everybody says that! ...You've got my glass, though, so you might!
    -litpole +pole`);
  await voyage('train'); anim.trainX = null; await enter('train', 420, 880);
  await D(`r: OI. Everything on this train's either ice or crew. Which are you?
    t: I'm a lamp-boy, miss.
    r: Do you melt?
    t: Not so far.
    r: Crew, then. Hanneke Rime, brakes. Sit where you like, as long as it's not on the...`);
  sfx('brake'); await tween(v => anim.speed = v, 1, 0, 1800); sfx('hiss');
  await D(`~500
    t: Was that supposed to happen?
    r: No. That was Cold Halt, top of the pass. We don't stop there. Nobody stops there. There's a hut and a hole.
    r: Hop down and see what's on the line, will you, pet? I'd go, but if I let go of this lever we all go.`);
  await enter('summit', 380, 880);
  await D(`t: It's so cold my eyelashes have stopped working.
    t: And there's something on the line. Something with HAIR.`);
}

const dialLook = i => D(`t: It's pointing at ${DIAL[i][dset(i)]}. If I use it, it'll go round one.`);
async function turn(i) {
  if (F().orrery) return D(`t: It's right. I'm leaving it alone. That's harder than you'd think.`);
  G.f['dial' + i] = (dset(i) + 1) % 4; sfx('snip'); await wait(350);
  if (![0, 1, 2].every(j => dset(j) === RIGHT[j])) return;
  G.f.orrery = 1; sfx('rumble'); music('lit'); await wait(1300);
  await D(`t: It's moving! It's all MOVING!
    ~900
    #bell
    t: The little moon's gone round behind the big one. And the sun's in the Hare. And there's a tiny brass flag come up, and it says...
    t: 'DAY OF FILIUS.'
    d: I HEARD THAT! What does it SAY?
    t: IT SAYS IT'S TODAY, MA'AM!
    d: I KNEW IT! Come out here, young man, and bring me something to sign!`);
}

async function takeBeater() {
  if (F().propped) return D(`t: If I take the fish away the door'll open.`);
  F().beaterseen = 1; return D(`t: If I just borrow that...
    w: STOP! You pull that out, the door opens, the fire goes out, and then WE go out! You want the stick, you put something there instead!
    w: Something stiff! And not wood! We burned all the wood!`);
}
async function ullaTalk() {
  if (F().fed) return menu(() => [["Will you be all right up here?", `w: We have a stove, a fish and an ox. In the capital they have not so much.`], ["Bye, Miss Brill.", `w: Go down! It is warmer! It is ALWAYS warmer!`, 1]]);
  F().metulla = 1;
  return menu(() => [
    ["What is that?", `w: That is Dorothy! She pulls the big blocks!
      t: Why's she on the railway line?
      w: Because the train comes, and the rails get warm! It is the only warm thing for ninety miles, and she has found it! She is not stupid! She is only very large!`],
    ["How do you get her to move?", `w: Nobody gets her to move! She moves for one thing. DINNER. You bang the gong, she comes to the trough!
      t: So can you bang the gong?
      w: With what? The beater is holding the stove shut!
      !gongknow`],
    F().hayseen && !F().sawed && ["Could I borrow a saw, for the hay?", async () => sawTalk()],
    ["Is it always this cold?", `w: This? This is spring! In winter, you say a word, it falls on the floor! In Gratia we sweep them up and find out who was swearing!`],
    ["Bye, Miss Brill.", `w: Keep moving your toes! Count them! It should be always the same number!`, 1]
  ]);
}
async function sawTalk() {
  await D(`w: My saw? Nobody has my saw. ...But I tell you what. I have a problem in numbers.
    w: The Halt must write down the weight of the train, and my cousin who does numbers has gone home with a nose. Each truck has blocks. You go and look how many. There are three trucks the same. Each block is four hundredweight.
    w: You tell me how many hundredweight, I lend you the saw.`); F().sum = 1;
  return menu(() => [
    ["Eighty-four.", async () => { F().sawed = 1; await D(`t: There's seven blocks on a truck. Three sevens is twenty-one. Four twenty-ones is eighty-four.
      w: He did it on his FINGERS! And he has only the ten!
      t: I keep a ledger, miss.
      w: Take the saw! And you bring it BACK, because I know what I have lent, and I know how to find you. It is DOWN.
      +icesaw $icesaw`); return true; }],
    ["Seventy-two.", `w: Hm. That is a train with somebody's blocks missing! Go and count them on the truck again!`, 1],
    ["Ninety-six.", `w: Ha! If we had cut so many, I would be sitting down! Go and count them on the truck!`, 1],
    ["I'll go and count.", `w: Good! It is a boy who CHECKS!`, 1]
  ]);
}
async function gongScene() {
  if (F().fed) return D(`t: She's still on the first course.`);
  actor.reach = 1; await wait(300); sfx('gong'); actor.reach = 0; await wait(900);
  anim.ox = 1; await wait(800);
  if (!F().troughful) {
    F().gonged = 1; await D(`t: She's getting up! She's... there's so MUCH of her!
      ~600
      t: She's looked in the trough.
      ~900
      t: She's looked at ME.
      ~700`); anim.ox = 0; return D(`t: She's gone back to bed.
      w: You ring DINNER, there must BE dinner! Otherwise it is just an insult with a bell!`);
  }
  await D(`t: Dorothy! DINNER!`); await $fade(async () => { G.f.fed = 1; anim.ox = 0; });
  sfx('rumble'); return D(`t: The whole ground's shaking. She's coming. She's coming. She's... oh, she's DAINTY.
    w: The line is clear! In four hundred years nobody has ever cleared the line with MANNERS!
    t: Here's your saw, Miss Brill. And the beater. And the line. I dried it.
    -icesaw =icesaw -beater =beater =line
    w: He brings them BACK! All three! Hanneke! HANNEKE! Where did you FIND this one?
    r: At a WATERFALL!
    t: Can the fish stay? I think it's happy there.
    w: The fish has a job now! It is on the payroll!`);
}
async function leaveHalt() {
  await enter('train', 420, 880); anim.speed = 1; sfx('chug');
  await D(`r: You shifted DOROTHY? Drivers have grown OLD up there.
    t: She only wanted her dinner.
    r: Don't we all, pet. Right. Downhill from here. Four hundred tons of ice, and gravity's got opinions. I'll just touch the brake, and...
    ~500
    r: Ah.
    t: What's 'ah'?
    r: It's froze. It's froze solid, while we were sat there. That's not good. That's the opposite of good, with snow on.
    !brakeseen`);
}

// ---- she won't sign for a day she can't see
async function askSign() { G.f.asked = 1; await D(`t: Would you sign this, please? It's Form Nine-Eleven.
    d: A Nine-Eleven! I designed that form! Nobody's ever... Give me my quill!`); anim.quill = 1; await wait(1100); anim.quill = 0; await D(`d: Bother. I can't hold it still. My hands have been cold since Brumaris. And the ink's gone solid.
    d: AND it says, just here, in my own handwriting, 'The Astronomer Royal shall first satisfy herself what day it is.' I put that in to annoy my predecessor.
    t: How do you do that?
    d: The great orrery. In the dome. It'll want setting, it's been stopped for months, and I can't get IN. The door's a glacier.
    d: So. Warm hands, wet ink, and the heavens in working order. I don't ask much.`); }
async function trySign(push) {
  if (!G.f.letters2 || !G.f.asked) return dameTalk(); const f = G.f; if (f.warm && f.inkok && f.orrery) return signScene();
  const need = [!f.warm && "my hands are still perished", !f.inkok && "the ink's still a paperweight", !f.orrery && "nobody's set the orrery"].filter(Boolean);
  return D(`d: Nearly. But ${need.join(', and ')}.`);
}

// ---- what everything does
function setup2b() {
A({
  stove: { ...{}, look: async () => G.room === 'summit' ? D(F().propped ? `t: The stove. There's a fish holding the door shut. It looks proud.` : `t: A stove, right out in the snow. The latch has gone, so somebody's wedged the door shut with a stick with a ball on the end.
      t: That's not a stick. That's a gong beater.`) : D(`t: Mr Marl's stove. The kettle's on. I don't think it's ever off.`),
    take: async () => G.room === 'summit' ? takeBeater() : D(`t: I'm not taking an old man's stove. I'm not taking ANYone's stove. I'm not taking stoves.`), use: async () => G.room === 'summit' ? takeBeater() : D(`t: I could light my pole at that, if I had it in my hand.`) },
  ulla: { look: `t: Ulla Brill. She cuts the ice. She's got a plait like a ship's rope, and there's frost on it, and I think the frost's scared of her.`, talk: async () => ullaTalk(), use: async () => ullaTalk(), take: `w: Little man. I carry blocks bigger than you to WARM UP.` },
  dorothy: { look: async () => F().fed ? D(`t: She's having her dinner. She's making a noise like a landslide being happy.`) : D(`t: It's an ox. A woolly one. It's about the size of our house, and it's better insulated.
      t: She's lying across both rails, and she's fast asleep.`), talk: async () => F().fed ? D(`t: Good girl, Dorothy.`) : D(`t: Excuse me. EXCUSE ME.
      ~700
      t: She breathed on me. I'm warm now, but at what cost.`), take: `t: Uncle Maddock stole a cow once. It took him home and kept him.`, use: `t: I pushed. I may as well have pushed Solgram.` },
  gong: { look: `t: 'DINNER.' A big brass gong. Somebody polishes it, up here, with nobody to see.`, use: async () => has('beater') ? gongScene() : D(`t: I knocked on it. It went 'tup'.
      w: That is not a dinner noise! That is a noise for a very small biscuit!`), take: `t: It'd be the noisiest getaway in history.` },
  trough: { look: async () => F().troughful ? D(`t: Dinner's ready.`) : D(`t: An empty trough. It's got 'DOROTHY' carved on it, with a heart.`), use: async () => D(`t: It wants filling, not using.`) },
  hay: { look: async () => D(F().hayed ? `t: There's a Tobin-sized bite out of it.` : `t: A bale of hay. It's got wet, and then it's got cold, and now it's basically a building.`), take: async () => F().hayed ? D(`t: She's had enough.`) : D(`t: I can't even get a straw out. It's frozen all the way through.`), use: async () => ACT.hay.take() },
  shole: { look: `t: A hole in the ice with black water in it. There's something down there. It's looking up at me with a lot of interest.`, use: `t: I'm not putting my hand in. I've had a crab.`, take: `t: Uncle Maddock sold a hole once. The man came back for a refund and fell in it.` },
  scrate: { look: `t: A crate, with a fishing line on a reel. 'COMMUNAL. PUT IT BACK.' And no rod. 'Rod burned, Brumaris. Sorry. It was very cold.'`, take: async () => F().lined ? D(`t: Got it.`) : D(`t: Miss? Can I borrow the line?
      w: It is for whoever is hungry! You put it back, you put it back DRY!
      !lined +line $line`), use: async () => ACT.scrate.take() },
  strain: { go: true, look: `t: The Number Seven. She's ticking, the way hot things do when they stop.`, use: async () => F().fed ? leaveHalt() : D(`t: There's no point. We're not going anywhere till she does.`) },
  hutdoor: { look: `t: 'Cold Halt. Altitude 9,411 feet. Population: enough.'`, use: `w: Inside is four men and one blanket! You do not want to know who is winning!` },
  iceface: { look: `t: It goes up like a cathedral. They've cut steps in it, and there's little people all the way up with little saws, going 'zz, zz, zz'.
      t: In the summer it's somebody's lemonade.`, take: `t: They're ahead of me.` },
  blamp: { look: `t: The lantern on the front of the ship. The Captain says it's so he can see where he's going. He keeps his eyes shut, so it's more for everybody else.`, use: `t: That's a flame. I've got a thing for flames. It's a pole.`, take: `t: He'd never find his way home. He'd never find his way to the other end of the ship.` },
  // the Observatory
  dome: { look: async () => F().domeopen ? D(`t: The High Observatory. The door's open, and it's dripping.`) : D(`t: The High Observatory. That telescope's bigger than our house. And the door's one big lump of ice.
      d: It's been frozen shut since Brumaris. I do most of it by squinting.`), use: async () => { if (F().domeopen) return enter('dome', 220, 880); return D(`t: It's frozen solid. It'd take an hour with a hammer, or a minute with a flame.`); }, take: `t: No.` },
  dout: { go: true, look: `t: Back out to the snow.`, use: async () => enter('rock', 1660, 890, -1) },
  orrery: { look: async () => D(F().orrery ? `t: It's all going round. Slowly, like it's got somewhere to be and it isn't worried about it.` : `t: It's all the isles and the moon and the sun, on brass rings, and it's stopped.
      t: There's a plate on the stand. 'To wake the heavens: set the ISLE where you stand, the MOON as she shines, and the HOUSE where the sun is lodging.'
      !platread`), use: `t: I gave it a little push. It pushed back.`, take: `t: Gran would. Gran would take it a bit at a time, over a year, in a hat.` },
  dbooks: { look: `t: Two hundred years of almanacs. Every day there's ever been, and what it was for.
      t: This one's got the houses of the sun. 'In Brumaris the sun lodges with the Whale. In Niveus, with the Hare. In spring he goes to the Key, and stays too long.'
      !houseread
      t: It's Niveus now. You can tell. My nose has gone.`, take: `t: They're heavy, and I'd have to put them back in order.` },
  dscope: { look: `t: I've got my eye on it. It's pointed at the harbour wall, and there's a seagull looking back at me.`, use: async () => ACT.dscope.look(), take: `t: It's bigger than the Edge-fall. ...It isn't, but I felt it for a moment.` },
  ddesk: { look: `t: A half-finished cup of tea, with a skin on it you could walk across. And a note: 'Gone outside to think. I.F.'
      t: That's a hundred and ten days ago.` },
  dial1: { look: async () => dialLook(0), use: async () => turn(0), take: `t: It's screwed on. Not that I looked.` }, dial2: { look: async () => dialLook(1), use: async () => turn(1), take: `t: It's screwed on. Not that I looked.` }, dial3: { look: async () => dialLook(2), use: async () => turn(2), take: `t: It's screwed on. Not that I looked.` }
});
for (const k of ['dial1', 'dial2', 'dial3']) ACT[k].go = true;
{ const l0 = ACT.hay.take; ACT.hay.take = async () => { F().hayseen = 1; return l0(); }; const l1 = ACT.hay.look; ACT.hay.look = async () => { F().hayseen = 1; return l1(); }; ACT.strain.look = async () => D(`t: The Number Seven. She's ticking, the way hot things do when they stop.
    t: I can see the end truck from here. There's two, four, six blocks stacked up, and one more on its own at the end. Seven.`); }
U({
  'line>shole': `t: I can't just drop it in. I need something to hold it out with. Something long.`, 'pole>shole': `t: I could stir it. I don't think stirring helps.`,
  'rod>shole': async () => { if (F().fished) return D(`t: One's plenty. I don't want to be known down there.`); actor.reach = 1; await wait(900); sfx('splash'); await wait(500); actor.reach = 0; F().fished = 1; return D(`t: Got one! It's... it was wriggling. It's stopped wriggling.
    ~500
    t: It's frozen. In the AIR. It's as stiff as a poker, and it looks furious.
    +fish
    -rod +pole
    t: And that's the line back on its reel, near enough.`); },
  'fish>stove': async () => { if (G.room !== 'summit') return D(`t: Mr Marl's had enough disappointments.`); if (F().propped) return; F().propped = 1; return D(`t: One very stiff fish, instead of one beater. In... and OUT.
    -fish +beater $beater
    w: That is a FISH!
    t: It's stiff, and it's not wood.
    w: ...It is GOOD. Every hour we turn him, he will be dinner by Gratia!`); },
  'fish>dorothy': `t: She opened one eye, and she forgave me, and she shut it again.`, 'fish>trough': `t: I don't think she's a fish person.`, 'fish>ulla': `w: You eat it! You are like a small stick with a hat!`, 'fish>gong': `t: It went 'splat'. It's a very disappointing noise.`,
  'beater>gong': async () => gongScene(), 'beater>dorothy': `t: I'm not hitting her. I'd break the beater, and then I'd break the law, and then she'd break me.`,
  'icesaw>hay': async () => { if (F().hayed) return D(`t: That's plenty.`); actor.reach = 1; for (let i = 0; i < 4; i++) { sfx('scrub'); await wait(360); } actor.reach = 0; F().hayed = 1; return D(`t: There! One armful. It's still got frost in it, but so has she.
    +hay`); }, 'icesaw>iceface': `t: They've got it covered.`, 'icesaw>dorothy': `t: NO.`,
  'hay>trough': async () => { F().troughful = 1; return D(`-hay
    t: There. Dinner. I've put a bit on top so it looks nice.
    t: Now somebody has to tell her.`); }, 'hay>dorothy': `t: She sniffed it in her sleep, and smiled. But she's not getting up for a snack. It's got to be DINNER. With the gong.`,
  'scarf>ulla': `w: I have a scarf! I have a beard's worth of scarf!`, 'scarf>dorothy': `t: She IS a scarf.`,
  'pole>blamp': async () => { if (F().domeopen) return D(`t: The door's open. I don't need it lit.`); actor.reach = 1; await wait(500); sfx('whoomp'); actor.reach = 0; return D(`-pole +litpole $flame2
    c: IS SOMETHING ON FIRE?
    t: Only a bit, Captain! It's meant to be!
    c: THAT'S WHAT THEY SAID ABOUT THE LAST ONE!`); },
  'litpole>dome': async () => { if (F().domeopen) return; actor.reach = 1; sfx('hiss'); await wait(1600); actor.reach = 0; F().domeopen = 1; return D(`t: It's going. It's running down the door like it's embarrassed.
    #splash ~500
    -litpole +pole =flame2
    t: Open!
    d: You've unfrozen my OBSERVATORY! I've had that on my list since autumn!`); },
  'litpole>inkwell': `d: NOT NEAR THE CHARTS! They're two hundred years old and extremely keen to burn!`, 'pole>dome': `t: It's not lit. I'd just be knocking.`, 'litpole>dame': `d: How kind. But I should like to be warmed, not finished.`
});
C({ 'line+pole': async () => F().fished ? D(`t: One fish is enough for anybody.`) : D(`-line -pole +rod
  t: Line on the end of the pole. There. If the Lamp Office asks, it's a very small lamp, and I'm lighting the sea.`) });

C({ 'line+litpole': async () => F().fished ? D(`t: One fish is enough for anybody.`) : D(`#hiss -line -litpole +rod
  t: I'll put it out first. Fire on one end and string on the other is just a fuse.
  t: There. Line on the end of the pole.`), 'brush+litpole': async () => { sfx('hiss'); take('litpole'); give('pole'); await say('tobin', "I'll put it out first. She's itchy, not cold."); return COMBO['brush+pole'](); } });
// Mr Marl's stove and the one at Cold Halt share an id, and only his is for lighting poles
{ const s0 = USE['pole>stove']; USE['pole>stove'] = async () => G.room === 'summit' ? D(`w: NO! You open that door for a light, the fire goes out, and then WE go out!
    t: I'll leave it unlit. There's nothing up here that wants lighting anyway.`) : s0(); }
Object.defineProperty(ACT.dome, 'go', { get: () => !!G.f.domeopen });
}

export { askSign, setup2b, signalScene, trySign };
