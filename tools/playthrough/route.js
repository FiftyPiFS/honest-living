/* A complete route through the game, one action per line:
     look|talk|take|use SPOT            a verb on a hotspot
     ... > choice > choice              then pick these replies, by any part of their text
     ITEM on SPOT                       use an inventory item on a hotspot
     ITEM + ITEM                        combine two items
     watch N                            let N seconds of drawing go by
     expect has ITEM / lacks ITEM / chapter N / room ID / owed ID / returned ID / said TEXT
   Lines marked "trap" try something that once made the game impossible to finish. */
export const ROUTE = {
  one: `
    talk quibb
    use city
    talk dennick > Why did they ban
    use cout
    talk quibb > wrong with singing
    use city
    talk dennick > Mrs Quibb says
    slip on abbot
    use cout
    signedslip on quibb
    talk pel > borrow some wool
    wool on cat
    skimmer on tull
    use edge
    bun on valve
    take woolfloor
    use exit
    use city
    use hockin
    talk sallow > lamp wick
    use pcat
    wick + pole
    use hout
    use cout
    pole on fryer
    use edge
    litpole on lamp
    use exit
    wool on pel
    pole on quibb
    expect chapter 2`,
  two: `
    talk quibb
    talk quibb > get up to the harbour
    use stairs                  # no day, so no day pass
    talk pel
    use edge
    use pipepath
    talk marl > tour
    use fleft
    glass on calllamp
    pole on lamp
    litpole on calllamp
    expect room coldstore
    look strain
    take scrate
    take hay
    pole on stove               # trap: a lit pole cannot take the fishing line
    expect has pole
    line + pole
    rod on shole
    fish on stove
    talk ulla > borrow a saw > Eighty-four
    icesaw on hay
    hay on trough
    beater on gong
    use strain
    take mail
    talk rime > borrow
    mug on salt
    brine on brake
    use brake
    look hboard
    talk keel > If there's no today
    use plank
    look gap
    talk teal > It's a long way down
    brush + pole
    longbrush on whale
    letters on dame
    scarf on dame
    take inkwell
    inkice on rcat
    pole on blamp
    litpole on dome
    use dome
    talk hobday
    use dout
    talk dame
    use dome
    talk hobday
    use dout
    talk dame
    use dome
    talk hobday
    use dout
    talk dame
    use dome
    talk hobday
    use dial1
    use dial2
    use dial2
    use dial2
    use dial3
    use dial3
    use dout
    talk dame
    use packet
    key on sluice
    expect chapter 3`,
  three: `
    talk quibb
    use city
    use hockin
    use cout
    talk cuthbert > guard a shop
    use city
    talk dennick > Go on, Mr Dennick
    use cout
    use edge
    use pipepath
    talk harbin > tram driver > They need a driver
    use fleft
    use exit
    use city
    use hockin
    pawn on sallow
    talk sallow > Maddock's coat
    use hout
    use cout
    use edge
    use pipepath
    trambell on harbin
    use fleft
    use exit
    use stairs
    talk fen
    talk lady > How would I know
    use tstop > The Clink
    look dayboard
    talk grice > If nobody
    talk gran > need you for a job
    coat on maddock
    talk maddock > What's the matter
    talk maddock > Bishop
    thimble on gran
    use gout > The harbour
    look parrot
    talk parrot > Mind the step
    order on keel               # trap: chapter four needs the order
    expect has order
    expect owed gap
    use htram > The terraces
    parrot on lady
    talk fen
    use down
    talk pel > I need to get Gran
    spoon on pel
    talk pel > done with it now
    release on pel
    use stairs
    use tstop > The Clink
    signedrelease on grice
    use gout > The terraces
    use down
    use city
    expect chapter 4`,
  four: `
    use down
    talk pel > They're out
    use stairs
    use tstop > The harbour
    order on keel               # trap: the same again, with the family in tow
    expect has order
    use htram > The terraces
    fen on shopw
    tophat + maddock
    maddock on mossop
    use ticketm
    fen on number
    talk pym
    order on vane
    stamped on pym
    evidence on tubes > Tube three
    guardkey on vault
    talk pym > When did you last go home
    gran on vault
    fen on wladder
    gran on chime
    maddock on weight
    use moond
    use moond
    use moond
    look cage
    use cage > Anybody could TAKE > Who would you show
    gran on holm
    quill on cage > Cold. Some whales
    expect chapter 5`,
  five: `
    tiara on lady5
    use down
    hands on clock
    asterisk on tull
    talk pel > big enough
    talk quibb
    use stairs
    use tstop > The Clink
    jailkeys on grice
    use gout > The harbour
    trumpet on keel
    order on keel
    expect returned gap
    key on plank
    quill on plank
    use htram > The terraces
    use odoor
    cosy on bell5
    use hatch
    use down
    use edge
    talk nobby > There's a drill
    bunbag on hopper
    use gauge
    bunbag on gauge
    use dladder
    use exit
    use stairs
    use odoor
    take bell5
    cosy on bell5               # trap: used to swallow the cosy for good
    expect has cosy
    use hatch
    use down
    cosy on pel
    use stairs
    use odoor
    use rope5`,
};
