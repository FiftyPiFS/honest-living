/* Every place in the game. Each has its own folder: room.js says what is where, and the pictures sit beside it.
   A hotspot is [id, label, x, y, width, height, [where Tobin stands], when it's there]. The first one under the pointer wins.
   A room can also draw or do things of its own. When the player wants less movement, far, nearby and layer aren't called and add does nothing:
   enter()     he has just arrived               step(dt)   every frame, for anything that moves by itself
   under()     behind _mid, after what's far     after()    in front of _mid
   fill(add)   who is far away: add(how many, i => person) puts them there
   far(dt)     what is a long way off, behind _mid
   nearby()    between what's far and the near layer
   layer(i)    just after sliding layer i of the sky
   express()   after all the sliding layers
   squalor     rats, flies, drips and huddles: see src/engine/squalor.js. The tools for drawing distant things are in src/engine/distance.js */
import { room_belfry } from './belfry/room.js';
import { room_cistern } from './cistern/room.js';
import { room_clink } from './clink/room.js';
import { room_clocks } from './clocks/room.js';
import { room_dome } from './dome/room.js';
import { room_drill } from './drill/room.js';
import { room_edge } from './edge/room.js';
import { room_falls } from './falls/room.js';
import { room_hall } from './hall/room.js';
import { room_harbour } from './harbour/room.js';
import { room_hock } from './hock/room.js';
import { room_market } from './market/room.js';
import { room_rock } from './rock/room.js';
import { room_ship } from './ship/room.js';
import { room_summit } from './summit/room.js';
import { room_terraces } from './terraces/room.js';
import { room_train } from './train/room.js';

const ROOMS = {
  market: room_market,
  edge: room_edge,
  falls: room_falls,
  train: room_train,
  harbour: room_harbour,
  ship: room_ship,
  rock: room_rock,
  cistern: room_cistern,
  hock: room_hock,
  summit: room_summit,
  dome: room_dome,
  terraces: room_terraces,
  clink: room_clink,
  hall: room_hall,
  clocks: room_clocks,
  belfry: room_belfry,
  drill: room_drill,
};

export { ROOMS };
