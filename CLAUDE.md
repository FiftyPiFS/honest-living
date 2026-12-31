# An Honest Living

A five-chapter point-and-click adventure game in plain JavaScript, drawn on one `<canvas>`. No build step and no dependencies in the game itself. The only development dependency is `playwright-core`, for the playthrough test.

## Running and publishing

- Serve the folder and open it: `python3 -m http.server 8731`, then http://localhost:8731. It must be served; opening `index.html` as a file does not work, because the code is in modules.
- `npm install` once, then `npm test` checks the scenes and plays the game in Chrome from start to credits. It runs on every pull request.
- `npm run check` only checks the scenes. It takes a second, so run it after every edit.
- `main` is served by GitHub Pages at honestliving.fiftypifs.dev (`CNAME`). Merging to `main` publishes.
- Progress autosaves to `localStorage['honest-living']`. Clear it for a clean start.

## Where things are

| Folder | What it holds |
|---|---|
| `content/rooms/<room>/` | `room.js` (art, walk limits, people, hotspots, any drawing special to that room) and its pictures |
| `content/chapters/<n-name>/` | What happens in each chapter: `.scene` files where it has been moved, `script.js` where it hasn't |
| `content/items.js`, `content/people.js` | Every item with its description and ledger entry; every speaker with their colour and voice |
| `content/todo.js` | To-do list and hints in the ledger |
| `src/engine/` | `state` (the save), `draw`, `move`, `speech`, `bag`, `input`, `sound`, `life` (passers-by), `pointer`, `game` (start-up, saves) |
| `src/script/` | `scene.js` reads scene files, `run.js` acts them out; `tables.js` and `dsl.js` are for the old scripts |
| `src/art/` | Character and item drawings |
| `tools/check/`, `tools/playthrough/` | The tests. `route.js` is the route; `page.js` is the only part that knows the game's code |

These are JavaScript modules. Another module can read an exported `let` such as `G` or `busy` but not assign it; use the setter beside it (`setG`, `setBusy`). Chapter files import each other in circles, so anything that fills a table goes in that file's `setup` function, not at the top level.

### Scenes and scripts

Chapters are being moved from JavaScript to `.scene` files, last chapter first. Chapters 4 and 5 have been moved so far. **`docs/scenes.md` explains the format; read it before editing one.** `told()` in `src/script/run.js` decides which to use: once a chapter has been moved, only its scenes are used there and the tables below are ignored. Don't add to the old scripts.

### Main tables

- `ROOMS[id]`: art, walk limits, `npcs`, `spots`. A spot is `[id, label, x, y, w, h, [walkX, walkY], when?]`. The first match under the pointer wins.
- `ACT[spotId]`: `look`, `talk`, `take`, `use`, and `go` for exits.
- `USE['item>spotId']`: using an item on something.
- `COMBO['a+b']`: combining two items, names in alphabetical order. `C()` sorts them for you.
- `content/items.js` and `Cast.Items`: every item needs a name, description and icon. Anything passed to `owe()` needs an `owed` entry.
- `G`: the saved state. `G.f` flags, `G.inv` inventory, `G.led` ledger as `[id, returned]`. Put lasting state here.
- `anim`: temporary animation state. `begin()` must reset anything added to it.

### Old script shorthand (`dsl.js`)

`A`, `U` and `C` add to `ACT`, `USE` and `COMBO`. Values are functions or strings run by `D()`:

```
t: A line of speech. The letter is looked up in `content/people.js`.
+item -item !flag $borrow =return ~500 #sound
```

Commands go on their own line, separated by spaces. `~` waits in milliseconds. `menu()` shows dialogue choices; a truthy third value closes the menu after that choice.

## Avoiding soft-locks

This has been the main source of serious bugs. The game autosaves, so a lost item is lost for good.

- **Spot ids are global, not per room.** `stove`, `gap` and `heap` each appear in two rooms and share one `ACT` and `USE` entry. Check `G.room`, or choose a new id.
- **Items stay usable in later and earlier chapters than intended.** Before removing an item, ask whether it can be used too early, and whether anything later needs it.
- **`pole` and `litpole` are different items.** Anything that accepts one should handle the other.
- **Scenes that can be triggered again** need a guard on a flag that never gets unset.
- The ending requires every ledger entry to be returned except `goose`, which the ending returns itself.
- If a released bug could leave saves stuck, repair them in `mend()` in `src/engine/game.js`.

When adding a puzzle, also add its to-do entry (`todo.scene`, or `content/todo.js` for a chapter that hasn't been moved). When adding state a later chapter relies on, also set it in that chapter's `start()` or `START` function, so chapter select still works.

## Checking a change

- Run `npm test`. If you add or move a puzzle, update `tools/playthrough/route.js`.
- Play the affected chapter using chapter select, and try items in the wrong order as well as the right one.
- For wider changes, play from a new game to the credits. The final card should show the same number borrowed and returned.
- Check phone portrait and landscape as well as desktop.

## Writing style

- British English, dry and warm. Jokes come from character, not from mocking anyone.
- Tobin is twelve, honest and literal. He borrows, asks and returns; he never steals. If a puzzle needs an item, somebody lends, trades or gives it.
- Keep each line short enough to read in a speech bubble.
- Refusals should be funny and give a hint.
