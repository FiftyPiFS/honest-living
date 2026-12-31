/* The rest of the city, getting on with its day.
   Passers-by share the pavement with Tobin; far life sits behind the scenery using depth masks cut from the renders. */
import { talkers } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { Cast, INK, STRIDE } from '../art/cast.js';
import { calm, ctx, cv, stage } from './dom.js';
import { T, airship, glow, litA, scaleAt, scroll, sprite, tile } from './draw.js';
import { started } from './game.js';
import { ac, master, sfx, sound, tone } from './sound.js';
import { headOf, say, speaking } from './speech.js';
import { G, actor, anim, busy, img, verb, view, wait } from './state.js';

// Who is out depends on where you are. The undercity is close to lawless: no Watch, no money, nobody who could be somewhere else.
// The port is dockers and crews, with the Watch about and the odd fortune hurrying through. The well-off are only ever seen from below, up on the viaduct.
const UNDER = { market: 1, edge: 1, falls: 1, cistern: 1 };
const CROWD = {
  market: {
    max: 8,
    y: [834, 866],
    front: [926, 958],
    kinds:
      'matron matron oldboy urchin urchin urchin goose parent hawker hawker tough tough lookout ragpicker ragpicker servant pipe docker hollow hollow',
    stairs: 1,
  },
  edge: {
    max: 6,
    y: [842, 872],
    front: [930, 960],
    kinds: 'lookout lookout tough tough ragpicker ragpicker pipe hawker urchin servant docker hollow hollow',
  },
  falls: {
    max: 7,
    y: [842, 872],
    front: [930, 960],
    kinds: 'matron matron oldboy urchin urchin ragpicker ragpicker pipe parent goose servant tough hollow',
  },
  train: { max: 3, y: [842, 866], front: [930, 955], kinds: 'cutter cutter cutter' },
  harbour: {
    max: 10,
    y: [838, 868],
    front: [926, 958],
    kinds:
      'docker docker docker docker docker docker docker docker sailor sailor sailor sailor sailor fishwife fishwife clerk watch toff lady ladder pieman urchin',
  },
  ship: { max: 6, y: [842, 868], front: [930, 960], kinds: 'sailor sailor sailor sailor' },
  rock: { max: 0, y: [850, 870], front: [930, 960], kinds: '' },
  cistern: {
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
  summit: { max: 4, y: [880, 900], front: [940, 965], kinds: 'cutter cutter cutter' },
  terraces: {
    max: 9,
    y: [846, 872],
    front: [930, 960],
    kinds: 'toff toff toff toff lady lady lady lady clerk clerk clerk parent watch',
  },
  clink: { max: 2, y: [850, 872], front: [935, 960], kinds: 'watch watch clerk' },
  hall: { max: 4, y: [850, 872], front: [935, 960], kinds: 'clerk clerk clerk' },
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
  summ: [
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
const STOPS = {
  market: [
    ['pel', 1150, 842, -1, 6],
    ['tull', 1800, 850, 1, 2],
    ['tull', 2060, 850, -1, 1],
    ['quibb', 860, 846, -1, 1.6],
  ],
  falls: [['marl', 860, 850, -1, 2]],
  harbour: [['keel', 880, 850, -1, 2]],
  ship: [['teal', 850, 850, -1, 1]],
  train: [['rime', 1580, 852, 1, 1]],
};

const LIFE = (() => {
  // phones allow only so much memory for canvases and are slow to take it back, so hand it back at once
  const drop = old => {
    for (const c of old) if (c) c.width = c.height = 0;
  };
  let folk = [],
    tiny = [],
    room = '',
    clock = 0,
    last = -9,
    nextBark = 3,
    scene = null,
    chat = null,
    crowded = false,
    nextExpress = 9,
    xp = null,
    lastHead,
    star = 4,
    st = null;
  const pick = a => a[(Math.random() * a.length) | 0],
    rnd = (a, b) => a + Math.random() * (b - a),
    bag = {};
  const deal = (k, a) => {
    if (!bag[k]?.length)
      bag[k] = a
        .map((x, i) => [Math.random(), i])
        .sort((p, q) => p[0] - q[0])
        .map(q => q[1]);
    return a[bag[k].pop()];
  }; // no repeats until the pack runs out
  const X = x => (x - view.x) * view.s,
    Y = y => y * view.s - view.y,
    seen = (x, m = 220) => x > view.x - m && x < view.x + view.w + m;
  const size = w => scaleAt(w.y) * w.L.s * (w.L.kind === 'urchin' ? 1.02 : 1.15) * (w.k || 1);
  const headY = w =>
    w.y -
    (/child|parasol/.test(w.L.prop)
      ? 470
      : w.L.prop === 'tray'
        ? 385
        : /top|bowler|kepi|lady/.test(w.L.hat)
          ? 385
          : 345) *
      size(w);

  const OWN = /servant|watch|toff|lady|hollow/,
    lines = w => SCENES[w.stop[0]].filter(s => (s.k ? s.k === w.L.kind : !OWN.test(w.L.kind))); // some people only ever say their own sort of thing
  // ---- arriving and leaving
  function spawn(inside) {
    const C = CROWD[room],
      W = ROOMS[room].w,
      kinds = C.kinds.split(' '),
      kind = pick(kinds),
      under = UNDER[room];
    if (
      /ladder|goose|pieman|pipe|hawker|servant|watch|toff|lady|hollow/.test(kind) &&
      folk.some(f => f.L.kind === kind)
    )
      return;
    const L = Cast.look(kind, under),
      dir = Math.random() < 0.5 ? 1 : -1,
      front = Math.random() < 0.26,
      y = rnd(...(front && !crowded ? C.front : C.y)),
      w = {
        L,
        dir,
        y,
        x: inside ? rnd(60, W - 60) : dir > 0 ? -190 : W + 190,
        phase: Math.random() * 6,
        v: L.hollow ? rnd(30, 42) : L.fast ? rnd(270, 340) : L.slow ? rnd(62, 84) : rnd(112, 172),
        wait: 0,
        said: 0,
        voice: L.fast ? 420 : rnd(120, 260),
      };
    if (
      !inside &&
      C.stairs &&
      Math.random() < 0.3 &&
      !folk.some(f => f.stair > 0) &&
      !/ladder|pipe/.test(L.prop) &&
      !L.hollow
    ) {
      w.stair = 1;
      w.dir = 1;
      w.y = rnd(...C.y);
      w.x = 420;
      w.k = 0.62;
    }
    const S = STOPS[room];
    if (S && !front && !G.f.wet && !/ladder|goose|pipe|hollow/.test(kind) && Math.random() < 0.62) {
      let r = Math.random() * S.reduce((a, q) => a + q[4], 0);
      w.stop = S.find(q => (r -= q[4]) < 0);
      if (w.stop && (w.stair ? w.stop[1] < 420 : (w.stop[1] - w.x) * w.dir < 0)) w.stop = null;
      if (w.stop && (folk.some(f => f.stop === w.stop) || !lines(w).length)) w.stop = null;
    }
    folk.push(w);
  }
  function gather(now) {
    // word gets out: the Edge-fall is running
    crowded = true;
    const at = [130, 235, 330, 545, 905, 985, 1420, 1500, 1590, 1680, 1775, 1850];
    at.forEach((x, i) => {
      const L = Cast.look(
        [
          'parent',
          'matron',
          'docker',
          'urchin',
          'urchin',
          'urchin',
          'oldboy',
          'parent',
          'matron',
          'servant',
          'parent',
          'tough',
        ][i],
        1,
      );
      if (L.prop !== 'child') L.prop = null;
      const from = x < 1000 ? -200 - i * 40 : 2300 + i * 40;
      folk.push({
        L,
        y: 836 + ((i * 7) % 26),
        x: now ? x : from,
        goal: x,
        dir: x < 1000 ? 1 : -1,
        phase: i,
        v: rnd(230, 330),
        wait: 0,
        said: 0,
        fan: 1,
        voice: rnd(130, 420),
      });
    });
    for (let i = 0; i < 30; i++)
      tiny.push({
        L: Cast.look(pick(['lady', 'toff', 'toff', 'clerk', 'parent', 'matron'])),
        x: rnd(140, 1950),
        y: 152,
        s: 0.25,
        v: 0,
        dir: Math.random() < 0.5 ? 1 : -1,
        fan: 1,
        phase: Math.random() * 6,
      });
  }
  function reset() {
    room = G.room;
    for (const w of folk) drop(Object.values(w.c || {}));
    forget();
    folk = [];
    tiny = [];
    scene = chat = xp = null;
    crowded = false;
    nextBark = 2.5;
    clock = last = 0;
    nextExpress = 7;
    const C = CROWD[room];
    if (!C) return;
    const n = calm ? Math.min(1, C.max) : Math.ceil(C.max * 0.7);
    for (let i = 0; i < n; i++) spawn(true);
    const small = (n, f) => {
      if (!calm)
        for (let i = 0; i < n; i++) tiny.push({ phase: Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1, ...f(i) });
    };
    if (room === 'market')
      small(15, i => ({
        L: Cast.look(pick(['matron', 'matron', 'oldboy', 'urchin', 'ragpicker', 'tough', 'lookout', 'parent']), 1),
        x: rnd(1030, 1530),
        y: [566, 448, 319][i % 3],
        s: 0.245,
        v: i % 5 === 0 ? 0 : rnd(16, 34),
        a: 1015,
        b: 1548,
        haze: 'rgba(44,98,102,.42)',
      }));
    if (room === 'falls')
      small(G.f.back ? 13 : 9, i => ({
        L: Cast.look(pick(['toff', 'lady', 'lady', 'clerk', 'clerk', 'matron'])),
        x: rnd(150, 1950),
        y: 152,
        s: 0.25,
        v: rnd(20, 44),
        a: 100,
        b: 2000,
        haze: G.f.back ? 'rgba(150,80,110,.34)' : 'rgba(24,40,92,.55)',
      }));
    if (room === 'cistern')
      [
        [860, 1240, 660],
        [860, 1240, 556],
        [860, 1240, 381],
        [895, 1205, 206],
        [390, 640, 206],
        [1470, 1700, 206],
      ].forEach(([p0, p1, y], k) =>
        small(k > 3 ? 2 : 3, () => ({
          L: Cast.look(pick(['matron', 'matron', 'oldboy', 'urchin', 'ragpicker', 'tough', 'parent']), 1),
          x: rnd(p0, p1),
          a: p0,
          b: p1,
          y,
          s: 0.27,
          v: rnd(9, 20),
          haze: 'rgba(28,66,68,.42)',
        })),
      );
    if (room === 'summit')
      [
        [120, 1400, 664, 0.32],
        [300, 1380, 560, 0.24],
        [300, 1200, 470, 0.22],
        [200, 1000, 385, 0.2],
      ].forEach(([p0, p1, y, s]) =>
        small(3, () => ({
          L: { ...Cast.look('cutter'), prop: pick(['saw', 'sack', null]) },
          x: rnd(p0, p1),
          a: p0,
          b: p1,
          y,
          s,
          v: rnd(6, 14),
          haze: 'rgba(150,200,240,.35)',
        })),
      );
    if (room === 'rock')
      for (let i = 0; i < 7; i++)
        tiny.push({
          gull: 1,
          x: rnd(180, 1900),
          y: rnd(845, 975),
          dir: Math.random() < 0.5 ? 1 : -1,
          phase: 0,
          rest: rnd(0, 4),
          goal: rnd(180, 1900),
        });
    if (room === 'falls' && G.f.wet) gather(true);
  }

  // ---- talk
  const quiet = () => busy || !started || speaking || verb;
  function bark(w, text, who) {
    w.text = text;
    w.until = T + 1.5 + text.length * 0.052;
    w.who = who;
    if (w.x === undefined || seen(w.x, -40)) murmur(w.voice || 200, text);
  }
  function murmur(f, text) {
    if (!ac || !sound) return;
    for (let i = 0; i < Math.min(9, text.length / 4); i++)
      tone(
        f * (1 + 0.2 * Math.sin(i * 2.3 + text.length)),
        ac.currentTime + i * 0.085,
        0.07,
        0.022,
        'triangle',
        master,
        0,
        1100,
      );
  }
  function heckle(w) {
    const pool = [];
    const add = (k, n) => BARKS[k] && pool.push(...Array(n).fill(k));
    add('any', 3);
    add(w.L.kind, 4);
    if (UNDER[room]) {
      if (!w.L.calm) {
        add('under', 3);
        if (w.L.kind !== 'urchin') add('kin', 3);
      }
    } else if (/docker|clerk|fishwife|watch/.test(w.L.kind)) add('latch', 2);
    if (w.L.calm && !w.fan) return bark(w, deal('servant', BARKS.servant));
    if (OWN.test(w.L.kind)) {
      const xs = room === 'terraces' && Math.random() < 0.5 ? 'terr' : w.L.kind;
      return bark(w, deal(xs, BARKS[xs]));
    }
    if (G.f.ch5) {
      if (room !== 'ship' && !w.L.calm) add('givingback', 9);
    } else if (G.f.ch3 && !OWN.test(w.L.kind)) add('lawless', 8);
    if (room === 'cistern') add('home', 5);
    if (room === 'terraces') add(G.f.tram ? 'tram' : 'terr', 4);
    if (room === 'hall') add('hallw', 6);
    if (room === 'summit') add('summ', 6);
    if (room === 'clink') add('clinkw', 5);
    if (room === 'edge') add(G.f.lit ? 'lit' : 'dark', 4);
    if (room === 'falls') add(G.f.wet ? 'wet' : 'falls', G.f.wet ? 30 : 4);
    if (room === 'market' && G.f.lit) add(G.f.read ? 'rent' : 'lit', 4);
    if (room === 'ship') add('ship', 5);
    if (room === 'harbour') add(w.L.kind === 'sailor' ? 'port' : 'harbour', 6);
    const k = pick(pool);
    if (k === 'latch') w.clutch = T + 2.6;
    if (w.L.kind === 'urchin' && Math.random() < 0.5) w.tongue = T + 2;
    bark(w, deal(k, BARKS[k]));
  }

  // ---- each frame
  function step(dt) {
    if (room !== G.room) reset();
    const C = CROWD[room];
    if (!C) return;
    clock += dt;
    const W = ROOMS[room].w,
      stopped = room === 'train' && anim.speed < 0.05;
    if (G.f.wet && room === 'falls' && !crowded && anim.water > 0.55) gather(false);
    const max = calm ? Math.min(1, C.max) : crowded ? 1 : C.max;
    if (!busy && clock - last > 1.1 && folk.filter(f => !f.fan).length < max) {
      last = clock + (folk.length < max * 0.7 ? -0.6 : rnd(0, 1.2));
      spawn();
    }
    for (const w of folk) {
      if (w === chat) {
        w.walk = 0;
        continue;
      }
      if (w.fan) {
        const d = w.goal - w.x;
        if (Math.abs(d) > 8) {
          w.dir = d > 0 ? 1 : -1;
          w.walk = 1;
          w.x += w.dir * w.v * dt;
          w.phase += (w.v * dt * 0.6 * Math.PI) / (STRIDE * size(w));
        } else {
          w.walk = 0;
          w.cheer = Math.sin(T * 0.7 + w.goal) > 0.1;
          w.dir = w.x < 1090 ? 1 : -1;
        }
      } else if (w.wait > 0) {
        w.walk = 0;
        if (!busy) w.wait -= dt;
        if (w.wait <= 0) {
          if (scene?.w === w) scene = null;
          w.stop = null;
        }
      } else if (w.stair > 0) {
        w.stair -= dt * 0.3;
        const q = Math.max(0, w.stair);
        w.x = 335 + 88 * q;
        w.y0 = w.y0 || w.y;
        w.yy = 735 - 330 * q;
        w.k = 1 - 0.3 * q;
        w.walk = 1;
        w.phase += dt * 6;
        if (w.stair <= 0) {
          w.k = 1;
          w.off = w.y0 - 745;
          w.stair = 0;
        }
      } else {
        let v = w.v;
        for (const o of folk)
          if (
            o !== w &&
            !o.fan &&
            !o.L.hollow &&
            Math.abs(o.y - w.y) < 16 &&
            o.dir === w.dir &&
            (o.x - w.x) * w.dir > 0 &&
            (o.x - w.x) * w.dir < 120 &&
            !(o.wait > 0)
          )
            v = Math.min(v, o.v * 0.9);
        if (w.off) {
          w.off = Math.max(0, w.off - dt * 90);
        }
        w.walk = 1;
        w.x += w.dir * v * dt;
        if (w.L.hollow && Math.random() < dt * 0.16) {
          w.face = w.dir;
          w.wait = rnd(2.5, 6);
        }
        w.phase += (v * dt * 0.6 * Math.PI) / (STRIDE * size(w));
        if (w.stop && (w.x - w.stop[1]) * w.dir >= 0) {
          const q = lines(w),
            s = deal(w.stop[0] + '|' + w.L.kind, q);
          w.wait = s.reduce((a, l) => a + 1.9 + l[1].length * 0.05, 0.8);
          w.dir0 = w.dir;
          w.y = w.stop[2];
          w.face = w.stop[3];
          if (!scene) scene = { w, s, i: 0, at: T + 0.5, npc: w.stop[0] };
        }
      }
      // passing Tobin
      const dx = w.x - actor.x,
        d = Math.abs(dx);
      if (!w.L.hollow && !quiet() && !w.stair && !(w.wait > 0) && !w.met && d < 210 && (w.fan || dx * w.dir < 0)) {
        w.met = 1;
        if (T > nextBark && Math.random() < (w.fan ? 0.35 : 0.72)) {
          nextBark = T + 2.6;
          heckle(w);
        } else if (Math.random() < 0.5) w.clutch = T + 2.4;
      }
      if (w.fan && w.met && d > 400) w.met = 0;
      if (
        !w.L.hollow &&
        !quiet() &&
        !w.bumped &&
        !w.fan &&
        w.walk &&
        !w.stair &&
        d < 34 &&
        Math.abs(w.y - actor.y) < 30
      ) {
        w.bumped = 1;
        actor.jolt = 1;
        actor.joltDir = w.dir;
        sfx('step');
        if (T > (w.until || 0)) {
          nextBark = T + 3;
          bark(
            w,
            pick(
              w.L.calm
                ? ['Sorry, child.', 'My fault.']
                : /ladder|pipe/.test(w.L.kind)
                  ? ['Mind your... ah.', "That'll be your head, then."]
                  : ['Oof. MIND OUT.', 'Do you MIND?', 'Walk much?', 'Excuse YOU.'],
            ),
          );
        }
      }
    }
    folk = folk.filter(
      w => w.fan || w.stair > 0 || w === chat || (w.x > -260 && w.x < W + 260) || drop(Object.values(w.c || {})),
    );
    if (scene && !busy && T > scene.at) {
      const l = scene.s[scene.i++];
      if (!l || !folk.includes(scene.w)) scene = null;
      else {
        const len = 1.7 + l[1].length * 0.05;
        if (l[0] === 'x') bark(scene.w, l[1]);
        else {
          const h = headOf(l[0]);
          st = { x: h[0], y: h[1], text: l[1], until: T + len, who: l[0] };
          if (seen(h[0], 0)) murmur(190, l[1]);
        }
        scene.at = T + len;
      }
    }
    for (const w of folk) {
      // step aside, visually, for whoever is talking
      const h =
          busy && w !== chat ? [actor.x, speaking && speaking !== 'tobin' ? headOf(speaking)[0] : lastHead] : null,
        hide = h && h.some(x => x !== undefined && Math.abs(w.x - x) < 135) && w.y > 826;
      w.fade = Math.max(0, Math.min(1, (w.fade ?? 1) + (hide ? -dt * 5 : dt * 3)));
    }
    if (busy && speaking && speaking !== 'tobin') lastHead = headOf(speaking)[0];
    if (!busy) lastHead = undefined;
    actor.jolt = Math.max(0, (actor.jolt || 0) - dt * 2.6);
    if (!calm && room === 'train' && !stopped) {
      nextExpress -= dt;
      if (nextExpress <= 0 && !xp) {
        xp = { x: -3300 };
        nextExpress = rnd(20, 30);
        if (!busy) sfx('whoosh');
      }
      if (xp) {
        xp.x += dt * 1500 * Math.max(0.4, anim.speed);
        if (xp.x > 2300) xp = null;
      }
    }
    for (const g of tiny)
      if (g.gull) {
        if (g.rest > 0) {
          g.rest -= dt;
          g.walk = 0;
        } else {
          const d = g.goal - g.x;
          if (Math.abs(d) < 6) {
            g.rest = rnd(1.5, 6);
            g.goal = Math.max(170, Math.min(1920, g.x + rnd(-320, 320)));
            g.peck = Math.random() < 0.5;
          } else {
            g.dir = d > 0 ? 1 : -1;
            g.walk = 1;
            g.x += g.dir * 52 * dt;
            g.phase += dt * 9;
          }
        }
        if (Math.abs(g.x - actor.x) < 70 && Math.abs(g.y - actor.y) < 60 && g.rest > 0) {
          g.rest = 0;
          g.goal = Math.max(170, Math.min(1920, g.x + (g.x < actor.x ? -240 : 240)));
        }
      }
  }

  // a walker is painted once for each of twelve steps, then stamped: a crowd costs about as much as a few pictures
  function stamp(w, y, p, flip) {
    const s = size(w),
      live = w.stair > 0 || p.mouth > 0,
      o = {
        flip,
        bw: { ladder: 620, pipe: 620, sack: 380, saw: 400, goose: 300, cudgel: 360, parasol: 330 }[w.L.prop] || 290,
        bh: /child|parasol/.test(w.L.prop) ? 530 : 440,
        sh: 74,
      };
    if (live) return sprite(Cast.person, p, w.x, y, s, o);
    const K = view.s + G.room + (litA > 0.5 ? Math.sign(1310 - w.x) : 0);
    if (w.ck !== K) {
      w.ck = K;
      drop(Object.values(w.c || {}));
      w.c = {};
    }
    const hop = p.hop ? Math.abs(Math.sin(T * 7 + w.L.seed)) * 20 * s : 0,
      n = p.walk ? (((((p.phase / 6.2832) % 1) + 1) % 1) * 12) | 0 : p.cheer ? 13 + ((T * 6 + w.L.seed) & 1) : 12,
      key =
        n +
        (flip ? 'f' : '') +
        (p.clutch ? 'c' : '') +
        (p.side ? 's' : '') +
        (p.tongue ? 't' : '') +
        (n > 11 && p.blink ? 'b' : '');
    const c = (w.c[key] =
      w.c[key] ||
      sprite(
        Cast.person,
        { ...p, t: n > 12 ? n * 0.5 : 1, hop: 0, blink: n > 11 && p.blink, phase: ((n + 0.5) / 12) * 6.2832 },
        w.x,
        y,
        s,
        { ...o, bake: 1 },
      ));
    if (!c) return;
    const px = X(w.x),
      py = Y(y),
      R = 74 * view.s * s,
      breathe = n === 12 ? 1 + Math.sin(T * 1.9 + w.L.seed) * 0.005 : 1;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, 0.22);
    ctx.fillStyle = 'rgba(8,4,16,.34)';
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.72, 0, 7);
    ctx.fill();
    ctx.restore();
    ctx.drawImage(c, px - c.width / 2, py - c.oy * breathe - hop * view.s, c.width, c.height * breathe);
  }
  // ---- the pavement: handed to the engine to sort with everyone else by depth
  function acts() {
    const out = [];
    for (const w of folk) {
      if (!seen(w.x, /ladder|pipe/.test(w.L.prop) ? 330 : 170)) continue;
      const y = w.stair ? w.yy : w.y - (w.off || 0);
      out.push([
        w.stair ? 0 : y,
        () => {
          ctx.globalAlpha = w.fade ?? 1;
          if (w.fade === 0) return void (ctx.globalAlpha = 1);
          const go = () =>
            stamp(
              w,
              y,
              {
                L: w.L,
                t: T + w.L.seed,
                walk: w.walk,
                phase: w.phase,
                blink: (T + w.L.seed) % 3.7 < 0.13,
                mouth:
                  (w.text && T < w.until && !busy) || (speaking === 'crowd' && w === chat)
                    ? 0.25 + 0.7 * Math.abs(Math.sin(T * 13))
                    : 0,
                clutch: w.clutch > T && !w.L.prop,
                side: w.clutch > T,
                tilt: w.L.hollow ? 0.22 : 0,
                tongue: w.tongue > T,
                cheer: w.cheer,
                hop: w.cheer && !w.walk && w.L.kind !== 'oldboy',
              },
              (w.wait > 0 ? w.face : w.dir) < 0,
            );
          if (w.stair) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(X(214), Y(752));
            ctx.lineTo(X(214), Y(452));
            ctx.quadraticCurveTo(X(240), Y(346), X(345), Y(344));
            ctx.quadraticCurveTo(X(440), Y(350), X(455), Y(452));
            ctx.lineTo(X(455), Y(640));
            ctx.lineTo(X(403), Y(646));
            ctx.lineTo(X(403), Y(752));
            ctx.closePath();
            ctx.clip();
            go();
            ctx.restore();
          } else go();
          if (w.L.kind === 'goose')
            sprite(Cast.goose, { t: T, walk: w.walk, phase: w.phase }, w.x + w.dir * 135, y + 6, size(w) * 0.92, {
              flip: w.dir < 0,
              bw: 220,
              bh: 190,
              sh: 46,
            });
          ctx.globalAlpha = 1;
        },
      ]);
    }
    for (const g of tiny)
      if (g.gull && seen(g.x))
        out.push([
          g.y,
          () =>
            sprite(
              Cast.gull,
              { t: T + g.goal, walk: g.walk, phase: g.phase, peck: g.peck && !g.walk },
              g.x,
              g.y,
              0.72 * scaleAt(g.y),
              { flip: g.dir < 0, bw: 200, bh: 130, sh: 40 },
            ),
        ]);
    squalor(out);
    return out;
  }

  // ---- the state of the place: rats along the wall, flies on the rubbish, everything dripping, somebody under a blanket
  const SQ = {
    cistern: {
      rats: [806, 200, 1900],
      flies: [[1312, 700]],
      drips: [
        [520, 330, 880],
        [1010, 90, 850],
        [1380, 60, 900],
        [1900, 330, 870],
      ],
      huddle: [],
    },
    clink: { rats: [812, 760, 1500], flies: [], drips: [[790, 60, 880]], huddle: [] },
    market: {
      rats: [796, 130, 2280],
      flies: [
        [1655, 690],
        [458, 752],
        [2300, 742],
      ],
      drips: [
        [340, 70, 850],
        [1010, 74, 905],
        [1560, 72, 838],
        [2010, 74, 930],
      ],
      huddle: [[172, 818, 0.8, 0]],
    },
    edge: {
      rats: [806, 60, 1900],
      flies: [
        [1985, 742],
        [640, 786],
      ],
      drips: [
        [560, 250, 880],
        [1150, 262, 915],
        [1700, 250, 862],
      ],
      huddle: [],
    },
    falls: {
      rats: [806, 100, 1900],
      flies: [
        [1722, 738],
        [672, 776],
      ],
      drips: [
        [330, 200, 890],
        [1420, 420, 850],
      ],
      huddle: [[1392, 812, 0.72, 1]],
    },
  };
  const rats = [
    { x: 400, dir: 1, rest: 1 },
    { x: 1500, dir: -1, rest: 4 },
    { x: 1530, dir: -1, rest: 4.4 },
  ];
  let ratT = 0;
  function squalor(out) {
    const q = SQ[room];
    if (!q || G.f.wet) return;
    const dt = Math.min(0.05, T - ratT);
    ratT = T;
    for (const [x, y, s, v] of q.huddle)
      out.push([
        y,
        () =>
          sprite(Cast.huddle, { t: calm ? 1 : T, v, look: Math.abs(actor.x - x) < 260 }, x, y, s, {
            bw: 330,
            bh: 230,
            sh: 96,
          }),
      ]);
    if (calm) return;
    for (const r of rats) {
      if (r.rest > 0) r.rest -= dt;
      else {
        r.x += r.dir * 330 * dt;
        if (Math.random() < dt * 0.7) r.rest = rnd(0.4, 3.5);
        if (Math.random() < dt * 0.25 || (Math.abs(r.x - actor.x) < 60 && r.dir * (actor.x - r.x) > 0)) r.dir *= -1;
        if (r.x < q.rats[1]) r.dir = 1;
        if (r.x > q.rats[2]) r.dir = -1;
      }
      if (seen(r.x, 60))
        out.push([
          q.rats[0],
          () => {
            ctx.save();
            ctx.translate(X(r.x), Y(q.rats[0]));
            ctx.scale(view.s * 0.62 * r.dir, view.s * 0.62);
            Cast.rat(ctx, { t: r.rest > 0 ? 0 : T });
            ctx.restore();
          },
        ]);
    }
    out.push([
      830,
      () => {
        ctx.fillStyle = '#15100c';
        for (const [x, y] of q.flies)
          if (seen(x))
            for (let i = 0; i < 7; i++) {
              const a = T * (2.1 + i * 0.37) + i * 2,
                px = x + Math.sin(a) * (26 + i * 6) + Math.sin(a * 2.7) * 12,
                py = y - 14 - i * 7 + Math.cos(a * 1.6) * 16;
              ctx.globalAlpha = 0.85;
              ctx.beginPath();
              ctx.arc(X(px), Y(py), 2.1 * view.s, 0, 7);
              ctx.fill();
            }
        ctx.globalAlpha = 1;
      },
    ]);
    q.drips.forEach(([x, a, b], i) => {
      if (!seen(x)) return;
      const k = (T * (0.42 + i * 0.07) + i * 0.31) % 1,
        f = k / 0.55;
      out.push([
        b,
        () => {
          ctx.strokeStyle = ctx.fillStyle = 'rgba(176,196,150,.75)';
          if (f < 1) {
            const y = a + (b - a) * f * f;
            ctx.lineWidth = 3 * view.s;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(X(x), Y(y - 6 - 16 * f));
            ctx.lineTo(X(x), Y(y));
            ctx.stroke();
          } else {
            const g = (k - 0.55) / 0.45;
            ctx.globalAlpha = 1 - g;
            ctx.lineWidth = 2.4 * view.s;
            ctx.beginPath();
            ctx.ellipse(X(x), Y(b), (4 + 34 * g) * view.s, (1 + 8 * g) * view.s, 0, 0, 7);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        },
      ]);
    });
  }

  // ---- far away
  const cache = new Map(),
    forget = () => {
      drop(cache.values());
      cache.clear();
    };
  let cs = 0;
  function small(w, y) {
    // distant folk are drawn once per step of their walk, then stamped
    const K = w.s * view.s;
    if (cs !== view.s) {
      forget();
      cs = view.s;
    }
    if (!seen(w.x, 60)) return;
    const n = w.fan
        ? 6 + (Math.sin(T * 0.7 + w.x) > -0.2 ? (T * 7 + w.x) & 1 : 2)
        : w.v && !w.idle
          ? (((w.phase / (Math.PI * 2)) * 6) | 0) % 6
          : 8,
      key = w.L.seed + '|' + n;
    let c = cache.get(key);
    if (!c) {
      if (cache.size > 420) forget();
      c = document.createElement('canvas');
      c.width = Math.ceil(380 * K);
      c.height = Math.ceil(500 * K);
      const k = c.getContext('2d');
      if (!k) return;
      k.setTransform(K, 0, 0, K, c.width / 2, c.height - 14 * K);
      Cast.person(k, {
        L: w.L,
        t: n,
        walk: n < 6 ? 1 : 0,
        phase: (n / 6) * Math.PI * 2,
        mouth: 0,
        cheer: n === 6 || n === 7,
      });
      k.setTransform(1, 0, 0, 1, 0, 0);
      k.globalCompositeOperation = 'source-atop';
      k.fillStyle = w.haze || 'rgba(150,80,110,.28)';
      k.fillRect(0, 0, c.width, c.height);
      cache.set(key, c);
    }
    const hop = w.fan ? Math.abs(Math.sin(T * 6 + w.phase)) * 9 : 0;
    ctx.save();
    ctx.translate(X(w.x), Y(y - hop));
    if (w.dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(c, -c.width / 2, -c.height + 14 * K);
    ctx.restore();
  }
  function crowdsFar(dt) {
    for (const w of tiny) {
      if (w.gull) continue;
      if (w.v && !w.fan) {
        if (w.idle > 0) w.idle -= dt;
        else {
          w.x += w.dir * w.v * dt;
          w.phase += w.v * dt * 0.12;
          if (Math.random() < dt * 0.06) w.idle = rnd(1.5, 5);
        }
        if (w.x > w.b) w.dir = -1;
        if (w.x < w.a) w.dir = 1;
      }
      small(w, w.y);
    }
  }
  const HULL = [
    ['#5a406e', '#e8a08c', '#4a3462'],
    ['#4b3c70', '#d98a94', '#3d2f5c'],
    ['#6a4a6a', '#f2c08e', '#503a58'],
  ];
  function skiff(x, y, s, dir, a, pal = HULL[0], tri = 1) {
    if (!seen(x, 160 * s)) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(X(x), Y(y));
    ctx.scale(view.s * s * dir, view.s * s);
    ctx.fillStyle = pal[0];
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.quadraticCurveTo(-60, 28, -20, 30);
    ctx.lineTo(40, 30);
    ctx.quadraticCurveTo(68, 22, 88, -8);
    ctx.lineTo(-62, -4);
    ctx.fill();
    ctx.fillStyle = pal[1];
    for (let i = 0; i <= tri; i++) {
      const q = i * 44 - 14;
      ctx.beginPath();
      ctx.moveTo(q, -10);
      ctx.quadraticCurveTo(q - 46, -46, q - 2, -92 - i * 10);
      ctx.quadraticCurveTo(q + 22, -50, q, -10);
      ctx.fill();
    }
    ctx.strokeStyle = pal[2];
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= tri; i++) {
      ctx.moveTo(i * 44 - 12, 0);
      ctx.lineTo(i * 44 - 16, -100 - i * 10);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    for (const q of [-40, -18, 4, 26]) ctx.fillRect(q, 6, 7, 6);
    ctx.fillStyle = 'rgba(140,220,255,.75)';
    ctx.fillRect(-26, 30, 48, 5);
    ctx.restore();
  }
  const lane = (v, off, w = 2500) => {
    const q = (T * v + off) % w;
    return (q < 0 ? q + w : q) - 200;
  };
  function flock(x, y, n, s, col) {
    ctx.save();
    ctx.strokeStyle = col;
    for (let i = 0; i < n; i++) {
      const k = ((i + 1) >> 1) * (i % 2 ? 1 : -1),
        px = x - Math.abs(k) * 30 * s,
        py = y + k * 13 * s + Math.sin(T * 1.3 + i) * 5;
      if (!seen(px)) continue;
      ctx.save();
      ctx.translate(X(px), Y(py));
      ctx.scale(view.s * s, view.s * s);
      Cast.bird(ctx, T + i * 0.23);
      ctx.restore();
    }
    ctx.restore();
  }
  function puff(x, y, col, n = 5, h = 90, s = 1) {
    for (let i = 0; i < n; i++) {
      const k = (((T * 0.16 + i / n + x * 0.01) % 1) + 1) % 1;
      const px = X(x + Math.sin(k * 4 + i) * 9 * s + k * 26 * s),
        py = Y(y - k * h),
        R = (12 + 26 * k) * s * view.s,
        g = ctx.createRadialGradient(px, py, 0, px, py, R);
      g.addColorStop(0, col);
      g.addColorStop(1, col + '00');
      ctx.globalAlpha = 0.46 * Math.sin(k * Math.PI);
      ctx.fillStyle = g;
      ctx.fillRect(px - R, py - R, R * 2, R * 2);
    }
    ctx.globalAlpha = 1;
  }
  function windows(list, dark) {
    list.forEach(([x, y, w, h], i) => {
      if (!seen(x)) return;
      const k = Math.sin(T * 0.11 * (1 + (i % 3) * 0.4) + i * 2.1);
      if (k > 0.62) {
        ctx.fillStyle = dark;
        ctx.fillRect(X(x - w / 2), Y(y - h / 2), w * view.s, h * view.s);
      } else {
        const p = ((T * 0.09 + i * 0.37) % 1) * 3 - 1;
        if (p > 0 && p < 1) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(X(x - w / 2), Y(y - h / 2), w * view.s, h * view.s);
          ctx.clip();
          ctx.fillStyle = 'rgba(30,18,26,.78)';
          const q = x - w * 0.8 + p * w * 1.6;
          ctx.beginPath();
          ctx.arc(X(q), Y(y - 2), w * 0.24 * view.s, 0, 7);
          ctx.fill();
          ctx.fillRect(X(q - w * 0.32), Y(y + w * 0.16), w * 0.64 * view.s, h * view.s);
          ctx.restore();
        }
      }
    });
  }
  function far(dt) {
    if (calm) return;
    const r = G.room;
    farNew(r, dt);
    if (r === 'market') {
      windows(
        [
          [1115, 256, 24, 26],
          [1171, 256, 24, 26],
          [1364, 262, 24, 26],
          [1171, 385, 24, 28],
          [1414, 395, 24, 28],
          [1234, 498, 22, 26],
          [1394, 510, 22, 26],
          [1464, 510, 22, 26],
          [1510, 490, 20, 26],
        ],
        'rgba(16,30,36,.88)',
      );
      puff(1130, 235, '#9fc4bc', 4, 70, 0.8);
      puff(1420, 340, '#9fc4bc', 4, 60, 0.7);
      crowdsFar(dt);
      const b = lane(26, 0, 1500) + 900;
      if (b > 960 && b < 1620) {
        ctx.save();
        ctx.fillStyle = '#4a2f22';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4 * view.s;
        ctx.beginPath();
        ctx.moveTo(X(b - 62), Y(652));
        ctx.lineTo(X(b + 66), Y(652));
        ctx.lineTo(X(b + 50), Y(668));
        ctx.lineTo(X(b - 50), Y(668));
        ctx.closePath();
        ctx.stroke();
        ctx.fill();
        ctx.strokeStyle = 'rgba(170,220,210,.35)';
        ctx.lineWidth = 2 * view.s;
        for (let i = 0; i < 3; i++) {
          const k = (T * 0.5 + i / 3) % 1;
          ctx.globalAlpha = 1 - k;
          ctx.beginPath();
          ctx.ellipse(X(b - 50 - k * 46), Y(670), (18 + 50 * k) * view.s, (2 + 5 * k) * view.s, 0, 0, 7);
          ctx.stroke();
        }
        ctx.restore();
        boat.x = b - 18;
        small(boat, 654);
        ctx.save();
        ctx.lineCap = 'round';
        for (const [q, c] of [
          [7, INK],
          [3, '#a87a4c'],
        ]) {
          ctx.strokeStyle = c;
          ctx.lineWidth = q * view.s;
          ctx.beginPath();
          ctx.moveTo(X(b + 6), Y(560));
          ctx.lineTo(X(b - 40 + Math.sin(T) * 10), Y(690));
          ctx.stroke();
        }
        ctx.restore();
        glow(b + 48, 636, 46, 'rgba(255,180,90,.9)', 0.7);
      }
    }
    if (r === 'edge') {
      flock(lane(34, 300), 330 + Math.sin(T * 0.3) * 30, 7, 0.8, '#5a3f70');
      flock(lane(-22, 1500), 440, 5, 0.55, '#7a5486');
      skiff(lane(7, 900), 470, 0.34, 1, 0.6, HULL[1]);
      skiff(lane(11, 400), 420, 0.46, 1, 0.72, HULL[2]);
      skiff(lane(5, 1500), 540, 0.26, 1, 0.5, HULL[1], 0);
      skiff(lane(9, 2100), 500, 0.3, 1, 0.55, HULL[0]);
      {
        const x = lane(6, 700, 3400),
          y = 560 + Math.sin(T * 0.3) * 8;
        if (seen(x)) {
          ctx.save();
          ctx.globalAlpha = 0.42;
          ctx.translate(X(x), Y(y));
          ctx.scale(view.s * 0.13, view.s * 0.13);
          Cast.whale(ctx, { t: T, happy: 1 });
          ctx.restore();
        }
      }
      airship();
      ctx.globalAlpha = 0.5;
      tile(img['cloud_c.webp'], 470, T * 11);
      ctx.globalAlpha = 1;
      skiff(lane(24, 1300, 3600), 640, 1.25, 1, 0.96, HULL[0], 2);
    }
    if (r === 'falls') {
      const n = !G.f.back;
      flock(lane(n ? 60 : 40, 0), 46, 5, 0.7, n ? '#9fb4e0' : '#4a2c50');
      for (const [x, y] of [
        [372, 56],
        [760, 14],
        [1200, 42],
        [1592, 26],
        [1770, 20],
      ])
        puff(x, y, n ? '#8fa6cf' : '#e8b8b4', 4, 60, 0.7);
      for (const [v, o] of [
        [70, 0],
        [-58, 1300],
      ]) {
        const x = lane(v, o, 3000);
        if (!seen(x, 120)) continue;
        ctx.save();
        ctx.translate(X(x), Y(116));
        ctx.scale(view.s, view.s);
        Cast.poly(
          ctx,
          [
            [-86, 0],
            [86, 0],
            [86, -54],
            [-86, -54],
          ],
          n ? '#3f5f7a' : '#8a4a52',
          6,
        );
        Cast.poly(
          ctx,
          [
            [-92, -54],
            [92, -54],
            [80, -64],
            [-80, -64],
          ],
          n ? '#2c4560' : '#6a3844',
          5,
        );
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = '#ffd68a';
          ctx.fillRect(-76 + i * 26, -46, 19, 22);
          ctx.fillStyle = 'rgba(40,24,40,.8)';
          if ((i + o) % 3) {
            ctx.beginPath();
            ctx.arc(-66 + i * 26, -31, 5.5, 0, 7);
            ctx.fill();
            ctx.fillRect(-73 + i * 26, -27, 14, 5);
          }
        }
        Cast.line(
          ctx,
          [
            [0, -64],
            [v > 0 ? -16 : 16, -92],
          ],
          4,
        );
        ctx.restore();
        if (Math.sin(T * 6 + o) > 0.93) glow(x + (v > 0 ? -16 : 16), 24, 60, 'rgba(170,220,255,.95)', 0.9);
      }
      crowdsFar(dt);
      puff(1420, 372, n ? '#b7cdea' : '#f0c8bc', 5, 60, 0.8);
    }
    if (r === 'harbour') {
      // everybody making for the gap between the lights
      if (T > flashT) {
        flashT = T + rnd(4, 9);
        flash = { t: T, x: rnd(560, 1620), s: Math.random() * 99 };
      }
      const ft = flash ? T - flash.t : 9;
      if (ft < 0.5) {
        const a = ft < 0.08 || (ft > 0.16 && ft < 0.24) ? 0.95 : 0.3 * (1 - ft * 2);
        glow(flash.x, 300, 330, 'rgba(214,214,255,.8)', a * 0.6);
        if (a > 0.4) {
          ctx.strokeStyle = '#f3efff';
          ctx.lineWidth = 3 * view.s;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          let bx = flash.x;
          ctx.moveTo(X(bx), Y(250));
          for (let i = 1; i < 8; i++) {
            bx += Math.sin(flash.s * i * 7.7) * 24;
            ctx.lineTo(X(bx), Y(250 + i * 23));
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.55;
      tile(img['cloud_c.webp'], 455, T * 7);
      ctx.globalAlpha = 1;
      for (const [x, y, o] of [
        [856, 233, 0],
        [1362, 231, 2.2],
      ]) {
        const a = T * 0.55 + o,
          w = Math.cos(a),
          f = Math.max(0, Math.sin(a)),
          L = 760 * Math.abs(w) + 40;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(X(x), 0, X(x + Math.sign(w) * L), 0);
        g.addColorStop(0, 'rgba(255,236,180,.26)');
        g.addColorStop(1, 'rgba(255,236,180,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(X(x), Y(y - 5));
        ctx.lineTo(X(x + Math.sign(w) * L), Y(y - 34));
        ctx.lineTo(X(x + Math.sign(w) * L), Y(y + 26));
        ctx.lineTo(X(x), Y(y + 5));
        ctx.fill();
        ctx.restore();
        glow(x, y, 34 + 62 * f ** 6, 'rgba(255,236,186,.8)', 0.34 + 0.22 * f);
      }
      const out = G.f.sail;
      for (let i = 0; i < 6; i++) {
        let k = (T * 0.014 * (1 + (i % 3) * 0.25) + i / 6) % 1;
        const go = out && i % 2;
        if (go) k = 1 - k;
        const e = k * k,
          sd = i % 2 ? 1 : -1;
        ctx.globalAlpha = 1;
        skiff(
          1104 + sd * (24 + 210 * e) + Math.sin(i * 4) * 20,
          498 + 74 * e + Math.sin(T * 0.9 + i) * 3,
          0.13 + 0.5 * e,
          go ? sd : -sd,
          Math.min(1, 0.45 + k) * Math.min(1, (1 - k) * 8, k * 12),
          [
            ['#7a4a3c', '#f4e2bc', '#4d3024'],
            ['#4a5a80', '#fff0d8', '#33405e'],
            ['#6f3a48', '#f0cfa8', '#472430'],
          ][i % 3],
          i % 3,
        );
      }
      flock(lane(38, 400), 300 + Math.sin(T * 0.3) * 26, 7, 0.8, '#fdf6ec');
      flock(lane(-26, 1700), 420, 5, 0.6, '#efe2e4');
      for (const [x, y] of [
        [180, 60],
        [330, 130],
        [620, 285],
        [700, 330],
        [1540, 300],
        [1600, 250],
      ])
        puff(x, y, '#e9dfe6', 4, 70, 0.8);
    }
    if (r === 'rock') {
      ctx.globalAlpha = 0.55;
      tile(img['cloud_c.webp'], 430, T * 9);
      ctx.globalAlpha = 1;
      skiff(lane(8, 700), 470, 0.3, 1, 0.6, HULL[1]);
      skiff(lane(-6, 300), 505, 0.22, -1, 0.5, HULL[2]);
      flock(lane(46, 900), 250 + Math.sin(T * 0.4) * 40, 7, 0.9, '#cfdcff');
      flock(lane(-30, 0), 380, 4, 0.6, '#a9bdf0');
      if (T > star) {
        star = T + rnd(3, 8);
        st2 = { x: rnd(350, 1300), y: rnd(20, 200), t: T };
      }
      if (st2 && T - st2.t < 0.8) {
        const k = (T - st2.t) / 0.8;
        ctx.strokeStyle = '#fff';
        ctx.lineCap = 'round';
        ctx.lineWidth = 3.4 * view.s;
        ctx.globalAlpha = Math.sin(k * Math.PI);
        ctx.beginPath();
        ctx.moveTo(X(st2.x + k * 330), Y(st2.y + k * 120));
        ctx.lineTo(X(st2.x + k * 330 - 90), Y(st2.y + k * 120 - 33));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }
  // ---- the new places, a long way off
  const tramcar = (x, y, s, col = '#3f6a52') => {
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.scale(view.s * s, view.s * s);
    Cast.poly(
      ctx,
      [
        [-190, 0],
        [190, 0],
        [190, -190],
        [-190, -190],
      ],
      col,
      8,
    );
    Cast.poly(
      ctx,
      [
        [-204, -190],
        [204, -190],
        [176, -216],
        [-176, -216],
      ],
      '#e8d8b0',
      7,
    );
    Cast.line(
      ctx,
      [
        [-186, -62],
        [186, -62],
      ],
      9,
      '#e8c25a',
    );
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#ffd68a';
      ctx.fillRect(-172 + i * 58, -170, 46, 84);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.strokeRect(-172 + i * 58, -170, 46, 84);
    }
    Cast.line(
      ctx,
      [
        [0, -216],
        [26, -330],
      ],
      6,
    );
    for (const q of [-120, 120]) Cast.oval(ctx, q, 4, 24, 24, '#3a3444', 7);
    ctx.fillStyle = '#efe0b8';
    ctx.font = '700 44px "Chelsea Market"';
    ctx.textAlign = 'center';
    ctx.fillText('4', 0, -20);
    ctx.restore();
  };
  function farNew(r, dt) {
    if (r === 'cistern') {
      crowdsFar(dt);
      for (const [x, y] of [
        [1010, 250],
        [860, 380],
        [1230, 170],
      ])
        puff(x, y, '#8fb8ae', 4, 70, 0.8);
      const b = lane(22, 0, 1700) + 500;
      ctx.save();
      ctx.fillStyle = '#4a2f22';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4 * view.s;
      ctx.beginPath();
      ctx.moveTo(X(b - 60), Y(690));
      ctx.lineTo(X(b + 64), Y(690));
      ctx.lineTo(X(b + 48), Y(706));
      ctx.lineTo(X(b - 48), Y(706));
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
      glow(b + 50, 676, 46, 'rgba(255,200,110,.7)', 0.6);
    }
    if (r === 'summit') {
      for (let i = 0; i < 26; i++) {
        const x = ((i * 91 + T * 5) % 2300) - 100,
          h = 120 + 70 * Math.sin(i * 1.7 + T * 0.3);
        const g = ctx.createLinearGradient(0, Y(20), 0, Y(20 + h));
        const c = i % 3 ? '80,255,190' : '150,140,255';
        g.addColorStop(0, `rgba(${c},0)`);
        g.addColorStop(0.6, `rgba(${c},.13)`);
        g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(X(x), Y(0), 120 * view.s, (h + 30) * view.s);
      }
      crowdsFar(dt);
      puff(1920, 300, '#dfe8ff', 5, 90, 1.2);
    }
    if (r === 'terraces') {
      flock(lane(30, 600), 180, 6, 0.7, '#6a3f70');
      skiff(lane(8, 900), 300, 0.3, 1, 0.7, HULL[1]);
      skiff(lane(-6, 200), 350, 0.22, -1, 0.6, HULL[2]);
      for (const [x, y] of [
        [820, 540],
        [1010, 560],
        [1330, 545],
      ])
        puff(x, y, '#e8c4cc', 4, 60, 0.7);
      if (G.f.tram) tramcar(960 + (Math.sin(T * 0.05) > 0.985 ? 0 : 0), 806, 0.86);
    }
    if (r === 'hall')
      for (let i = 0; i < 4; i++) {
        const k = (T * (0.1 + i * 0.02) + i * 0.27) % 1,
          y = [132, 160, 190][i % 3];
        Cast.oval(ctx, X(200 + 1500 * k), Y(y), 13 * view.s, 9 * view.s, '#e8c25a', 3 * view.s);
      }
    if (r === 'belfry') {
      for (const [x, y, o] of [
        [616, 598, 0],
        [1382, 598, 2.2],
      ]) {
        const a = T * 0.5 + o,
          w = Math.cos(a),
          f = Math.max(0, Math.sin(a)),
          M = 620 * Math.abs(w) + 30;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createLinearGradient(X(x), 0, X(x + Math.sign(w) * M), 0);
        g.addColorStop(0, 'rgba(255,236,180,.30)');
        g.addColorStop(1, 'rgba(255,236,180,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(X(x), Y(y - 3));
        ctx.lineTo(X(x + Math.sign(w) * M), Y(y - 26));
        ctx.lineTo(X(x + Math.sign(w) * M), Y(y + 18));
        ctx.lineTo(X(x), Y(y + 3));
        ctx.fill();
        ctx.restore();
        glow(x, y, 26 + 60 * f ** 6, 'rgba(255,236,186,.8)', 0.4 + 0.2 * f);
      }
      skiff(lane(9, 300), 560, 0.16, 1, 0.7, HULL[1]);
      skiff(lane(-7, 1200), 585, 0.13, -1, 0.7, HULL[2]);
      skiff(lane(6, 1900), 540, 0.11, 1, 0.6, HULL[0]);
      flock(lane(24, 100), 330, 5, 0.6, '#8f96d0');
    }
  }
  let st2 = null,
    flash = null,
    flashT = 3;
  const boat = { L: { ...Cast.look('oldboy', 1), prop: null }, s: 0.28, v: 0, dir: 1, x: 0, haze: 'rgba(44,88,92,.3)' };
  function near() {
    // working boats inside the bowl, in front of the moored ships and behind the quay
    if (calm || G.room !== 'harbour') return;
    for (const [v, o, y, s] of [
      [20, 300, 652, 0.92],
      [-15, 1500, 622, 0.66],
    ]) {
      const x = lane(v, o, 2700);
      if (!seen(x, 120)) continue;
      const by = y + Math.sin(T * 1.1 + o) * 3;
      puff(x - Math.sign(v) * 12 * s, by - 80 * s, '#f2ecf0', 6, 110, 1.3 * s);
      ctx.save();
      ctx.translate(X(x), Y(by));
      ctx.scale(view.s * s * Math.sign(v), view.s * s);
      Cast.tug(ctx, T);
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) {
      const x = lane(i % 2 ? -92 : 78, i * 830, 2900),
        y = 430 + i * 60 + Math.sin(T * 0.8 + i * 2) * 46;
      if (!seen(x)) continue;
      ctx.save();
      ctx.translate(X(x), Y(y));
      ctx.scale(view.s * 2.3, view.s * 2.3);
      ctx.strokeStyle = '#3f3a52';
      ctx.lineWidth = 6;
      Cast.bird(ctx, T * 0.8 + i);
      ctx.strokeStyle = '#fbf7f2';
      Cast.bird(ctx, T * 0.8 + i);
      ctx.restore();
    }
  }
  // the coast we have just left: it does not end
  function coast(y0, a, col, lit) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(X(-60), Y(760));
    for (let x = -60; x <= 1500; x += 26) {
      const f = Math.max(0, 1 - Math.max(0, x - 300) / 1200);
      ctx.lineTo(
        X(x),
        Y(y0 - 118 * f * (1 + 0.16 * Math.sin(x * 0.021) + 0.1 * Math.sin(x * 0.057 + 1)) + 20 * (1 - f)),
      );
    }
    ctx.lineTo(X(1500), Y(760));
    ctx.fill();
    ctx.fillStyle = lit;
    for (let i = 0; i < 46; i++) {
      const q = 330 + ((i * 97) % 260),
        h = (i * 53) % 74;
      ctx.fillRect(X(q), Y(y0 - 18 - h), 3.4 * view.s, 4.4 * view.s);
    }
    ctx.restore();
    for (const q of [312, 612])
      glow(
        q,
        y0 - 122 + (q > 400 ? 26 : 0),
        26 + 12 * Math.max(0, Math.sin(T * 1.1 + q)),
        'rgba(255,240,196,.95)',
        0.8,
      );
  }
  // between the sliding layers of the ship's sky, and out of the train's window
  function layer(i) {
    if (calm) return;
    const r = G.room,
      k = anim.speed;
    if (r === 'ship') {
      if (i === 0) {
        coast(505 + view.bob * 0.5, 0.62, '#7f9fb4', '#ffe9a8');
        skiff(lane(-14, 300), 470, 0.4, -1, 0.7, ['#4f7894', '#fff0d4', '#3f627c']);
        skiff(lane(10, 1400), 500, 0.3, 1, 0.6, ['#5f86a0', '#f6d9b0', '#4a6d86']);
        flock(lane(52, 0), 210 + Math.sin(T * 0.4) * 30, 9, 1, '#2f5f7c');
      }
      if (i === 1) {
        skiff(lane(-32, 1800, 3400), 545, 0.95, -1, 0.95, ['#7a4a3c', '#f4e2bc', '#4d3024'], 2);
        flock(lane(-70, 900), 330, 6, 0.8, '#3a6d8a');
        for (let q = 0; q < 6; q++) {
          const t = (T * 0.34 + q * 0.09) % 2.6,
            x = 1500 - t * 520 + q * 46,
            y = 600 - Math.sin(Math.min(1, t) * Math.PI) * 150;
          if (t < 1 && seen(x)) {
            ctx.save();
            ctx.translate(X(x), Y(y));
            ctx.scale(view.s * 0.8, view.s * 0.8);
            ctx.rotate(-Math.cos(t * Math.PI) * -0.8);
            Cast.blob(
              ctx,
              [
                [-34, 0],
                [-10, -13],
                [18, -10],
                [34, 6],
                [14, 11],
                [-12, 9],
              ],
              '#7fb6cc',
              5,
            );
            Cast.poly(
              ctx,
              [
                [28, 4],
                [48, -8],
                [46, 18],
              ],
              '#5f9ab4',
              5,
            );
            Cast.oval(ctx, -20, -2, 2.6, 2.6, INK, 0);
            ctx.restore();
          }
        }
      }
    }
    if (r === 'train' && i === 1) {
      // people by the line, gone in three seconds
      const W = 6800,
        off = scroll * 640;
      EXTRAS.forEach(([px, kind, text], n) => {
        const x = ((((px + off) % W) + W) % W) - 700;
        if (!seen(x, 300)) return;
        const y = 742;
        if (kind === 'hut') {
          ctx.save();
          ctx.translate(X(x), Y(y - 6));
          ctx.scale(view.s, view.s);
          Cast.poly(
            ctx,
            [
              [-90, 0],
              [90, 0],
              [84, -118],
              [-84, -118],
            ],
            '#6b4a3a',
            8,
          );
          Cast.poly(
            ctx,
            [
              [-112, -112],
              [0, -196],
              [112, -112],
              [96, -100],
              [0, -172],
              [-96, -100],
            ],
            '#eef4ff',
            8,
          );
          Cast.poly(
            ctx,
            [
              [-54, -84],
              [-8, -84],
              [-8, -40],
              [-54, -40],
            ],
            '#ffc25e',
            7,
          );
          Cast.poly(
            ctx,
            [
              [22, -88],
              [62, -88],
              [62, 0],
              [22, 0],
            ],
            '#4a2f26',
            7,
          );
          ctx.restore();
          puff(x + 44, y - 190, '#dfe8ff', 5, 90, 1.1);
          return;
        }
        const w = (hut[n] = hut[n] || {
          L: Cast.look(kind),
          s: 0.5,
          dir: n % 2 ? 1 : -1,
          fan: 0,
          v: 0,
          haze: 'rgba(40,64,130,.30)',
        });
        w.x = x;
        w.s = 0.5;
        w.fan = !!text;
        w.phase = n;
        small(w, y);
        if (text) label(text, x, y - 190, '#dfeaff', 0.9);
      });
    }
  }
  const hut = {},
    EXTRAS = [
      [300, 'hut'],
      [560, 'cutter', 'GET A HORSE!'],
      [700, 'cutter'],
      [1500, 'cutter', 'SLOW DOWN!'],
      [2300, 'hut'],
      [2520, 'urchin', 'Nyaaah!'],
      [3400, 'cutter'],
      [3520, 'cutter', 'WRONG WAY!'],
      [4300, 'hut'],
      [4500, 'matron', 'MY WASHING!'],
      [5400, 'cutter', 'Nobody cares!'],
      [5560, 'cutter'],
      [6300, 'urchin', 'Lamp-boooy!'],
    ];
  function express() {
    if (xp) {
      ctx.save();
      ctx.translate(X(xp.x), Y(790));
      ctx.scale(view.s, view.s);
      Cast.express(ctx, T);
      ctx.restore();
    }
  }

  // ---- words over heads
  function label(text, x, y, col, k = 1) {
    const d = cv.width / stage.clientWidth,
      fs = 16.5 * d * k;
    ctx.font = `800 ${fs}px "Alegreya Sans",sans-serif`;
    ctx.textAlign = 'center';
    const lines = [''];
    for (const w of text.split(' ')) {
      const t = lines[lines.length - 1];
      if ((t + ' ' + w).length > 22 && t) lines.push(w);
      else lines[lines.length - 1] = t ? t + ' ' + w : w;
    }
    const wd = Math.max(...lines.map(l => ctx.measureText(l).width)) / 2 + 8 * d,
      px = Math.max(wd, Math.min(cv.width - wd, X(x))),
      py = Math.max(56 * d + lines.length * fs, Y(y));
    ctx.lineJoin = 'round';
    lines.forEach((l, i) => {
      const yy = py - (lines.length - 1 - i) * fs * 1.08;
      ctx.lineWidth = 5.5 * d * k;
      ctx.strokeStyle = 'rgba(26,15,30,.95)';
      ctx.strokeText(l, px, yy);
      ctx.fillStyle = col;
      ctx.fillText(l, px, yy);
    });
  }
  function words() {
    if (busy || !started) return;
    for (const w of folk)
      if (w.text && T < w.until && seen(w.x, 0)) label(w.text, w.x, headY(w) - (w.off || 0) - 8, '#f1e6d8');
    if (st && T < st.until && seen(st.x, 40)) label(st.text, st.x, st.y - 6, talkers[st.who]);
  }

  // ---- being tapped
  const over = (x, y) =>
    [...folk]
      .sort((a, b) => b.y - a.y)
      .find(w => !w.stair && Math.abs(x - w.x) < 62 * size(w) && y < w.y && y > w.y - 335 * size(w)) ||
    tiny.find(g => g.gull && Math.abs(x - g.x) < 60 && y < g.y + 8 && y > g.y - 70);
  async function meet(w, v, it) {
    actor.dir = w.x < actor.x ? -1 : 1;
    if (w.gull) {
      if (v === 'talk') {
        await say('tobin', 'Hello, bird.');
        w.dir = w.x < actor.x ? -1 : 1;
        w.rest = 3;
        return say('tobin', "It turned its back. I've been snubbed by a GULL.");
      }
      return say(
        'tobin',
        v === 'take'
          ? "I'd get one step. It's got a face like Mrs Quibb."
          : "High Reach gulls. They've got a whole sky to themselves, and they still think I'm in the way.",
      );
    }
    if (w.L.hollow) {
      w.wait = Math.max(w.wait, 6);
      w.face = w.dir;
      if (it) {
        await say('tobin', 'Would you like...');
        await wait(700);
        return say('tobin', "I'll keep that. It's not a thing they want. It's more that there isn't a they.");
      }
      if (v === 'take') return say('tobin', "No. There isn't a lot left to take.");
      if (v === 'use') {
        if (G.f.crust) return say('tobin', "The crust's gone. So that's something. I hope it was them and not a rat.");
        G.f.crust = 1;
        await say('tobin', "I've got half the crust Aunt Pel gave me.");
        await wait(300);
        return say(
          'tobin',
          "I'll put it down by the wall. They'll find it. They won't know it was me, but that's all right.",
        );
      }
      if (v === 'look') {
        await say('tobin', LOOKS.hollow);
        return say('tobin', "Nobody'll tell you how it happens. They say 'went wrong', and they walk a bit quicker.");
      }
      await say('tobin', 'Hello?');
      await wait(900);
      return say('tobin', "It's like knocking at a house with the door open.");
    }
    chat = w;
    w.text = '';
    const k = w.L.kind;
    try {
      if (it) {
        await say('tobin', 'Would you like...');
        return await say(
          'crowd',
          pick(
            UNDER[room]
              ? ['No.', 'Is it stolen? ...No? Pity.', "From a Latch? I'd only have to give it back to somebody."]
              : ['No.', 'Not from a Latch.', 'Is it stolen?', "I've got one. It's better."],
          ),
        );
      }
      if (v === 'look') return await say('tobin', LOOKS[k]);
      if (v === 'take')
        return await say(
          'tobin',
          pick([
            'Pick a pocket? In front of everybody? ...No. And not behind them, either.',
            "People aren't for picking up. Uncle Maddock tried it once with a bishop.",
            "I'm going straight. I'm not even going to stand near a pocket.",
          ]),
        );
      if (v === 'use') {
        await say('tobin', 'Excuse me, could you...');
        return await say('crowd', pick(['No.', "I could. I shan't.", 'Ask someone with less on.']));
      }
      const pool = w.fan ? CHAT.wet : [...(CHAT[k] || []), ...(CHAT[k] || []), ...(w.L.calm ? [] : CHAT.any)],
        c = deal(w.fan ? 'wet' : k, pool);
      await say('tobin', c[0]);
      if (c[1]) await say('crowd', c[1]);
      else {
        chat = null;
        w.v *= 1.5;
        await wait(700);
      }
      if (c[2]) await say('tobin', c[2]);
      if (c[3]) await say('crowd', c[3]);
    } finally {
      chat = null;
      w.met = 1;
    }
  }
  return {
    step,
    acts,
    far,
    near,
    layer,
    express,
    words,
    over,
    meet,
    head: () => (chat ? [chat.x, headY(chat)] : [actor.x, 480]),
    voice: () => chat?.voice || 200,
    get folk() {
      return folk;
    },
    get tiny() {
      return tiny;
    },
  };
})();

export { CROWD, LIFE };
