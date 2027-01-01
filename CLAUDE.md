# An Honest Living

A five-chapter point-and-click adventure game in plain JavaScript, drawn on one `<canvas>`. No build step and no dependencies in the game itself. The only development dependencies are `playwright-core`, for the playthrough test, and `prettier`, which lays out the code.

## Running and publishing

- Serve the folder and open it: `python3 -m http.server 8731`, then http://localhost:8731/play.html for the game, or http://localhost:8731 for the front page. It must be served; opening `play.html` as a file does not work, because the code is in modules.
- `npm install` once, then `npm test` checks the scenes and plays the game in Chrome from start to credits. It runs on every pull request.
- `npm run check` lays out the JavaScript and CSS, checks the scenes and brings `offline-files.js` and the list of code in `play.html` up to date. It takes a second, so run it after every edit and commit whatever it changes. Players keep their old copy until that list changes, so the pull request check fails if it's stale, or if the layout is off. HTML is laid out by hand.
- After cloning, `git config blame.ignoreRevsFile .git-blame-ignore-revs` makes `git blame` skip commits that only changed the layout. GitHub does it already.
- `main` is served by GitHub Pages at honestliving.fiftypifs.dev (`CNAME`). Merging to `main` publishes.
- Progress autosaves to `localStorage['honest-living']`. Clear it for a clean start. Settings are kept apart, in `localStorage['honest-living-settings']`.

## Where things are

| Folder | What it holds |
|---|---|
| `content/rooms/<room>/` | `room.js` (art, walk limits, people, hotspots, any drawing special to that room), its pictures, and `<room>.scene`: what's true of it in every chapter |
| `content/chapters/<n-name>/` | A `.scene` file for each room the chapter uses, `shared.scene` (anywhere in the chapter), `todo.scene` (to-do list and hints), `chapter.js` (title, and what's true when it starts), `setpieces.js` (JavaScript the scenes call) |
| `content/items.js`, `content/people.js` | Every item with its description and ledger entry; every speaker with their colour and voice |
| `content/passers-by.js` | Everybody else in the city: who is out in each room, and what they say |
| `content/refusals.js` | What Tobin says when nothing is written |
| `src/engine/` | `state` (the save, and everything the parts share, such as the clock `T`), `paint` (tools for drawing anything), `draw` (each frame), `move`, `speech`, `covers` (notices, chapter cards, the travel map), `bag`, `hotspots` (what is under the pointer), `input`, `sound`, `life` (passers-by), `distance` (tools for drawing what's far away), `squalor` (rats, flies and drips), `pointer`, `game` (start-up, saves) |
| `src/script/` | `scene.js` reads scene files, `load.js` fetches them, `book.js` picks the rule that fits, `run.js` acts it out |
| `src/art/` | Character and item drawings |
| `index.html`, `styles/landing.css`, `src/landing.js` | The front page |
| `play.html`, `styles/game.css`, `src/engine/menu.js`, `src/engine/settings.js` | The game's page, its menus, and what the player can set |
| `src/engine/loading.js` | The loading screen: a penguin lights a lamp as the pictures arrive. It is drawn in `play.html` itself, styles and all, so that it shows before anything else. It comes back when a room takes over half a second. Fetch pictures with `picture()` and anything else with `insist()`, which retry |
| `sw.js`, `src/offline.js`, `offline-files.js` | The copy kept for playing offline, installing, and offering new versions |
| `art/` | Icons, the share picture and the front page's pictures. `npm run art` makes them from the game, except `title.webp`, which is `build.py title` in `tools/backgrounds/` |
| `tools/backgrounds/` | The Blender scripts that render every room's pictures. Its `README.md` covers setup, rendering and adding a sign |
| `tools/check/`, `tools/playthrough/` | The tests. `route.js` is the route through the game; `page.js` is the only part that knows the game's code. `site.test.js` covers the menus, keyboard, front page and offline copy |

**`docs/scenes.md` explains the `.scene` format. Read it before editing one.**

These are JavaScript modules. Another module can read an exported `let` such as `G` or `busy` but not assign it; use the setter beside it (`setG`, `setBusy`).

**Files must not import each other in a circle.** The check fails if they do. Shared values go in `state.js`, and drawing tools in `paint.js`. Rooms use those, and never `draw`, `move` or `input`, which import the rooms. If a low part needs something from a high one, the high one hands it over, as `life.js` fills in `passer` for `speech.js`.

- `ROOMS[id]`: art, walk limits, `npcs`, `spots`. A spot is `[id, label, x, y, w, h, [walkX, walkY], when?]`. The first match under the pointer wins.
- **Every way out needs something in the picture that shows it's there**: a door, a ladder, a gangplank or a sign. If the art has nothing, build a sign into the background (see "Adding a sign" in `tools/backgrounds/README.md`), made the way whoever put it up there would have made it. If it falls outside the hotspot, list where it is in the room's `signs` as `[hotspot, x, y, w, h, when?]`, so tapping it works. A way out can be hidden only if the player can do something to find it.
- Anything special to one room goes in its `room.js`, not in the engine. `content/rooms/index.js` lists what a room can have, such as `far(dt)` for the view and `fill(add)` for the people in it. A hotspot that comes and goes says so with its own `when`.
- Scenery that comes and goes with the story is a see-through picture in the room's `props`, such as the harbour's tram stop. With `at: [x, y]` it is a small picture whose corner goes there, like the open vault. Props fade when they change (`quick` ones don't), and `back` ones are drawn behind the people at the back. "Things that change" in `tools/backgrounds/README.md` says how to make one.
- **What the script says happens has to be seen to happen.** If a line says something was taken, opened, lit or moved, the picture should show it, and still show it when he comes back.
- Whatever item the player used is in Tobin's hand while he is reaching (`actor.tool`); `hold` in a scene puts something else there. It is cleared when the scene ends. Long things and small things are drawn differently: see `held` in `src/art/cast.js`.
- `content/items.js` and `Cast.Items`: every item needs a name, description and icon. Anything borrowed or owed needs an `owed` entry.
- `G`: the saved state. `G.f` flags, `G.inv` inventory, `G.led` ledger as `[id, returned]`. Put lasting state here.
- `anim`: temporary animation state. `begin()` must reset anything added to it.
- Time that the player should be able to stop goes through `wait`, `tween` or `move`, which hold still while the menu is open. A bare `setTimeout` doesn't.
- `settings` holds what the player chose. `calm` means less movement; check it before adding anything that shakes, flashes or drifts.
- Use `setpieces.js` only for things that move or need working out. Everything said, given or taken belongs in a scene, where the checker can see it.

### Changing a background

Change the scene in `tools/backgrounds/` and render it again. Don't paint over a `.webp`, or draw scenery on the canvas: it won't match, and the next render loses it. Never move a camera, because hotspots and characters are placed to match. Re-render the room unchanged first and compare it with the current picture, so you know any difference is yours.

## Avoiding soft-locks

This has been the main source of serious bugs. The game autosaves, so a lost item is lost for good.

- **Before removing an item**, ask whether it can be used too early, and whether anything later needs it. A rule only applies in its own chapter, but Tobin carries items from one to the next.
- **Restarting a scene that ends a chapter wipes his bag.** `begin` resets the inventory, so nothing that leads to it may be repeatable.
- **`pole` and `litpole` are different items.** Anything that accepts one should handle the other.
- **Scenes that can be triggered again** need a guard on a flag that never gets unset.
- The ending requires every ledger entry to be returned except `goose`, which the ending returns itself.
- If a released bug could leave saves stuck, repair them in `mend()` in `src/engine/game.js`.

When adding a puzzle, also add its `todo.scene` entry. When adding state a later chapter relies on, also set it in that chapter's `start()` in `chapter.js`, so chapter select still works.

### Offline play

Everything the game needs must be in `art/`, `content/`, `fonts/`, `src/` or `styles/`, or named in `tools/offline/list.js`. Nothing may be loaded from another website. The offline copy is off on localhost, so it can't hide your edits; open `play.html?offline` to try it.

Just after an update a browser can hold a mixture of old and new files, which won't run together. The script in `play.html` notices, fetches the code afresh and reopens the page. `main.js` calls `arrived()` to say that the code is all in, so nothing may run before that which could fail for another reason. `sw.js` keeps the last version's copy for any page still opening from it.

## Checking a change

- `node --test tools/check/*.test.js` tries the checker and the choosing of rules without a browser, in a moment.
- Run `npm test`. If you add or move a puzzle, update `tools/playthrough/route.js`.
- Play the affected chapter using chapter select, and try items in the wrong order as well as the right one.
- For wider changes, play from a new game to the credits. The final card should show the same number borrowed and returned.
- Check phone portrait and landscape as well as desktop.

## Writing style

- British English, dry and warm. Jokes come from character, not from mocking anyone.
- Tobin is twelve, honest and literal. He borrows, asks and returns; he never steals. If a puzzle needs an item, somebody lends, trades or gives it.
- Keep each line short enough to read in a speech bubble.
- Refusals should be funny and give a hint.
