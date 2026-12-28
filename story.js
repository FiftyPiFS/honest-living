/* Script for the demo: rooms, hotspots, dialogue and puzzle logic.
   say(who, line) waits for the line; every action is a plain async function. */
const talkers = { crowd: '#f1e6d8', huddle: '#cfc3cc', tobin: '#ffe3a3', pel: '#ffb3a0', quibb: '#b9d3ff', tull: '#ffc46b' };
const ROOMS = {
  market: {
    name: 'Sump Street', w: 2400, bg: 'market.webp', mid: 'market_mid.webp', fg: 'market_fg.webp', y0: 790, y1: 1005, x0: 250, x1: 2190,
    tint: ['rgba(255,196,130,.10)', 'rgba(38,20,66,.38)'], rim: '#ffcf8a',
    glows: [[531, 420, 90], [1177, 320, 60], [1332, 456, 60], [1673, 320, 80], [1776, 460, 100], [2058, 690, 120]],
    spots: [
      ['huddle', 'someone under a blanket', 105, 690, 165, 130, [320, 870]],
      ['lodge', 'lodgings sign', 1615, 500, 160, 110, [1700, 850]],
      ['heap', 'rubbish', 1545, 670, 220, 120, [1600, 860]],
      ['cat', 'Evidence', 1330, 270, 190, 120, [1400, 850]],
      ['wool', 'basket of wool', 1078, 715, 92, 78, [1150, 850]],
      ['pel', 'Aunt Pel', 915, 490, 180, 300, [1160, 850]],
      ['quibb', 'Mrs Quibb', 645, 428, 215, 160, [760, 850]],
      ['bell', 'bell', 795, 575, 70, 50, [800, 850]],
      ['notices', 'notices', 595, 640, 310, 100, [740, 850]],
      ['clock', 'clock', 912, 278, 100, 100, [960, 850]],
      ['washing', 'washing', 1010, 350, 95, 115, [1070, 860]],
      ['fryer', 'fryer', 1978, 545, 130, 85, [2060, 860]],
      ['buns', 'buns', 1742, 565, 155, 55, [1810, 860]],
      ['tull', 'Bosko Tull', 1830, 440, 160, 170, [1910, 860]],
      ['asterisk', 'small print', 1808, 645, 150, 50, [1870, 860]],
      ['stairs', 'stairs up', 215, 330, 265, 395, [380, 815]],
      ['edge', 'way to the Edge', 2115, 270, 200, 460, [2170, 810]],
      ['city', 'undercity', 1030, 190, 500, 510, [1290, 840]]
    ]
  },
  edge: {
    name: 'The Edge', w: 2100, bg: 'edge.webp', fg: 'edge_fg.webp', near: ['edge_near_off.webp', 'edge_near_on.webp'], y0: 815, y1: 1000, x0: 110, x1: 1960,
    tint: ['rgba(255,150,130,.10)', 'rgba(44,26,92,.42)'], rim: '#ff9f86', glows: [],
    spots: [
      ['valve', 'valve box', 1375, 640, 150, 190, [1500, 880]],
      ['woolfloor', 'ball of wool', 1090, 850, 90, 80, [1080, 890]],
      ['lamp', 'Lamp Seven', 1240, 230, 140, 590, [1235, 860]],
      ['notice', 'notice', 1735, 425, 195, 235, [1790, 850]],
      ['hole', 'chalk mark', 1600, 495, 130, 190, [1660, 850]],
      ['bench', 'bench', 350, 640, 245, 150, [480, 850]],
      ['crates', 'crates', 130, 605, 170, 200, [320, 860]],
      ['gap', 'gap in the railing', 720, 615, 210, 110, [830, 850]],
      ['exit', 'way back', 0, 380, 120, 470, [130, 870]],
      ['isles', 'isles', 600, 300, 660, 330, [900, 850]]
    ]
  }
};
const LEDGER = { pole: ['One lamp pole', 'the Lamp Office'], wool: ['One ball of wool, red', 'Aunt Pel'], fire: ['One flame, small', 'Bosko Tull'], skimmer: ['One skimmer (not my doing)', 'Bosko Tull'] };
const NAMES = { pole: 'lamp pole', litpole: 'lit lamp pole', wool: 'wool', skimmer: 'skimmer', bun: 'bun', ref: 'reference' };
const REFUSE = ["That's not mine.", "That belongs to somebody. Everything belongs to somebody. It's the first thing they don't teach you in my family.", "Uncle Maddock would have had that in his coat already. Which is why I visit Uncle Maddock on Gratias, between two and three.", "No. I'm going straight. I'm the first Latch ever to try it, and there's nobody to ask for directions."];
let refuse = 0;

const ACT = {
  // ---------------------------------------------------------------- market
  pel: {
    look: async () => { await say('tobin', "Aunt Pel. Nobody's aunt, everybody's Aunt. If you've got a cough on this street, she heard it before you did."); await say('pel', "And you're stood in a draught. Stand here. No, HERE."); },
    take: async () => { await say('pel', "Try it, and see which of us ends up in the other's pocket."); },
    talk: () => pelTalk(), use: () => pelTalk()
  },
  wool: {
    look: async () => say('tobin', "Three balls of wool. One red, one blue, one the colour of being told to eat it anyway."),
    take: async () => { if (G.f.wool || G.f.ch2) return say('tobin', "I've had my wool."); await say('tobin', "It's just sitting there. Which is what Gran used to say about the Bishop's silver."); await say('tobin', "I'll ask."); },
    talk: async () => say('tobin', "No answer. Wool's like that.")
  },
  quibb: {
    look: async () => { await say('tobin', "Mrs Quibb. She IS the Lamp Office, Lower. Topside ordered it shut forty years ago."); await say('quibb', "The order arrived during an outage. Nobody could read it. We await a second copy."); },
    take: async () => say('quibb', "I am not issued to members of the public."),
    talk: () => quibbTalk(), use: () => quibbTalk()
  },
  bell: { look: async () => say('tobin', "A brass bell. 'Ring for attention.' She is eight inches behind it."), take: async () => nope(), talk: async () => ACT.bell.use(),
    use: async () => { sfx('bell'); await wait(500); await say('quibb', "Yes?"); await say('tobin', "You were already looking at me."); await say('quibb', "I was looking at you unofficially."); } },
  notices: { look: async () => { await say('tobin', "'No singing.' 'No whistling.' 'No humming with intent.'"); await say('tobin', "And the fourth just says 'We know it was you, Dennick.'"); }, take: async () => nope(), talk: async () => say('tobin', "I could read them aloud, but that's nearly singing.") },
  huddle: {
    look: async () => { if (G.f.soup) return say('tobin', "She's got both hands round the cup. The bowl's empty. I'm counting that."); await say('tobin', "There's somebody under there. She's shaking, and it isn't that cold."); await say('tobin', "Mrs Abbot says she 'went wrong'. She says it the way you'd say it about milk."); },
    talk: async () => { if (G.f.soup) { await say('huddle', "...You again."); return say('tobin', "Me again. Good, though. You remembered."); } G.f.soup = 1; await say('tobin', "Are you all right, miss?"); await wait(500); await say('huddle', "Have you got any..."); await say('tobin', "Any what?"); await wait(700); await say('huddle', "...No. You're only little. Doesn't matter."); await say('tobin', "The Servants have got beds. Under the Third Cistern. It's the red cloth on the door."); await say('huddle', "You've to leave it outside."); await say('tobin', "Leave what outside?"); await wait(600); await say('huddle', "That's what I said."); },
    use: async () => say('tobin', "I've tucked the blanket in at the back. That's where the draught gets you."), take: async () => say('tobin', "It's a blanket and a cup. It's everything she's got.")
  },
  lodge: { look: async () => { await say('tobin', "'Bed, one sol. Floor, half. Doorway, free.'"); await say('tobin', "We've gone up in the world. We've got a floor."); }, take: async () => nope(), use: async () => say('tobin', "I've got a floor to go to. There's seven of us on it, but it's ours.") },
  heap: { look: async () => { await say('tobin', "Topside throws it down the shaft, and it lands here. Then we go through it, and what's left is the heap."); await say('tobin', "So that's everything that even WE couldn't find a use for."); }, take: async () => say('tobin', "It moved. I'm going to leave it alone."), use: async () => say('tobin', "My coat came out of there. Most of it.") },
  clock: { look: async () => { await say('tobin', "The Sump Street clock. Somebody stole the hands."); await say('tobin', "...It was Uncle Maddock. He got the big one and Auntie Fen got the little one."); }, take: async () => say('tobin', "There's nothing left on it to take. My family are very thorough."), use: async () => say('tobin', "It's right at no times a day.") },
  washing: { look: async () => say('tobin', "One blue shirt, one grey, and something orange that's either a cardigan or an apology."), take: async () => say('tobin', "Off a washing line? I've got a future to think of. I'm not starting at the bottom."), use: async () => say('tobin', "Still damp. It was damp when it was stolen.") },
  city: { look: async () => { await say('tobin', "The Second Cistern. Four storeys of people who couldn't afford the first three."); await say('tobin', "Topside calls it 'infrastructure'. We call it Mrs Abbot's, Dennick's, and the one with the goose."); }, use: async () => say('tobin', "I live in there. Third window up, behind the goose."), take: async () => say('tobin', "One day somebody'll try.") },
  stairs: { look: async () => say('tobin', "Two hundred and twelve steps to daylight. There's a man at the top who asks for your papers and then laughs."), go: true,
    use: async () => { await say('tobin', "Not yet. When I go up those stairs I'm going up them with a job."); }, take: async () => say('tobin', "One at a time, maybe.") },
  edge: { look: async () => say('tobin', "That way's the Edge. Where the undercity stops being under anything."), go: true, use: async () => enter('edge', 160, 890) },
  buns: { look: async () => say('tobin', "They're golden, they're hot, and they've all got a slightly different idea of what a bun is."), take: async () => { await say('tobin', "I haven't any money."); await say('tull', "And I haven't any skimmer! Look at us! Tragedy on both sides of the counter!"); }, use: async () => ACT.buns.take() },
  asterisk: { look: async () => { await say('tobin', "'Buns*.' And down here... '*probably.'"); await say('tull', "That's the honesty people come for."); }, take: async () => nope() },
  fryer: {
    look: async () => say('tobin', "Hot oil on an open fire on a wooden cart in a stone room with one exit. It's the safest business on Sump Street."),
    take: async () => say('tobin', "It's on fire. It's meant to be, but still."),
    use: async () => say('tobin', "I'd need something to do it with.")
  },
  tull: {
    look: async () => say('tobin', "Bosko Tull. Buns, pies and loose talk. He's standing on a box. He'd like you to ask about the moustache instead."),
    take: async () => say('tull', "Many have tried! Mostly at closing!"), talk: () => tullTalk(), use: () => tullTalk()
  },
  cat: {
    look: async () => { await say('tobin', "That's Evidence. She's a thread cat. They live on washing lines and other people's things."); if (!G.f.skim) await say('tobin', "She's got a skimmer in her mouth. That's Mr Tull's skimmer. Oh, Evidence."); },
    talk: async () => { await say('tobin', "Evidence. Drop it."); await wait(500); await say('tobin', "Fifty people on this street, and she follows ME home. 'Whose cat is that, Latch?' 'That's Evidence.' You can see the trouble it makes."); },
    take: async () => say('tobin', G.f.skim ? "She'll come down when she's bored of being up." : "I can't reach. And she'll only swap. She doesn't give things up; she upgrades."),
    use: async () => ACT.cat.take()
  },
  // ------------------------------------------------------------------ edge
  exit: { look: async () => say('tobin', "Back to Sump Street. You can smell the buns*."), go: true, use: async () => enter('market', 2150, 830, -1) },
  bench: { look: async () => { await say('tobin', "'For those who like to look down on things.' There's two worn places on it. One for a person and one for a lamp pole."); await say('tobin', "There's a blanket on it as well. Somebody's bed. They'll be out looking for breakfast."); }, use: async () => say('tobin', "I'll sit down when I've got a job to sit down from."), take: async () => say('tobin', "It's a bench. Even my family'd need a cart.") },
  crates: { look: async () => { await say('tobin', "'Property of the Office of Days. Surveying equipment. NOT A DRILL.'"); await say('tobin', "And underneath, in different handwriting: 'It is a drill.'"); await say('tobin', "Somebody's already put a tarp over it and moved in."); }, use: async () => say('tobin', "Nailed shut. I know four ways to open it, and I'm trying very hard to forget them."), take: async () => nope() },
  gap: { look: async () => { await say('tobin', "'Mind the abyss.' Below that it's cloud, then more cloud, then things nobody's come back up to describe."); }, use: async () => say('tobin', "I'm minding it."), take: async () => say('tobin', "You can't steal a gap. Uncle Maddock looked into it.") },
  isles: { look: async () => { await say('tobin', "Late Under-sun. The light goes under the world and comes up through the clouds, and for a quarter of an hour the undercity's the best view on the whole continent."); await say('tobin', "All those ships are going the same way. Round the headland, into the harbour. There's no other shelter for three hundred miles."); }, talk: async () => { await say('tobin', "HELLO!"); await wait(900); await say('tobin', "They never write back.") }, take: async () => say('tobin', "Bit big.") },
  valve: {
    look: async () => { if (G.f.crab) return say('tobin', "The feed valve for Lamp Seven. Hissing nicely. No tenant."); await say('tobin', "The feed valve for Lamp Seven. No gas is getting through, because a market crab is living in it."); await say('tobin', "He's put a little mat down."); },
    talk: async () => { if (G.f.crab) return say('tobin', "Hello? No. Vacant."); await say('tobin', "Excuse me, sir. Lamp Office. Sort of. I need you to move out."); sfx('snip'); await wait(400); await say('tobin', "He says he has rights. He's not wrong."); },
    use: async () => G.f.crab ? say('tobin', "It's open and it's hissing. All it wants is a flame. At the OTHER end.") : (sfx('snip'), await say('tobin', "OW. Right. He doesn't want to be moved. He wants to be persuaded.")),
    take: async () => G.f.crab ? nope() : (sfx('snip'), await say('tobin', "OW. I'm not evicting anyone by the claws. That's a landlord's job."))
  },
  lamp: {
    look: async () => { if (G.f.lit) { await say('tobin', "Lamp Seven, lit. There's a bit of glitter in the light, just round the post. And it's warm. Warmer than a lamp."); return; } await say('tobin', "Lamp Seven. It's been out eleven weeks, since old Mr Wickes. Nobody would take the round after him."); await say('tobin', "Funny. It's the one spot out here that isn't cold."); },
    talk: async () => { await say('tobin', G.f.lit ? "Evening, Mr Wickes." : "Evening, Mr Wickes. If you're... Well. I'm going to have a go at your lamp."); await wait(600); },
    take: async () => say('tobin', "I'm meant to light it. Taking it home would be the family approach."),
    use: async () => say('tobin', G.f.lit ? "It's lit. I lit it. I'm going to look at it some more." : "It's ten feet up. I'd need a pole. A lit one.")
  },
  hole: { look: async () => { if (!G.f.lit) return say('tobin', "Chalk, I think. Too dark to make it out. Somebody should see to that lamp."); await say('tobin', "A big chalk cross, and a hole drilled dead in the middle. 'No. 7. Drill here.' They've numbered it off MY lamp."); await say('tobin', "There's cold air coming out. And it's humming."); }, take: async () => say('tobin', "It's a hole. I'd only be making it bigger."), use: async () => say('tobin', "I'm not putting my arm in that. I need it for the career.") },
  notice: { look: async () => { if (!G.f.lit) { await say('tobin', "A notice. Brand new. Too dark to read it."); return say('tobin', "Which is a very good way to tell people something without telling them."); } await showNotice(); }, take: async () => say('tobin', G.f.lit ? "Leave it up. People ought to be able to read it, now they can." : "It's not mine, and I don't even know what it says."), use: async () => ACT.notice.look() },
  woolfloor: { look: async () => say('tobin', "Aunt Pel's wool, with some cat in it."), take: async () => getWool(), use: async () => getWool() }
};
const nope = async () => { await say('tobin', REFUSE[refuse++ % REFUSE.length]); };
async function getWool() { G.f.woolfloor = 0; sfx('get'); give('wool'); await say('tobin', "Got it. And that's not stealing, that's fetching. It's in the ledger."); }

// item > target
const USE = {
  'wool>cat': async () => {
    if (G.f.skim) return say('tobin', "One swap a day. She gets ideas.");
    await say('tobin', "Evidence. Look. It's red, it's round and it's somebody else's. Your three favourite things."); actor.reach = 1; await wait(500); sfx('meow'); await wait(400);
    take('wool'); G.f.skim = 1; actor.reach = 0; sfx('get'); give('skimmer'); owe('skimmer'); await say('tobin', "One skimmer! And she's got the wool. Which I have to give back. So that's worse, in a way.");
  },
  'skimmer>tull': async () => {
    take('skimmer'); paid('skimmer'); G.f.tull = 1; sfx('get');
    await say('tull', "MY SKIMMER! Where was it?"); await say('tobin', "Evidence had it."); await say('tull', "There was EVIDENCE?"); await say('tobin', "The cat, Mr Tull."); await say('tull', "A Latch! Bringing a thing BACK! I've gone cold all over. Your gran must be spinning in her cell.");
    await say('tull', "Here. A bun. Yesterday's. I won't say which yesterday."); give('bun'); sfx('get'); await say('tull', "And use the fire, if you want it. Skimmer's back, so it's safe again. That's science.");
  },
  'pole>fryer': async () => {
    if (G.f.lit) return say('tobin', "Seven's lit. I'm not greedy.");
    if (!G.f.tull) { await say('tull', "NOT NEAR THE FRYER! Hot oil, naked flame and no skimmer? That's how we lost the old Sump Street!"); return say('tull', "Find me my skimmer and you can light what you like."); }
    actor.reach = 1; await wait(500); sfx('whoomp'); take('pole'); give('litpole'); owe('fire'); await wait(300); actor.reach = 0; await say('tobin', "One flame, small. I'll write it down."); await say('tull', "You can't owe me a FIRE, boy, I've still got it!"); await say('tobin', "It's going in the ledger, Mr Tull.");
  },
  'pole>tull': async () => USE['pole>fryer'](),
  'bun>valve': async () => {
    if (G.f.crab) return say('tobin', "He's moved out.");
    await say('tobin', "Sir? I've a bun here. It's bigger inside than that valve is, and it's got a view."); actor.reach = 1; await wait(500); actor.reach = 0; take('bun'); await crabScene();
  },
  'bun>gap': async () => say('tobin', "Somebody down there might need it. But I need it more."),
  'bun>pel': async () => { await say('pel', "You keep it, you're like a rake. Eat half now, where I can see you."); },
  'bun>cat': async () => say('tobin', "She only wants it if it's somebody else's."),
  'bun>tobin': async () => say('tobin', "I'm starving. But it's got a job to go to. So have I, nearly."),
  'pole>lamp': async () => say('tobin', G.f.crab ? "The gas is on, but my pole's not lit. I've got the stick half of a lamplighter." : "The pole's not lit, there's no gas and there's a crab. Otherwise I'm ready."),
  'litpole>lamp': async () => {
    if (!G.f.crab) { await say('tobin', "Nothing. No gas."); return say('tobin', "It'll be that crab in the valve."); }
    if (G.f.lit) return say('tobin', "It's as lit as it gets.");
    await lampScene();
  },
  'litpole>valve': async () => say('tobin', G.f.crab ? "Fire. In a gas valve. I want to be a lamplighter, not a cautionary song." : "I'm not setting fire to a crab. Mr Tull would sell it."),
  'litpole>cat': async () => say('tobin', "No! What's wrong with you?"),
  'wool>pel': async () => {
    if (!G.f.skim) { await say('pel', "You've only just borrowed it. Go and be useful with it."); return; }
    take('wool'); paid('wool'); G.f.woolback = 1; sfx('get'); await say('pel', "It's chewed."); await say('tobin', "I'm sorry, I..."); await say('pel', "It's chewed and it's BACK. Do you know how many people on this street have ever done the second bit?");
    await pelRef();
  },
  'pole>quibb': async () => returnPole(), 'litpole>quibb': async () => returnPole(),
  'ref>quibb': async () => quibbTalk()
};

async function pelRef() {
  if (G.f.ref || !G.f.woolback) return;
  if (!G.f.lit) { await say('pel', "You want your reference. Light the lamp first. I vouch for what folk have done. Going-to-do is what the Church is for."); return; }
  await say('pel', "I felt it go on from here. Haddon Wickes lit that lamp thirty-one years and never missed. He'd been fretting."); await say('tobin', "He's been dead eleven weeks, Aunt Pel."); await say('pel', "Aye. He'd been fretting the whole time.");
  await say('pel', "He'll be off now, I should think. Here. Your reference. I've kept it short; the truth usually is."); G.f.ref = 1; give('ref'); sfx('get'); await say('tobin', "'He gives things back. — Pel.'");
}
async function pelTalk() {
  if (G.f.ch2) return pel2();
  if (!G.f.metpel) { G.f.metpel = 1; await say('pel', "You've got a face on you like a dropped pie. When did you last eat?"); await say('tobin', "I had a..."); await say('pel', "Not 'had a'. EAT. Here. Bread. Get that down you and tell me what's wrong."); await say('tobin', "Mm mm mmf mm honest job, Mmf Pel."); await say('pel', "An honest job! Saints in shoes. Come here, then, you're buttoned up wrong. ...No. Leave it. It suits you."); }
  if (G.f.woolback && !G.f.ref && G.f.lit) return pelRef();
  await choose(() => [
    !G.f.wool && ["Could I borrow some wool, please?", async () => {
      await say('pel', "What for?"); await say('tobin', G.f.job ? "I need to trade it to a cat for a skimmer, so I can get a fire." : "I don't know yet. I've a feeling."); await say('pel', G.f.job ? "Well, that's the first sensible thing I've heard today." : "Best reason there is.");
      await say('pel', "Take the red. It was going to be a hat for the Dennick baby, so mind it comes back."); G.f.wool = 1; give('wool'); owe('wool'); sfx('get'); await say('tobin', "I'm writing it down."); await say('pel', "I can see you're writing it down. You've your tongue out.");
    }],
    ["Do you look after everybody?", async () => { await say('pel', "Everybody who'll hold still."); await say('tobin', "What about the ones who won't?"); await say('pel', "I leave the door on the latch, and I go on to the next one. There's a fella comes by every day to tell me he's fine. 'Good,' I say. I've forty others who aren't."); await say('tobin', "Isn't that sad?"); await say('pel', "Course it is. You can be sad and still have your hands free."); }],
    G.f.job && ["Could you sort out Uncle Maddock?", async () => { await say('pel', "Eleven years I fed that man. He stole the spoons."); await say('tobin', "He gave one back."); await say('pel', "He stole it again. Some can't be helped, pet. Not till they're tired of it. You can't carry a man who's enjoying the ride."); await wait(300); await say('pel', "But you came and asked for a job. So I've time for YOU."); }],
    G.f.job && !G.f.ref && ["Would you be my reference?", async () => { await say('pel', "'Respectable person,' is it? I've been a pirate, you know."); await say('tobin', "Have you?"); await say('pel', "Two years. Good bunch. Terrible singers."); await say('pel', "I'll vouch for you when there's something to vouch for. Bring back what you borrow and light what you said you'd light."); }],
    G.f.job && !G.f.lit && ["Tell me about Lamp Seven.", async () => { await say('pel', "Haddon Wickes's lamp. He'd light it last, then sit on that bench and tell it about his day."); await say('pel', "When the good ones go they leave a bit of warm behind. Go and stand by it. You'll see."); await say('tobin', "Topside says that's superstition."); await say('pel', "Topside says a lot of things. It's the thin air."); }],
    ["What's wrong with the lady under the tarp?", async () => { await say('pel', "A long sickness, pet."); await say('tobin', "Can't you mend her?"); await say('pel', "She's got to do the mending. I do the soup. Some nights she eats it, and that's her still in there doing the eating. So I'll keep on."); await say('tobin', "And the ones who just walk about?"); await wait(500); await say('pel', "...I knew that one. She made lace. I looked after her till there was nobody left to look after."); await say('pel', "And then I came back here and sat down. There are others who can still be helped."); }],
    ["What are you knitting?", async () => { await say('pel', "A scarf."); await say('tobin', "Who for?"); await say('pel', "Whoever's cold when I've finished."); }],
    ["Nothing. Bye, Aunt Pel.", async () => { await say('pel', "Then stop talking and start doing. And finish that crust."); return true; }]
  ]);
}
async function tullTalk() {
  if (G.f.tull) { await choose(() => [["How's business?", async () => { await say('tull', "Booming! Nobody's come back to complain!"); await say('tobin', "Has anybody come back?"); await say('tull', "I choose not to count it that way!"); }], ["Do you know who's been out at the Edge?", async () => { await say('tull', "Surveyors! Topside boots, down HERE! Nobody comes down here! The WATCH won't come down here! Four of them, with chalk, and six big lads hired to walk in front! Bought nothing, wrote down everything, and asked how thick my FLOOR was!"); await say('tobin', "How thick is it?"); await say('tull', "I sell buns, boy. I've never once wanted to know what's underneath."); }], ["Bye, Mr Tull.", async () => true]]); return; }
  await choose(() => [
    ["What's wrong, Mr Tull?", async () => { await say('tull', "What's WRONG? My skimmer's gone! Forty buns in the oil and nothing to fetch them out with but courage!"); await say('tull', "Then it walks past me! Over my head! In the mouth of a CAT!"); await say('tobin', "...Grey? Smug? Answers to nothing?"); await say('tull', "You KNOW this animal?"); await say('tobin', "We've been seen together."); G.f.heard = 1; }],
    G.inv.includes('pole') && ["Could I light my pole at your fryer?", async () => USE['pole>fryer']()],
    ["Can I have a bun?", async () => { await say('tull', "Of course! One sol!"); await say('tobin', "I haven't got a sol."); await say('tull', "Then we have learned something about each other!"); }],
    ["Bye, Mr Tull.", async () => true]
  ]);
}
async function quibbTalk() {
  if (G.f.ch2) return quibb2();
  if (!G.f.job) {
    await say('quibb', "Name."); await say('tobin', "Tobin Latch, ma'am. It's about the lamp-boy job."); await say('quibb', "Latch. As in Maddock Latch? As in Fenella Latch? As in 'Fingers' Gran Latch?"); await say('tobin', "As in Tobin."); await say('quibb', "The Department has nine Latches on file. Eight are under 'Losses'.");
    await say('quibb', "One lamp. Number Seven, out at the Edge. Light it. Then one written reference, from a respectable person."); await say('tobin', "In the undercity?"); await say('quibb', "The Department did not say it would be easy. The Department has never said that.");
    await say('quibb', "You are lent one (1) pole. LENT, Mr Latch."); G.f.job = 1; give('pole'); owe('pole'); sfx('get'); await say('tobin', "I'll put it in my ledger, ma'am. Everything I borrow goes in, and it gets crossed out when it goes back."); await say('quibb', "...How very irregular. Carry on."); return;
  }
  if (G.f.lit && G.f.ref) return finale();
  await choose(() => [
    ["What do I have to do again?", async () => { await say('quibb', `Light Lamp Seven${G.f.lit ? '. Which I observe you have done; I could read my own handwriting for the first time since spring' : ', at the Edge'}. Furnish one reference${G.f.ref ? '' : ' from a respectable person'}. Return the pole.`); }],
    ["Why did the last lamp-boy leave?", async () => { await say('quibb', "He did not leave. Mr Wickes was seventy-four. He was the lamp-boy for thirty-one years."); await say('tobin', "There's no promotion, then."); await say('quibb', "There is a slightly longer pole."); }],
    G.f.lit && ["Have you seen the notice at the Edge?", async () => { await say('quibb', "I do not read notices, Mr Latch. I issue them."); }],
    ["Bye, Mrs Quibb.", async () => { await say('quibb', "The Department acknowledges your departure."); return true; }]
  ]);
}
async function returnPole() { if (G.f.ch2) return say('quibb', "Not yet, Mr Latch. You are on duty."); if (!G.f.lit) return say('quibb', "That is not a lit lamp, Mr Latch. That is a stick."); if (!G.f.ref) return say('quibb', "The pole AND the reference. In that order, or any order, but both."); return finale(); }

async function crabScene() {
  G.f.crab = 1; crab.show = 1; crab.bun = 1; crab.x = 1456; crab.y = 822; sfx('snip'); await wait(700); await say('tobin', "He's taking it! He's... he's wearing it. He's going to LIVE in it.");
  cat2.show = 1; cat2.x = 60; cat2.y = 880; cat2.has = 'wool'; move(cat2, 1000, 420); await move(crab, 1200, 110, 900); sfx('meow'); cat2.has = ''; G.f.woolfloor = 1; await wait(250); await say('tobin', "Evidence, NO. He's a householder!");
  move(cat2, -160, 640); await move(crab, -120, 430); cat2.show = crab.show = 0; sfx('hiss'); await say('tobin', "And there's the gas. Lamp Seven's got breath in it again.");
}
async function lampScene() {
  await say('tobin', "Right, Mr Wickes. Here goes."); actor.dir = 1; actor.reach = 1; actor.pole = 1; await wait(1100); sfx('whoomp'); G.f.lit = 1; paid('fire'); music('lit'); await wait(2300); actor.reach = 0; actor.pole = 0; actor.mood = 1;
  await say('tobin', "Oh."); await wait(500); await say('tobin', "Oh, that's GOOD."); await say('tobin', "Mr Tull can have his flame back whenever he likes. He can see it from there."); await wait(300);
  take('litpole'); give('pole'); await walk(1790, 850); await say('tobin', "Hang on. There's writing. I can read the wall."); await showNotice();
}
async function showNotice() {
  await overlay(`<div class="bill"><h3>By proclamation of the Astronomer Royal</h3><h2>The Day of Filius is cancelled</h2><p>For the better alignment of the heavens, tomorrow shall not take place.</p><p>All rents, debts and leases falling due the day after shall be due <b>tomorrow</b>, which is now the day after.</p><p>Persons of the lower levels unable to pay shall vacate the lower levels.</p><p class="seal">Office of Days, Solgram<br>By order, C. Holm, Deputy Registrar</p></div>`, 'Put it down');
  if (!G.f.read) { G.f.read = 1; await say('tobin', "They've cancelled tomorrow."); await say('tobin', "The whole undercity's rent is due the day after tomorrow. If there's no tomorrow... it's due tomorrow. Nobody's got it. Nobody COULD have it."); await say('tobin', "And they hung it by the one lamp that was out."); await say('tobin', "I'd better get these things back to people. While there's still a today to do it in."); }
}
async function finale() {
  await say('quibb', "One lamp. Lit. One reference..."); take('ref'); await say('quibb', "'He gives things back.' Hm. The Department has waited nineteen years to file that under Latch."); take('pole'); take('litpole'); paid('pole'); sfx('get'); await say('quibb', "Pole returned. Unbent. Mr Latch, you are appointed Lamp-Boy, Lower, Probationary."); actor.mood = 1; await say('tobin', "I've got a job. I've got an actual JOB."); await say('quibb', "You begin tomorrow. The Day of Filius."); actor.mood = -1; await wait(900); await say('tobin', "...Mrs Quibb?"); await say('tobin', "There isn't one."); music('end'); await wait(1200);
  G.f.done = 1; save(); await endCard();
}
