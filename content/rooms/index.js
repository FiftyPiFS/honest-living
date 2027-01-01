/* Every place in the game. Each has its own folder: room.js says what is where, and the pictures sit beside it.
   A hotspot is [id, label, x, y, width, height, [where Tobin stands], when it's there]. The first one under the pointer wins.
   A room can also draw or do things of its own. When the player wants less movement, far, nearby and layer aren't called and add does nothing:
   enter()     he has just arrived               step(dt)   every frame, for anything that moves by itself
   fill(add)   who is far away: add(how many, i => person) puts them there
   lamp()      a light that falls on whoever is near: { x, a: how bright, rim, tint }
   pole()      whatever is on the end of the pole when he reaches up with it
   These draw, from the back to the front:
   layer(i)    just after sliding layer i of the sky
   outside(dt) after all the sliding layers
   far(dt)     what is a long way off, behind _mid. still() is drawn instead when the player wants less movement
   under()     behind _mid, after what's far
   after()     in front of _mid
   behind(dt)  behind the near layer
   nearby()    just behind the near layer, after that
   middle()    in front of the near layer, behind the people
   front()     in front of the people who stay put, behind Tobin and the passers-by
   air()       in front of everybody, behind _fg
   last()      in front of everything
   squalor     rats, flies, drips and huddles: see src/engine/squalor.js. The tools for drawing distant things are in src/engine/distance.js */
import { room_belfry } from './belfry/room.js';
import { room_cistern } from './cistern/room.js';
import { room_clink } from './clink/room.js';
import { room_clocks } from './clocks/room.js';
import { room_coldstore } from './coldstore/room.js';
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
import { room_terraces } from './terraces/room.js';
import { room_truck } from './truck/room.js';

const ROOMS = {
  market: room_market,
  edge: room_edge,
  falls: room_falls,
  truck: room_truck,
  harbour: room_harbour,
  ship: room_ship,
  rock: room_rock,
  cistern: room_cistern,
  hock: room_hock,
  coldstore: room_coldstore,
  dome: room_dome,
  terraces: room_terraces,
  clink: room_clink,
  hall: room_hall,
  clocks: room_clocks,
  belfry: room_belfry,
  drill: room_drill,
};

export { ROOMS };
