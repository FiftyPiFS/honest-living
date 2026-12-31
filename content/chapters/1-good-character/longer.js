import { dameTalk, finale, pelTalk1, signScene, tullTalk1 } from './script.js';
import { LEDGER } from '../../items.js';
import { RIGHT, dset } from '../../rooms/dome/room.js';
import { T } from '../../../src/engine/draw.js';
import { enter, npc, stroll, tween } from '../../../src/engine/move.js';
import { music, sfx } from '../../../src/engine/sound.js';
import { F, G, actor, anim, has, view, wait } from '../../../src/engine/state.js';
import { A, C, D, U, menu } from '../../../src/script/dsl.js';
import { beginChapter } from '../../../src/script/run.js';
import { ACT, USE } from '../../../src/script/tables.js';

async function quibbTalk() {

  if (!G.f.applied) {
    G.f.applied = 1;
    await D(`q: Name.
      t: Tobin Latch, ma'am. It's about the lamp-boy job.
      q: Latch. As in Maddock Latch? As in Fenella Latch? As in 'Fingers' Gran Latch?
      t: As in Tobin.
      q: The Department has nine Latches on file. Eight are under 'Losses'.
      q: Before I may lend a pole to a member of the public, I must be satisfied that he lives somewhere. Proof of Address. To be signed by a neighbour.
      t: I live just through there. You can see it from here. It's behind the goose.
      q: I can see a great many things, Mr Latch. I can only FILE the signed ones.
      +slip $slip
      t: Will any neighbour do?
      q: Any neighbour who will put it in writing that they know you.
      t: ...That's going to be Mrs Abbot, then. She's the only one who can spell us.`); return;
  }
  if (!G.f.job) {
    if (has('signedslip')) return USE['signedslip>quibb']();
    return menu(() => [
      ["What do I need again?", `q: One Proof of Address, signed by a neighbour. The Department suggests the Second Cistern, through the arch, on the grounds that you say you live there.`],
      F().dentalk && !F().humok && ["What's wrong with singing?", `q: Nothing whatever. It is merely forbidden. There was a complaint, eleven years ago. A tenor.
        t: What about humming?
        q: Humming WITH INTENT is forbidden. It says so on the notice.
        t: So what about humming without any intent?
        ~700
        q: ...I shall have to look that up.
        ~900
        q: The Department finds no regulation against humming which means nothing by it.
        !humok
        t: Can I tell somebody that?
        q: You may tell them it was not volunteered.`],
      ["How do I get past a goose?", `q: The Department does not acknowledge the goose.`],
      ["Bye, Mrs Quibb.", `q: The Department acknowledges your departure.`, 1]
    ]);
  }
  if (G.f.lit && G.f.ref) return finale();
  return menu(() => [
    ["What do I have to do again?", async () => D(`q: ${!F().wick ? 'Recover the wick. ' : ''}Light Lamp Seven${G.f.lit ? '. Which I observe you have done; I could read my own handwriting for the first time since spring' : ', at the Edge'}. Furnish one reference${G.f.ref ? '' : ' from a respectable person'}. Return the pole.`)],
    !F().wick && ["Where's the wick for this pole?", `q: Ah.
      q: Wicks are a separate issue. The wick for pole one was signed out nine years ago. To an M. Latch.
      t: Uncle Maddock was a lamp-boy?
      q: For a single morning. By lunchtime the wick was in the window of a pawnbroker's in the Second Cistern, beside a ticket. The Department has been meaning to write.
      t: So I've got to get back something my own uncle pinched, so I can use something you've lent me.
      q: That would be a very satisfactory symmetry, Mr Latch.`],
    ["Why did the last lamp-boy leave?", `q: He did not leave. Mr Wickes was seventy-four. He was the lamp-boy for thirty-one years.
      t: There's no promotion, then.
      q: There is a slightly longer pole.`],
    G.f.lit && ["Have you seen the notice at the Edge?", `q: I do not read notices, Mr Latch. I issue them.`],
    ["Bye, Mrs Quibb.", `q: The Department acknowledges your departure.`, 1]
  ]);
}

async function abbotTalk() {

  if (!F().goosesleep) { F().goosetalk = 1; return D(`t: Mrs Abbot? It's...
    crowd: HONK!
    a: Who's there? Is that thing still ON MY STEP?
    t: Yes, Mrs Abbot.
    a: Three DAYS I've been in here! I've had nothing but turnip and temper! I'm not opening this door till that goose is gone or quiet!`); }
  if (F().slipsigned) return D(`a: I've signed one thing for you, Tobin Latch. Don't get used to it.`);
  if (!has('slip')) return D(`t: Mrs Abbot? The goose is asleep.
    a: Then stop SHOUTING.`);
  return D(`t: Mrs Abbot? The goose is asleep.
    ~500
    a: ...So it is. Three days. I could kiss you. I shan't.
    t: Would you sign this? It's to say I live here.
    a: Well, you DO live here. I've got the headaches to prove it.
    ~400
    a: What's it for? Is it bail?
    t: It's a job.
    ~900
    a: Say that again.
    t: It's a job, Mrs Abbot. A real one. At the Lamp Office.
    a: A LATCH. Give me that pen. I want my name on this. I want to be able to say I was THERE.
    -slip +signedslip !slipsigned
    a: Your grandad stole my front door in the year of the flood, you know.
    t: I know. I'm sorry.
    a: He brought it back! It didn't fit! He said it wasn't worth the bother! ...Go on, off with you. You'll be late for being respectable.`);
}
async function dennickTalk() {

  F().dentalk = 1;
  return menu(() => [
    !F().goosesleep && ["Could you move your goose, please?", `e: She won't move, son. I've asked. I've begged. She's not slept in three days, that's what it is. She gets like it.
      t: Why can't she sleep?
      e: I used to sing to her. Every night since she was an egg. Then the notice went up.
      e: 'No singing.' And then underneath, 'We know it was you, Dennick.' In INK.`],
    ["Why did they ban singing?", `e: I hit a top note, and four panes went in the Lamp Office. Eleven years ago. I was a tenor, son.
      e: I'm a laundry now.`],
    !F().goosesleep && ["Couldn't you just hum?", `e: 'No humming with intent.' It's on the notice. And I couldn't hum WITHOUT any, could I? I mean every note.
      t: What if you didn't mean it?
      e: I'd need that official. I can't go losing my licence. I've got a goose to keep.`],
    F().humok && !F().goosesleep && ["Mrs Quibb says you can hum if you don't mean anything by it.", `e: She never.
      t: She looked it up. There's no rule against it. You've just got to have no intent.
      e: No intent. No intent. Right. I'm just a man, stood here, with some air coming out.
      ~600
      e: Hm hm hmmm. Hmm hm hm hmmmmm.
      ~900
      t: Oh. That's lovely, Mr Dennick.
      e: It's NOTHING. It's absolutely nothing. I'm thinking about soap.
      e: Hmmm hm hm hmmmmmm...
      !goosesleep
      t: She's going. Her neck's going. She's... she's OFF. She's gone all the way round and put her head under her wing.
      e: Three nights. Bless her. She's only little.
      t: She's really not, Mr Dennick.
      e: Eleven years I've not made a sound. Eleven YEARS, and all I had to do was not mean it.`, 1],
    F().goosesleep && ["Will you sing again one day?", `e: With intent? I'd want a very good reason, son. And no windows.`],
    ["Bye, Mr Dennick.", `e: Mind the wet bit. It's all the wet bit.`, 1]
  ]);
}
async function sallowTalk() {

  if (F().wick) return menu(() => [["Do you ever give anything back?", `s: When it's paid for.
      t: What if they can't ever pay?
      s: Then I keep it safe. You think I'm hard, boy. But there's things on these shelves I've dusted for thirty years, for folk who aren't coming back. Who else was going to?`], ["Bye, Mother Sallow.", `s: Show me your hands. ...Turn them over. ...Go on, then.`, 1]]);
  return menu(() => [
    F().job && ["Have you got a lamp wick?", `s: Nine years I've had that. M. Latch. Tuppence, and he owes me nine years' interest on it.
      t: It belongs to the Lamp Office.
      s: It belongs to whoever's holding the ticket.
      t: Who's holding the ticket?
      s: Your uncle ATE the ticket. He said it was evidence.
      !wickask
      s: But I'm a reasonable woman. I've a little problem with some rings. You sort that out, and I might find I'd mislaid a wick.`],
    F().wickask && ["What's the matter with the rings?", `!ringseen
      s: Bought three off a sailor. One's gold, two are brass. I know that much, because he laughed when he said it.
      s: My eyes have gone. If I sell a real one as brass, I'm ruined. If I sell brass as real, I'm in the Clink. So. Which one's worth stealing?
      t: ...I don't steal, Mother Sallow.
      s: You're a LATCH. It'll be in the blood.
      t: I can't tell. I'm sorry. I never did the course.
      t: I know somebody who could, though. She only ever takes things that are really worth something.`],
    ["Do you know my uncle?", `s: I've got his coat, his boots, his second-best teeth and both hands off a public clock. I know him better than his mother does.`],
    ["Bye, Mother Sallow.", `s: Show me your hands. ...Turn them over. ...Go on, then.`, 1]
  ]);
}
async function ringScene() {
  if (F().wick) return D(`t: She's retired.`);
  if (!F().wickask) return D(`t: She's looking at those rings on the counter. I don't like how she's looking at those rings.
    s: Is that YOUR cat?
    t: ...We've been seen together.`);
  await D(`t: Evidence. See those rings? They're Mother Sallow's. They're VERY precious to her. You're absolutely NOT to touch the good one.
    ~400
    s: What are you telling it for?
    t: She only steals things that are worth it. She's got standards.`); sfx('meow');
  await stroll('hock', 'evidence', 420); const c = npc('hock', 'evidence'); c.s = .66; await tween(v => { c.x = 420 + 760 * v; c.y = 706 - 200 * Math.sin(v * Math.PI) - 62 * v; }, 0, 1, 700); sfx('step');
  await D(`s: It's on my COUNTER.
    t: Shh. She's working.
    ~900
    t: Not the red one. She sniffed it, and she looked insulted.
    ~600
    t: Not the blue one. She sat on it.
    ~700`); sfx('snip'); await D(`t: The green one! She's got the green one!
    s: HOLD THAT CAT!`);
  sfx('meow'); tween(v => { c.x = 1180 + 900 * v; c.y = 644 + 190 * v * v; }, 0, 1, 800); await wait(500);
  await D(`t: Evidence. Drop it. DROP it. ...She's dropped it. She's only in it for the chase.
    s: The green one. Well, I'll be redeemed. Thirty years in the trade, and I'm out-valued by a cat.
    s: Here. One wick. If anybody asks, you found it down the side of something.
    +wick $wick !wick
    t: It's not mine either, Mother Sallow. It's going back where it came from.
    s: You're not very good at being a Latch, are you?
    t: No. I'm getting worse every day.`); c.x = 116; c.y = 706; c.s = .72;
}

// ---- what everything does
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

const pelTalk = async () => pelTalk1();
const tullTalk = async () => {   return tullTalk1(); };

function setup1b() {
/* Chapter one, the longer road: a home, a goose, a man who isn't allowed to sing, and a wick in hock. */

A({
  city: { go: true, look: `t: The Second Cistern. Four storeys of people who couldn't afford the first three.
      t: Topside calls it 'infrastructure'. We call it Mrs Abbot's, Dennick's, and the one with the goose.`, use: async () => enter('cistern', 260, 880) },
  cout: { go: true, look: `t: Back through the arch to Sump Street.`, use: async () => enter('market', 1290, 850) },
  hockin: { go: true, look: `t: 'Hock and Alterations.' She'll lend you money on anything, and alter it so you can't prove it was yours.`, use: async () => {  await enter('hock', 1880, 870, -1); } },
  hout: { go: true, look: `t: Out. There's a bell on it, a chain on the bell, and a padlock on the chain.`, use: async () => enter('cistern', 1930, 870, -1) },
  latch: { look: `t: 'Latch. Nothing to declare.' It's a joke. It's also a legal position.`, use: `t: Everybody's asleep. If I go in I'll have to tell them where I'm going, and then I'll have to say 'job' out loud.
      t: Auntie Fen fainted last time.`, take: `t: Somebody already did.` },
  beds: { look: `t: Overflow. When there's more than seven of us, the extra ones go on the deck. You get a better view and slightly more rat.`, use: `t: I'm not tired. I'm employed. Nearly.`, take: `t: They're all somebody's. Mostly they're several people's.` },
  lwin: { look: `t: That's the window I meant when I said third one up. We've come down in the world since. Two floors.`, },
  asign: { look: `t: 'M. Abbot. NO.'
      t: It doesn't say what to. She likes to keep it open.` },
  wheap: { look: `t: The neighbourhood heap. There's a bit of every house in it.`, take: `t: I've already got a coat.` },
  tub: { look: `t: Mr Dennick's tub. Other people's washing goes in, and comes out a bit cleaner and slightly more mixed up.`, use: `t: I had a wash at Brumaris. It's fine.` },
  lines: { look: `t: Shirts from topside. They send them down dirty and we send them back clean. It's the only thing that goes both ways.`, take: `t: Taking washing is how my cousin Pip got started. And finished.` },
  stacks: { look: `t: All that, held up by habit.
      t: There's four hundred people live in here. You can hear every one of them. After a bit you stop hearing them, and that's when you get worried.`, talk: `t: MORNING!
      ~600
      crowd: SHUT UP!
      t: That's Mr Peel. He's nice when he's up.` },
  goose: { look: async () => {  if (F().goosesleep) return D(`t: She's asleep. She looks almost legal.`); return D(`t: That's the Admiral. She's Mr Dennick's goose. She pays rent, and nobody's ever dared ask what with.
      t: She's sat on Mrs Abbot's step. Nobody goes in, and nobody comes out.`); },
    talk: `t: Good morning, Admiral.
      crowd: HONK.
      t: I only want to knock on the...
      crowd: HONK.
      t: I'll come back.`, take: `t: I've got ten fingers. I'd like to finish the day with most of them.`, use: async () => F().goosesleep ? D(`t: Let sleeping geese lie. It's the first rule of the stacks.`) : ACT.goose.talk() },
  abbot: { look: `t: Mrs Abbot's front door. It's the last real door in the row.`, use: async () => abbotTalk(), talk: async () => abbotTalk(), take: `t: That's how we lost ours.` },
  dennick: { look: `t: Mr Dennick. He does the washing for half of topside. He used to sing while he did it, and people used to open their windows.
      t: Now he just does it.`, talk: async () => dennickTalk(), use: async () => dennickTalk(), take: `e: You couldn't, son. I've tried to lift me, and I've had practice.` },
  // ---- the pawnshop
  sallow: { look: `t: Mother Sallow. She isn't anybody's mother. People just find it's safer to be polite.`, talk: async () => sallowTalk(), use: async () => sallowTalk(), take: `s: Go on. I'll give you eightpence for the hand.` },
  rings: { look: async () => (F().ringseen = 1, D(`t: Three gold rings. A red stone, a green stone and a blue stone. They're all very shiny.
      s: One's real. Two are brass and cheek. My eyes aren't what they were, and I'm NOT asking a jeweller. He'd laugh.`)), take: `s: I can see your hand, boy.
      t: I was only pointing.
      s: Point with your elbow.`, use: async () => ACT.rings.look() },
  hhands: { look: `t: A pair of clock hands. 'One careless owner.'
      t: Those are off the Sump Street clock. Uncle Maddock got the big one, and Auntie Fen got the little one.
      s: And they've never once paid the interest. In nine years, nobody on this street has known what time it was.
      t: I've noticed.`, take: `t: They're not mine to take back. I wish they were. I'd like to know if I'm late.` },
  hcoat: { look: `t: That's Uncle Maddock's coat! It's got thirty-one pockets, and that's just the ones he told the judge about.
      s: Pledged the morning they took him. He cried. I gave him an extra shilling, for the crying.`, take: async () => D(`t: It's Uncle Maddock's. Well. It's Uncle Maddock's NOW.`), use: async () => ACT.hcoat.take() },
  humb: { look: `t: Umbrellas. There's no rain in the undercity. I think people bring them in out of hope.` },
  hcrate: { look: `t: 'Miscellaneous (sad).'
      t: Baby shoes. A trumpet mouthpiece. Half a letter. I'm not going to look any more in there.` },
  shelfl: { look: `t: Books, vases, clocks. Every clock's telling a different time. I think it's the time they were brought in.` },
  shelfm: { look: `t: There's a label on each one. A name, and a date, and 'back by Gratia'. Some of those Gratias were before I was born.`, take: `t: Everything in here's been given up by somebody. It'd be like robbing them twice.` },
  pcuth: { look: `t: Small Cuthbert. He's guarding. He's extremely good at it. You just stand there and be a wall.`, talk: `b: Can't talk. Guarding.
      t: How's it going?
      b: Nobody's got past.
      t: Has anybody tried?
      b: ...That's how you know it's working.` },
  pcat: { look: `t: Evidence! What are you doing in a pawnshop? Are you SELLING or BUYING?`, talk: async () => ringScene(), use: async () => ringScene(), take: `t: She's comfy. And she's being valued.` }
});
U({
  'slip>quibb': `q: That is not signed, Mr Latch. That is stationery.`, 'slip>pel': `p: I'd sign it, love, but I don't live anywhere. I'm just always here.`, 'slip>tull': `u: I never sign ANYTHING! It's the first rule of catering!`, 'slip>dennick': `e: I'd sign it, son, only I've got to have nothing to do with officials. I'm on a notice.`, 'slip>goose': `t: She's eaten a corner of it. I don't think it counts.`, 'slip>abbot': async () => abbotTalk(), 'slip>sallow': `s: I'll give you a farthing for the paper.`,
  'signedslip>quibb': `q: 'I have lived next to a Latch for nineteen years, and still own my door.' Good heavens. That is practically a love letter.
    -signedslip =slip
    q: Very well. One lamp. Number Seven, out at the Edge. Light it. Then one written reference, from a respectable person.
    t: In the undercity?
    q: The Department did not say it would be easy. The Department has never said that.
    q: You are lent one (1) pole. LENT, Mr Latch.
    !job +pole $pole
    t: I'll put it in my ledger, ma'am. Everything I borrow goes in, and it gets crossed out when it goes back.
    q: ...How very irregular. Carry on.
    t: Um. Mrs Quibb? There's no wick in it.
    q: No. There would not be. The wick was issued to an M. Latch, nine years ago. I believe it may now be viewed at a pawnbroker's in the Second Cistern.
    t: ...Uncle MADDOCK.`,
  'pole>sallow': async () => sallowTalk(), 'bun>goose': `t: She looked at it, and then she looked at me, and I think she pitied us both.`, 'bun>sallow': `s: Is that one of Tull's? I've already got a doorstop.`, 'bun>pcat': `t: She only wants it if it's somebody else's.`, 'wick>quibb': `q: The Department is gratified. Kindly put it in the pole.`, 'wick>fryer': `t: It wants to be on the pole first. Otherwise I'm just a boy holding a fire.`, 'wool>goose': `t: She's a goose. She's already upholstered.`, 'skimmer>sallow': `s: Tull's skimmer. Fourpence.
    t: It's not for sale. It's going home.
    s: Nothing's 'going home', boy. Things just stop somewhere different.`, 'wool>pcat': `t: She's already done that one. She likes a change.`
});
C({ 'wick+pole': `-wick !wicked #get
  t: There. Threaded, trimmed, and only a bit singed. Mr Wickes used to do it with one hand.
  t: Now it just wants a flame.`, 'wick+litpole': `t: It's already going.` });
{ const f0 = USE['pole>fryer']; USE['pole>fryer'] = async () => { if (!F().wicked) return D(has('wick') ? `t: The wick's still in my pocket. It'll do more good on the end of the pole.` : `t: It's got no wick. I'd just be warming up a stick.
    u: I've SOLD warmer sticks! Never as sticks!`); return f0(); }; }
// Mr Marl's stove and the one at Cold Halt share an id, and only his is for lighting poles
{ const s0 = USE['pole>stove'];  }
A({
  stairs: { go: true, look: async () => D(`t: Two hundred and twelve steps to daylight. There's a man at the top who asks for your papers and then laughs.`),
    use: async () => { return D(`t: Not yet. When I go up those stairs I'm going up them with a job.`); if (!F().badge) return D(`t: The man at the top'll want papers. I should see what Mrs Quibb can do.`);
      if (!F().climbed) { F().climbed = 1; await D(`t: Two hundred and twelve steps. I'm going up them with a job.`); await enter('terraces', 220, 880); return D(`t: He asked for my papers. I showed him the badge.
        ~400
        t: He didn't laugh. He said 'Evening, Lamps.'
        ~400
        t: I'm going to remember that when I'm OLD.`); } return enter('terraces', 220, 880); } },

  // ---- the corner
  cuthbert: { look: `t: Small Cuthbert. There was a bigger one, but he moved away. This is his corner. He's been standing on it for six years.`, talk: async () => cuthTalk(), use: async () => cuthTalk(), take: `b: You can try. I'll wait.` },
  mgoose: { look: `t: The Admiral's got the corner. Nobody's come within twenty feet of it. Somebody threw her a shilling.`, talk: `t: Everything all right, Admiral?
      crowd: HONK.
      t: Very good, sir.`, take: `t: She's on duty.`, use: `t: She's on duty.` },
  goose: { ...ACT.goose, use: async () => F().goosesleep ? D(`t: Let sleeping geese lie. It's the first rule of the stacks.`) : ACT.goose.talk() },
  // ---- the tram

  // ---- the terraces

  // ---- the Clink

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
}

export { askSign, pelTalk, quibbTalk, setup1b, trySign, tullTalk };
