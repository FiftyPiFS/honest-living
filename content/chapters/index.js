/* The chapters, in order. Later ones build on what earlier ones set up. */
import { setup1b } from './1-good-character/longer.js';
import { setup1 } from './1-good-character/script.js';
import { setup2b } from './2-the-long-way-up/longer.js';
import { setup2 } from './2-the-long-way-up/script.js';
import { setup3 } from './3-the-family-business/script.js';
import { setup4 } from './4-the-putting-back-job/script.js';
import { setup5 } from './5-the-last-bell/script.js';
import { setupTodo } from '../todo.js';

function setupChapters() { setup1(); setup2(); setup1b(); setup2b(); setup3(); setup4(); setup5(); setupTodo(); }

export { setupChapters };
