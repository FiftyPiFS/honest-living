# Writing scenes

What people say and what happens when you tap things is written in `.scene` files. They are plain text: indent with two spaces, one thing per line. Run `npm run check` after a change; it finds misspelt names, dead ends and things that can never be returned.

```
# stove
look [propped]
  tobin: There's a fish holding the door shut.
look
  tobin: A stove, right out in the snow.
use fish
  set propped
  lose fish
  borrow beater
  ulla: That is a FISH!
```

`# stove` is a hotspot. Its id is in the room's `room.js`. Under it come the things you can do: `look`, `talk`, `take`, `use`, and `use ITEM`. Put several on one line if they do the same: `talk, use`. If nothing is written, Tobin says something suitable (`content/refusals.js`).

## Which one happens

Rules are tried from top to bottom, and the first whose `[condition]` is true is used. Put the one without a condition last.

The game looks in three files, in this order:

1. `content/chapters/<chapter>/<room>.scene`: this room, in this chapter
2. `content/chapters/<chapter>/shared.scene`: anywhere in this chapter
3. `content/rooms/<room>/<room>.scene`: this room in every chapter. It can't give, take or lend anything

Nothing is ever taken from another chapter's files.

## Conditions

| Write | True when |
|---|---|
| `propped` | that flag has been set |
| `has pole` | Tobin is carrying it |
| `owes pole` | it's in the ledger and not crossed out |
| `at harbour` | Tobin is in that room |
| `chapter 3` | it's that chapter |
| `first time` | he has never been in this room (for `# enter`) |
| `is laughing` | a check written in JavaScript says so |

Join them with `and`, `or`, `not` and brackets: `[has pole and not (fed or asleep)]`.

## What can happen

| Write | What it does |
|---|---|
| `tobin: Hello.` | says a line. Names are in `content/people.js` |
| `gain rod`, `lose line` | puts an item in his bag, or takes it out. `gain litpole quietly` leaves out the chime |
| `borrow saw` | puts it in his bag **and** writes it in the ledger |
| `return saw` | takes it out of his bag **and** crosses it off |
| `borrow ink as inkice` | owes one thing but carries another |
| `owe goose`, `settle goose` | the ledger only, for things that can't be carried |
| `set fed`, `clear fed` | turns a flag on or off |
| `wait 500` | waits, in thousandths of a second |
| `sound gong`, `music lit` | sounds and tunes are in `src/engine/sound.js` |
| `enter train 420 880 left` | goes to a room, at x and y, facing left (right if you don't say) |
| `voyage pipe` | shows the travel map |
| `walk 1790 850`, `face left` | moves or turns Tobin |
| `reach 500` | holds his arm out for that long. `reach` alone keeps it out until `lower`. Whatever he's using is in his hand, and goes when he loses it |
| `hold beater` | puts something else in his hand for the next `reach` |
| `mood happy` | or `plain`, or `sad` |
| `stroll gran 1130` | somebody else walks to x |
| `watch 900` | points the view at x, until Tobin next speaks |
| `watch 900 hold` | keeps it there while Tobin speaks, until a plain `watch` |
| `go ring-the-gong` | plays the part called `== ring-the-gong`, then carries on |
| `run sawing` | runs JavaScript from the chapter's `setpieces.js`, or from `pieces` in the room's `room.js` |
| `refuse` | says one of Tobin's stock refusals |
| `begin 3`, `card` | starts a chapter; shows its title |
| `stop` | does nothing more in this rule or part |
| `end` | the same, and closes the conversation |

A condition can go in front of a step, or have several steps under it:

```
[hayed] tobin: That's plenty.
[fed]
  tobin: She's busy.
  stop
otherwise
  tobin: She's asleep.
```

`fade` darkens the screen while the steps under it happen. `one of` picks one of the lines under it.

## Conversations

```
talk
  * What is that?
    ulla: That is Dorothy!
  * Could I borrow a saw? [hayseen and not sawed]
    go the-sum
  * Bye, Miss Brill. (end)
    ulla: Keep moving your toes!
```

Each choice disappears once it's been asked. `(end)` closes the conversation. Every conversation needs one choice with no condition that ends it.

## Other headings

| Write | For |
|---|---|
| `# door (exit)` | a plain tap uses it. `(exit) [open]` only while that's true |
| `# dial (switch)`, `# wool (loose)`, `# cat (person)` | a plain tap uses it, picks it up, or talks to it |
| `# combine line + pole` | using one item on another |
| `# item gran` | somebody Tobin carries: `talk` to them, and `use` for when they're no help with something |
| `# enter`, `# enter [first time]` | arriving in a room |
| `== the-sum` | a part that `go` can play. It can have a condition, and several versions |
| `== begin` | how the chapter opens, in `shared.scene` |
| `// a note` | ignored |

Without one of these, a plain tap talks to anybody in `content/people.js` and looks at everything else. If looking isn't the useful thing to do, add one, so that nobody has to guess that a button is needed. Leave it off if a plain tap would do something that can't be undone, like the last bell.

Once something has been touched, or the mouse is over it, its name is above the buttons and the buttons act on it. Those with something written for them light up. The rest still work, and get a refusal. A light only means that something is written, not that it's the answer.

## The to-do list

`todo.scene` holds the ledger's to-do page: when an entry shows, what it says, then its hints from vaguest to plainest.

```
# hay [at coldstore and not troughful]
Put something in the trough.
- The hay's frozen solid. It wants a saw.
- Ulla will lend her saw if I do her sum.
```
