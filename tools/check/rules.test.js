/* Makes sure the checker notices each kind of mistake, and stays quiet about a scene without any. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './rules.js';
import { parse, parseTodo } from '../../src/script/scene.js';

const GOOD = `# door (exit) [open]
use [has key]
  return key
  set open
use
  tobin: It's locked.

# pel
talk
  * May I borrow the key? [not open]
    borrow key
  * Bye. (end)`;
function look({
  hall = GOOD,
  room = '# door\nlook\n  tobin: A door.',
  shared = '== begin\n  tobin: Hello.',
  todo = '# key [not open]\nOpen the door.\n- Ask Pel.',
} = {}) {
  return check({
    rooms: { hall: { spots: ['door', 'pel'], file: 'hall', scene: parse(room) } },
    items: ['key', 'hat'],
    ledger: ['key', 'goose'],
    people: ['tobin', 'pel'],
    sounds: ['bell'],
    tunes: ['lit'],
    routes: ['home'],
    pieces: ['dance'],
    checks: ['late'],
    flagsInCode: { read: ['open'], set: [] },
    chapters: [
      {
        number: 1,
        scenes: { hall: { file: 'one', scene: parse(hall) } },
        shared: { file: 'shared', scene: parse(shared) },
        todo: { file: 'todo', list: parseTodo(todo) },
        owes: [],
        settled: [],
        gives: [],
      },
    ],
  });
}
const more = t => `${GOOD}\n\n# pel\nlook\n  ${t}`;

test('a scene without mistakes passes', () => assert.deepEqual(look().errors, []));

const WRONG = {
  'an unknown item': [{ hall: more('gain spade') }, /no item called "spade"/],
  'an unknown sound': [{ hall: more('sound boing') }, /no sound called "boing"/],
  'an unknown room': [{ hall: more('enter attic 1 2') }, /no room called "attic"/],
  'a missing number': [{ hall: more('enter hall 5') }, /"enter" needs a y/],
  'a word where a number goes': [{ hall: more('wait long') }, /should be a number/],
  'too many words': [{ hall: more('sound bell bell') }, /too much after it/],
  'a missing part': [{ hall: more('go nowhere') }, /no part called "nowhere"/],
  'a missing set piece': [{ hall: more('run jig') }, /no set piece called "jig"/],
  'a missing check': [{ hall: more('[is early] tobin: Oh.') }, /no check called "early"/],
  'an unknown hotspot': [{ hall: `${GOOD}\n# window\nlook\n  tobin: Oh.` }, /no hotspot called "window"/],
  'a rule that is never reached': [{ hall: `${GOOD}\n# pel\ntalk [open]\n  tobin: Oh.` }, /never reached/],
  'steps after a stop': [{ hall: more('stop\n  tobin: Oh.') }, /nothing after "stop"/],
  'a flag nothing sets': [{ hall: more('[asleep] tobin: Oh.') }, /"asleep" is checked, but nothing ever sets it/],
  'a debt that can never be paid': [{ hall: more('owe goose\n  borrow hat as hat') }, /no ledger entry called "hat"/],
  'an item Tobin never gets': [{ hall: `${GOOD}\n# pel\nuse hat\n  tobin: Oh.` }, /never gets "hat"/],
  'a room that hands things out in every chapter': [{ room: '# door\nlook\n  gain key' }, /applies in every chapter/],
  'a menu that may be empty': [{ hall: more('* One [open] (end)\n    tobin: Oh.') }, /nothing to pick/],
  'an empty rule': [{ hall: `${GOOD}\n# pel\nlook` }, /nothing happens here/],
  'a plain tap that leads nowhere': [
    { hall: GOOD.replace('# pel', '# pel (loose)') },
    /a plain tap on "pel" would take it/,
  ],
  'no opening': [{ shared: '== other\n  tobin: Oh.' }, /needs a "== begin" part/],
};
for (const [what, [change, message]] of Object.entries(WRONG))
  test(`notices ${what}`, () => assert.match(look(change).errors.join('\n'), message));
test('notices something borrowed that can never be returned', () =>
  assert.match(
    look({ hall: GOOD.replace('  return key\n', '') }).errors.join('\n'),
    /"key" is borrowed but can never be returned/,
  ));
test('mentions a conversation with no way out', () =>
  assert.match(look({ hall: GOOD.replace(' (end)', '') }).warnings.join('\n'), /no choice always closes/));

const UNREADABLE = {
  'a speaker nobody knows': ['# door\nlook\n  bob: Hi.', /nobody is called "bob"/],
  'a word that means nothing': ['# door\nlook\n  dance', /don't understand "dance"/],
  'steps with no hotspot': ['look\n  tobin: Hi.', /needs a "# hotspot"/],
  'an unfinished condition': ['# door\nlook [not]\n  tobin: Hi.', /stops short/],
  'a missing "and"': ['# door\nlook [open shut]\n  tobin: Hi.', /did you mean "and" or "or"/],
  tabs: ['# door\nlook\n\ttobin: Hi.', /spaces, not tabs/],
  'a stray "otherwise"': ['# door\nlook\n  otherwise\n    tobin: Hi.', /"otherwise" has to come/],
};
for (const [what, [text, message]] of Object.entries(UNREADABLE))
  test(`cannot read ${what}`, () => assert.throws(() => parse(text), message));
