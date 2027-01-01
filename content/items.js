/* Everything Tobin can carry or owe. "owed" is what the ledger says, and who to: an entry with only that is something he owes but can't hold. */
const ITEMS = {
  pole: { name: 'lamp pole', look: 'One lamp pole. Lent.', owed: ['One lamp pole', 'the Lamp Office'] },
  litpole: { name: 'lit lamp pole', look: 'One lamp pole, on fire at the correct end.' },
  wool: { name: 'wool', look: 'Red wool. Belongs to Aunt Pel.', owed: ['One ball of wool, red', 'Aunt Pel'] },
  skimmer: {
    name: 'skimmer',
    look: "Mr Tull's skimmer, with toothmarks.",
    owed: ['One skimmer (not my doing)', 'Bosko Tull'],
  },
  bun: { name: 'bun', look: "A bun. Yesterday's. It's warm, which is a worry." },
  ref: { name: 'reference', look: "'He gives things back. — Pel.' I'm going to frame it." },
  form: {
    name: 'Form Nine-Eleven',
    look: "'Restoration of a Day (Mislaid, Withdrawn or Stolen).' There's a box for the Astronomer Royal's signature, and a box for 'any other days affected'.",
  },
  scarf: { name: 'scarf', look: "Aunt Pel's scarf. For whoever's cold. She was very particular that it isn't me." },
  glass: {
    name: 'red glass',
    look: "A souvenir glass. 'I SAW THE EDGE-FALL.' Red.",
    owed: ['One red glass', 'Gethin Marl'],
  },
  letters: {
    name: 'letters',
    look: "Eleven letters, all from Dame Isolde Ferrant, all marked 'Return to Sender'. Nobody's opened them. I haven't either.",
    owed: ["Somebody else's post", 'Dame Ferrant'],
  },
  mug: { name: 'mug', look: "Miss Rime's mug. 'World's Coldest Aunt.'", owed: ['One mug', 'Hanneke Rime'] },
  brine: { name: 'mug of brine', look: "A mug of fish brine. Salt melts ice. It's also melting my nose." },
  brush: {
    name: 'deck brush',
    look: 'One deck brush, warm where he was holding it.',
    owed: ['One deck brush', 'Captain Teal'],
  },
  longbrush: { name: 'very long brush', look: "A brush on a pole. That's not thieving, that's engineering." },
  inkice: { name: 'frozen ink', look: 'Ink. Solid.' },
  ink: { name: 'ink', look: 'Ink. Runny. Slightly furry.', owed: ['One pot of ink', 'Dame Ferrant'] },
  order: { name: 'signed order', look: 'Signed, sealed, and still a bit damp. One Day of Filius, restored.' },
  key: {
    name: 'sluice key',
    look: "The key to the Edge-fall. It's heavier than it looks.",
    owed: ['One sluice key', 'Dame Ferrant'],
  },
  slip: {
    name: 'proof of address',
    look: "'Proof of Address, to be signed by a neighbour who will admit to it.'",
    owed: ['One slip of paper', 'the Lamp Office'],
  },
  signedslip: {
    name: 'signed proof of address',
    look: "Signed. 'I have lived next to a Latch for nineteen years and still own my door. — M. Abbot.'",
  },
  wick: {
    name: 'lamp wick',
    look: "Eleven inches of Lamp Office wick. It's been in and out of hock more often than my uncle's teeth.",
    owed: ['One lamp wick', 'the Lamp Office'],
  },
  line: {
    name: 'fishing line',
    look: "A fishing line. 'Communal. Put it back wet and you'll answer to Ulla.'",
    owed: ['One fishing line', 'whoever was cold last'],
  },
  rod: { name: 'fishing rod, sort of', look: 'A lamp pole with a line on it. The Department would want a form.' },
  fish: {
    name: 'frozen fish',
    look: 'One fish. It was alive when it left the water and solid by the time it got here.',
  },
  beater: {
    name: 'gong beater',
    look: 'The beater for the dinner gong. A bit singed down one side.',
    owed: ['One gong beater', 'the Cold Store'],
  },
  icesaw: {
    name: 'ice saw',
    look: "A six-foot saw, folded. It's got 'ULLA'S. NOT YOURS.' burned into the handle.",
    owed: ['One ice saw', 'Ulla Brill'],
  },
  hay: { name: 'hay', look: 'An armful of hay with bits of winter in it.' },
  badge: {
    name: "lamp-boy's badge",
    look: "'Lamp Office, Lower. ON DUTY.' It's brass. It's the first thing I've ever worn that was MEANT for me.",
  },
  pawn: {
    name: 'pawn ticket',
    look: "'N. Harbin. One bell, brass, tram. Back by Gratia.' It doesn't say which Gratia.",
  },
  trambell: {
    name: 'tram bell',
    look: "It goes 'ting'. It's a very hopeful noise.",
    owed: ['One tram bell', 'Ned Harbin'],
  },
  coat: {
    name: "Uncle Maddock's coat",
    look: "Thirty-one pockets. They're all buttoned, and some of them are warm.",
    owed: ["Uncle Maddock's coat", 'Uncle Maddock'],
  },
  spoon: {
    name: 'spoon',
    look: "A teaspoon. It's got 'PEL' scratched on the back with a pin.",
    owed: ['One spoon, silver plate', 'Aunt Pel'],
  },
  thimble: {
    name: 'thimble',
    look: "Gran's thimble. I've got to put it back in her pocket without her noticing. Nobody's ever noticed LESS than Gran, and she's never been noticed at.",
    owed: ["Gran's thimble", "Gran's pocket"],
  },
  parrot: {
    name: 'parrot',
    look: "It's looking at me as if I owe IT something.",
    owed: ['One parrot', 'Lady Pettibone'],
  },
  release: {
    name: 'Form Twelve',
    look: "'Form Twelve. Release for Want of a Day.' It needs somebody respectable to say they'll keep an eye on them.",
  },
  signedrelease: {
    name: 'signed Form Twelve',
    look: "Signed. 'I'll watch the pair of them. — Pel.' I think that's actually a threat.",
  },
  gran: { name: 'Gran', look: 'Gran. Locks, latches, and anything that depends on somebody not looking.' },
  maddock: { name: 'Uncle Maddock', look: 'Uncle Maddock. Lifting, shouting, and pretending to be somebody else.' },
  fen: { name: 'Auntie Fen', look: 'Auntie Fen. Climbing, and small neat things a long way up.' },
  evidence: { name: 'Evidence', look: "Evidence. Swapping. She'll only do it if she thinks it's her idea." },
  tophat: {
    name: 'top hat',
    look: "A gentleman's top hat. It adds about four hundred a year.",
    owed: ['One top hat', 'Madame de Latche'],
  },
  ticket: { name: 'ticket 9,411', look: "'Your number is 9,411. Please wait.'" },
  docket: {
    name: 'loss docket',
    look: "'Item lost: One (1) day.' It wants a stamp from Weather, to say the day happened.",
  },
  stamped: { name: 'stamped docket', look: "Stamped. 'WEATHER OBSERVED: SOME.'" },
  vaultslip: { name: 'vault slip', look: "'Admit bearer to vault, if bearer has the key.' That 'if' is doing a lot." },
  guardkey: { name: 'vault key', look: 'The vault key. It smells of cat.', owed: ['One vault key', 'Evidence Room'] },
  quill: {
    name: "the Astronomer Royal's pen",
    look: "Dame Isolde's own pen. It's got a purple feather, and somebody's been chewing it.",
    owed: ["The Astronomer Royal's pen", 'Dame Ferrant'],
  },
  hands: {
    name: 'clock hands',
    look: "One big, one little. Uncle Maddock and Auntie Fen went back for them. They thought it'd be a nice surprise.",
    owed: ['One pair of clock hands', 'Sump Street'],
  },
  trumpet: {
    name: 'speaking trumpet',
    look: "A brass speaking trumpet. There's a bit of gull on it. Somebody, somewhere, is having to talk quietly.",
    owed: ['One speaking trumpet', 'Bett Keel'],
  },
  tiara: {
    name: 'sparkly thing',
    look: "It's got more diamonds than our street's got teeth. It smells of lavender and parrot.",
    owed: ['One tiara', 'Lady Pettibone'],
  },
  jailkeys: {
    name: 'bunch of keys',
    look: "A big ring of keys. 'I find people don't take things if you trust them.' Oh, GRAN.",
    owed: ['One bunch of keys', 'Mr Grice'],
  },
  asterisk: {
    name: 'wooden star',
    look: "A little wooden star with a nail through it. It's off a sign. Without it, somebody's making a very bold claim.",
    owed: ['One asterisk', 'Bosko Tull'],
  },
  bunbag: {
    name: 'bag of buns*',
    look: "A dozen buns*. They're warm, they're free, and nothing's ever got through one yet.",
  },
  cosy: {
    name: 'enormous tea cosy',
    look: "It's a tea cosy the size of a shed. 'It got away from me,' she said.",
    owed: ['One tea cosy, enormous', 'Aunt Pel'],
  },
  fire: { owed: ['One flame, small', 'Bosko Tull'] },
  gap: { owed: ['One empty line in a logbook', 'Bett Keel'] },
  pole2: { owed: ['One lamp pole (on duty)', 'the Lamp Office'] },
  flame2: { owed: ['One flame, nautical', 'Captain Teal'] },
  goose: { owed: ['One goose (loan of)', 'Mr Dennick'] },
  vaultday: { owed: ['One Day of Filius', 'everybody'] },
};
const pick = k =>
  Object.fromEntries(
    Object.entries(ITEMS)
      .filter(([, v]) => v[k])
      .map(([i, v]) => [i, v[k]]),
  );
const NAMES = pick('name'),
  DESC = pick('look'),
  LEDGER = pick('owed');

export { DESC, LEDGER, NAMES };
