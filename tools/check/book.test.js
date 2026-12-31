/* Which rule a tap leads to, and whether the check for circles works. None of this needs a page. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { circle } from './imports.js';
import { CHECKS, book, combine, itemRule, spotRule, tapKind, todoNow, written } from '../../src/script/book.js';
import { parse, parseTodo } from '../../src/script/scene.js';
import { G, fresh, setG } from '../../src/engine/state.js';

const says = r => r?.body[0].text;
function open({ here = '', shared = '', room = '', todo = '', f = {}, inv = [], led = [] }) {
  setG({ ...fresh(), room: 'hall', f, inv, led });
  book.rooms = { hall: parse(room) };
  book.chapters = { 1: { rooms: { hall: parse(here) }, shared: parse(shared), todo: parseTodo(todo) } };
}
const door = words => `# door\nlook\n  tobin: ${words}`;

test("the chapter's file for the room comes first, then shared, then the room's own", () => {
  open({ here: door('Here.'), shared: door('Shared.'), room: door('Room.') });
  assert.equal(says(spotRule('door', 'look')), 'Here.');
  open({ shared: door('Shared.'), room: door('Room.') });
  assert.equal(says(spotRule('door', 'look')), 'Shared.');
  open({ room: door('Room.') });
  assert.equal(says(spotRule('door', 'look')), 'Room.');
  assert.equal(spotRule('door', 'use'), undefined);
});

test('the first rule that fits wins, and it is asked afresh each time', () => {
  open({ room: '# door\nuse [open]\n  tobin: In I go.\nuse [has key]\n  tobin: Click.\nuse\n  tobin: Locked.' });
  assert.equal(says(spotRule('door', 'use')), 'Locked.');
  G.inv.push('key');
  assert.equal(says(spotRule('door', 'use')), 'Click.');
  G.f.open = 1;
  assert.equal(says(spotRule('door', 'use')), 'In I go.');
});

test('what a scene can ask about', () => {
  const asks = (when, set) => {
    open({ room: `# door\nlook [${when}]\n  tobin: Yes.`, ...set });
    return !!spotRule('door', 'look');
  };
  CHECKS.ready = () => G.f.steam > 2;
  for (const [when, yes, no] of [
    ['open', { f: { open: 1 } }, { f: { open: 0 } }],
    ['not open', {}, { f: { open: 1 } }],
    ['has key', { inv: ['key'] }, {}],
    ['owes key', { led: [['key', 0]] }, { led: [['key', 1]] }],
    ['is ready', { f: { steam: 3 } }, { f: { steam: 1 } }],
  ]) {
    assert.equal(asks(when, yes), true, when);
    assert.equal(asks(when, no), false, when);
  }
  delete CHECKS.ready;
});

test('a button is lit only for something more than being turned down', () => {
  open({ room: '# door (exit)\nlook\n  tobin: A door.\ntake\n  refuse' });
  assert.equal(written('door', 'look'), true);
  assert.equal(written('door', 'take'), false);
  assert.equal(written('door', 'talk'), false);
  assert.equal(tapKind('door'), 'exit');
});

test('the to-do list has only what still needs doing', () => {
  open({ todo: '# key [not open]\nOpen the door.\n- Ask Pel.' });
  assert.deepEqual(
    todoNow().map(t => t.id),
    ['key'],
  );
  G.f.open = 1;
  assert.deepEqual(todoNow(), []);
  assert.equal(combine('hat+key'), undefined);
  assert.equal(itemRule('key', 'talk'), undefined);
});

test('files that import each other in a circle are found', () => {
  const files = {
    'a/one.js': "import { b } from './two.js';",
    'a/two.js': "import '../b/three.js';",
    'b/three.js': '',
  };
  assert.equal(circle(files), null);
  files['b/three.js'] = "import {\n  x,\n} from '../a/one.js';";
  assert.deepEqual(circle(files), ['a/one.js', 'a/two.js', 'b/three.js', 'a/one.js']);
});
