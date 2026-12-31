/* Chapter four: The Putting-Back Job. The family ride along in the inventory; tap one, then tap what they should deal with. */
import { pelTalk1, tullTalk1 } from '../1-good-character/script.js';
import { keelTalk2 } from '../2-the-long-way-up/script.js';
import { START3 } from '../3-the-family-business/script.js';
import { LEDGER } from '../../items.js';
import { MOON, mset } from '../../rooms/clocks/room.js';
import { drawInv } from '../../../src/engine/bag.js';
import { $fade, enter, npc, stroll, tween } from '../../../src/engine/move.js';
import { music, sfx } from '../../../src/engine/sound.js';
import { card, overlay } from '../../../src/engine/speech.js';
import { F, G, actor, anim, has, wait } from '../../../src/engine/state.js';
import { A, C, D, U, menu } from '../../../src/script/dsl.js';
import { beginChapter } from '../../../src/script/run.js';
import { ACT, CREW, OPEN, START, USE } from '../../../src/script/tables.js';

const inHall = () => F().ch4;
const granHint = () => G.room === 'terraces' ? `g: That door's bolted from the inside, with a man stood on it. No use to me. You want somebody to be let IN.` : G.room === 'hall' ? (F().quiet ? `g: Now it's quiet, I can hear that lock thinking. Let me at it.` : has('guardkey') ? `g: Key's half of it. Then there's a combination, and I do those by ear. I can't hear a thing with them two stampin'.` : `g: That's a two-part lock. There'll be a key somewhere. There's always a key somewhere.`) : F().geared ? `g: Them chimes'll go off if the cage opens. That lever wants a hairpin and a firm word.` : `g: I can't stop a chime while that wheel's drivin' it. One thing at a time.`;
const madHint = () => G.room === 'terraces' ? (F().inspector ? `o: Point me at him, Tobe. I feel IMPORTANT.` : `o: I could talk my way past him. But look at me. I look like me. I'd need a hat.`) : G.room === 'hall' ? `o: I like it in here. Nobody's hit me.` : `o: That weight's eight hundredweight. I could hold it. Not if the wheel's pullin' the other way, though.`;
const fenHint = () => G.room === 'terraces' ? `f: If anybody wants a hat, I've got a shop full. I'd not want to be seen carryin' one myself.` : G.room === 'hall' ? (F().served ? `f: I did a nice job of that number.` : `f: That number board. There's a little man inside with cards. Or there would be, if he'd not gone home. I could have that sayin' anything.`) : F().geared ? `f: She's jammed. Lovely view.` : `f: See the big gold wheel? Everythin' runs off that. One hatpin, right in the teeth.`;

const START4 = () => { START3(); G.f = { ...G.f, ch3: 1, badge: 1, climbed: 1, tram: 1, guard: 1, goosecorner: 1, dsing: 1, coat: 1, coatback: 1, spoonok: 1, form12: 1, put: 1, thimbled: 1, granin: 1, fenin: 1, metfen: 1, ladyhappy: 1, gotparrot: 1, parrotseen: 1, phrase: 1, freed: 1, boardseen: 1 }; G.inv = ['pole', 'order', 'key', 'badge']; for (const [k, d] of [['trambell', 1], ['coat', 1], ['spoon', 1], ['thimble', 1], ['parrot', 1], ['goose', 0]]) if (!G.led.some(l => l[0] === k)) G.led.push([k, d]); };
async function chapterFour() {
  START4(); G.f.ch4 = 1; for (const c of ['gran', 'maddock', 'fen', 'evidence']) if (!has(c)) G.inv.push(c); await enter('terraces', 880, 890); drawInv(); await card('Chapter four', 'The Putting-Back Job');
  await D(`t: There it is. The Office of Days.
    g: Bolts. Bars. One doorman. No windows under twenty feet.
    f: I could go up the drainpipe.
    o: I could go THROUGH the drainpipe.
    t: We go in the front. We just have to think of something.
    g: Tap one of us, boy, then point. We'll do as we're told. For ONE night.`);
}
async function doorTry() {
  return D(`x: The Office is closed.
    t: Could I just...
    x: There being no today.
    t: Then what are you guarding?
    ~600
    x: ...Yesterday.
    x: Nobody comes in but staff and inspectors. Good evening.`);
}
async function pymTalk() {
  if (!F().served) return D(`y: Do you have a number?
    t: ${F().ticketed ? "I'm 9,411.\n    y: We're serving twelve. Do take a seat. There's one in the basement." : "No, miss.\n    y: Then you're not here. The machine's by the pillar."}`);
  if (!F().docketed) return D(`y: Nine thousand, four hundred and eleven! Good gracious, that was quick. I had a whole knitting pattern planned.
    y: What have you lost?
    t: A day.
    y: Whereabouts did you last have it?
    t: It was tomorrow. Then somebody cancelled it.
    ~600
    y: I've done gloves. I've done umbrellas. I did a horse, once. I've never done a DAY. Oh, this is LOVELY.
    y: 'Item lost: one day. Colour?'
    t: ...Sort of purple, towards the end.
    y: Now. I can't find a day unless I know there was one. It'll want stamping by Weather. If there was weather, there was a day. That's just science.
    !docketed +docket`);
  if (has('stamped')) return USE['stamped>pym']();
  if (has('vaultslip') && !F().vkeyed) return menu(() => [
    ["Where's the vault key?", `y: In the Evidence Room. It was used in a burglary, so it had to be kept as evidence of itself.
      t: Can I go and get it?
      y: Oh, no. We can't send a PERSON to Evidence.
      t: What can you send?
      y: Well. Only Evidence.
      ~700
      t: Only evidence.
      ~400
      #meow
      !evknow`],
    ["How do things get to the Evidence Room?", `y: By tube, dear. Number three. It's quite safe. We sent a trifle once.`],
    ["Goodnight, Miss Pym.", `y: Is it? I haven't been outside since the leaves were on.`, 1]]);
  return menu(() => [
    F().vkeyed && !F().quiet && ["When did you last go home?", async () => sendHome()],
    ["Is it nice, working in Losses?", `y: It's very peaceful. People come in upset, and I write it down, and then it's written down.
      ~400
      y: I don't think we've ever actually FOUND anything.`],
    ["Goodnight, Miss Pym.", `y: Do mind the rope. It's a good rope.`, 1]
  ]);
}
async function vaneTalk() {
  return menu(() => [
    has('docket') && ["Could you stamp this, please?", `v: 'One day, lost.' And I'm to certify there was weather on it?
      v: Out of the question. I've had no weather in since yesterday. It's all supposed to come up the tube.
      t: There's been loads of weather! There was a storm! There was snow! There was a WATERFALL!
      v: So you say. I'd want to see some. I'm not signing for a day on hearsay. Bring me something with today's weather actually ON it.`],
    ["What's it going to do tomorrow?", `v: Officially? There's a forty per cent chance of tomorrow.`],
    ["What does your hat do?", `v: It indicates the prevailing wind.
      t: We're indoors.
      v: You'd be surprised what goes on in an office.`],
    F().vkeyed && !F().quiet && ["When did you last go home?", async () => sendHome()],
    ["Goodnight, Mr Vane.", `v: Mild, with a chance of paperwork.`, 1]
  ]);
}
async function sendHome() {
  await D(`~400
    y: Home?
    v: One doesn't simply... We've been on since Brumaris. Nobody's rung the bell for going home.
    y: Mr Holm used to ring it. Then he went into the vault with a lamp, and he stopped coming to the door.
    t: But there isn't a today.
    v: No. It's been cancelled. We had the memo.
    t: Then you can't be at WORK in it.
    ~1000
    y: ...Mr Vane?
    v: Miss Pym?
    y: I've a CAT. I've got a cat, and a sister, and a window with a geranium.
    ~400
    v: I have a kite, Miss Pym. I've had it eleven years. I've never... there's never been an evening.
    y: I should like to see a kite.
    ~600`);
  await $fade(async () => { G.f.quiet = 1; });
  await D(`f: They've gone. They've gone out holdin' HANDS.
    o: That's the nicest burglary I've ever been on.
    g: Shh. Listen.
    ~700
    g: Now THAT'S quiet. I can hear that lock from here.`); return true;
}
async function gearJob() {
  if (F().geared) return D(`f: She's jammed, love. She's not goin' anywhere.`);
  await stroll('clocks', 'fen', 1820); const n = npc('clocks', 'fen'); await tween(v => { n.y = 880 - 560 * v; }, 0, 1, 1800); await D(`f: Oh, you can see EVERYTHIN' up here!
    f: Hold still, you great gold lump. One hatpin, best steel, right... in... the...`); G.f.geared = 1; sfx('grind'); anim.speed = .01; await wait(1700); await D(`~400
    t: It's stopped. It's ALL stopped.
    f: Every clock in Solgram, just gone quiet. I did that. With a PIN.`); await tween(v => { n.y = 320 + 560 * v; }, 0, 1, 1200); await stroll('clocks', 'fen', 1660);
}
async function chimeJob() {
  if (F().chimed) return D(`g: It's asleep. Let it be.`); if (!F().geared) return D(`g: Hold still, you... ow. There's no stopping it, it's being driven. Every time I pin it, that big wheel shoves it round again. Stop the wheel, and then I'll have a word with this.`);
  await stroll('clocks', 'gran', 1400); sfx('snip'); return D(`g: Hairpin. Bit of wool. And a firm tone.
    ~600 #snip
    !chimed
    g: There. It'll not ring till it's asked nicely.`);
}
async function weightJob() {
  if (F().lifted) return D(`o: I've GOT it. Don't... ask me... anything.`); if (!F().geared) return D(`o: Hnnnnngh! It's... it's pullin'! It's like arm-wrestlin' a TRAM! The wheel's got the other end!`); if (!F().chimed) return D(`o: Hnnngh! It's comin'! It's...
    #bell
    g: PUT IT DOWN! It's tripping the chimes! Let me see to them first, you great lump!`);
  await stroll('clocks', 'maddock', 250); G.f.lifted = 1; npc('clocks', 'maddock').pose = () => ({ coat: 1, cheer: F().lifted && !F().holmin ? 1 : 0 }); return D(`o: Hnnnnnnngh.
    ~500
    o: Got it. Eight hundredweight. That's... that's the most honest work... I've done... since that MORNING.
    t: You're holding up TIME, Uncle Maddock.
    o: Could you... be quick with it?`);
}
async function moonTurn() {
  if (!F().geared) { G.f.moon = 1; sfx('snip'); await wait(600); G.f.moon = 0; return D(`t: I turned it, and it turned itself back. The works are still driving it.`); }
  G.f.moon = (mset() + 1) % 4; sfx('snip'); await wait(200); if (mset() === 3) return D(`t: No moon at all. It's just a black hole with a bit of gold round it.`);
}
async function cageTry() {
  if (F().caged) return F().holmin ? D(`t: The book's open. All I need's the pen.`) : D(`t: I need something to write with.`);
  if (!F().plaque) return ACT.cage.look();
  const bad = [!F().geared && "something's still turning", !F().chimed && "something could still ring", !F().lifted && "that weight's still hanging", mset() !== 3 && "there's still a moon"].filter(Boolean); if (bad.length) return D(`t: It won't budge. '${"Nothing turns, nothing rings, nothing weighs, and no moon to see by."}'
    t: And ${bad.join(', and ')}.`);
  G.f.caged = 1; sfx('chime'); await wait(900); await D(`t: It's opening. All by itself. Like a flower.
    ~600
    g: Oh, look at that.
    ~500
    g: Two hundred years of days, and gold on every edge. Do you know what a collector'd give for that? I could name my own price. I could have a street named after me. I could have the STREET.
    ~400`);
  await menu(() => [["You'd get caught, Gran.", `g: Tonight? Nobody'd so much as cough at me. It's not even a crime.`], ["Anybody could TAKE it, Gran.", `~600
    g: ...What did you say?
    t: Anybody could take it. That's just being quick. In the whole history of everything, nobody's ever got in here and made it BETTER.
    ~900
    g: Eleven generations.
    g: You've got a mouth on you like your grandad. Go on, then. Before I remember who I am.`, 1], ["Please don't.", `g: I'm only LOOKING. I'm looking very hard.`]]);
  await D(`f: Tobe? There's a wheel up here with rubies in it.
    f: They're only little. They'd not miss the one.`);
  await menu(() => [["They'd miss it. The whole clock'd stop.", `f: It's ALREADY stopped. I stopped it.`], ["Who would you show it to?", `~700
    f: What d'you mean?
    t: If you had it. Who'd you show it to? You couldn't tell anyone. You'd have to keep it in a drawer.
    ~800
    f: ...I've got a drawer like that. It's full. I never open it.
    ~500
    f: Oh, all RIGHT. It looks better where it is.`, 1], ["Think of your gloves.", `f: I took 'em off for this.`]]);
  await D(`t: Uncle Maddock? Are you...
    o: Tobe. I am holdin' EIGHT. HUNDREDWEIGHT. I haven't got a hand FREE to be tempted with.`);
  await D(`t: Right. This is it. Page one hundred and seventeen. There's a gap, right where today goes.
    ~400
    t: I haven't got a PEN.
    ~800
    h: No. I've got it.`);
  G.f.holmin = 1; G.f.lifted = 1; actor.dir = 1; const n = npc('clocks', 'holm'); n.x = 2080; await stroll('clocks', 'holm', 1980); music('edge');
  await D(`h: It's the only one it can be written with. I'm sorry. I should have said so on the notice.
    t: You're Mr Holm.
    h: Deputy Registrar. Yes. You must be the boy with the form. I thought you'd be older. I rather thought you'd be a lawyer.`);
  F().holmin = 1;
}
async function holmTalk() {
  if (F().penpicked) return D(`h: What are you... where's my...
    t: I'd better write fast.`);
  return menu(() => [
    ["Why did you do it?", `h: You wouldn't... No. You've come all this way.
      h: There's a gauge. It tells me how much gas there is under the Spire. It's what holds the upper city up. And it's running out.
      ~500
      h: It's been falling since spring. It says empty. It's said empty for eleven weeks.
      t: Who did you tell?
      h: Nobody! There are ninety thousand people up here! They'd have run for the ships!
      h: I thought there might be more, lower down. Under the cisterns. But I couldn't drill with people living on top of it.
      !holmwhy`],
    F().holmwhy && ["So you just threw us out?", `h: I moved a rent day. That's all I did. I thought, if they simply had to leave, on their own, for an ordinary reason, then nobody would have to be frightened.
      t: WE'D have been frightened.
      ~900
      h: Yes. I... yes. I didn't have a column for that.`],
    F().holmwhy && ["Has anybody been to look?", `h: Look at what?
      t: The gauge.
      h: It's down in the dark, under the lower levels. One doesn't go DOWN there. It's got a wire that comes up to my desk.`],
    ["Can I have the pen, please?", `h: I'm sorry. I'll give you anything else. I could find you a place. A proper one, up here, with a window. You'd never have to go back.
      ~600
      t: That's kind. But my name's on a lamp.`],
    ["You look tired, Mr Holm.", `h: I haven't slept since Brumaris.
      ~400
      h: Nobody's asked me that.`],
    ["Excuse me a minute.", `h: Of course.`, 1]
  ]);
}
async function pickPen() {
  if (F().penpicked) return; await stroll('clocks', 'gran', 1850); await D(`g: Excuse me, young man. You've got a bit of fluff.
    h: Have I? Thank you, I...
    g: There. All gone.
    h: You're very kind.`); G.f.penpicked = 1; await stroll('clocks', 'gran', 1330); return D(`~500
    +quill $quill
    g: Behind his EAR. He may as well have worn a bow on it.
    t: We've got to give that back, Gran.
    g: Course we do. To HER. After.`);
}
async function writeDay() {
  if (!F().caged) return D(`t: It's still shut.`); actor.dir = 1;
  await D(`h: Wait. My pen. What are you... PLEASE. You don't understand what happens when you...
    t: It's got to say what sort of day it was. Dame Isolde's done one for every day there is. 'Fair, some cloud.' 'Dull.' 'Dull, with herring.'`);
  await menu(() => [["'Cancelled.'", `t: No. That's what HE wrote.`], ["'Cold. Some whales. The water came back.'", `!wrote`, 1], ["'Mine.'", `t: ...No. It isn't. It's everybody's. That's the whole thing about it.`], ["'A good day for burglary.'", `g: Ha! Put that!
    t: No, Gran.`]]);
  actor.reach = 1; sfx('scrub'); await wait(900); sfx('scrub'); await wait(700); actor.reach = 0; music('lit'); sfx('chime');
  await D(`t: 'Day of Filius. Cold. Some whales. The water came back.'
    ~900
    t: It's gone gold.
    #bell ~700
    t: It's REAL. It's today. It's actually TODAY!
    o: Can I put this DOWN now?`);
  G.f.lifted = 0; sfx('rumble'); G.f.geared = 0; anim.speed = 1; await D(`~900
    f: They're all goin' again. Every clock in the city.
    g: He did it. Eleven generations, and the smallest one DID it.
    ~700
    h: You've no idea what you've done.
    t: I put it back.
    h: Yes. You did. It's a day. It's a proper, legal day, with LAW on it. All of it. Right back to this morning.
    ~600
    h: How many people in Solgram do you suppose took something today?
    ~900
    t: ...Oh.
    h: Every one of them's a thief. The moment the last bell rings, the book shuts, and whatever's out of its place is STOLEN. And who do you think they'll come for first? They'll go straight downstairs.
    ~500
    h: Your family's been out in it since teatime. Ask them to turn out their pockets.
    ~700
    t: We said nobody was to take anything. We SAID. ...Gran?
    g: ...
    t: Auntie Fen?
    f: It was on the way OVER! It was before you said!
    o: ...I got a few bits.
    h: I'm sorry. I truly am. But if I ring it now, they'll clear the lower levels tonight, and I can drill in the morning. I've no more time to be kind in.`);
  await stroll('clocks', 'holm', 2140); await D(`t: He's gone to ring the bell! He's going to ring it EARLY!`);
  await overlay(`<div class="end"><h2>Everything back by midnight</h2><p>The Day of Filius is in the book, in ink, with a hair in it. That makes everything done on it a crime again.</p><p>Tobin has a family with full pockets, a man running up a tower, and a ledger.</p><p>It's a good job he kept a ledger.</p></div>`, 'On to chapter five'); await beginChapter(5);
}

// ---- what everything does
const HAUL = ['hands', 'trumpet', 'tiara', 'jailkeys', 'asterisk'];

const outstanding = () => G.led.filter(l => !l[1] && LEDGER[l[0]] && l[0] !== 'goose');
async function ACT4door() { return F().ch4 ? doorTry() : D(`t: I can't just walk in with a bit of paper. That's exactly what they're expecting NOBODY to do, so there'll be a rule about it.
      t: I need people who know about getting into places. I know some people like that. I've been trying not to.`); }

async function lady5() { return D(F().tiaraback ? `l: Do you know, I hadn't noticed it was gone until you brought it back? I wonder how much else I haven't noticed.
      t: Quite a lot, my lady. It's all downstairs.
      ~600
      l: Is it? ...Perhaps I ought to go and look.` : `l: Has anybody seen my... I had something on my head. I'm almost sure I did. I felt taller.`); }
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

const pelTalk = async () => F().ch3 ? pel3() : pelTalk1(); const keelTalk = async () => { return keelTalk2(); if (!F().trumpback) return D(`k: (...)
    t: Pardon?
    k: (...lost my trumpet...)
    t: I think she said she's lost her crumpet.`); return menu(() => [!G.led.some(l => l[0] === 'gap' && l[1]) && ["Is it a real day yet?", `k: YOU TELL ME! I've still got a GAP! Show me something in WRITING!`], ["Is the storm over?", `k: IT'S BLOWN ITSELF OUT! THEY'RE ALL COMING IN! EVERY LAST ONE!`], ["Bye, Harbourmaster.", `k: BETWEEN THE LIGHTS, LAD! ALWAYS BETWEEN THE LIGHTS!`, 1]]); };
const tullTalk = async () => {  if (F().ch3) return D(`u: It's all LEGAL, boy! There's no such thing as a crime! I could sell ANYTHING!
    t: What are you selling?
    u: ...Buns. I panicked.
    ~400
    u: A man came up and just TOOK one! And then he brought it back! He said even for FREE!`); return tullTalk1(); };
async function pel3() {
  return menu(() => [
    F().freed && ["They're out, Aunt Pel. Both of them.", `p: I heard. By the FRONT door. The whole street's had to sit down.
      t: Uncle Maddock's being ever so good.
      p: I know he is. I've put his spoon back out.`],
    F().spoonok && !F().freed && ["Is Uncle Maddock done with it now?", `p: He brought me something back, didn't he? That's how you can tell.
      p: Fetch me that form when you've got it, and I'll put my name to the pair of them.`],
    !F().spoonok && ["I need to get Gran and Uncle Maddock out.", `p: Your gran's a wicked old woman, and she knows it. I'll always have time for her.
      p: Maddock... No. He's not done with it yet, pet. I'd know.
      !pelspoon`],
    ["Everything's legal today, Aunt Pel.", `p: So I hear. I've had a man round who'd helped himself to a clock. He asked me if it was all right.
      t: What did you say?
      p: I said, 'You're asking, aren't you?' He took it back.
      ~400
      p: It's never been the law that did it. The law's for them as can't tell.`],
    ["Did you hear the Edge-fall?", `p: I felt it in the floor. The lady under the tarp sat up. She said, 'That's the water.'
      ~600
      p: She's had two bowls. I'm not saying anything. I'm just telling you she's had two bowls.`],
    ["Bye, Aunt Pel.", `p: Tuck that shirt in. You're going UPSTAIRS.`, 1]
  ]);
}

function setup4() {
Object.assign(CREW, {
  gran: { no: ["g: It's not locked. Don't waste me.", "g: I don't DO that, love. I'm a specialist.", "g: If I touch that, I'll only end up owning it."], talk: async () => D(granHint()) },
  maddock: { no: ["o: I could lift it. But then I'd be holding it.", "o: That wants brains, Tobe. I'm more of a back.", "o: Do I have to? I'm being so GOOD."], talk: async () => D(madHint()) },
  fen: { no: ["f: It's not high enough to be interestin'.", "f: I've got my good shoes on.", "f: Give me somethin' to climb."], talk: async () => D(fenHint()) },
  evidence: { no: ["t: She's looking at it. She's not impressed.", "t: She's washing. That means no.", "#meow"], talk: async () => D(`t: Evidence, what do you think?
    #meow ~500
    t: She thinks there's fish somewhere.`) }
});
START.four = () => { START4(); G.room = 'terraces'; G.x = 700; G.y = 890; }; OPEN.four = () => chapterFour();
A({
  mossop: { look: `t: The doorkeeper. 'E. Mossop.' He's got more braid than a horse. I think he comes with the building.`, talk: async () => doorTry(), use: async () => doorTry(), take: `x: I beg your pardon?` },
  shopw: { ...ACT.shopw, take: async () => F().ch4 ? D(`t: I'd better ask Auntie Fen. It's her shop. She knows which ones are paid for.`) : D(`t: I've got a hat. It's got a past.`) },
  hexit: { go: true, look: `t: The way out. I'm not using it yet.`, use: `t: Not till it's done.` },
  cdoor: { go: true, look: `t: Back up to the hall.`, use: `t: Not till it's DONE.` },
  pym: { look: `t: Miss Pym. 'Losses.' She's got a pencil behind each ear, and one she's forgotten about in her hair.`, talk: async () => pymTalk(), use: async () => pymTalk(), take: `y: I'm not lost. I've checked.` },
  vane: { look: `t: Mr Vane. 'Weather.' He's got a little weathercock on his head. It's pointing at me.`, talk: async () => vaneTalk(), use: async () => vaneTalk(), take: `v: Unhand me. There's a breeze.` },
  tubes: { look: async () => { F().tubeseen = 1; return D(`t: Three tubes. 'ONE: Weather, Upper.' 'TWO: Umbrellas, Lost.' 'THREE: Evidence.'
      ~400
      t: ...There's an Evidence Room.`); }, use: async () => D(`t: You put a thing in, and it goes 'thoop'. I'd need something to send.`), take: `t: They're holding the ceiling up.`, talk: `t: Hello?
      ~900
      crowd: ...Is somebody THERE? What YEAR is it?
      t: I'll put that back.` },
  ticketm: { look: `t: 'Take a number.' It's a very polite machine for telling people to go away.`, use: async () => F().ticketed ? D(`t: I've got one. I'm 9,411.`) : D(`#snip !ticketed +ticket
      t: 9,411. And they're serving...
      ~400
      t: Twelve.
      o: That's Great-Grandad Silas's number! He was THIRTEEN! He was NEXT!`), take: async () => ACT.ticketm.use() },
  number: { look: async () => D(F().served ? `t: 'Now serving 9,411.' That's me!` : `t: 'Now serving: 12.' There's dust on the two.`), use: `t: It's too high up for me.`, take: `t: I only want it to be a different number.` },
  gapday: { look: `t: There's a hole where today should be. You can see the wall behind it. Somebody's cut it out with a little knife, ever so neatly.
      t: They must've stood right here on a ladder, and taken out a day, and gone home for tea.` },
  calendar: { look: `t: All of Niveus, thirty feet wide. Every day's got its own card. Even the rubbish ones.` },
  asign4: { look: `t: 'Almanac. Authorised Days Only.' I've got an authorised day. I've got it in my POCKET.` },
  vault: { look: `t: A vault door. There's a keyhole, and a wheel with numbers on.`, use: async () => D(!F().served ? `y: You can't go in there without a slip! And you can't have a slip without a number! And it's not your number!` : F().vkeyed ? `t: The key's turned. Now there's the wheel. That's Gran's department.` : `t: It wants a key first.`), take: `t: Uncle Maddock looked hopeful for a second.` },
  // ---- the Works
  cage: { look: async () => { F().plaque = 1; return D(`t: The Master Almanac. There's a plate on the cage.
      t: 'I open only between one day and the next. When nothing turns, and nothing rings, and nothing weighs, and there is no moon to see by.'
      g: Poetry. I hate a poetical lock.`); }, use: async () => cageTry(), take: `t: Nobody takes it. That's the whole POINT.` },
  weight: { look: `t: '8 CWT.' It hangs on a chain, and the whole clock hangs on IT. When it gets to the bottom, somebody has to wind it up. Then it's tomorrow.`, use: `t: I couldn't lift that. I couldn't lift the NUMBER.`, take: `t: I'd need to be Uncle Maddock.` },
  moond: { look: async () => D(`t: The moon dial. It says ${MOON[mset()]}. There's a little handle.`), use: async () => moonTurn(), take: `t: Gran, NO.
      g: I didn't say anything.` },
  chime: { look: `t: 'CHIMES.' If that goes, every bell in the building goes with it.`, use: `t: It's fighting me. It's got a spring in it like a mule. This wants somebody with a hairpin.` },
  wladder: { look: `t: It goes up to the big gold wheel. All the way up. In the dark.`, use: `t: I got four rungs up, and my knees sent a letter of resignation.` },
  wheels: { look: async () => D(F().geared ? `t: It's all stopped. Every wheel. It's so quiet you can hear people not breathing.` : `t: They're all turning each other. The little ones go like mad, and the big one hardly bothers. But if the big one stopped, they'd all stop.`) },
  holm: { look: `t: Casimir Holm. I thought he'd be bigger. He looks like somebody's tired uncle. Not one of mine.`, talk: async () => holmTalk(), use: async () => holmTalk(), take: `t: I'm not taking anything off anyone.` }
});
U({
  'fen>shopw': async () => {  if (F().hatted) return D(`f: One hat's plenty. He's only got the one head.`); F().hatted = 1; return D(`f: Gentleman's silk, seven and a quarter. It's not even stolen. I MADE that.
    +tophat $tophat
    f: An' I want it back without a dent.`); }, 'fen>statue': `f: I've already had the shoes off him. I put 'em back. I was goin' through a phase.`,
  'tophat>mossop': `x: Very nice, sir. Whose is it?`, 'tophat>statue': `t: He's got one.`,
  'maddock>mossop': async () => { if (!F().inspector) return D(`o: Evening, squire! I'm an inspector!
      x: You're a Latch.
      o: ...How'd he know?
      t: You look like one. You need to look like somebody else. From the neck up, at least.`);
    await stroll('terraces', 'mossop', 1600); await D(`o: You there! My good man! Inspector of Closures!
      x: ...Inspector of what, sir?
      o: CLOSURES! I'm told this Office is closed! I'm here to see that it's closed PROPERLY!
      x: It's very closed, sir.
      o: So you SAY! Is it closed on the inside? Have you LOOKED?
      ~700
      x: I... I'm on the outside, sir.
      o: So you've been guardin' a door for a whole day, and for all you know it's WIDE OPEN in there!
      ~900
      x: Oh my word.
      o: I shall have to go in and check. Me, and my staff. This is my mother, she's the Deputy.
      g: Charmed.
      o: That's the Hat Officer. That's the Boy. And that's the... cat.
      x: Go in, sir! Go in! Please! And if it IS open, sir, you won't tell Mr Holm?
      o: My lips are sealed. PROPERLY.`); G.f.inside = 1; sfx('snip'); await enter('hall', 300, 890); },
  'gran>odoor': `g: Bolted on the inside, with fourteen stone of doorman stood on the outside. I'm a locksmith, not a cannon.`, 'fen>odoor': `f: No windows under twenty feet, an' the ones over it have got spikes. They've met us.`, 'maddock>odoor': async () => USE['maddock>mossop'](), 'gran>mossop': `g: I could have his buttons off. All of 'em. He'd not know till he bent over.
    t: That's not what we're here for, Gran.`, 'fen>mossop': `x: Madame de Latche! What an honour! The wife adores your pheasant!
    f: Zut alors.`, 'evidence>mossop': `x: No cats.
    t: She's not a cat, she's Evidence.
    x: Then she's admissible, but she's not coming in.`, 'order>mossop': `x: That's an order to put back a day. We've not got a day to put it back on. You see the difficulty.`,
  'fen>number': async () => { if (F().served) return D(`f: I'm not doin' it twice.`); if (!F().ticketed) return D(`f: I can have it say anythin' you like. What d'you want it to say?
      t: I don't know. I haven't got a number yet.`); await stroll('hall', 'fen', 1400); const n = npc('hall', 'fen'); await tween(v => { n.y = 880 - 210 * v; }, 0, 1, 700); sfx('snip'); await wait(400); sfx('snip'); G.f.served = 1; await wait(300); await tween(v => { n.y = 670 + 210 * v; }, 0, 1, 500); sfx('chime'); return D(`crowd: NOW SERVING. NINE THOUSAND. FOUR HUNDRED. AND ELEVEN.
      t: That's ME!
      f: Skipped nine thousand people. I feel a bit bad about that.
      ~400
      f: No, I don't.`); }, 'maddock>number': `o: I could knock it down for you.`,
  'ticket>pym': async () => pymTalk(), 'order>pym': async () => F().docketed ? D(`y: That's a lovely order. But it's the docket I want stamping.`) : pymTalk(),
  'docket>vane': async () => D(`v: I'd want to see some weather, young man. Actual weather. From today.`),
  'order>vane': async () => { if (!has('docket')) return D(`v: Very handsome. What is it for?`); return D(`t: What about this? It's the order. It's been with me all day.
      v: Let me see. Hm. Salt. That's harbour.
      ~400
      v: A snowflake, pressed flat. High pass, northerly. What's this grey hair?
      t: That's local.
      v: And it's DAMP. That's not rain. That's spray. That's fresh water, falling, forty fathoms, in evening light. I haven't seen that on a document in nineteen YEARS.
      ~700
      v: My father used to take me to look at that.
      ~500
      v: There was weather. There was a GREAT DEAL of weather. Give me that docket.
      -docket +stamped`); },
  'stamped>pym': `y: 'Weather observed: some.' Oh, he IS careful. Well! It's official. There was a day, and you've lost it, and you're entitled to put it back.
    -stamped -ticket +vaultslip
    y: That'll get you into the vault. If you've got the key.
    t: Where's the key?
    y: Ah.`,
  'vaultslip>vault': `t: There's nobody here to show it to. It just wants the key.`,
  'evidence>tubes': async () => { if (F().keyed) return D(`t: She's been. She didn't think much of it.`); if (!F().tubeseen) await ACT.tubes.look(); if (!has('vaultslip')) return D(`t: I could send Evidence to Evidence. I can't think why I'd want to, yet. It just feels right.`);
      return menu(() => [["Tube one: Weather, Upper.", `#whoosh ~1200 #hiss
        t: She's back. She's wet, and she's got a small cloud.
        v: That's MINE!`, 1], ["Tube two: Umbrellas, Lost.", `#whoosh ~1200 #hiss
        t: She's back. She's sent me an umbrella. She's inside it.`, 1], ["Tube three: Evidence.", `t: Evidence. There's a key in there. It's shiny, it's important, and it belongs to SOMEBODY ELSE.
        #whoosh ~900
        t: Thoop.
        ~1600
        y: What did you send?
        t: Evidence.
        y: Oh, that's quite all right, then.
        ~1200 #hiss
        t: She's BACK! And she's got... Evidence, is that the KEY?
        #meow
        !keyed +guardkey $guardkey
        t: She's left them half a mouse. I think that's a receipt.`, 1]]); },
  'gran>tubes': `g: I'm not that kind of evidence.`, 'maddock>tubes': `o: I got stuck in one of them once. Long story. Well. LONG.`,
  'guardkey>vault': async () => { if (F().vkeyed) return; sfx('snip'); return D(`!vkeyed
      t: It turned! ...It hasn't opened.
      g: That's only half of it. There's a combination, and I do them by ear.
      ~400
      crowd: STAMP. STAMP. STAMP.
      g: And I can't hear myself THINK with them two at it. Can't you make them stop?`); },
  'gran>vault': async () => { if (!F().vkeyed) return D(`g: Two-part lock. Key first, then the wheel. Find me the key.`); if (!F().quiet) return D(`g: Shh. Shh... Click. No, that was a stamp. Cl... STAMP. It's no good, boy, it's like doing it in a drum. Get them two to go HOME.`);
      await stroll('hall', 'gran', 1130); await D(`g: Hush, now. Everybody.
        ~900
        #snip ~700 #snip ~1000
        g: Hello, my love. Aren't you a stiff old thing.
        #snip ~800
        o: Forty years, I've never seen her do it. She always said look the other way.
        g: You can look. It's not a crime.
        ~500 #snip ~300 #rumble`); G.f.vaulted = 1; await D(`g: There.
        ~400
        g: Nobody's ever opened that. Not in two hundred years. And I can't tell a SOUL.`); await enter('clocks', 1840, 890, -1); },
  'maddock>vault': `o: I leaned on it. It leaned back.`, 'maddock>pym': `y: Are you lost, sir?
    o: All my life, miss.`, 'fen>pym': `f: Lovely blouse. Is that real mother-of-pearl?
    g: FEN.`, 'fen>gapday': `f: I could reach that. But we've got to put it back in the BOOK first, or it's only a bit of card.`, 'fen>calendar': `f: Nice paper.`, 'fen>tubes': `f: I've been down worse.`,
  // ---- the Works
  'fen>wladder wheels fen>wheels': async () => gearJob(), 'gran>chime': async () => chimeJob(), 'maddock>weight': async () => weightJob(),
  'maddock>chime': `o: It bit me!`, 'gran>weight': `g: I'm seventy-three.`, 'fen>weight': `f: It's not climbin', it's haulin'.`, 'gran>cage': `g: It's not a lock, it's a riddle. When everything stops, it'll open itself. Read the plate.`, 'maddock>cage': `o: I could bend it. Would that be cheating?
    t: Yes.
    o: Thought so.`, 'evidence>cage': `t: She got her head through. Then she got it back. We don't talk about it.`, 'fen>moond': `f: It's pretty. I'm not touchin' it. I'm NOT.`, 'gran>moond': `g: Leave me out of it. If I touch that, it's comin' home.`, 'maddock>wladder': `o: It'd take me. I don't know that it'd give me back.`,
  'gran>holm': async () => pickPen(), 'fen>holm': `h: Is that... are you the hat lady?
    f: Non.`, 'maddock>holm': `o: Shall I sit on him?
    t: No, Uncle Maddock.`, 'evidence>holm': `h: Please keep that animal off me. I'm allergic to... to most things.`, 'order>holm': `h: I know what it is. I've been dreading it for a week.`, 'order>cage': async () => cageTry(), 'quill>cage': async () => writeDay(), 'pole>cage': `t: It's a book. I'm not lighting the book.`
});
USE['fen>wladder'] = USE['fen>wheels'] = () => gearJob(); delete USE.wheels;
C({ 'maddock+tophat': `-tophat !inspector #get
  o: How do I look?
  ~400
  g: Like a bailiff's funeral.
  o: I feel TALLER. I feel like I own a horse.` });
A({
  // the terraces
  lady5: { look: async () => D(F().tiaraback ? `t: Lady Pettibone's got her tiara on, and a parrot on her tiara.` : `t: Lady Pettibone. She keeps patting the top of her head, as if something ought to be there.`), talk: async () => lady5(), use: async () => lady5() },
  odoor: { ...ACT.odoor, use: async () => ACT4door(), look: async () => F().ch4 ? D(`t: The Office of Days. Big door. Bigger doorman.`) : D(`t: The Office of Days. It's got pillars. There's a sign on the door, 'Closed, there being no today.'
      t: That's where the Almanac is. That's where my day goes.`) },
  oclock: { look: async () => D(`t: It says ten to four. It's been ten to four since I got here. I think it's the only clock in Solgram that's lying on PURPOSE.`) },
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

  'quill>quibb': `q: That is the Astronomer Royal's own pen. The Department has seen it only in engravings. Kindly do not wave it about.`,

});  USE['key>plank'] = () => plankBox('key'); USE['quill>plank'] = () => plankBox('quill');

{ const pl = ACT.plank; const pl0 = pl.use; pl.use = async () => F().ch3 ? D(`c: I'm not sailing tonight! I'm practising! I've looked at two whole ropes!`) : pl0(); }
}

export { START4, chapterFour, doorTry, keelTalk, pelTalk, setup4, tullTalk };
