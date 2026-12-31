/* What the scene files say, once scene.js has read them: which rule fits, and what is true. run.js acts them out.
   For a tap it looks, in this order, at: this chapter's file for this room, this chapter's shared.scene, and the room's own file.
   The first rule that fits wins. Nothing comes from another chapter. load.js fills this in.
   It needs no page, so tools/check/book.test.js can try it out in a moment. Keep it that way: import nothing but the state. */
import { G, chapter, has } from '../engine/state.js';

const book = { chapters: {}, rooms: {} }; // chapters[n] = { rooms, shared, todo, card, start }
const CHECKS = {},
  PIECES = {}; // JavaScript that scenes can call on with "is NAME" and "run NAME"

const here = () => {
  const c = book.chapters[chapter()];
  return [c?.rooms[G.room], c?.shared, book.rooms[G.room]].filter(Boolean);
};
const owes = i => G.led.some(l => l[0] === i && !l[1]);
function test(c) {
  if (!c) return true;
  if (c.any) return c.any.some(test);
  if (c.all) return c.all.every(test);
  if (c.not) return !test(c.not);
  if (c.flag) return !!G.f[c.flag];
  if (c.has) return has(c.has);
  if (c.owes) return owes(c.owes);
  if (c.at) return G.room === c.at;
  if (c.chapter) return chapter() === +c.chapter;
  if (c.first) return !G.f['v_' + G.room];
  return !!CHECKS[c.is]();
}
const fits = rules => rules?.find(r => test(r.when));

function rule(from, id, verb, item) {
  for (const s of here()) {
    const r = s[from][id]?.rules.find(r => r.on.some(o => o.verb === verb && o.item === item) && test(r.when));
    if (r) return r;
  }
}
const spotRule = (id, verb, item) => rule('spots', id, verb, item),
  itemRule = (id, verb) => rule('items', id, verb);
const combine = pair => {
  for (const s of here()) {
    const r = fits(s.combos[pair]);
    if (r) return r;
  }
};
// is there anything here for this verb, besides being turned down?
const written = (id, verb) => {
  for (const s of here()) {
    const r = s.spots[id]?.rules.find(r => r.on.some(o => o.verb === verb && !o.item) && test(r.when));
    if (r) return r.body.some(b => b.do !== 'stop' && b.do !== 'refuse');
  }
  return false;
};
// what a plain tap does, if the scene says: exit and switch use the thing, loose picks it up, person talks to it
const tapKind = id => {
  for (const s of here()) {
    const t = s.spots[id]?.tap;
    if (t) return test(t.when) ? t.kind : null;
  }
};
const todoNow = () => book.chapters[chapter()].todo.filter(t => test(t.when));

export { CHECKS, PIECES, book, combine, fits, here, itemRule, spotRule, tapKind, test, todoNow, written };
