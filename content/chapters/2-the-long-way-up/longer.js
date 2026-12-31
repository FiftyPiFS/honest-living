/* Chapter two, the longer road: Cold Halt, with an ox on the line, and the inside of the Observatory. */
import { pelTalk1, tullTalk1 } from '../1-good-character/script.js';
import { dameTalk, keelTalk2, marlTalk, signScene } from './script.js';
import { LEDGER } from '../../items.js';
import { DIAL, RIGHT, dset } from '../../rooms/dome/room.js';
import { give, take } from '../../../src/engine/bag.js';
import { T } from '../../../src/engine/draw.js';
import { enter, move, tween } from '../../../src/engine/move.js';
import { music, sfx } from '../../../src/engine/sound.js';
import { overlay, say, voyage } from '../../../src/engine/speech.js';
import { F, G, actor, anim, view, wait } from '../../../src/engine/state.js';
import { A, C, D, U, menu } from '../../../src/script/dsl.js';
import { beginChapter } from '../../../src/script/run.js';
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
async function waterScene() {
  actor.dir = 1; actor.x = 1800; actor.reach = 1; sfx('snip'); await wait(600); await say('tobin', "It turns! It TURNS! Mr Marl, it's..."); actor.reach = 0; sfx('rumble'); await wait(900); await say('marl', "Son? Son, the crockery's shaking."); await wait(500); G.f.wet = 1; music('lit'); sfx('roar'); actor.dir = -1; view.focus = 1080; await tween(v => anim.water = v, 0, 1, 3200); await wait(700); move(actor, 1240, 420, 880); view.focus = 960;
  tween(v => anim.umb = v, 0, 1, 700); await wait(900); await D(`m: It's loud.
    ~300
    m: I'd forgotten it was LOUD.
    ~1000
    m: NEXT FALL: NOW! TICKETS! Never mind the tickets! COME AND LOOK!
    #cheer ~900
    t: There's people on the viaduct. There's people on the ROOFS. They're holding their little ones up to see.
    t: And listen. The drill's stopped. It's got no water.
    ~400
    m: They'll have it shut off again by morning, son. They always do.
    t: I know. But it RAN. Today. Everybody saw. Nobody's ever going to be able to say that today didn't happen.
    ~1200
    m: ...It's in my hair.
    ~1200 !done2`);
  await overlay(`<div class="end"><h2>Meanwhile, today</h2><p>The Edge-fall ran, on a day that officially wasn't there. All of Solgram heard it.</p><p>Tobin has a signed order, a borrowed key, and until the last bell to write one day into the most closely guarded book in the city.</p><p>It's time to visit his gran.</p></div>`, 'On to chapter three'); await beginChapter(3); }

async function cuthTalk() {
  F().cuthknow = 1;
  return menu(() => [
    ["Could you guard a shop for an hour?", async () => { if (!F().sallowknow) return D(`b: What shop?
        t: I don't know yet. I've a feeling.
        b: Come back when it's a shop.`); if (F().goosecorner) return; F().cuthask = 1; return D(`b: Mother Sallow's? She'd pay?
        t: She's terrified. It's a day with no law in it.
        b: I'd like that. A shop. With a DOOR. I've never guarded anything with a door.
        ~400
        b: Can't, though. If I leave my corner, somebody'll have it. Six years, that's taken me.
        t: What if somebody minded it for you?
        b: They'd have to be somebody people are scared of. More than me.
        ~500
        t: ...I might know someone. She's quite short.`); }],
    ["What do you DO on this corner?", `b: Stand on it.
      t: And then what?
      b: Nobody ever asks 'and then what'. That's how it works.`],
    ["Isn't it all legal today?", `b: I know. I don't like it. If anyone can do anything, how do they know to be scared of ME?`],
    ["Bye, Cuthbert.", `b: Mind the corner.`, 1]
  ]);
}

async function harbinTalk() {
  if (F().bellask) return D(`n: It's brass. It goes 'ting'. You'll know it. I'd know it in my sleep. I think I did.`);
  return menu(() => [
    ["Are you all right, mister?", `n: I was hearing it. I've been hearing it for... what year is it?
      ~500
      n: And then I thought, that's LOUD. It was never that loud. And my feet were wet.
      n: It's really there. I put my hand in it.
      t: It's really there.
      n: I don't think I need the other one, then.`],
    ["Were you a tram driver?", `n: Ned Harbin. Number Four, harbour line. I used to stop on the viaduct, and let them all have a look. It wasn't on the timetable.
      n: Then there was nothing to look at. I still stopped, though. I kept stopping. And after a bit I couldn't seem to start.
      !harbintold`],
    F().harbintold && ["They need a driver. Today.", `n: Me? No. Look at me. I've no boots.
      t: You don't drive it with your boots.
      ~600
      n: ...I'd need my bell. You can't take a tram out without a bell. It's the only thing people LIKE about them.
      n: I put it in hock. Mother Sallow's. For... well. For something that didn't help. Here. I kept the ticket. I don't know why I kept the ticket.
      t: I think you do, Mr Harbin.
      +pawn !bellask`, 1],
    ["Bye, mister.", `n: I'm just going to stand here a minute. I've a lot of standing to catch up on.`, 1]
  ]);
}
async function tramMenu() {
  return menu(() => [
    G.room !== 'clink' && ["The Clink, please, Mr Harbin.", async () => { sfx('bell'); await enter('clink', 1880, 880, -1); return true; }],
    G.room !== 'harbour' && ["The harbour, please, Mr Harbin.", async () => { sfx('bell'); await enter('harbour', 230, 880); return true; }],
    G.room !== 'terraces' && ["The terraces, please, Mr Harbin.", async () => { sfx('bell'); await enter('terraces', 880, 890); return true; }],
    ["Not just yet.", `n: Take your time. I'm early. I'm EARLY! For something!`, 1]
  ]);
}

async function parrotTalk() {
  F().parrotseen = 1; if (!F().parrotknow) return D(`t: Hello, parrot.
    z: WHAT GULL?
    t: ...He's been here a while, hasn't he.
    k: COMPANY! HE'S THE ONLY ONE WHO KEEPS UP!`);
  await D(`t: Harbourmaster? I think this is somebody's.
    k: HE'S MINE! HE TALKS LIKE ME!
    z: HARBOUR'S SHUT!
    t: He's somebody else's. He's called Percival. She misses him.
    k: PROVE IT!`);
  return menu(() => [
    ["Say 'Pretty Polly', Percival.", `z: PLEASE IS FOR PIERS!
      k: THAT'S MY BOY!`],
    F().phrase && ["Mind the step...", `~700
      z: ...
      ~600
      z: Mind the step, Reginald.
      ~900
      k: ...He whispered.
      t: That's what he used to say. Before.
      k: He's never whispered for ME.
      ~600
      t: She's been crying on hats, Harbourmaster.
      k: Take him. Go on. He's got a home. I've got a gull.
      t: What gull?
      k: ...DON'T YOU START.
      !gotparrot +parrot $parrot
      z: FAIR WINDS! KEEP BETWEEN THE LIGHTS!`, 1],
    ["Where's Reginald?", `z: WHO'S SHOUTING?
      t: That's nearly it. It's something he used to say. I'd have to know what.`],
    ["Never mind.", `z: MIND THE EDGE! IT'S ALL EDGE!`, 1]
  ]);
}

async function silver() {
  F().telling = T + 26; await D(`o: The BISHOP'S SILVER! Well. It's a Gratia, right, and there's twelve of 'em round the table, and your gran's come as the soup...
    g: Hee hee. I DID come as the soup.
    o: ...and he's got his eyes shut, and he's going 'For what we are about to receive...'
    g: HA! And I went...
    o: And she WENT...
    g: 'Not if I receive it FIRST!' HAHAHA! Oh, my ribs!`); F().telling = T + 14; return true;
}

async function council() {
  actor.x = 700; actor.y = 890; G.f.council = 1; view.focus = 620; await wait(300);
  await D(`g: Is this it? Is this everyone? I've had bigger crews for a pork pie.
    o: Hello, Fen.
    f: Hello, Mad. You're thinner.
    o: I'm not.
    f: No. I was bein' nice. It's a habit I've picked up.
    ~500
    t: Right. Um. Thank you for coming.
    t: This is a day. It's signed, but it's not entered. It's got to go in the Master Almanac before the last bell, or there's four hundred people in these stacks who'll be out on the Edge in the morning.
    ~400
    g: Where's the Almanac?
    t: In the vault, in the Office of Days.
    ~700
    o: Nobody's ever done the Office of Days. Great-Grandad Silas tried. He's still in the queue.
    t: And there's one rule. Nobody takes ANYTHING.
    ~900
    f: What, nothin'?
    t: Nothing.
    o: Not even a pen?
    t: It's not a crime today. It isn't ANYTHING today. You could walk out with the chandeliers. That's why it matters.
    t: If we go in there and take one single thing, then it was just a robbery, and I'm just a Latch.
    ~900
    g: He's got his grandad's chin.
    ~400
    g: All right. One job. Backwards. In, and leave it better than we found it.
    g: Eleven generations. I never thought I'd live to see the day.
    t: You will, if we're quick.`);
  G.f.council = 0; await beginChapter(4);
}

const inHall = () => false;

const HAUL = ['hands', 'trumpet', 'tiara', 'jailkeys', 'asterisk'];

const outstanding = () => G.led.filter(l => !l[1] && LEDGER[l[0]] && l[0] !== 'goose');

async function nobbyTalk() {
  if (F().through) return enter('drill', 260, 890);
  return menu(() => [
    ["Do you live here?", `i: I do now. It's a good spot. Bit of a view, nobody shouts, and it's LIT.
      ~400
      i: You're the lamp-boy.
      t: Yes.
      i: I used to be a schoolteacher. I've had this book eleven weeks and couldn't see to finish it.
      ~500
      i: I finished it last night. It was the butler. I want you to know that.`],
    F().holmrun && ["There's a drill under your bed.", `i: I KNOW. It's been going since half past. My cup walked off the shelf.
      t: I need to get down there and stop it. Can I come through your house?
      ~700
      i: Do you know, nobody's asked me that before? They've all just walked through it.
      i: Wipe your feet. It's behind the picture.
      !through
      t: Thank you, sir.
      i: 'Sir.' Get on with you.`, 1],
    ["Goodnight, sir.", `i: Goodnight, Lamps.`, 1]
  ]).then(() => { if (F().through && !F().v_drill) return enter('drill', 260, 890); });
}

const plankBox = async k => D(k === 'key' ? `t: Captain? Would you take something to Cantle Rock for me?
      c: Is it a long way DOWN?
      t: It's up.
      c: Oh, I don't mind UP any more. I looked at it. It's just more of the same.
      t: It's Dame Isolde's key. For the tides.
      -key =key
      c: I'll put it in her hand myself. I might even open my eyes for it.` : `t: This is Dame Isolde's pen, Captain. She'll want it for tomorrow.
      -quill =quill
      c: Tomorrow! Is there one? Is it... what's it like?
      t: I don't know. Nobody's looked down yet.
      c: ...I'll go first.`);

const pelTalk = async () => pelTalk1(); const keelTalk = async () => { return keelTalk2(); if (!F().trumpback) return D(`k: (...)
    t: Pardon?
    k: (...lost my trumpet...)
    t: I think she said she's lost her crumpet.`); return menu(() => [!G.led.some(l => l[0] === 'gap' && l[1]) && ["Is it a real day yet?", `k: YOU TELL ME! I've still got a GAP! Show me something in WRITING!`], ["Is the storm over?", `k: IT'S BLOWN ITSELF OUT! THEY'RE ALL COMING IN! EVERY LAST ONE!`], ["Bye, Harbourmaster.", `k: BETWEEN THE LIGHTS, LAD! ALWAYS BETWEEN THE LIGHTS!`, 1]]); };
const tullTalk = async () => {   return tullTalk1(); };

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
A({
  stairs: { go: true, look: async () => D(`t: Two hundred and twelve steps to daylight. There's a man at the top who asks for your papers and then laughs.`),
    use: async () => { return D(`t: Not yet. When I go up those stairs I'm going up them with a job.`); if (!F().badge) return D(`t: The man at the top'll want papers. I should see what Mrs Quibb can do.`);
      if (!F().climbed) { F().climbed = 1; await D(`t: Two hundred and twelve steps. I'm going up them with a job.`); await enter('terraces', 220, 880); return D(`t: He asked for my papers. I showed him the badge.
        ~400
        t: He didn't laugh. He said 'Evening, Lamps.'
        ~400
        t: I'm going to remember that when I'm OLD.`); } return enter('terraces', 220, 880); } },

  fleft: { go: true, look: `t: Back along the pipe to Lamp Seven.`, use: async () => F().back ? D(`t: Not yet. I've got a key and a waterfall.`) : enter('edge', 1930, 870, -1) },
  // ---- the corner
  cuthbert: { look: `t: Small Cuthbert. There was a bigger one, but he moved away. This is his corner. He's been standing on it for six years.`, talk: async () => cuthTalk(), use: async () => cuthTalk(), take: `b: You can try. I'll wait.` },
  mgoose: { look: `t: The Admiral's got the corner. Nobody's come within twenty feet of it. Somebody threw her a shilling.`, talk: `t: Everything all right, Admiral?
      crowd: HONK.
      t: Very good, sir.`, take: `t: She's on duty.`, use: `t: She's on duty.` },
  goose: { ...ACT.goose, use: async () => F().goosesleep ? D(`t: Let sleeping geese lie. It's the first rule of the stacks.`) : ACT.goose.talk() },
  // ---- the tram
  harbin: { look: `t: It's the man who was asleep. He's stood up. He looks like somebody who's just found out the floor's real.`, talk: async () => harbinTalk(), use: async () => harbinTalk(), take: `t: He's only just got himself back.` },

  htram: { go: true, look: `t: The tram up to the terraces. Ned's polished the bell. He's polished the RAILS.`, use: async () => F().tram ? tramMenu() : D(`t: No tram. No driver.`) },

  // ---- the terraces

  // ---- the Clink

  parrot: { look: async () => { F().parrotseen = 1; return D(`t: A parrot. It's got a bit of string on its leg and a label: 'FOUND. LOUD.'`); }, talk: async () => parrotTalk(), use: async () => parrotTalk(), take: async () => F().phrase && F().parrotok ? parrotTalk() : D(`k: THAT'S MY PARROT! I FOUND HIM! FINDING'S HARD!`) }
});
Object.assign(ACT.marl, { talk: async () => marlTalk() });
U({

   'order>quibb': `q: It is perfectly in order. It is merely in the wrong place. I sympathise.`
});

// everyone's home: the family council
A({
  // the terraces

  // the belfry

  // the Edge
  nobby: { look: `t: So that's who lives under the tarp. He's got a hat, a blanket, and a book. He's holding the book up to my lamp.`, talk: async () => nobbyTalk(), use: async () => nobbyTalk() },
  crates: { ...ACT.crates, look: async () => D(`t: 'Property of the Office of Days. Surveying equipment. NOT A DRILL.'
      t: And underneath, in different handwriting: 'It is a drill.'
      t: Somebody's already put a tarp over it and moved in.`), use: async () => D(`t: Nailed shut. I know four ways to open it, and I'm trying very hard to forget them.`) },
  // under Lamp Seven

});

U({

  'order>keel': async () => D(`t: It's signed, Harbourmaster. It's not in the book yet.
    k: THEN IT'S NOT A DAY YET! IT'S A NOTE!
    t: I'll come back when it's been entered.
    k: I'LL KEEP THE GAP WARM!`),
  'order>hboard': `t: The board's got a new notice. 'HARBOUR OPEN. SEE HARBOURMASTER. YOU'LL HEAR HER.'`,

});  USE['key>plank'] = () => plankBox('key');

{ const pl = ACT.plank; const pl0 = pl.use; pl.use = async () => pl0(); }
}

export { askSign, keelTalk, pelTalk, setup2b, signalScene, trySign, tullTalk, waterScene };
