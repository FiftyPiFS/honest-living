/* What can be tapped, where it is, and what a plain tap on it does. */
import { PEOPLE } from '../../content/people.js';
import { ROOMS } from '../../content/rooms/index.js';
import { tapKind } from '../script/book.js';
import { cv } from './dom.js';
import { G, view } from './state.js';

let picked = null; // chosen with the arrow keys, so it's labelled in the picture
const setPicked = s => (picked = s);
const spots = () => ROOMS[G.room].spots.filter(s => !s[7] || s[7]());
// tapping the sign for a way out is the same as tapping the way out. A room lists where its signs are in the picture: [hotspot, x, y, w, h, when?]
const signAt = (room, x, y) =>
  (room.signs || []).find(
    ([, a, b, w, h, when]) => (!when || when()) && x >= a && x <= a + w && y >= b && y <= b + h,
  )?.[0];
const at = e => {
  const r = cv.getBoundingClientRect(),
    d = cv.width / r.width,
    x = ((e.clientX - r.left) * d) / view.s + view.x,
    y = ((e.clientY - r.top) * d + view.y) / view.s;
  const to = signAt(ROOMS[G.room], x, y);
  return [x, y, spots().find(([id, , a, b, w, h]) => (to ? id === to : x >= a && x <= a + w && y >= b && y <= b + h))];
};
// what a plain tap does: exits and switches are used, loose things are picked up, people are talked to
const tapVerb = id =>
  ({ exit: 'use', switch: 'use', loose: 'take', person: 'talk' })[tapKind(id)] || (PEOPLE.has(id) ? 'talk' : 'look');

export { at, picked, setPicked, spots, tapVerb };
