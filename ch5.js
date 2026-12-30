/* Chapter five: The Last Bell. Everything goes home before the book shuts. */
const crab5 = { x: 1721, y: 540, dx: 0 };
Object.assign(ROOMS, {
  belfry: { name: 'The Belfry', w: 2100, bg: 'belfry.webp', mid: 'belfry_mid.webp', fg: 'belfry_fg.webp', y0: 830, y1: 1000, x0: 150, x1: 1960, tint: ['rgba(190,200,255,.12)', 'rgba(24,22,84,.44)'], rim: '#ffd89a', tune: 'rock', glows: [[420, 485, 110], [1690, 500, 110]],
    first: `t: The top of the Spire.
      ~400
      t: You can see everything. You can see the lighthouses. You can see the ships coming in. You can see all the way down to where you can't see.
      t: And that's the last bell. I've heard it every night of my life. I didn't know it was so BIG.`,
    npcs: [{ who: 'holm', x: 330, y: 880, s: .9, h: 370, when: () => F().holmup, pose: () => ({ nopen: 1 }) }], after: () => cosyOn(),
    spots: [['bell5', 'the last bell', 880, 230, 340, 360, [1050, 880]], ['rope5', 'bell rope', 1240, 440, 100, 330, [1230, 880]], ['bsign', 'sign', 1400, 550, 190, 230, [1480, 880]], ['bchair', "bell-ringer's chair", 1690, 590, 170, 200, [1680, 880]], ['btable', 'table', 1870, 620, 140, 160, [1860, 880]], ['hatch', 'hatch', 100, 620, 210, 220, [330, 890]], ['bview', 'all of Solgram', 250, 150, 1550, 480, [900, 880]]] },
  drill: { name: 'Under Lamp Seven', w: 2100, bg: 'drill.webp', fg: 'drill_fg.webp', y0: 835, y1: 1000, x0: 130, x1: 1960, tint: ['rgba(140,220,255,.12)', 'rgba(16,18,56,.46)'], rim: '#8fe0ff', tune: 'edge', glows: [[1220, 440, 100], [350, 520, 100], [1600, 390, 100]],
    first: `t: It's right underneath us. It's been right underneath us the whole time.
      t: And that's the light from my lamp, coming down the hole. It's still going. Good old Seven.`,
    reel: { im: [0, 1, 2, 3, 4].map(i => `drill_r${i}.webp`), x: 560, y: 0, w: 740, h: 780, fps: 12, stop: () => F().jammed },
    npcs: [{ who: 'holm', x: 1500, y: 862, s: .9, h: 370, when: () => !F().holmdone, pose: () => ({ nopen: 1 }) }], after: () => gauge(),
    spots: [['holm5', 'Casimir Holm', 1420, 470, 160, 390, [1360, 890], () => !F().holmdone], ['gauge', 'gauge', 1610, 390, 220, 230, [1700, 890]], ['hopper', 'hopper', 470, 500, 210, 270, [600, 890]], ['ddesk5', 'controls', 1240, 480, 180, 260, [1330, 890]], ['machine', 'drill', 690, 40, 480, 700, [940, 890]], ['dcrates', 'crates', 1020, 670, 190, 120, [1110, 890]], ['tins', "surveyors' lunch", 1870, 560, 230, 160, [1880, 890]], ['dladder', 'ladder', 90, 60, 150, 740, [230, 890]]] }
});
ROOMS.market.npcs.push({ who: 'holm', x: 1240, y: 838, s: .84, h: 370, when: () => F().ending, pose: () => ({ nopen: 1 }) }, { who: 'maddock', x: 700, y: 846, s: .9, h: 350, when: () => F().ending, pose: () => ({ coat: 1 }) });
ROOMS.edge.npcs = [{ who: 'nobby', x: 250, y: 852, s: .86, h: 360, when: () => F().ch5 && !F().ending, pose: () => ({}) }]; ROOMS.edge.spots.unshift(['nobby', 'the resident', 175, 520, 150, 340, [420, 880], () => F().ch5 && !F().ending]);
Object.assign(LEDGER, { hands: ['One pair of clock hands', 'Sump Street'], trumpet: ['One speaking trumpet', 'Bett Keel'], tiara: ['One tiara', 'Lady Pettibone'], jailkeys: ['One bunch of keys', 'Mr Grice'], asterisk: ['One asterisk', 'Bosko Tull'], cosy: ['One tea cosy, enormous', 'Aunt Pel'] });
Object.assign(NAMES, { hands: 'clock hands', trumpet: 'speaking trumpet', tiara: 'sparkly thing', jailkeys: 'bunch of keys', asterisk: 'wooden star', bunbag: 'bag of buns*', cosy: 'enormous tea cosy' });
Object.assign(DESC, { hands: "One big, one little. Uncle Maddock and Auntie Fen went back for them. They thought it'd be a nice surprise.", trumpet: "A brass speaking trumpet. There's a bit of gull on it. Somebody, somewhere, is having to talk quietly.", tiara: "It's got more diamonds than our street's got teeth. It smells of lavender and parrot.", jailkeys: "A big ring of keys. 'I find people don't take things if you trust them.' Oh, GRAN.", asterisk: "A little wooden star with a nail through it. It's off a sign. Without it, somebody's making a very bold claim.", bunbag: "A dozen buns*. They're warm, they're free, and nothing's ever got through one yet.", cosy: "It's a tea cosy the size of a shed. 'It got away from me,' she said." });
const HAUL = ['hands', 'trumpet', 'tiara', 'jailkeys', 'asterisk'];
const START5 = () => { START4(); G.f = { ...G.f, ch4: 1, inside: 1, hatted: 1, inspector: 1, served: 1, ticketed: 1, docketed: 1, tubeseen: 1, keyed: 1, vkeyed: 1, quiet: 1, vaulted: 1, geared: 0, chimed: 1, caged: 1, holmin: 1, holmwhy: 1, penpicked: 1, wrote: 1, moon: 3 }; for (const k of ['tophat', 'guardkey']) { const l = G.led.find(q => q[0] === k); if (l) l[1] = 1; else G.led.push([k, 1]); } if (!G.led.some(l => l[0] === 'quill')) G.led.push(['quill', 0]); };
START.five = () => { START5(); G.inv = ['pole', 'order', 'key', 'badge', 'quill']; G.room = 'terraces'; G.x = 900; G.y = 890; }; OPEN.five = () => chapterFive();
async function chapterFive() {
  START5(); G.f.ch5 = 1; G.inv = ['pole', 'order', 'key', 'badge', 'quill']; anim.speed = 1; await enter('terraces', 900, 890); await card('Chapter five', 'The Last Bell');
  G.f.fam5 = 1; actor.x = 1240; view.focus = 900;
  await D(`t: Right. Pockets. ALL of them.
    ~400
    g: It was habit.
    f: It was a REFLEX.
    o: It was just sort of THERE.
    t: He's gone up the Spire. How long have we got?
    g: It's eleven hundred steps to that bell, and he's got a chest like a paper bag. An hour. Maybe two, if he stops to be sorry.
    ~300
    t: Put it all down here. Where I can see it.
    ~500
    o: Clock hands. Me and Fen, we thought... it'd be nice. For the street.
    +hands $hands
    f: Sparkly thing. It was on a cushion. It was ASKIN' for it.
    +tiara $tiara
    o: Star off a sign. I don't know why. I just liked it.
    +asterisk $asterisk
    f: Brass trumpet. She put it down to shout at somebody.
    +trumpet $trumpet
    ~600
    t: ...Gran?
    g: I don't know what you mean.
    t: GRAN.
    ~500
    g: They were just HANGING there.
    +jailkeys $jailkeys
    t: Mr Grice TRUSTED you!
    ~700
    g: ...I know. I felt it, that time. I've never felt one before.
    t: And the hat goes back in Auntie Fen's shop. And Evidence has already posted the vault key.
    #meow
    f: What about the little stuff? He's got thirty-one pockets!
    o: I've got a LIST, Tobe. I made a list. Like yours.
    ~700
    t: Then you three do the little stuff. Every single thing, right back where it was. I'll do these. And I'll deal with the bell.
    g: What'll you do about the bell?
    t: I don't know yet. How do you stop a bell from ringing?
    f: You can't. You could make it ring QUIETER.`);
  await $fade(async () => { G.f.fam5 = 0; }); await D(`t: Five things, and none of them say whose they are. I'll have to look at them properly.`);
}
const FAM5 = FAM.map((n, i) => ({ ...n, x: [620, 820, 990][i], y: 850 + i * 4, when: () => F().fam5 })); // turned out along the kerb
ROOMS.terraces.npcs.push(...FAM5);
const outstanding = () => G.led.filter(l => !l[1] && LEDGER[l[0]] && l[0] !== 'goose');
function cosyOn() { if (!F().muffled) return; const sw = Math.sin(T * 9) * (anim.ring || 0) * 14; ctx.save(); ctx.translate((1050 - view.x) * view.s, 300 * view.s - view.y); ctx.scale(view.s, view.s); ctx.rotate(sw * .004); Cast.blob(ctx, [[-192, 262], [-150, 190], [-112, 60], [-90, -20], [0, -46], [90, -20], [112, 60], [150, 190], [192, 262], [90, 292], [-90, 292]], '#c23a30', 9); for (const [y, w, c] of [[30, 104, '#e0a726'], [95, 122, '#4f7796'], [160, 140, '#e6dcc8'], [222, 168, '#7f9f4a']]) { Cast.line(ctx, [[-w, y], [0, y + 14], [w, y]], 20); Cast.line(ctx, [[-w, y], [0, y + 14], [w, y]], 13, c); } Cast.oval(ctx, 0, -52, 30, 30, '#e0a726', 8); ctx.restore(); }
function gauge() { const f = F().needle ?? 0, q = anim.needle ?? f, a = Math.PI * (1.16 - 1.32 * q) + (F().crabout ? Math.sin(T * 3) * .015 : Math.sin(T * 9) * .02), X = 1721, Y = 505; ctx.save(); ctx.translate(-view.x * view.s, -view.y); ctx.scale(view.s, view.s); Cast.line(ctx, [[X, Y + 8], [X + Math.cos(a) * 62, Y + 8 - Math.sin(a) * 62]], 9); Cast.line(ctx, [[X, Y + 8], [X + Math.cos(a) * 62, Y + 8 - Math.sin(a) * 62]], 4, '#c9523f'); Cast.oval(ctx, X, Y + 8, 9, 9, '#8a5f22', 5); ctx.restore();
  if (F().crabseen && !F().crabout) { ctx.save(); ctx.beginPath(); ctx.arc((X - view.x) * view.s, Y * view.s - view.y, 78 * view.s, 0, 7); ctx.clip(); sprite(Cast.crab, pose('', .4, { bun: 1, look: lookAt(X, Y) }), X, Y + 96, .62, { shadow: false, base: 60 }); ctx.restore(); } }

A({
  // the terraces
  lady5: { look: async () => D(F().tiaraback ? `t: Lady Pettibone's got her tiara on, and a parrot on her tiara.` : `t: Lady Pettibone. She keeps patting the top of her head, as if something ought to be there.`), talk: async () => lady5(), use: async () => lady5() },
  odoor: { ...ACT.odoor, go: () => F().ch5, use: async () => F().ch5 ? towerUp() : ACT4door(), look: async () => F().ch5 ? D(`t: The door's wide open. Mossop's gone home. He left a note: 'It was open on the inside.'
      t: It's the way up to the bell.`) : F().ch4 ? D(`t: The Office of Days. Big door. Bigger doorman.`) : D(`t: The Office of Days. It's got pillars. There's a sign on the door, 'Closed, there being no today.'
      t: That's where the Almanac is. That's where my day goes.`) },
  oclock: { look: async () => F().ch5 ? D(`t: It's going. It's half past ten. I've got till midnight.`) : D(`t: It says ten to four. It's been ten to four since I got here. I think it's the only clock in Solgram that's lying on PURPOSE.`) },
  // the belfry
  bell5: { look: async () => D(F().muffled ? `t: It's wearing a tea cosy. It looks quite pleased.` : `t: 'LAST.' It weighs more than our house. There's a clapper in it the size of Mr Tull.
      t: If only it was a bit... softer.`), use: `t: I knocked on it. I felt it in my teeth.`, take: `g: ...No. Even I wouldn't.
      t: GRAN? How did you get up here?
      ~500
      t: ...I think I imagined that.` },
  rope5: { look: `t: The bell rope. It's gone all shiny where somebody's held it. A hundred years of somebody.`, use: async () => ropeTry(), take: `t: It's holding the day up.` },
  bsign: { look: `t: 'One pull only. MEAN it.'` },
  bchair: { look: `t: The bell-ringer's chair. There's a cushion, and a note. 'Gone home, there being no today. Somebody fetch me if it comes back.'
      t: It came back.` },
  btable: { look: `t: A cup, a candle, and a very small clock with a very large label. 'NOT YET.'` },
  hatch: { go: true, look: async () => F().muffled ? D(`t: Eleven hundred steps. It's easier going down. You just sort of stop trying.`) : D(`t: You can hear him. He's a long way down. 'Four hundred and six... oh dear... four hundred and seven...'`), use: async () => enter('terraces', 1800, 880, -1) },
  bview: { look: `t: There's the harbour, and the lights going round. There's the viaduct, and the Edge-fall, like a bit of white thread. There's the terraces.
      t: And if you know where to look, there's a tiny warm bit right at the bottom, where all the light's coming UP.` },
  // the Edge
  nobby: { look: `t: So that's who lives under the tarp. He's got a hat, a blanket, and a book. He's holding the book up to my lamp.`, talk: async () => nobbyTalk(), use: async () => nobbyTalk() },
  crates: { ...ACT.crates, look: async () => F().ch5 ? D(`t: 'Property of the Office of Days. NOT A DRILL.' The whole front of it swings open. There's a ladder inside.
      t: He's hung a picture on it.`) : D(`t: 'Property of the Office of Days. Surveying equipment. NOT A DRILL.'
      t: And underneath, in different handwriting: 'It is a drill.'
      t: Somebody's already put a tarp over it and moved in.`), use: async () => F().ch5 ? nobbyTalk() : D(`t: Nailed shut. I know four ways to open it, and I'm trying very hard to forget them.`) },
  // under Lamp Seven
  dladder: { go: true, look: `t: Up to the Edge. You can see the bottom of my lamp from here.`, use: async () => enter('edge', 420, 880) },
  machine: { look: async () => D(F().jammed ? `t: It's stopped. It's got indigestion.` : `t: It's a corkscrew the size of a tram, going round and round and DOWN. Every time it turns, there's a bit of dust falls off the ceiling.
      t: That's OUR ceiling. Only from the other side.`), use: `t: I'm not touching that. I like being this shape.`, take: `t: It'd be missed.` },
  hopper: { look: `t: A hopper. 'GRIT ONLY.' Whatever goes in there goes straight into the works.
      t: I wonder what happens if it ISN'T grit.`, use: `t: I'd need to put something in it. Something really, really hard to get through.`, take: `t: It's bolted on.` },
  ddesk5: { look: `t: Three levers. 'Down.' 'More down.' And one that says 'Up', with cobwebs on it.`, use: async () => F().jammed ? D(`t: It's already stopped.`) : D(`h: Please don't touch that. Please. I've only got it to go the one way.`) },
  dcrates: { look: `t: Spare teeth, for the drill. In case it hurts itself on somebody's house.` },
  tins: { look: `t: Four lunch tins, and four little hammers. They've gone home as well. One of them's left a note: 'I'm not being funny, but I live down here.'` },
  gauge: { look: async () => gaugeLook(), use: async () => gaugeTap(), talk: async () => F().crabseen ? crabTalk() : D(`t: Hello?
      #snip
      t: ...It said something.`), take: `t: It's the only one they've got.` },
  holm5: { look: `t: He looks smaller down here. Everybody does.`, talk: async () => holm5(), use: async () => holm5() }
});
async function ACT4door() { return F().ch4 ? doorTry() : D(`t: I can't just walk in with a bit of paper. That's exactly what they're expecting NOBODY to do, so there'll be a rule about it.
      t: I need people who know about getting into places. I know some people like that. I've been trying not to.`); }
async function towerUp() { if (!F().beenup) { F().beenup = 1; await D(`t: Eleven hundred steps. He's on them already.
      ~400
      t: There's a dumb waiter. It says 'Bell-ringer's supper, 40 lb max.' I'm about that.
      #whoosh`); } await enter('belfry', 400, 890); if (!F().muffled && !F().heardhim) { F().heardhim = 1; await D(`h: (Two hundred and ninety... oh dear... two hundred and ninety-one...)
      t: He's still coming. I've got a bit of time. I need something to put on a bell. Something big and soft and warm.
      ~400
      t: I know somebody who makes things that are soft and warm. I don't know about BIG.`); } }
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
async function gaugeLook() { if (F().crabout) return D(`t: Full. It's been full the whole time.`); F().gaugeseen = 1; return D(`t: 'Gas Under Spire.' There's an E, and an F, and the needle's right down on E.
    ~400
    t: It's shaking a bit. As if it's leaning on something.`); }
async function gaugeTap() {
  if (F().crabout) return gaugeLook(); if (!F().jammed) return D(`t: I can't hear a thing with that drill going.`);
  if (F().crabseen) return crabTalk(); actor.reach = 1; await wait(500); sfx('snip'); actor.reach = 0; await D(`t: I'll just give it a tap.
    #snip ~600
    t: It tapped BACK.
    ~400
    h: What was that?
    t: Mr Holm? When did you last LOOK in this gauge?
    h: Look IN it? One doesn't... it's got a wire.`); F().crabseen = 1; sfx('snip'); return D(`~700
    t: There's somebody living in it.
    h: ...What?
    t: There's a market crab in your gauge. He's got a little mat down. He's sat on the needle.
    ~1000
    t: I KNOW him. That's my bun!`);
}
async function crabTalk() { return D(`t: Hello, sir. It's me, from the valve. I see you've gone up in the world.
    #snip
    t: Only you're sat on something important. There's ninety thousand people been frightened of you for a season.
    #snip #snip ~400
    t: He says it's rent-controlled. I'll have to offer him something better.`); }
async function holm5() {
  if (F().crabout) return holmEnd();
  if (F().jammed) return menu(() => [
    ["It's over, Mr Holm.", `h: It isn't, though. Is it? You've stopped the drill. You haven't stopped the GAUGE. It still says empty.
      h: You've saved the bottom of the city, and there'll be no top to it by spring.`],
    ["Has anybody ever been down to look at it?", `h: You asked me that before.
      ~600
      h: No. I've never... I sent a memo. I asked for it to be checked, and it came back 'Lower Levels: no staff available.' And I thought, well. That's that.
      t: Shall I look?
      h: What could YOU see that a wire can't?`],
    ["Excuse me a minute.", `h: I've nowhere to be.`, 1]]);
  return menu(() => [
    ["Turn it off!", `h: WHAT?
      t: TURN IT OFF!
      h: I CAN'T HEAR YOU! IT'S THE DRILL!`],
    ["There's PEOPLE up there!", `h: I KNOW! I'M TRYING TO DO IT QUICKLY!`],
    ["It'll have to be stopped the other way.", `h: WHAT WAY?`, 1]
  ]);
}
async function ropeTry() {
  if (!F().muffled && !F().cosyoff) return D(`t: If I pull that, it's midnight, and everything anybody's got is stolen. NOT YET.`);
  if (!F().holmdone) return D(`t: Not yet. I've still got things to put right.`);
  if (!F().cosyoff) return D(`t: It'd only go 'fmp'. The cosy's got to come off, now it's time to do it properly.`);
  const o = outstanding(); if (o.length) return D(`t: Not yet. I've still got things in the ledger.
    t: ${o.slice(0, 3).map(l => `'${LEDGER[l[0]][0]}, owed to ${LEDGER[l[0]][1]}.'`).join(' ')}`);
  return ending();
}
ACT.bell5.take = async () => F().muffled && F().holmdone && !F().cosyoff ? (G.f.muffled = 0, G.f.cosyoff = 1, D(`+cosy
    t: Got it. It's still warm.
    t: That goes straight back to Aunt Pel.`)) : D(`t: Even my gran would've left that one.`);
ACT.bell5.use = async () => F().muffled && F().holmdone ? ACT.bell5.take() : D(`t: I knocked on it. I felt it in my teeth.`);
U({
  'cosy>rope5': `t: It wants to go on the bell, not the string.`,
  'hands>clock': async () => { sfx('get'); return D(`t: I can't reach. But I've got a pole.
      ~700 #snip
      -hands =hands
      ~400
      #bell
      t: It's GOING. Nine years, and it's just... picked up where it left off.
      crowd: What time is it?
      crowd: It's... it's twenty to eleven!
      crowd: Is it? Is it REALLY? I'm LATE!
      crowd: So am I! Isn't it LOVELY?
      !clockback`); },
  'hands>sallow': `s: You bought them back? With WHAT?
    t: Uncle Maddock did. He gave you his jemmy.
    s: Both jemmies. I thought, that's a man who's turning a corner.`,
  'trumpet>keel': async () => { await D(`k: (...)
      t: Sorry, miss?
      k: (...harbour's open...)
      t: I can't hear you.
      ~600
      k: (I've lost my trumpet. I've been like this all evening. The ships keep asking me to speak up.)
      t: Is this it?
      -trumpet =trumpet
      ~700
      k: WHAT TRUMPET?
      #cheer
      k: THAT'S BETTER! THAT'S MY INDOOR VOICE!
      !trumpback`); },
  'order>keel': async () => !F().ch5 ? D(`t: It's signed, Harbourmaster. It's not in the book yet.
    k: THEN IT'S NOT A DAY YET! IT'S A NOTE!
    t: I'll come back when it's been entered.
    k: I'LL KEEP THE GAP WARM!`) : D(`t: It's in the book, Harbourmaster. It's a real day. You can fill in your gap.
    k: IS IT, NOW! What do I put?
    t: 'Day of Filius. Cold. Some whales.'
    k: 'SHIPS OUT: ONE. SHIPS IN: ALL OF THEM.'
    =gap -order
    k: THAT'S THE BEST GAP I'VE EVER HAD BACK!`),
  'order>hboard': `t: The board's got a new notice. 'HARBOUR OPEN. SEE HARBOURMASTER. YOU'LL HEAR HER.'`,
  'tiara>lady5': `l: Oh! That's what it was! I knew I was shorter.
    -tiara =tiara !tiaraback
    l: Wherever did you find it?
    t: Somebody picked it up by mistake. They're very sorry.
    z: LIAR!
    ~500
    t: ...They're QUITE sorry.`,
  'jailkeys>grice': async () => D(`j: Young Tobin! I'm in a bit of a pickle. I've mislaid the keys. All the doors are open, and nobody's gone anywhere. They're all just sat there being polite.
      t: These are yours, Mr Grice.
      ~700
      j: Ah. Did I drop them?
      ~600
      t: ...No. Somebody took them. I'm not going to tell you it was an accident.
      -jailkeys =jailkeys !keysback
      ~500
      g: It was me.
      j: Mrs Latch! You came BACK!
      g: I took your keys, and I got as far as the tram, and I felt like something you'd find in a drain. I'm seventy-three. I'd never felt it before. I don't recommend it.
      ~400
      j: Well. That's all right, then. Isn't it?
      g: No. But deal the cards.`),
  'cosy>pel': async () => F().cosyoff ? D(`p: Did it do?
      t: It did, Aunt Pel. It was perfect.
      -cosy =cosy
      p: Good. It can go on the big pot tomorrow. I'll need to, there'll be a queue. Everybody's going to be so TIRED from being honest.`) : D(`p: You hang on to it till you've done with it.`),
  'quill>quibb': `q: That is the Astronomer Royal's own pen. The Department has seen it only in engravings. Kindly do not wave it about.`, 'quill>holm5': `h: No. I don't want it. I don't ever want to hold it again.`,
  'bunbag>hopper': async () => { if (F().jammed) return D(`t: It's had enough.`); actor.dir = -1; actor.reach = 1; await D(`t: 'Grit only.' Well. They're nearly grit.`); for (let i = 0; i < 5; i++) { sfx('step'); await wait(260); } actor.reach = 0; await wait(500); sfx('grind'); G.f.jammed = 1; await wait(2300); sfx('hiss'); return D(`~600
      t: It's stopped.
      ~400
      t: It got through forty foot of solid rock, and it couldn't get through ONE of Mr Tull's buns.
      h: What have you DONE? What did you PUT in it?
      t: I don't know. Nobody does. That's what the asterisk's for.
      t: I've got one bun left.`); },
  'bunbag>gauge': async () => { if (!F().crabseen) return D(`t: I'm not feeding a gauge. ...Not yet.`); if (F().crabout) return; await D(`t: Sir? That one you've got's eleven weeks old. This one's FRESH. It's got a porch.
      #snip ~700 #snip
      t: He's looking at it. He's measuring it. He's getting his MAT.`); G.f.crabout = 1; take('bunbag'); crab.show = 1; crab.bun = 1; crab.x = 1721; crab.y = 800; sfx('snip'); move(crab, 1980, 170, 930).then(() => crab.show = 0); await tween(v => anim.needle = v, 0, 1, 2600); G.f.needle = 1; sfx('chime'); music('lit');
      return D(`~700
        t: Mr Holm?
        ~500
        t: It says F.
        ~1200
        h: ...What?
        t: It's full. It's been full the whole time. There was a crab sat on the needle.
        ~1500
        h: A CRAB.
        t: He must've moved in when it got cold. It's nice in there. It's warm, and it hums.`).then(() => holmEnd()); },
  'bunbag>holm5': `h: No. Thank you. I couldn't eat.
    t: I don't think anybody could.`, 'bunbag>pel': `p: Are those Tull's? Put one under that table leg, would you?`, 'bunbag>nobby': `i: That's kind. I'll use it for a doorstop. When I've a door.`, 'bunbag>tobin': `t: I'm saving them. I think I'm saving EVERYBODY.`, 'bunbag>machine': `t: I can't get near it. But there's a hopper.`,
  'hands>oclock': `t: It's got a pair. These are shorter. And they've been slept on.`, 'jailkeys>gran': `g: Don't look at me like that. Give them HIM.`, 'tiara>fen': `f: Not me! Don't tempt me!`, 'trumpet>parrot': `t: That's the last thing he needs.`, 'asterisk>notices': `t: It's not off that one.`, 'tiara>pel': `p: Very nice. Whose head's cold?`, 'asterisk>quibb': `q: That is a footnote, Mr Latch. Somebody is missing a qualification.`, 'trumpet>marl': `m: CAN'T HEAR YOU, SON!`
});
const star5 = asFn(`u: BUNS! Just BUNS! It says BUNS, boy, and that's all it says! Somebody's had my asterisk!
    u: Do you know what that MEANS? I'm making a CLAIM! There's people been coming up to me all evening, saying 'Are they really buns?' And I've had to say YES!
    t: Is this it?
    ~600
    -asterisk =asterisk
    u: My STAR! Oh, my little star! Oh, I can BREATHE!
    #get
    u: 'Probably.' It's the finest word there is. A man can live in that word.
    u: Here. A dozen. On the house. TODAY'S! I made them this MORNING! There WAS a this morning!
    +bunbag !starback`); USE['asterisk>tull'] = USE['asterisk>asterisk'] = USE['asterisk>buns'] = star5;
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
      c: ...I'll go first.`); USE['key>plank'] = () => plankBox('key'); USE['quill>plank'] = () => plankBox('quill');
USE['cosy>bell5'] = async () => {
  if (F().muffled) return; if (F().cosyoff) return D(`t: No. It's had its hush. This goes back to Aunt Pel, and then the bell gets rung properly.`);
  actor.reach = 1; await wait(600); G.f.muffled = 1; take('cosy'); sfx('fmp'); actor.reach = 0; await D(`t: Arms up. There. It's a perfect fit. It's as if she KNEW.
    ~600
    h: One thousand... and ninety-eight... one thousand... and ninety-nine...
    t: Oh, crumbs.`); G.f.holmup = 1; npc('belfry', 'holm').x = 330; await D(`h: Eleven... hundred.
    ~900
    h: You're... here. How did you...
    t: There's a dumb waiter.
    h: ...Of course there is.
    ~500
    h: Don't try to stop me. Please. I've come up a great many stairs.
    t: I'm not going to stop you, Mr Holm.
    ~400`); await stroll('belfry', 'holm', 1180); anim.ring = 1; sfx('fmp'); await wait(1300); anim.ring = 0; await D(`~900
    h: It went 'fmp'.
    t: Yes.
    h: Bells don't go 'fmp'.
    ~700
    h: Is that a TEA COSY?
    t: It's a very good one.
    ~900
    h: Eleven HUNDRED stairs.
    ~600
    h: No. No, I can't... if it isn't to be the bell, then it'll have to be the drill. Tonight. Now. Before anybody can stop it. There's a tank. I've enough water for an hour.
    t: Mr Holm, WAIT! There's people ASLEEP down there!`); await stroll('belfry', 'holm', 300); G.f.holmup = 0; G.f.holmrun = 1; return D(`t: He's gone back DOWN them.
    t: The drill's under Lamp Seven. That's MY lamp.`); };
async function holmEnd() {
  await D(`~600
    h: I took a day off ninety thousand people. I tried to put four hundred out on the Edge. I haven't slept, I haven't... I made a speech to a MIRROR.
    h: Because of a crab.
    t: It wasn't because of the crab.
    ~700
    t: You could've asked somebody to go and look. Anybody down here'd have gone. I'd have gone. I'd have taken a lamp.
    ~1000
    h: It never occurred to me there was anybody down here to ask.
    ~1200
    h: What happens to me now?
    t: I don't know. What do you owe?
    h: I beg your pardon?
    t: I keep a ledger. You write down what you've had that wasn't yours. And then you give it back, and you cross it out. It takes ages. But it does go down.
    ~900
    h: I don't think I'd know where to start.
    ~500
    t: You could start by saying it to somebody. I know where there's soup.
    ~800
    h: Would she... I shouldn't think she'd want to see ME.
    t: She doesn't help people who don't want it. She says you can't carry a man who's enjoying the ride.
    ~400
    t: Are you enjoying it?
    ~1200
    h: No.
    ~500
    h: No. I'm not. Would you... could somebody help me, please?`);
  await $fade(async () => { G.f.holmdone = 1; }); return D(`t: He's gone up the ladder. He said 'excuse me' to Mr Nobby. I think that's a start.
    t: Now. The ledger. And then the bell. PROPERLY, this time.`);
}
async function pel5() {
  return menu(() => [
    !F().cosyask && ["Have you got anything big enough to put on a bell?", `p: How big a bell?
      t: About as big as our house.
      ~700
      p: ...It's funny you should say that.
      p: I started a tea cosy for the big pot. The one in the Third Cistern. And I had a lot on my mind, and I didn't measure. It got away from me.
      p: I've been sat on it since Brumaris. I'd wondered what it was for.
      !cosyask +cosy $cosy
      t: It's ENORMOUS.
      p: It wants to be on something that needs to hush for a bit. Go on. And eat something, you've been running about all day on half a crust.`],
    F().holmdone && ["Did Mr Holm come?", `p: Him with the pen? He did.
      t: Did you send him away?
      p: I was going to. I've no soup for a man like that. I said so.
      ~500
      p: And then he said 'please'. And he sat down on the step, and he said he didn't know how to put it right.
      ~600
      p: Well. That's a different man, isn't it? That one I can do something with.
      t: So he CAN be helped.
      p: He can now. He couldn't this morning. It's not me that decides, pet. It never was.`],
    F().spoonok && ["How's Uncle Maddock?", `p: He came by with a list. Forty-one things. He's done thirty-eight. He's stood outside a baker's now, trying to work out how you give back a pie.`],
    ["I'm tired, Aunt Pel.", `p: I know. Come here.
      ~700
      p: That's it. That's all it is. You just stop for a minute, and somebody else holds the end of it.
      ~500
      p: There. Off you go.`],
    ["Bye, Aunt Pel.", `p: Straight there and straight back. And MIND that ladder.`, 1]
  ]);
}
{ const p0 = pelTalk; pelTalk = async () => F().ch5 ? pel5() : F().ch3 ? pel3() : p0(); const k0 = keelTalk; keelTalk = async () => { if (!F().ch5) return k0(); if (!F().trumpback) return D(`k: (...)
    t: Pardon?
    k: (...lost my trumpet...)
    t: I think she said she's lost her crumpet.`); return menu(() => [!G.led.some(l => l[0] === 'gap' && l[1]) && ["Is it a real day yet?", `k: YOU TELL ME! I've still got a GAP! Show me something in WRITING!`], ["Is the storm over?", `k: IT'S BLOWN ITSELF OUT! THEY'RE ALL COMING IN! EVERY LAST ONE!`], ["Bye, Harbourmaster.", `k: BETWEEN THE LIGHTS, LAD! ALWAYS BETWEEN THE LIGHTS!`, 1]]); };
  const t0 = tullTalk; tullTalk = async () => { if (F().ch5) return F().starback ? D(`u: Business is TERRIBLE! Everybody's too busy giving things back! I've been given four SKIMMERS!`) : D(`u: Somebody's had my asterisk! I'm making CLAIMS, boy! UNQUALIFIED ones!`); if (F().ch3) return D(`u: It's all LEGAL, boy! There's no such thing as a crime! I could sell ANYTHING!
    t: What are you selling?
    u: ...Buns. I panicked.
    ~400
    u: A man came up and just TOOK one! And then he brought it back! He said even for FREE!`); return t0(); };
  const pl = ACT.plank; const pl0 = pl.use; pl.use = async () => F().ch5 ? D(`c: Is that the lamp-boy? I'm looking at the harbour! With my EYES! It's all WET!
    t: Captain? If I had something for Cantle Rock, would you take it?
    c: I'd take it to the MOON! ...Is that further up?`) : F().ch3 ? D(`c: I'm not sailing tonight! I'm practising! I've looked at two whole ropes!`) : pl0(); }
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
async function quibb5() {
  const l = G.led.find(q => q[0] === 'pole2'); if (l && !l[1]) return D(`t: Mrs Quibb? I ought to give the pole back. It's in the ledger.
    q: Ah. Yes. I have been meaning to raise that.
    ~400
    q: The pole was lent to a probationary member of staff. I find, on consulting the calendar, that there HAS been a Day of Filius, and that you have worked it. All of it. At some length.
    q: Your probation is therefore complete. The pole is not lent, Mr Latch.
    ~600
    q: It is ISSUED.
    =pole2
    ~700
    t: It's mine?
    q: It is the Department's. But it is yours to be responsible for. Which I have always considered the better arrangement.`);
  return menu(() => [["Is everything all right?", `q: Everybody on this street is carrying something in the opposite direction from this morning. It is the most orderly thing I have ever seen. I may frame it.`], ["Is Topside cross about the Lamp Office?", `q: A young woman and a man with a weathercock were here. They wished to know if we were open. I said we had been closed for forty years. They asked if there were any vacancies.`], ["Bye, Mrs Quibb.", `q: Do not be late, Mr Latch. You begin at dusk.`, 1]]);
}
async function grice5() { return D(F().keysback ? `j: She's let me win one. I'm not to mention it.
    g: It was a MISTAKE.` : `j: I've lost the keys, young Tobin. All the doors are open. They're all sat very still, so as not to embarrass me.`); }

// ---- the end of the day
async function ending() {
  await D(`t: That's it. That's everything. There's not one line left in the book.
    ~600
    t: 'One pull only. Mean it.'
    ~500`);
  actor.dir = 1; actor.reach = 1; await wait(500); sfx('toll'); anim.ring = 1; await wait(2600); actor.reach = 0; sfx('toll'); await wait(1500); await D(`t: That's the end of today.
    ~900
    t: It was a good one. I'm glad we kept it.`); anim.ring = 0; G.f.goosecorner = 0; paid('goose'); G.f.ending = 1;
  await enter('market', 1080, 880); music('lit'); actor.dir = -1; view.focus = 980;
  await D(`crowd: Midnight! And all's... hang on. All's WELL!
    ~400
    crowd: They've sent the Watch down! They're at the top of the stairs!
    ~500
    crowd: They looked at a list. They had a LIST. Everything that'd gone missing. They went down it one by one, and it was all back.
    o: Even the pie. I had to buy one. With MONEY. It was awful.
    ~600
    p: And here's you. You look done in.
    t: I am a bit.
    p: This one's been peeling. He's terrible at it.
    h: I've done four. I thought there'd be a machine.
    ~400
    h: I've started a ledger. It's... quite long. The first thing in it's 'one day'. I've put your name.
    ~600
    t: It wasn't mine, Mr Holm. It was everybody's.
    h: Yes. I've left room.
    ~700
    q: Mr Latch. It is one minute past midnight. It is tomorrow.
    q: You have a lamp to see to.`);
  await enter('edge', 1080, 890); actor.dir = 1; music('lit'); await wait(900);
  await D(`t: Evening, Mr Wickes.
    ~900
    t: You'll never guess what I did today.
    ~1200
    t: I'll tell you the whole thing. Shove up.`); actor.mood = 1; await wait(1400); G.f.end = 1; save(); sfx('chime'); await credits();
}
async function credits() {
  const n = G.led.length; await overlay(`<div class="end"><h2>An Honest Living</h2><p>The rent fell due the day after tomorrow, as it was always meant to. Most of it got paid. Lady Pettibone came down two hundred and twelve steps to see where she'd been living, and has been told she may visit again if she brings a mop.</p><p>The Edge-fall runs every Gratia now. Mr Marl has had to order more glasses. The Number Four tram stops on the viaduct. It isn't on the timetable.</p><p>Tobin Latch kept Lamp Seven for a great many years, and never missed a night.</p><p><b>${n} things borrowed. ${n} returned.</b></p></div>`, 'Back to the start'); toTitle();
}
