/* Chapter two, the longer road: Cold Halt, with an ox on the line, and the inside of the Observatory. */
import { dameTalk, signScene } from './script.js';
import { DIAL, RIGHT, dset } from '../../rooms/dome/room.js';
import { give, take } from '../../../src/engine/bag.js';
import { enter, tween } from '../../../src/engine/move.js';
import { music, sfx } from '../../../src/engine/sound.js';
import { say, voyage } from '../../../src/engine/speech.js';
import { F, G, actor, anim, wait } from '../../../src/engine/state.js';
import { A, C, D, U } from '../../../src/script/dsl.js';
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
  stove: { ...{}, look: async () => D(`t: Mr Marl's stove. The kettle's on. I don't think it's ever off.`),
    take: async () => D(`t: I'm not taking an old man's stove. I'm not taking ANYone's stove. I'm not taking stoves.`), use: async () => D(`t: I could light my pole at that, if I had it in my hand.`) },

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

U({

  'fish>stove': async () => { return D(`t: Mr Marl's had enough disappointments.`); if (F().propped) return; F().propped = 1; return D(`t: One very stiff fish, instead of one beater. In... and OUT.
    -fish +beater $beater
    w: That is a FISH!
    t: It's stiff, and it's not wood.
    w: ...It is GOOD. Every hour we turn him, he will be dinner by Gratia!`); },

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
{ const s0 = USE['pole>stove']; USE['pole>stove'] = async () => s0(); }
Object.defineProperty(ACT.dome, 'go', { get: () => !!G.f.domeopen });
}

export { askSign, setup2b, signalScene, trySign };
