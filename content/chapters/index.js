/* The chapters, in order. They are being moved from scripts to .scene files, last chapter first: CHAPTERS lists the ones that have been.
   Of the scripts that are left, later ones build on what earlier ones set up. */
import { chapter as two } from './2-the-long-way-up/chapter.js';
import { setup1b } from './1-good-character/longer.js';
import { setup1 } from './1-good-character/script.js';
import { setup2b } from './2-the-long-way-up/longer.js';
import { setup2 } from './2-the-long-way-up/script.js';
import { setup3 } from './3-the-family-business/script.js';
import { setup4 } from './4-the-putting-back-job/script.js';
import { setup5 } from './5-the-last-bell/script.js';
import { setupTodo } from '../todo.js';

const CHAPTERS = [two];
const SCENE_ROOMS = ['summit']; // rooms with a .scene of their own
function setupChapters() { setup1(); setup2(); setup1b(); setup2b(); setup3(); setup4(); setup5(); setupTodo(); }

export { CHAPTERS, SCENE_ROOMS, setupChapters };
