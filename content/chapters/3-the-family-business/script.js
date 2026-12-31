/* Chapter three: The Family Business. A day outside the law, and four relatives to talk into doing something decent. */
import { pelTalk1, tullTalk1 } from '../1-good-character/script.js';
import { keelTalk2, marlTalk } from '../2-the-long-way-up/script.js';
import { LEDGER } from '../../items.js';
import { ROOMS } from '../../rooms/index.js';
import { owe } from '../../../src/engine/bag.js';
import { T } from '../../../src/engine/draw.js';
import { $fade, enter, move, tween } from '../../../src/engine/move.js';
import { music, sfx } from '../../../src/engine/sound.js';
import { card, overlay, say } from '../../../src/engine/speech.js';
import { F, G, actor, anim, has, view, wait } from '../../../src/engine/state.js';
import { A, D, U, asFn, menu } from '../../../src/script/dsl.js';
import { beginChapter } from '../../../src/script/run.js';
import { ACT, OPEN, START, USE } from '../../../src/script/tables.js';

const START3 = () => { G.f = { ...G.f, applied: 1, slipsigned: 1, goosesleep: 1, wicked: 1, wick: 1, job: 1, lit: 1, crab: 1, skim: 1, tull: 1, read: 1, wool: 1, metpel: 1, woolback: 1, ref: 1, seen: 1, seenfalls: 1, done: 1, ch2: 1, form: 1, scarf: 1, metmarl: 1, glass: 1, sail: 1, order: 1, metkeel: 1, signed: 1, back: 1, wet: 1, done2: 1 }; G.inv = ['pole', 'order', 'key']; for (const [k, d] of [['slip', 1], ['wick', 1], ['pole', 1], ['wool', 1], ['skimmer', 1], ['fire', 1], ['pole2', 0], ['glass', 1], ['line', 1], ['beater', 1], ['icesaw', 1], ['letters', 1], ['mug', 1], ['gap', 0], ['brush', 1], ['flame2', 1], ['ink', 1], ['key', 0]]) if (!G.led.some(l => l[0] === k)) G.led.push([k, d]); anim.water = anim.umb = 1; };
async function chapterThree() {
  START3(); G.f.ch3 = 1; if (G.room !== 'market') await enter('market', 960, 870); await card('Chapter three', 'The Family Business');
  await D(`t: I've got a signed order for a whole day in my pocket, and it's starting to curl.
    t: Mrs Quibb'll know where it goes.`);
}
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
  await overlay(`<div class="end"><h2>Meanwhile, today</h2><p>The Edge-fall ran, on a day that officially wasn't there. All of Solgram heard it.</p><p>Tobin has a signed order, a borrowed key, and until the last bell to write one day into the most closely guarded book in the city.</p><p>It's time to visit his gran.</p></div>`, 'On to chapter three'); await chapterThree(); }

// ---- conversations
async function quibb3() {

  if (!F().badge) return D(`t: Mrs Quibb! I got it signed!
    q: So I see. And in ink. With... is that cat hair?
    q: Well. It is in order. But a signature is only a promise, Mr Latch. It must be ENTERED. In the Master Almanac, in the vault of the Office of Days, before the last bell tonight.
    t: Can I just hand it in?
    q: The Office is shut today. There being no today.
    ~600
    t: So it can't be put back, because it's gone, and it's gone, because it hasn't been put back.
    q: You have a gift for administration.
    ~400
    q: I will observe one other thing. The law of Solgram applies on any day of the calendar. I have read it. Twice. It says nothing whatever about a day that is NOT in the calendar.
    t: What does that mean?
    q: It means that until the last bell, Mr Latch, there is no such thing as a crime. I expect that by now somebody has noticed. I have bolted the hatch.
    ~700
    t: Nothing's a crime. All day. And I'm the only one in my family who ISN'T a...
    t: Oh no.
    t: Oh, NO. I need Gran.
    q: Topside will not admit a boy with a pole. It will, however, admit the Lamp Office. You have been on duty since yesterday, and I believe I omitted to give you this.
    !badge +badge
    t: It's a badge.
    q: It is a very small lamp. Kindly do not cry on it, it is brass.`);
  return menu(() => [
    ["Where's the Almanac again?", `q: In the vault of the Office of Days, on the Upper Terraces. Behind a door, behind a desk, behind a queue.`],
    ["Is EVERYTHING legal?", `q: Nothing is illegal. It is not at all the same thing. I have been watching Mr Tull. He has been giving people the right change, out of sheer nerves.`],
    ["How do I get people out of the Clink?", `q: One does not. However. A sentence is counted in days. If there is no day, I do not see what they are being held FOR. You might put that to the gaoler. Politely.`],
    ["Bye, Mrs Quibb.", `q: Until the last bell, Mr Latch. After that, the Department will have seen everything.`, 1]
  ]);
}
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
async function dennick3() {
  return menu(() => [
    F().cuthask && !F().goosecorner && ["Could I borrow the Admiral?", `e: What for?
      t: To stand on a corner and look at people.
      e: She'd be good at that. But she won't walk to market for humming, son. Humming's for sleeping. She'd want a MARCH. She'd want it sung.
      t: Well, sing it, then.
      e: It's forbidden! It's on the...
      ~500
      t: Mr Dennick. There isn't a today. There's no rules on it.
      ~900
      e: There's no rules.
      t: Not till the last bell.
      e: I could sing. In the street. With INTENT.
      ~700
      e: Stand back from that window, son.`, 0],
    F().cuthask && !F().goosecorner && ["Go on, Mr Dennick. Sing.", async () => { sfx('bell'); await wait(400); sfx('honk'); await D(`e: OOOOOOH, THE ADMIRAL SAILED ON A MONDAY...
      crowd: HONK!
      e: ...WITH A CREW THAT WAS MOSTLY CHEESE...
      crowd: HONK! HONK!
      ~400
      t: She's up! She's marching! She's got her CHEST out!
      crowd: Is that DENNICK? Is that Dennick SINGING?
      crowd: Open the window! OPEN THE WINDOW, HE'S SINGING!`); await $fade(async () => { G.f.dsing = 1; G.f.goosecorner = 1; owe('goose'); G.f.guard = 1; });
      await D(`t: He's gone right up Sump Street with his arms out and a goose in front of him, and there's people hanging out of every window in the stacks.
      t: Nobody asked him to stop. Eleven years, and nobody'd ever actually wanted him to.
      ~400
      t: And there goes Small Cuthbert, the other way. He's going to guard a DOOR.`); return true; }],
    ["Did you see the Edge-fall?", `e: I heard it. It's in B flat. I'd forgotten that.`],
    ["Bye, Mr Dennick.", `e: Mind the wet bit.`, 1]
  ].filter(Boolean));
}
async function A3hock() { F().sallowknow = 1; return D(`t: It's shut. It's shut and barred, and there's a wardrobe against the inside.
    s: GO AWAY! There's no LAW out there! I've forty years of other people's things in here, and nobody to stop them coming to get them!
    t: It's only me, Mother Sallow. It's Tobin.
    s: It's a LATCH! On a day with no LAW! I'm putting another wardrobe!
    t: What if there was somebody to stand on the door? Somebody really big?
    ~500
    s: ...HOW big?`); }
async function sallow3() {

  return menu(() => [
    has('pawn') && ["I've got a ticket for this.", async () => USE['pawn>sallow']()],
    !F().coat && ["Could I have Uncle Maddock's coat?", async () => coatTalk()],
    ["Is Cuthbert working out?", `s: He said 'good evening' to me. In that voice. I've not felt so safe since my husband left.
      b: It's a nice door.
      s: I'm keeping him. I don't care what day it is.`],
    ["Bye, Mother Sallow.", `s: Show me your hands. ...Oh, never mind. Go on.`, 1]
  ]);
}
async function coatTalk() {
  if (F().coat) return; return D(`s: That's four pounds two and six with the interest.
    t: I haven't got four pounds two and six. I've got a badge and a cat.
    ~400
    s: What's he want it for? He's in the Clink.
    t: I want to ask him to do something good, and I think he'd be braver in his coat.
    ~900
    s: Something good. Maddock Latch.
    s: ...He did cry, you know. I told you it was a shilling for the crying. It wasn't. I just couldn't stand it.
    s: Take it. LENT. If he does something good in it, he can keep the thing.
    !coat +coat $coat`);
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
async function fenTalk() {
  if (F().ladyhappy) return D(`t: Auntie Fen? She's gone. She doesn't want the hat.
    f: ...Say zat again?
    t: She's got the real parrot back, so she doesn't need one on a hat.
    ~500
    f: Eleven weeks. Eleven weeks I've been sewin' feathers on that woman's bonnet, and callin' it chic.
    f: I'm so BORED, Tobe. I'm so bored I've been payin' my TAXES.
    t: I need you for a job.
    f: Now you're talkin'. What're we takin'?
    t: We're not taking anything. We're putting something back.
    ~1200
    f: Puttin' it BACK.
    t: In the most guarded vault in Solgram. In the dark. Past everyone. And nobody'd ever know we'd been.
    ~800
    f: ...That's never been done.
    t: No.
    f: In eleven generations, nobody's ever done one BACKWARDS.
    ~400
    f: Oh, I'm in. I am SO in. Let me get out of these shoes.
    !fenin
    t: That's one.`);
  if (F().metfen) return menu(() => [
    ["Auntie Fen, PLEASE.", `f: Shh! I've a fittin' in five minutes!`],
    ["What's the hat for?", `f: It's for 'er Ladyship. She's lost her parrot, an' she wants one on a hat, to remember it by. I'm not free till it's done.
      f: An' it'll never be done, because every time I show her she cries on it, an' the dye runs.
      !parrotknow`],
    ["Aren't you happy here?", `f: I've got a shop. I've got a name. I've got a CAT-FLAP. It's everythin' I ever wanted to steal.
      ~400
      f: It's a bit quiet.`],
    ["Bye, Madame.", `f: Au revoir, small smelly boy.`, 1]]);
  F().metfen = 1; return D(`t: Auntie Fen?
    f: Pardon? I do not know zis name. I am Madame de Latche. From Paree.
    t: Where's Paree?
    ~600
    f: ...It's abroad.
    t: You've got your hat on backwards, Auntie Fen. And you've got the Sump Street clock's little hand in your hair.
    f: KEEP YOUR VOICE DOWN! D'you know how long it's took me to be respectable? I've been respectable for SEVEN MONTHS! I've got GLOVES!
    t: I need your help.
    f: I've got customers. I've got 'er Ladyship there, waitin' on a hat. Come back when I'm not legitimate.`);
}
async function ladyTalk() {
  F().parrotknow = 1; if (F().ladyhappy) return D(`l: He said it! He said it AGAIN!
    z: MIND THE STEP, REGINALD!
    l: He's a little louder than I remember.`);
  return menu(() => [
    ["Are you all right, my lady?", `l: I've lost Percival.
      t: Is that your husband?
      l: Good heavens, no. I know exactly where HE is. Percival is my parrot.
      l: He went out of the window on the first of the month. I have offered a reward. I have had a man paint it on the clouds.`],
    ["How would I know him?", `l: He only ever says one thing. My late uncle Reginald taught him. Reginald was about to go down to the cellar, and Percival was trying to help.
      l: 'Mind the step, Reginald.'
      ~400
      l: He didn't, of course.
      !phrase
      l: It's all I have left of either of them.`],
    F().parrotseen && ["What if somebody found him?", `l: If you could bring him back to me, I should be so happy that I shouldn't need this dreadful hat.`],
    ["Goodnight, my lady.", `l: Is it? Nobody's said.`, 1]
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
async function griceTalk() {

  if (F().freed) return D(`j: It's very quiet. I've put the kettle on for four, out of habit.`);
  return menu(() => [
    !F().form12 && F().boardseen && ["If nobody's served today, why are they here?", `j: I'm sorry?
      t: They're in for days. So many days each. And today isn't a day. So they can't be serving it.
      ~700
      j: Oh dear.
      t: So today they're just... two people you've locked in a room.
      ~900
      j: Oh, DEAR. Oh, that's terrible. That's kidnap. I've been kidnapping people since BREAKFAST.
      t: It's all right, Mr Grice.
      j: It's NOT all right! I gave them PORRIDGE!
      j: There's a form. There's always a form. Form Twelve, Release for Want of a Day. I'll need somebody respectable to say they'll keep an eye on them. Somebody I can believe.
      !form12 +release`, 1],
    F().form12 && !has('signedrelease') && ["Who counts as respectable?", `j: Somebody who tells the truth when it's awkward. I'd take a bishop at a pinch. But if I had my choice, it'd be Pel.`],
    ["Is Gran behaving?", `j: She's been teaching the others whist. She now owns the building.`],
    ["Can't you just let them out?", `j: I'd love to. I've got the key here. But they've got to be let out PROPERLY, young Tobin, or it doesn't count. You know about that.
      t: ...Yes. I do, actually.`],
    ["Bye, Mr Grice.", `j: Have a biscuit. Have two, there's no today, they won't show up.`, 1]
  ]);
}
async function maddockTalk() {
  if (F().coatback) return menu(() => [
    !F().spoonok && !has('spoon') && ["What's the matter?", async () => spoonScene()],
    F().put && !F().thimbled && ["Tell the one about the Bishop's silver.", async () => silver()],
    F().spoonok && ["Are you ready?", `o: I was born ready, Tobe. I was born with the midwife's watch.`],
    ["Bye, Uncle Maddock.", `o: Mind how you go. And whose, ha ha. ...Sorry. Habit.`, 1]]);
  return menu(() => [
    ["Uncle Maddock, I need your help.", `o: Tobe! My favourite nephew! What is it, a lookout? A leg-up? You want a small horse?
      t: I'm doing a job. I want to put something back.
      ~500
      o: ...Is that code?
      t: No.
      o: Ha! HAHAHA! Puttin' it... Mam! MAM! Tobe's told a joke!`],
    F().form12 && ["Aunt Pel would have to vouch for you.", `o: Pel? Oh. No. She won't, Tobe.
      t: Why not?
      o: She fed me for eleven years. I took her spoons.
      ~400
      o: I don't know why. I had a spoon.
      !pelspoon`],
    F().put && !F().thimbled && ["Tell the one about the Bishop's silver.", async () => silver()],
    ["What's it like in here?", `o: It's all right. It's dry. You get used to it.
      ~600
      o: You get used to it, Tobe. That's what's wrong with it. ...I miss my coat.
      !coatmiss`],
    ["Bye, Uncle Maddock.", `o: See you Gratia!`, 1]
  ]);
}
async function spoonScene() { return D(`o: I put my hand in the inside pocket. The one I never use. There's a hole in it, so I sewed it up, so I'd not lose anything.
    ~500
    o: Look.
    t: It's a spoon.
    o: It's PEL'S. I gave it her back, and then I took it again, on the way out the door. She never said a word. She just put one less out, next time.
    ~800
    o: I've been sat here thinking it's a laugh, being me. It's not that good a laugh, Tobe. I'm fifty-one. I'm TIRED of it.
    ~600
    t: That's what she's been waiting for.
    o: What is?
    t: You being tired of it. Can I have the spoon?
    +spoon $spoon
    o: Tell her... no. Don't tell her anything. Just put it back in the drawer.`); }
async function silver() {
  F().telling = T + 26; await D(`o: The BISHOP'S SILVER! Well. It's a Gratia, right, and there's twelve of 'em round the table, and your gran's come as the soup...
    g: Hee hee. I DID come as the soup.
    o: ...and he's got his eyes shut, and he's going 'For what we are about to receive...'
    g: HA! And I went...
    o: And she WENT...
    g: 'Not if I receive it FIRST!' HAHAHA! Oh, my ribs!`); F().telling = T + 14; return true;
}
async function granTalk() {

  if (F().granin) return D(`g: I'm in, aren't I? Get the paperwork done. I've never been let out by the FRONT before.`);
  return menu(() => [
    !F().put && ["Gran, I need you for a job.", `g: At last! I've been waiting twelve years to hear you say that! What are we having away?
      t: Nothing. I've got to put a day back in the Almanac.
      ~900
      g: Back.
      t: Yes.
      g: You want ME. 'Fingers' Latch. To break into the Office of Days. And LEAVE something.
      t: It's harder than taking, Gran.
      g: It is NOT. Any fool can leave a thing. I've left husbands.
      ~400
      g: Prove it. Here's my thimble. You put that back in my pocket without me feeling it, and I'll come.
      !put +thimble $thimble`],
    F().put && ["Any advice?", `g: I'll feel it if I'm paying attention. And I'm ALWAYS paying attention.
      ~400
      g: Except when that daft lump tells the one about the Bishop. I can't help it. I cry.`],
    ["What's it like, being the best thief in Solgram?", `g: Lonely, if you want to know. You can't ever tell anyone the good ones.`],
    ["Why did you want to teach me?", `g: Because you'd got the hands. I saw you put a baby bird back in a nest once. The mother never looked round.
      ~500
      g: I thought, what a WASTE.`],
    ["Bye, Gran.", `g: Stand up straight. Not THAT straight, you look like a witness.`, 1]
  ]);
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

// ---- what everything does
const inHall = () => false;

async function doorTry() {
  return D(`x: The Office is closed.
    t: Could I just...
    x: There being no today.
    t: Then what are you guarding?
    ~600
    x: ...Yesterday.
    x: Nobody comes in but staff and inspectors. Good evening.`);
}

const HAUL = ['hands', 'trumpet', 'tiara', 'jailkeys', 'asterisk'];

const outstanding = () => G.led.filter(l => !l[1] && LEDGER[l[0]] && l[0] !== 'goose');
async function ACT4door() { return D(`t: I can't just walk in with a bit of paper. That's exactly what they're expecting NOBODY to do, so there'll be a rule about it.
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

function setup3() {
START.three = () => { START3(); G.room = 'market'; G.x = 960; G.y = 870; }; OPEN.three = () => chapterThree();

A({
  stairs: { go: true, look: async () => F().ch3 ? D(`t: Two hundred and twelve steps to daylight.`) : D(`t: Two hundred and twelve steps to daylight. There's a man at the top who asks for your papers and then laughs.`),
    use: async () => { if (!F().ch3) return D(`t: Not yet. When I go up those stairs I'm going up them with a job.`); if (!F().badge) return D(`t: The man at the top'll want papers. I should see what Mrs Quibb can do.`);
      if (!F().climbed) { F().climbed = 1; await D(`t: Two hundred and twelve steps. I'm going up them with a job.`); await enter('terraces', 220, 880); return D(`t: He asked for my papers. I showed him the badge.
        ~400
        t: He didn't laugh. He said 'Evening, Lamps.'
        ~400
        t: I'm going to remember that when I'm OLD.`); } return enter('terraces', 220, 880); } },
  down: { go: true, look: `t: 'Lower Levels. Please Do Not.' It's the only sign up here that says please.`, use: async () => enter('market', 400, 850) },
  fleft: { go: true, look: `t: Back along the pipe to Lamp Seven.`, use: async () => F().back && !F().ch3 ? D(`t: Not yet. I've got a key and a waterfall.`) : enter('edge', 1930, 870, -1) },
  // ---- the corner
  cuthbert: { look: `t: Small Cuthbert. There was a bigger one, but he moved away. This is his corner. He's been standing on it for six years.`, talk: async () => cuthTalk(), use: async () => cuthTalk(), take: `b: You can try. I'll wait.` },
  mgoose: { look: `t: The Admiral's got the corner. Nobody's come within twenty feet of it. Somebody threw her a shilling.`, talk: `t: Everything all right, Admiral?
      crowd: HONK.
      t: Very good, sir.`, take: `t: She's on duty.`, use: `t: She's on duty.` },
  goose: { ...ACT.goose, use: async () => F().ch3 ? D(`t: She only goes anywhere for Mr Dennick. And only if he sings.`) : F().goosesleep ? D(`t: Let sleeping geese lie. It's the first rule of the stacks.`) : ACT.goose.talk() },
  // ---- the tram
  harbin: { look: `t: It's the man who was asleep. He's stood up. He looks like somebody who's just found out the floor's real.`, talk: async () => harbinTalk(), use: async () => harbinTalk(), take: `t: He's only just got himself back.` },
  tstop: { go: true, look: async () => F().tram ? D(`t: The tram. She's waiting. He rings the bell every time he thinks nobody's listening.`) : D(`t: 'Harbour and Clink.' There's a tram stop, and rails, and no tram. And a lot of people looking at their watches, which have all stopped being right.`),
    use: async () => { if (!F().tram) return D(`t: Excuse me, when's the next tram?
        crowd: There ISN'T one. There's no DRIVER. They've been short of drivers since the last one went... since he went wrong.
        !tramknow
        t: Went wrong how?
        crowd: He just stopped. He used to go down and look at where that waterfall was.`); return tramMenu(); } },
  htram: { go: true, look: `t: The tram up to the terraces. Ned's polished the bell. He's polished the RAILS.`, use: async () => F().tram ? tramMenu() : D(`t: No tram. No driver.`) },
  gout: { go: true, look: `t: 'Way Out (others).' My family's never been others before.`, use: async () => tramMenu() },
  // ---- the terraces
  fen: { look: `t: 'Madame de Latche.' She's got gloves, and a French accent, and Auntie Fen's nose.`, talk: async () => fenTalk(), use: async () => fenTalk(), take: `f: One does not TOUCH ze Madame.` },
  lady: { look: `t: That's Lady Pettibone. Everything she's got on is worth more than our street, and she's been crying on all of it.`, talk: async () => ladyTalk(), use: async () => ladyTalk(), take: `t: I'm twelve. I don't know what I'd do with one.` },
  shopw: { look: `t: Hats. That one's got a whole pheasant on it. It looks as if it landed there and lost heart.`, take: `t: I've got a hat. It's got a past.`, use: `t: 'Ring for Madame.' She's stood right there.` },
  statue: { look: `t: It's a man in a tall hat, pointing at something. 'Sir Aldous Tack, who fixed the date of Gratia.'
      t: It must've been broken.`, talk: `t: Good evening, sir.
      ~600
      t: He's the politest person I've met up here.` },
  oclock: { look: `t: It says ten to four. It's been ten to four since I got here. I think it's the only clock in Solgram that's lying on PURPOSE.` },
  odoor: { look: async () => D(`t: The Office of Days. It's got pillars. There's a sign on the door, 'Closed, there being no today.'
      t: That's where the Almanac is. That's where my day goes.`), use: async () => D(`t: I can't just walk in with a bit of paper. That's exactly what they're expecting NOBODY to do, so there'll be a rule about it.
      t: I need people who know about getting into places. I know some people like that. I've been trying not to.`), talk: `t: HELLO?
      ~600
      t: It's a very expensive kind of nothing.` },
  tview: { look: `t: You can see all the way down to the harbour. All those roofs. And right at the bottom there's a sort of dark bit where the picture stops.
      t: That's us.` },
  // ---- the Clink
  gran: { look: `t: My gran. 'Fingers' Latch. She once took the Bishop's silver off the table while he was saying grace.
      t: She's got a rug, and a kettle. She says it's the nicest place she's ever been put.`, talk: async () => granTalk(), use: async () => granTalk(), take: `g: Better men have tried, and I had THEIR watches.` },
  maddock: { look: `t: Uncle Maddock. He's been in here so many times they've worn a dip in the bed for him.`, talk: async () => maddockTalk(), use: async () => maddockTalk(), take: `o: You'll want a wheelbarrow, Tobe. I know a man.` },
  grice: { look: `t: Mr Grice, the gaoler. He always saves me a biscuit. He once locked himself in for a week, because he'd been short with somebody.`, talk: async () => griceTalk(), use: async () => griceTalk(), take: `j: I'm afraid I'm the property of the city, young Tobin.` },
  dayboard: { look: async () => { F().boardseen = 1; return D(`t: 'Days served today.' And then a big nought.
      j: I didn't know what else to put. There isn't a today, so nobody can have served it.
      t: ...Nobody's served today?
      j: Not a minute. It's weighing on me.`); } },
  jkeys: { look: `t: The keys. They're just hanging there.
      j: I find people don't take things if you trust them.
      t: Has anybody ever...
      j: Your uncle. Every Gratia. He brings them back when it's teatime.`, take: `t: He trusts people. I'm not going to be the reason he stops.` },
  cellg: { look: `t: It's got a rug and an armchair and a shelf of ornaments. Every one of them's from somebody else's cell.` },
  cellm: { look: `t: It's a bed and a bucket. He's been counting the days on the wall. He's got to forty-five, but he's crossed some of them twice.` },
  vsign: { look: `t: 'Visiting: Gratia, two till three.' It isn't Gratia. It isn't anything. I think that means it's always visiting.` },
  parrot: { look: async () => { F().parrotseen = 1; return D(`t: A parrot. It's got a bit of string on its leg and a label: 'FOUND. LOUD.'`); }, talk: async () => parrotTalk(), use: async () => parrotTalk(), take: async () => F().phrase && F().parrotok ? parrotTalk() : D(`k: THAT'S MY PARROT! I FOUND HIM! FINDING'S HARD!`) }
});
Object.assign(ACT.marl, { talk: async () => F().ch3 ? D(`m: Can't hear you, son! ISN'T IT MARVELLOUS!
    t: Has it been running all this time?
    m: They sent a man to shut it off! He's over there! He's been stood looking at it for an HOUR!`) : marlTalk() });
U({
  'thimble>gran': async () => { if (!(F().telling > T)) return D(`t: I'll just...
      g: I felt that.
      t: I haven't done anything yet!
      g: I felt you THINK it.
      t: She's paying too much attention. I'd need her to be laughing. REALLY laughing.`);
    F().thimbled = 1; actor.reach = 1; await wait(700); actor.reach = 0; return D(`-thimble =thimble
      ~600
      g: Oh dear. Oh, my. Soup! ...Right. Come on, then, boy. Let's see you try it.
      t: I've done it.
      g: Don't be silly. I'd have...
      ~900
      g: ...
      ~900
      g: Well, I'll be HANGED.
      o: You very nearly were, Mam!
      g: He put it BACK. In MY pocket. In front of my FACE. Forty years, nobody's had a hand in this pocket that I didn't break.
      ~500
      g: You're right. It IS harder. When you take a thing, you only have to be gone. When you put it back, you've got to CARE where it goes.
      ~400
      g: I'm in.
      !granin`); },
  'pawn>sallow': `s: N. Harbin. One bell. I've had folk try to buy that. I've told them it's not for sale.
    s: He used to let me on without a ticket, when my knees were bad.
    -pawn +trambell $trambell
    s: No charge. Don't tell ANYBODY.`,
  'trambell>harbin': async () => { sfx('bell'); await D(`-trambell =trambell
      n: That's her.
      ~700
      #bell
      n: Listen to that. That's a B flat. That's the same note as the FALL.
      n: I'll need to wash my face. I'll need some boots. No. I'll need to go NOW, before I think about it.
      t: Mr Harbin? If you feel like stopping...
      n: Then I'll stop here. And have a look. And then I'll start again. I think that's the bit I'd got wrong.`); await $fade(async () => { G.f.tram = 1; }); return D(`t: He's gone up the steps two at a time. I can hear it already. 'Ting, ting.' All the way along the viaduct.
      m: That's Ned Harbin! He's STOPPED! He's letting them all have a LOOK!`); },
  'coat>maddock': async () => D(`t: I brought you something.
      ~400
      o: Is that... that's my COAT. That's my coat, Tobe! How d'you get it off Sallow? What did you have to give her?
      t: I just asked. She lent it. She said you can keep it, if you do something good in it.
      -coat !coatback =coat
      ~500
      o: Something good. In THIS? It'll think I've died.
      ~400
      o: Look at that. Thirty-one pockets. There's my jemmy, there's my other jemmy, there's my...
      ~900
      o: ...Oh.`),
  'spoon>pel': `t: This is yours, Aunt Pel.
    ~900
    p: Where'd you get that?
    t: Uncle Maddock. He'd sewn it into his coat so he wouldn't lose it. He didn't want me to say anything.
    p: Then what did he say, when he was telling you not to say anything?
    t: He said he's tired of it.
    ~1200
    -spoon =spoon
    p: Eleven years I left that door on the latch.
    ~600
    p: Well. There you are, then. Took him long enough. Give me that form, if you've got it.
    !spoonok`,
  'release>pel': async () => F().spoonok ? D(`p: Form Twelve. 'I undertake to keep an eye on the above.' Both eyes, I think, for your gran.
      ~400
      -release +signedrelease
      p: Tell Maddock there's soup. Tell him there's a spoon.`) : D(`p: Your gran? I'd sign for her tomorrow. She's a wicked old woman, and she knows it, and she sends me wool.
      t: It's for both of them. It's one form.
      ~500
      p: Then no, pet.
      t: He might be different now.
      p: He might. I hope so. But I'll not put my name to a hope. I've people here who'd go short if I'm wrong. When he's done with it, he'll bring me something back. They always do. It's how you can tell.
      !pelspoon`),
  'release>grice': `j: It wants signing, young Tobin. By somebody I can believe.`, 'release>quibb': `q: I have known your uncle since he was a lamp-boy. I could not possibly comment.`, 'release>tull': `u: I'd sign it! But nobody's ever believed me about ANYTHING!`,
  'signedrelease>grice': async () => { if (!F().granin) return D(`j: Pel's signed it! For the pair of them! Well, that's good enough for me. Are they both ready to come?
      g: I'm not going ANYWHERE till this boy shows me what he's made of!
      j: ...I'll wait, shall I?`);
    if (!F().coatback) return D(`j: That's in order. But your uncle's in no hurry. He's asleep.`);
    sfx('snip'); await D(`j: 'I'll watch the pair of them. Pel.' Oh, well, that's that, then. That's better than a wall.
      -signedrelease
      j: I'm letting you out, Mrs Latch. Mr Latch. I'm dreadfully sorry about today.
      g: You've nothing to be sorry for. You're a terrible gaoler, and a lovely man. I'll be back for the whist.
      o: By the FRONT door! Mam, we're going out by the FRONT!
      g: Don't touch anything on the way. We've got standards now. It's horrible.`); await $fade(async () => { G.f.freed = 1; }); return D(`t: Two out of the Clink${F().fenin ? ", and one out of a hat shop. That's everybody. They've gone on ahead, back to ours." : ". Now there's only Auntie Fen."}
      j: Good luck, young Tobin. Whatever it is. I shan't ask. I'll just hope.`); },
  'parrot>lady': async () => { await D(`t: My lady? Is this Percival?
      l: ...It can't be. He's so RED. Percival, darling, is it you?
      z: WHAT GULL?
      l: Oh.
      ~600
      t: Go on. Mind the...
      z: ...
      ~500
      z: Mind the step, Reginald.
      ~900
      -parrot =parrot
      l: Oh. Oh, there you ARE.
      l: How can I ever repay you? Would you like money? People do seem to.
      t: No, thank you. Could you just tell Madame de Latche you don't need the hat?
      l: The hat? Good heavens. I'd forgotten the hat. It was a dreadful hat.
      !ladyhappy`); }, 'parrot>fen': `f: Not on ME! Give it to HER! Quick, before she orders a matching muff!`, 'parrot>keel': `z: WHAT GULL?
    k: WHAT GULL?
    t: I'd better go before they set each other off.`, 'parrot>sallow': `s: Two shillings. Five, if you can get it to stop.`,
  'badge>pel': `p: Look at that. Look at YOU. Stand still. I'm not crying, it's the onions.
    t: You haven't got any onions.
    p: I've got them somewhere.`, 'badge>quibb': `q: Yes. It suits you. Do go away.`, 'badge>gran': `g: What's that, a badge? Who'd you have it off?
    t: Nobody. It's mine.
    ~500
    g: Good Lord.`, 'badge>maddock': `o: I had one of them! For a morning! ...Is it as heavy as I remember?`, 'badge>tull': `u: An OFFICIAL! In my QUEUE! Have a bun! Have it for the full price, so nobody can say anything!`, 'spoon>maddock': `o: Don't show it me, Tobe. Just take it back.`,
  'order>odoor': `t: It's shut. I'm not posting a whole day through a letterbox.`, 'order>quibb': `q: It is perfectly in order. It is merely in the wrong place. I sympathise.`, 'coat>pel': `p: That's Maddock's. It's got my second-best teatowel in the lining. ...Give it him. It's cold in there.`
});
USE['thimble>maddock'] = asFn(`o: Not me, Tobe! You want to do HER!`);
// everyone's home: the family council
ROOMS.cistern.onenter = async () => { if (F().ch3 && F().freed && F().fenin) await council(); };
A({
  mossop: { look: `t: The doorkeeper. 'E. Mossop.' He's got more braid than a horse. I think he comes with the building.`, talk: async () => doorTry(), use: async () => doorTry(), take: `x: I beg your pardon?` },
  shopw: { ...ACT.shopw, take: async () => D(`t: I've got a hat. It's got a past.`) },

  // ---- the Works

});
U({

        'order>mossop': `x: That's an order to put back a day. We've not got a day to put it back on. You see the difficulty.`,

  // ---- the Works

});
A({
  // the terraces
  lady5: { look: async () => D(F().tiaraback ? `t: Lady Pettibone's got her tiara on, and a parrot on her tiara.` : `t: Lady Pettibone. She keeps patting the top of her head, as if something ought to be there.`), talk: async () => lady5(), use: async () => lady5() },
  odoor: { ...ACT.odoor, use: async () => ACT4door(), look: async () => D(`t: The Office of Days. It's got pillars. There's a sign on the door, 'Closed, there being no today.'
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

});  USE['key>plank'] = () => plankBox('key');

{ const pl = ACT.plank; const pl0 = pl.use; pl.use = async () => F().ch3 ? D(`c: I'm not sailing tonight! I'm practising! I've looked at two whole ropes!`) : pl0(); }
}

export { A3hock, START3, coatTalk, dennick3, keelTalk, pelTalk, quibb3, sallow3, setup3, tullTalk, waterScene };
