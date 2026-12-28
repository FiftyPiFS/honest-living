/* Chapter one, the longer road: a home, a goose, a man who isn't allowed to sing, and a wick in hock. */
Object.assign(talkers, { gran: '#f3c6ff', maddock: '#ffb98a', fen: '#9ff0cf', sallow: '#ffcf70', abbot: '#ff9f9f', dennick: '#b8dcec', cuthbert: '#d8b99a', ulla: '#ffe2a0', grice: '#cfd6f5', lady: '#f0c0ff', holm: '#c9c4dd', pym: '#a8e6e0', vane: '#c8c4ff', mossop: '#b8e8c4', harbin: '#b4c4f4', parrot: '#ff8a7a', nobby: '#dccaa0' });
const below = { y0: 815, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(150,220,200,.10)', 'rgba(20,30,46,.44)'], rim: '#a8e0c8' };
Object.assign(ROOMS, {
  cistern: { name: 'The Second Cistern', w: 2100, bg: 'cistern.webp', mid: 'cistern_mid.webp', fg: 'cistern_fg.webp', ...below, tune: 'market', glows: [[285, 455, 80], [1658, 445, 80], [1021, 570, 60]],
    first: `t: Home. The Second Cistern. It used to be full of water. Now it's full of us.
      t: That's our door. The one with the curtain. We did have a door, but Uncle Maddock sold it.`,
    npcs: [{ who: 'dennick', x: 1640, y: 835, s: .86, h: 335, when: () => !F().dsing, pose: () => ({}) }, { who: 'goose', x: 668, y: 768, s: .95, h: 120, bw: 220, bh: 200, base: 24, when: () => !F().goosecorner, pose: () => ({ peck: 0, walk: 0, shut: F().goosesleep && !F().ch3 }) }],
    spots: [['goose', 'goose', 590, 650, 160, 120, [840, 850], () => !F().goosecorner], ['dennick', 'Mr Dennick', 1560, 540, 160, 300, [1430, 870], () => !F().dsing], ['latch', 'our door', 175, 480, 140, 270, [300, 860]], ['beds', 'beds', 0, 695, 170, 90, [220, 870]], ['lwin', 'window', 350, 500, 90, 90, [430, 850]], ['abbot', "Mrs Abbot's door", 605, 510, 130, 225, [840, 850]], ['asign', 'sign', 738, 540, 80, 80, [840, 850]], ['wheap', 'rubbish', 1230, 690, 160, 95, [1260, 860]], ['tub', 'washtub', 1745, 685, 180, 115, [1800, 870]], ['lines', 'washing', 1470, 430, 350, 120, [1560, 870]], ['hockin', 'pawnshop', 1955, 490, 140, 270, [1950, 860]], ['cout', 'way to Sump Street', 0, 380, 150, 300, [160, 860]], ['stacks', 'the stacks', 830, 60, 440, 590, [1040, 850]]] },
  hock: { name: "Mother Sallow's", w: 2100, bg: 'hock.webp', mid: 'hock_mid.webp', fg: 'hock_fg.webp', y0: 815, y1: 1000, x0: 120, x1: 1960, tint: ['rgba(255,214,150,.12)', 'rgba(50,28,30,.40)'], rim: '#ffd08a', tune: 'market', glows: [[546, 372, 110], [1406, 380, 110], [1880, 350, 90]],
    first: `t: Mother Sallow's. Half of Solgram's in here, waiting for somebody to come back for it.
      s: Don't touch anything. ...You're a Latch. Don't LOOK at anything.`,
    npcs: [{ who: 'sallow', x: 975, y: 800, s: .88, h: 335, back: 1 }, { who: 'evidence', fn: 'cat', x: 116, y: 706, s: .72, base: 90, shadow: false, when: () => !F().ch2 && F().skim && F().crab && !F().wick, pose: () => ({ has: '' }) }, { who: 'cuthbert', x: 1560, y: 850, s: .9, h: 335, when: () => F().guard, pose: () => ({}) }],
    spots: [['pcat', 'Evidence', 40, 580, 170, 130, [260, 870], () => !F().ch2 && F().skim && F().crab && !F().wick], ['sallow', 'Mother Sallow', 860, 470, 230, 190, [975, 860]], ['rings', 'three rings', 1130, 580, 160, 80, [1200, 860]], ['pcuth', 'Small Cuthbert', 1450, 480, 220, 380, [1380, 880], () => F().guard], ['hhands', 'pair of hands', 1750, 280, 130, 260, [1800, 860], () => !F().ch5], ['hcoat', 'coat', 1570, 430, 220, 330, [1560, 870], () => !F().coat], ['humb', 'umbrellas', 240, 590, 130, 190, [330, 860]], ['hcrate', 'crate', 20, 640, 170, 130, [220, 870]], ['shelfl', 'shelves', 90, 190, 370, 390, [330, 860]], ['shelfm', 'shelves', 500, 160, 1220, 250, [1000, 860]], ['hout', 'door', 1950, 470, 150, 290, [1940, 860]]] }
});
Object.assign(LEDGER, { wick: ['One lamp wick', 'the Lamp Office'], slip: ['One slip of paper', 'the Lamp Office'] });
Object.assign(NAMES, { slip: 'proof of address', signedslip: 'signed proof of address', wick: 'lamp wick' });
Object.assign(DESC, { slip: "'Proof of Address, to be signed by a neighbour who will admit to it.'", signedslip: "Signed. 'I have lived next to a Latch for nineteen years and still own my door. — M. Abbot.'", wick: "Eleven inches of Lamp Office wick. It's been in and out of hock more often than my uncle's teeth." });
ROOMS.market.spots.find(s => s[0] === 'city')[1] = 'way to the Second Cistern';

A({
  city: { go: true, look: `t: The Second Cistern. Four storeys of people who couldn't afford the first three.
      t: Topside calls it 'infrastructure'. We call it Mrs Abbot's, Dennick's, and the one with the goose.`, use: async () => enter('cistern', 260, 880) },
  cout: { go: true, look: `t: Back through the arch to Sump Street.`, use: async () => enter('market', 1290, 850) },
  hockin: { go: true, look: `t: 'Hock and Alterations.' She'll lend you money on anything, and alter it so you can't prove it was yours.`, use: async () => { if (F().ch3 && !F().guard) return A3hock(); await enter('hock', 1880, 870, -1); } },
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
  goose: { look: async () => { if (F().ch3) return D(`t: The Admiral. She's awake, and she's had an idea.`); if (F().goosesleep) return D(`t: She's asleep. She looks almost legal.`); return D(`t: That's the Admiral. She's Mr Dennick's goose. She pays rent, and nobody's ever dared ask what with.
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
  rings: { look: async () => F().ch2 ? D(`t: Three rings. Two of them are lying.`) : (F().ringseen = 1, D(`t: Three gold rings. A red stone, a green stone and a blue stone. They're all very shiny.
      s: One's real. Two are brass and cheek. My eyes aren't what they were, and I'm NOT asking a jeweller. He'd laugh.`)), take: `s: I can see your hand, boy.
      t: I was only pointing.
      s: Point with your elbow.`, use: async () => ACT.rings.look() },
  hhands: { look: `t: A pair of clock hands. 'One careless owner.'
      t: Those are off the Sump Street clock. Uncle Maddock got the big one, and Auntie Fen got the little one.
      s: And they've never once paid the interest. In nine years, nobody on this street has known what time it was.
      t: I've noticed.`, take: `t: They're not mine to take back. I wish they were. I'd like to know if I'm late.` },
  hcoat: { look: `t: That's Uncle Maddock's coat! It's got thirty-one pockets, and that's just the ones he told the judge about.
      s: Pledged the morning they took him. He cried. I gave him an extra shilling, for the crying.`, take: async () => F().ch3 ? coatTalk() : D(`t: It's Uncle Maddock's. Well. It's Uncle Maddock's NOW.`), use: async () => ACT.hcoat.take() },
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
Object.assign(HEADX, { abbot: () => [672, 510] });

async function quibbTalk() {
  if (G.f.ch3) return quibb3();
  if (G.f.ch2) return quibb2();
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
{ const f0 = USE['pole>fryer']; USE['pole>fryer'] = async () => { if (!F().ch2 && !F().wicked) return D(has('wick') ? `t: The wick's still in my pocket. It'll do more good on the end of the pole.` : `t: It's got no wick. I'd just be warming up a stick.
    u: I've SOLD warmer sticks! Never as sticks!`); return f0(); }; }

async function abbotTalk() {
  if (F().ch3) return D(`a: Is it morning?
    t: It's evening, Mrs Abbot.
    a: Is there a tomorrow yet?
    t: I'm working on it.
    a: Then I'm staying IN.`);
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
  if (F().ch3) return dennick3();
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
  if (F().ch3) return sallow3();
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
{ const f1 = finale; finale = async () => { paid('wick'); return f1(); }; }
