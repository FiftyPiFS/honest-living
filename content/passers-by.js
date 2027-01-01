/* Everybody else in the city: who is out in each room, what they say in passing, and what happens when Tobin talks to them. */
import { G } from '../src/engine/state.js';

// Who is out depends on where you are. The undercity is close to lawless: no Watch, no money, nobody who could be somewhere else.
// The port is dockers and crews, with the Watch about and the odd fortune hurrying through. The well-off are only ever seen from below, up on the viaduct.
// max: how many at once. y, front: how far down the picture they walk, behind Tobin and in front of him. under: it's the undercity. stairs: some come down the steps.
// abroad: how many of them come from somewhere else in the empire, if it isn't the usual 0.38.
// says: which BARKS belong to the place, and how likely they are. stops: where people stop to talk, as [who to, x, y, which way they face, how likely]
const CROWD = {
  market: {
    under: 1,
    says: () => G.f.lit && [G.f.read ? 'rent' : 'lit', 4],
    stops: [
      ['pel', 1150, 842, -1, 6],
      ['tull', 1800, 850, 1, 2],
      ['tull', 2060, 850, -1, 1],
      ['quibb', 860, 846, -1, 1.6],
    ],
    max: 8,
    y: [834, 866],
    front: [926, 958],
    kinds:
      'matron matron oldboy urchin urchin urchin goose parent hawker hawker tough tough lookout ragpicker ragpicker servant pipe docker hollow hollow',
    stairs: 1,
  },
  edge: {
    under: 1,
    says: () => [G.f.lit ? 'lit' : 'dark', 4],
    max: 6,
    y: [842, 872],
    front: [930, 960],
    kinds: 'lookout lookout tough tough ragpicker ragpicker pipe hawker urchin servant docker hollow hollow',
  },
  falls: {
    under: 1,
    says: () => (G.f.wet ? ['wet', 30] : ['falls', 4]),
    stops: [['marl', 860, 850, -1, 2]],
    max: 7,
    y: [842, 872],
    front: [930, 960],
    kinds: 'matron matron oldboy urchin urchin ragpicker ragpicker pipe parent goose servant tough hollow',
  },
  truck: {
    stops: [['rime', 1580, 852, 1, 1]],
    max: 3,
    y: [842, 866],
    front: [930, 955],
    kinds: 'cutter cutter cutter',
  },
  harbour: {
    abroad: 0.55,
    says: w => [w.L.kind === 'sailor' ? 'port' : 'harbour', 6],
    stops: [['keel', 880, 850, -1, 2]],
    max: 10,
    y: [838, 868],
    front: [926, 958],
    kinds:
      'docker docker docker docker docker docker docker docker sailor sailor sailor sailor sailor fishwife fishwife clerk watch toff lady ladder pieman urchin',
  },
  ship: {
    abroad: 0.6,
    says: () => ['ship', 5],
    stops: [['teal', 850, 850, -1, 1]],
    max: 6,
    y: [842, 868],
    front: [930, 960],
    kinds: 'sailor sailor sailor sailor',
  },
  rock: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  cistern: {
    under: 1,
    says: () => ['home', 5],
    max: 6,
    y: [846, 872],
    front: [930, 960],
    kinds: 'matron matron matron oldboy urchin urchin urchin parent parent ragpicker lookout tough servant hollow pipe',
  },
  hock: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  dome: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  clocks: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  drill: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  belfry: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  coldstore: {
    says: () => ['store', 6],
    max: 4,
    y: [880, 900],
    front: [940, 965],
    kinds: 'cutter cutter cutter',
  },
  terraces: {
    says: () => [G.f.tram ? 'tram' : 'terr', 4],
    max: 9,
    y: [846, 872],
    front: [930, 960],
    kinds: 'toff toff toff toff lady lady lady lady clerk clerk clerk parent watch',
  },
  clink: {
    says: () => ['clinkw', 5],
    max: 2,
    y: [850, 872],
    front: [935, 960],
    kinds: 'watch watch clerk',
  },
  hall: {
    says: () => ['hallw', 6],
    max: 4,
    y: [850, 872],
    front: [935, 960],
    kinds: 'clerk clerk clerk',
  },
};
// said in passing. Nobody stops.
const BARKS = {
  any: [
    'Shift.',
    'Mind out.',
    'Are you a bollard?',
    'Some of us have work.',
    'Move it, short stuff.',
    'Not today.',
    'Whatever it is, no.',
    'Watch the boots!',
    "You're in the way.",
    "Pavement's for walking.",
    'Tch.',
    "Don't look at me.",
    'Keep left. LEFT.',
  ],
  latch: [
    "That's a Latch. Mind your pockets.",
    "I'm counting my buttons, Latch.",
    "I've got my eye on you, Latch.",
    'My gran warned me about your gran.',
    'Hands where I can see them.',
    'One of THEM. Hold the bag, love.',
  ],
  lawless: [
    "Nothing's a crime! I took this! It's... a bucket.",
    "I've always wanted to shout in the street. AAAAH! ...That's better.",
    "I robbed a man. Then he robbed me. We've gone for a pie.",
    "It's no fun if they LET you.",
    "I've been in the Bishop's garden. I just sat in it.",
    "Is it still today? I mean, isn't it?",
    'I nicked a clock. What do I want with a clock?',
    "Everybody's carrying something, and nobody looks pleased.",
  ],
  givingback: [
    "'Scuse me. Is this your ladder?",
    "I'm taking it BACK. Out of the way.",
    "I left a note. I've never left a NOTE before.",
    'Whose is this leg?',
    'It fit me and everything.',
    'Quarter to! Quarter to! MOVE!',
    "He said 'thank you'. I didn't know where to look.",
  ],
  home: [
    "Third floor's leaking on second floor again.",
    "Tobe! Your mam know you're out?",
    'Whose turn is it to sleep lying down?',
    "I heard you've got a JOB. In this house? In THIS economy?",
    "Shh. Him on four's on nights.",
  ],
  terr: [
    'Is that a CHILD? Down here? Up here?',
    "It's from below. Don't make eye contact.",
    "Where's the tram? One can't simply WALK.",
    'What time is it? No, I mean what DAY is it?',
    'Somebody ought to have a word with somebody.',
  ],
  tram: ["The tram's back! Did you hear the BELL?", 'He stopped on the viaduct. Nobody complained. I nearly wept.'],
  hallw: [
    "Where's form six? Who's had form six?",
    "I've been here since Brumaris. What's a tree look like?",
    "Don't run in the corridor. Don't stand in it either.",
  ],
  store: [
    'Mind the ox.',
    'You are blue. It is a good colour. It means alive.',
    'One more block and we have lunch. It is also a block.',
  ],
  clinkw: ["Visiting's over. Or it hasn't started. I've lost track.", 'No talking. Go on, then, a bit of talking.'],
  kin: [
    'An honest Latch. Whatever next.',
    "Heard you'd gone straight. Your poor gran.",
    'Latch! Got any work? ...Oh. THAT sort of work.',
    'Eleven generations, and it ends with a lamp.',
    'Your uncle still owes me a door.',
    'Lamp-boy. A LATCH. I had to sit down.',
  ],
  under: [
    'You never saw me. Say it.',
    "Nobody's in charge down here. Try to look like you know that.",
    'Keep walking, lamp-boy.',
    'The Watch? Down HERE? Ha!',
    "Toll's a sol. ...Oh, it's only you.",
    'It fell off a wall.',
    "Mind the hole. That's MY hole.",
    "Don't look at it. It's not looking at you.",
    "My ceiling's somebody else's drain.",
    "Don't drink out of that one. Or that one.",
    "Eleven to a room, and one of them's a pig.",
    "It's not the smell that gets you. It's when you stop noticing.",
    'The rats have moved out. Said it was the damp.',
    "That's not mud.",
  ],
  tough: [
    "This is my bit. That's your bit. There's no your bit.",
    'What are YOU looking at? ...Me? Fair enough.',
    "I'm not lurking. I'm a landlord.",
  ],
  lookout: [
    'Whistle if you see boots. Clean ones.',
    "I'm not here. You're not here. Good.",
    'Two going up, one coming down, and you.',
  ],
  ragpicker: [
    "If you drop it, it's mine.",
    'Are you finished with that scarf?',
    'Rags, bones, buttons. Move your foot.',
  ],
  hawker: [
    "Watch? It's nearly new. It's nearly yours.",
    'Genuine! I took it myself.',
    'Never sold to a Latch. Never had to.',
  ],
  pipe: [
    'It was loose.',
    "Mind your head. Nobody's using this pipe. Now.",
    "There's a tap somewhere that's about to be surprised.",
  ],
  servant: [
    'Mind how you go, child.',
    "There's a bed, if you need one. Red cloth on the door. Whatever you're carrying stays outside.",
  ],
  fishwife: [
    'Fresh fish! Fresher than you!',
    "If you're not buying, don't breathe on it.",
    'Out from under, small fry!',
  ],
  watch: ['Move along.', "I know that chin. That's a Latch chin.", 'Pockets, sonny. Hands OUT of them.'],
  toff: [
    'Nine days on the ice train, and it smells of FISH.',
    "Is there a way up that isn't through all this?",
    "Don't touch the coat.",
  ],
  lady: [
    'Is it a child, or is it luggage?',
    "Do keep up, Lionel. Don't look at it.",
    "One simply holds one's breath until the terraces.",
  ],
  docker: ['Coming through!', 'This is heavier than you are.', "Can't stop. If I stop I'll notice."],
  matron: ["Does your mother know you're out?", 'Look at the state of that cap.', 'In MY day we stood to one side.'],
  clerk: [
    "Forty sacks. FORTY. Now I've lost count. One.",
    "Are you on the manifest? Then you're not here.",
    "I don't carry change.",
  ],
  oldboy: ['I was here first. By sixty years.', 'Eh?', "Boys. There's too many of them."],
  urchin: ['Nice hat. Did it lose a fight?', 'Slowcoach!', 'You smell of lamp!', 'Race you! ...I win.'],
  pieman: ['Hot pies! Not for looking at!', 'You breathe on it, you buy it.'],
  ladder: ['Ladder! LADDER! ...Told you.'],
  goose: ["Don't touch the goose.", 'He bites. I encourage it.'],
  sailor: ['One hand for the ship, and none for you.', 'Mind your backs!'],
  cutter: ["You're stood on my lunch.", 'Is that a passenger? Do we DO passengers?', "Don't lick anything."],
  parent: ["Wave to the lamp-boy. ...That's enough waving."],
  dark: [
    'Who put a post there?',
    "Can't see a thing out here.",
    'Somebody wants to light that lamp.',
    'OW. Was that you?',
  ],
  lit: [
    'Ooh, light. About time.',
    "It's a bit bright, isn't it?",
    "I preferred it when I couldn't see the damp.",
    "Seven's lit! Who died? ...Oh. Yes.",
  ],
  rent: [
    "Rent's due tomorrow, and tomorrow's cancelled. SHIFT.",
    "I've packed. It took a minute. It's a spoon.",
    "Can't chat. Being evicted.",
    "They've cancelled my BIRTHDAY.",
  ],
  falls: [
    "What's he selling? A wall?",
    "It's a short cut. That's all it is.",
    'I came here once as a lad. Got wet.',
    'Is that the queue? For THAT?',
  ],
  wet: [
    'Get down in FRONT!',
    "Oi, lamp-boy, you're stood in the view!",
    "Ssh! I'm looking at it.",
    'Who turned that on? Bless them.',
    "It's got in my EAR. It's wonderful.",
    "I'd forgotten. I'd forgotten all about it.",
  ],
  harbour: [
    "Storm's coming in. EVERYONE'S coming in.",
    "Berth? They're moored three deep. Good luck.",
    'Mind the rope. MIND THE... never mind.',
    "Only shelter for three hundred miles, and it's got YOU in it.",
  ],
  port: [
    'Four months up there, and the first thing I meet is a lamp-boy.',
    "I've been right round the world. It's this, but wetter.",
    "Ground's too still. I don't trust it.",
    "Which way's the pie?",
  ],
  ship: [
    "Don't tell the Captain we're flying.",
    "Passengers don't touch ropes.",
    "If you're going to be sick, be sick downwind.",
    "He thinks we're in dry dock.",
  ],
};
// what happens when Tobin tries to talk to them: his line, their answer (or nothing), and what he makes of it
const CHAT = {
  any: [
    ['Good morning!', 'Is it?'],
    ['Excuse me, do you know...', 'No.'],
    ["Hello! I'm Tobin.", null, 'He walked faster. Or she did. It was hard to tell, at that speed.'],
    ['Lovely day for it.', 'For what?', "...I hadn't got that far."],
    ['Can I help you with that?', 'You can help by being over THERE.'],
    ['Sorry, have you got a minute?', "They've started charging for those."],
    ['Hello?', null, "Nothing. I've had better conversations with a crab."],
  ],
  clerk: [
    ['Excuse me, sir?', null, 'He turned a page at me.'],
    ['What are you counting?', 'I WAS counting sacks.'],
  ],
  urchin: [
    ['All right?', 'All WRONG.', "She's about six. I think I've been beaten."],
    ["Shouldn't you be in school?", "Shouldn't YOU?", '...Fair.'],
  ],
  oldboy: [['Can I carry anything, sir?', 'You can carry ON.']],
  matron: [['Good morning, missus.', 'I know your gran.', "That's never the start of anything good."]],
  goose: [['Is he friendly?', 'No.', 'The goose agreed with her.']],
  tough: [
    ['Good morning!', 'Toll.', "I've only got a ledger.", '...Keep it.'],
    ['Is this your corner?', "They're ALL my corner."],
  ],
  lookout: [
    ['Who are you looking out for?', 'Me, mostly.'],
    ['What are you doing?', 'Nothing. Tell everyone.'],
  ],
  ragpicker: [['Found anything good?', "You're stood on it."]],
  hawker: [
    ['Where did you get those?', 'Where did you get YOUR face?', 'My gran.', 'Same.'],
    ['Is that one stolen?', "It's been encouraged."],
  ],
  pipe: [["Won't somebody miss that?", 'Not till they turn the tap.']],
  servant: [
    [
      'Can I help carry anything?',
      'Kind of you. Go and be warm, child.',
      "That's the only nice thing anyone's said all day. It's put me right off.",
    ],
  ],
  fishwife: [['What sort of fish is it?', 'Dead.']],
  watch: [
    ['Good morning, officer.', 'Name?', 'Latch.', '...Stand further away from everything.'],
    ['Do you ever patrol the undercity?', 'The what?'],
  ],
  toff: [['Carry your bag, sir?', "I'd sooner carry YOU.", "I don't think he meant it kindly."]],
  lady: [["Good morning, ma'am.", null, "She moved the parasol so I wasn't there any more."]],
  ladder: [['Where are you taking that?', 'Up.']],
  pieman: [['Are they fresh?', 'Fresher than you, sunshine.']],
  docker: [['Is that heavy?', 'What do YOU think?', "I think I've annoyed him."]],
  sailor: [
    ['Hello! Is it always this high?', "Is WHAT always this high? Don't start him off."],
    ['What do you do on the ship?', 'Avoid passengers.'],
  ],
  cutter: [["Cold, isn't it?", 'Is it?', "He's got ice in his beard. I think it's structural."]],
  wet: [
    ["Isn't it brilliant?", 'Ssh.'],
    ['I did that, you know.', 'Course you did, love. Move over.'],
  ],
};
const LOOKS = {
  docker: 'A docker. Big arms, no eye contact.',
  matron: "She's looking at my collar. I can feel it getting dirtier.",
  clerk: 'A tally clerk. He counts everything that comes off the ships, and then somebody else owns it.',
  hollow: "A Hollow. That's what they call them. Somebody who used to be somebody. You're not meant to stare.",
  tough: "He runs this corner. Nobody asked him to. Nobody's asked him to stop, either.",
  lookout: "She's watching for the Watch. They haven't been down here in my lifetime, but she's very thorough.",
  ragpicker: "Rags and bones. Half this street's wearing something out of that sack.",
  hawker: "Six watches, all telling different times. All of them were somebody else's time.",
  pipe: "That's a length of topside's plumbing. Somebody up there's about to have a dry bath.",
  servant: 'A Servant of the Every-Man. Red robe, mask on the belt. They come down here when nobody else will.',
  fishwife: "She's got arms like a docker and a voice like Bett Keel. The fish look frightened.",
  watch:
    "The Watch. They've got grey coats and a big door, and they stop at the top of our stairs. I've seen them do it.",
  toff: "Money, just off a ship. He'll be up on the terraces in ten minutes. He'll never know there was anything underneath.",
  lady: "That hat cost more than our street. She's holding her breath till she gets to the tram.",
  oldboy: "He's been cross since before there was a street.",
  urchin: 'Small, fast and rude. I was one of those until about a week ago.',
  pieman: "Pies on a tray on a head. One day there'll be a sneeze, and it'll be on that day I get breakfast.",
  ladder: 'A man with a ladder. Everybody else on this street is just waiting to be hit by it.',
  goose: "That's Mrs Abbot, and that's the goose. The goose pays half the rent.",
  sailor: "A sailor. He walks as if the ground's about to do something.",
  cutter: 'An ice-cutter. They go up to the pole for a season and come back with all their fingers, usually.',
  parent: "She's got a little one up on her shoulders. Somebody did that for my gran, once.",
};
// little scenes at the places people stop. First speaker 'x' is the passer-by.
const who = (k, s) => Object.assign(s, { k }); // only for that sort of person
const SCENES = {
  pel: [
    [
      ['x', "It's my hand, Pel."],
      ['pel', "Show me. ...Keep it dry and leave it alone. You'll do neither."],
    ],
    [
      ['x', "The baby won't sleep."],
      ['pel', "Then you sleep. I'll have her till supper."],
    ],
    [
      ['x', "I can't pay you, Pel."],
      ['pel', 'Did I ask?'],
    ],
    [
      ['x', "I'm not hungry."],
      ['pel', "You're grey. Sit. There's broth."],
    ],
    [
      ['x', "Nobody's called round."],
      ['pel', "I'm calling round. Get the kettle on."],
    ],
    [
      ['x', "It's only a cough."],
      ['pel', 'It was only a cough last week. Drink that.'],
    ],
    [
      ['x', 'How did you know I was poorly?'],
      ['pel', 'You walked past quiet.'],
    ],
    [
      ['x', 'Thanks, Pel.'],
      ['pel', 'Thank me by eating it.'],
    ],
    [
      ['x', "It's only to help me sleep, Pel."],
      ['pel', "It always is. You know where I sit when it isn't."],
    ],
    [
      ['x', 'Is that Hollow looking at us?'],
      ['pel', "No, love. That's the trouble."],
    ],
    [
      ['x', "Her under the tarp's asking for you."],
      ['pel', "Asking? Good. That's her still in there. Take her this."],
    ],
    who('tough', [
      ['x', 'I can stop whenever I like.'],
      ['pel', 'Then like.'],
    ]),
    who('tough', [
      ['x', 'He hit me first.'],
      ['pel', "You've both got knuckles. Hold still."],
    ]),
    who('tough', [
      ['x', 'Anyone bothering you, Pel?'],
      ['pel', 'Only you, love. Mind the pots.'],
    ]),
    who('lookout', [
      ['x', "I've not eaten since..."],
      ['pel', 'I can see since when. Sit.'],
    ]),
    who('servant', [
      ['x', 'Two beds free tonight, Pel.'],
      ['pel', "I've got three for them."],
    ]),
    who('servant', [
      ['x', 'You should rest, Pel.'],
      ['pel', 'You first.'],
    ]),
    // and the ones she lets go
    [
      ['x', "I'm FINE, Pel."],
      ['pel', "You're not. But you know where I sit."],
      ['pel', 'Next!'],
    ],
    [
      ['x', 'Lend us a sol. Last time. I swear.'],
      ['pel', 'Last time was the last time. No.'],
      ['pel', "There's others I can still help."],
    ],
    [
      ['x', "You can't fix me, Pel."],
      ['pel', "No. Only you could, and you won't."],
      ['pel', "...Who's next?"],
    ],
    [
      ['x', "It's everyone else's fault."],
      ['pel', "Then I'll go and see to everyone else."],
    ],
  ],
  tull: [
    [
      ['x', "What's in it?"],
      ['tull', 'AMBITION!'],
    ],
    [
      ['x', 'One bun.'],
      ['tull', 'One SOL!'],
      ['x', 'For THAT?'],
    ],
    [
      ['x', "This one's cold."],
      ['tull', "It's RESTING!"],
    ],
    [
      ['x', 'I found a button in mine.'],
      ['tull', "That's EXTRA!"],
    ],
  ],
  quibb: [
    [
      ['x', 'I want to report a lamp.'],
      ['quibb', 'Is it lit?'],
      ['x', 'No.'],
      ['quibb', 'Then there is nothing to report.'],
    ],
    [
      ['x', 'Is this where I queue?'],
      ['quibb', 'This is where you HAVE queued.'],
    ],
    [
      ['x', 'La la la...'],
      ['quibb', 'The SIGN, sir.'],
    ],
  ],
  marl: [
    [
      ['x', "What's it meant to be?"],
      ['marl', "It's a waterfall!"],
      ['x', "It's a wall."],
    ],
    [
      ['x', 'Is there a lavatory?'],
      ['marl', 'There was a RIVER!'],
    ],
    [
      ['x', 'How much to NOT go in?'],
      ['marl', '...Same price.'],
    ],
  ],
  keel: [
    who('watch', [
      ['x', 'Any trouble, Harbourmaster?'],
      ['keel', 'ONLY THE NOISE!'],
    ]),
    who('toff', [
      ['x', 'Is there a private berth?'],
      ['keel', "THERE'S A PRIVATE LADDER!"],
    ]),
    who('lady', [
      ['x', 'MUST you shout?'],
      ['keel', "WHO'S SHOUTING?"],
    ]),
    who('sailor', [
      ['x', 'When are we sailing?'],
      ['keel', 'YESTERDAY! OR THE DAY AFTER!'],
    ]),
    [
      ['x', 'Is it rough out there?'],
      ['keel', "IT'S ROUGH IN HERE!"],
    ],
    [
      ['x', 'Where shall I put this?'],
      ['keel', 'DOWN!'],
    ],
    [
      ['x', "There's a gull on your..."],
      ['keel', 'WHAT GULL?'],
    ],
  ],
  teal: [
    [
      ['x', 'All well, Captain?'],
      ['teal', "DON'T TELL ME!"],
    ],
    [
      ['x', 'Morning, Captain!'],
      ['teal', 'IS IT?'],
    ],
  ],
  rime: [
    [
      ['x', 'Are we stopping, Hanneke?'],
      ['rime', 'Eventually.'],
    ],
    [
      ['x', 'Seen my gloves?'],
      ['rime', "You're wearing them, Dov."],
    ],
  ],
};

export { BARKS, CHAT, CROWD, LOOKS, SCENES };
