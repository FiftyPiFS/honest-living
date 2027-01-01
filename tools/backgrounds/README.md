# An Honest Living: background source

Every room is a Python script that builds the scene from nothing in Blender, renders it, then grades and slices it into webp layers. There are no .blend files and there never were. The scenes use no image textures: all materials are procedural, in the code.

## Program

- Blender **5.1.2** (build ec6e62d40fa9), used as the `bpy` Python module, not the desktop app
- Python 3.13, NumPy 2.5.3, OpenCV 5.0.0.93

```
python3.13 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
```

If pip can't find bpy, add `--extra-index-url https://download.blender.org/pypi/`. The scripts have not been tried inside the Blender desktop app, or on Windows or macOS (they were run on Linux).

## Render one room

```
python build.py hock --preview     # about 10-20 seconds, small and noisy, writes out/hock.png
python build.py hock               # full quality, writes the finished webp files to site/
```

Copy each new file from `site/` over the one with the same name under `content/rooms/`, normally in that room's folder. `out/`, `site/` and `venv/` are ignored by git. `python build.py` alone lists the names; `python build.py all` does everything. Full renders took 2 to 17 minutes a room on two CPU cores.

`build.py` was written for this export. It only calls the original scripts. By hand, the same thing is:

```
python rooms.py hock 100 34        # name, size %, samples
python post2.py hock
```

## Which name is which place

| Name | Place in the game | Script | Seed | Samples |
|---|---|---|---|---|
| market | undercity market | market.py | 4 (default in lib.py) | 34 |
| edge | the Edge, lamp off and lamp on, and a truck on the ice incline | edge.py | 11 | 34 |
| falls | the Edge-fall, night and dusk | falls.py | 21 | 34 |
| truck | ice truck on the incline: the truck, far strip, near strip | truck.py | 31, strips 5 | 40, strips 20 |
| ship | the Second Thoughts | ship.py | 41 | 40 |
| rock | Cantle Rock | rock.py | 51 | 40 |
| harbour | the harbour | harbour.py | 71 | 40 |
| cistern | the Second Cistern | rooms.py | 3 | 34 |
| hock | Mother Sallow's pawnshop | rooms.py | 5 | 34 |
| coldstore | the Cold Store | rooms.py | 8 | 34 |
| dome | inside the observatory | rooms.py | 13 | 34 |
| terraces | the Upper Terraces | rooms.py | 21 | 34 |
| clink | the Clink | rooms.py | 34 | 34 |
| hall | Office of Days | rooms.py | 55 | 34 |
| clocks | the clock vault | rooms.py | 89 | 34 |
| drill | under Lamp Seven, plus 5 screw frames | rooms.py | 144 | 34, frames 20 |
| belfry | the bell tower | rooms.py | 233 | 34 |
| gears | the 8 loose turning gears | rooms.py gearset | 7 | 34 |
| title | the game's name on hanging boards, see-through. It goes to `art/title.webp`; run `npm run art` afterwards, because the share picture uses it | title.py | in the script | - |
| sky | skies and cloud strips (painted, not rendered) | clouds.py | in the script | - |

Samples were read from the metadata inside the original renders. Two more fixed seeds apply: 77 in grime.py (dirt and litter) and 9 in rooms.py (shelf clutter).

## Render settings

Set in `reset()`, `shoot()` and `cam()` in lib.py.

- Cycles on the CPU, 2100 x 1080, 16-bit PNG, denoising on. Cycles' own seed is left at its default
- 6 bounces (3 diffuse, 3 glossy, 12 transparent), indirect clamp 4, caustics off
- Colour: AgX with the "AgX - Medium High Contrast" look, exposure and gamma left at their defaults
- Train strips are orthographic: far 3200 x 1080, near 3400 x 1080. Gears are orthographic and transparent

Cameras (position, looking at, lens):

| Rooms | Position | Looking at | Lens |
|---|---|---|---|
| edge, falls, harbour, ship, rock, truck, cistern, hock, coldstore, clink, drill | 0, -11.5, 2.9 | 0, 3, 1.75 | 33 mm |
| market | 0, -11.5, 2.9 | 0, 3, 1.55 | 31 mm |
| dome, hall, clocks | 0, -11.5, 3.0 | 0, 3, 2.35 | 31 mm |
| terraces | 0, -11.5, 2.9 | 0, 3, 2.15 | 33 mm |
| belfry | 0, -11.5, 2.9 | 0, 3, 2.35 | 31 mm |

Don't move a camera: the game's click areas and characters are placed to match. Lights are the `light(...)`, `lantern(...)` and `world(...)` calls in each scene.

## After rendering

Each scene also renders `out/<name>_aux.png` (12 samples, no denoise, raw colour), a data picture:

- Red is distance from the camera, divided by 45. `harbour_d` divides by 200 and `truck_far_aux` by 300
- Green marks objects with `idx=1` (near layer), blue marks `idx=2` (foreground). In market and edge, green holds the foreground

`post.py` does market and edge. `post2.py` does everything else, and the small pictures for those two. The steps are:

1. Lift the shadows with a power curve, a different value per room
2. Add distance haze where a room has it
3. `fin()`: bloom on the highlights, saturation, vignette, fine grain (fixed seed 1)
4. Save the whole picture as `<name>.webp`
5. Cut the layers out of the same picture, using the data picture as transparency:

| Layer | What it is | How it is cut |
|---|---|---|
| `_fg` | in front of the characters, slightly darkened. Only written if something is marked; the room then needs `fg` in its `room.js` | the foreground mark |
| `_mid` | what far-off moving things pass behind | nearer than a set depth. In the rooms.py rooms, nearer than a set world Y (second value in the `NEW` table in post2.py) |
| `_near` | the ledge in front of the view | falls: near mark. edge and harbour: distance |

webp quality is 80 to 90, set in each line. `drill_r0-4` replace the area 740 x 780 at x 560, y 0.

## Things that change

When something in the picture comes, goes or moves during the story, it gets a small picture of its own, rendered in the same scene and light. They are at the end of each room's scene, after the main render:

- `state(room, name, box, ...)` renders the box as the scene is at that moment. Hide or move things first, and put them back afterwards. `post2.py` keeps only what differs from the main picture. If it goes on top of another state, name that one with `on=`
- `layer(room, name, box, things, ...)` renders those things alone, so the game can move them: the bell, its clapper and rope, the planets, the flag
- `cover(room, name, box, things, ...)` cuts those things out of the main picture, so the game can put them back in front of something that moves behind them, like the posts and icicles in front of the Cold Store's ice slide
- `at(point)` and `named(name)` find things, `hidden(things, True)` hides them, `turn(things, point, axis, angle)` turns them

`python build.py belfry --states` renders only these, which takes seconds. It needs the room's full render in `out/`. The results are `site/<room>_<name>.webp`.

In the game, list a picture in the room's `props` with `at: [x, y]`, the top left corner of its box, and `when`. Anything that moves goes in `extra` and is drawn by the room's own code with `piece()`. If you change the main picture, render its small ones again too.

## Adding a sign

Make it the way whoever put it up there would have: Sump Street ropes up odd boards, the Edge hangs out a bedsheet, the Office of Days has gilt and velvet. No two places should have the same one.

In the room's section of the script, put a line like this just before `dirty(...)`, so it gets weathered like the rest. For a clean sign, put it just before `end(...)`, or before the `shoot(...)` call in the older scripts.

```python
sign('NO CREDIT\nNo. Not even you.', (-.6, 2.2, 2.6), 1.6, .5, M['wood'], M['cream'], .17, .03)
#     words                          x   y    z       width height  board    letters  size  tilt
```

- x is left/right, y is depth (bigger is further away), z is height. Units are about a metre
- Put it slightly in front of its wall, so use a smaller y than the wall
- Leave `idx` alone unless the sign belongs in front of the characters (`idx=2`, or `idx=1` in market and edge)
- `text(...)` in lib.py writes letters straight onto a surface. market.py and edge.py name their materials directly (`wood`, not `M['wood']`), and need `from lib2 import sign` near the top
- Fonts: `fonts/chelsea.ttf` (signs) and `fonts/elite.ttf` (typed notices). Add `font='fonts/elite.ttf'` to switch
- The portraits in the High Observatory are `portraits.png`, which `node tools/backgrounds/portraits.mjs` paints with the game's own people. Run it before rendering `dome` if how people are drawn changes
- A new object uses up some random numbers, so small scattered things built after it can shift. Add signs late in the scene to avoid it
- A sign that only appears later in the story needs a picture of its own. The harbour's tram stop is built after the main render, rendered again as `out/harbour_tram.png`, and post2.py keeps only what changed, as `harbour_tram.webp`
- The same goes for anything a character takes. The green ring in Mother Sallow's case is left out of `hock.webp` and saved as `hock_ring.webp`, because the cat runs off with it
- To make it clickable or readable in the game, add it to the room's `spots` list in the game's code as well

## What no longer exists

- **The script for `water.webp`** (the falling water at the Edge-fall). It was a one-off and is lost. The finished original is in `textures/`. Nothing here recreates it.
- **The original line that made `rock_mid.webp`** was also a one-off. The version in post2.py was worked out from the finished file and gives a byte-identical result.
- **The exact commands typed for the original renders** were not kept. The sizes and samples above come from the renders themselves.

## Checked for this export

- From the original renders, these scripts give 72 of the game's 73 webp files byte for byte. The other is water.webp
- Every scene was rebuilt small from these files and compared with its original render. Shapes and positions match, and colours differ only by the noise of a quick render
- One full-quality re-render (ship) differed from the original by less than 1 level in 255 before compression, so a fresh webp looks the same but is not byte-identical
- Changed for the export: folder paths now follow wherever you put these files, and the rock_mid line was added
