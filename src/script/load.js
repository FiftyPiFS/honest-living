/* Fetches the scene files and puts them in the book, with the JavaScript they call on. */
import { ROOMS } from '../../content/rooms/index.js';
import { insist } from '../engine/loading.js';
import { CHECKS, PIECES, book } from './book.js';
import { parse, parseTodo } from './scene.js';

const read = async (path, as = parse) => {
  const text = await insist(async () => {
    const r = await fetch(path);
    if (!r.ok) throw Error(`${path}: ${r.status}`);
    return r.text();
  });
  try {
    return as(text);
  } catch (e) {
    throw Error(`${path}:${e.line || ''} ${e.message}`);
  }
};
async function loadScenes(chapters, rooms) {
  await Promise.all([
    ...rooms.map(async r => {
      Object.assign(PIECES, ROOMS[r].pieces);
      book.rooms[r] = await read(`content/rooms/${r}/${r}.scene`);
    }),
    ...chapters.map(async c => {
      const b = (book.chapters[c.number] = { rooms: {}, card: c.card, start: c.start?.bind(c) });
      Object.assign(PIECES, c.pieces);
      Object.assign(CHECKS, c.checks);
      await Promise.all([
        read(`content/chapters/${c.folder}/todo.scene`, parseTodo).then(t => (b.todo = t)),
        ...c.scenes.map(async s => {
          const scene = await read(`content/chapters/${c.folder}/${s}.scene`);
          if (s === 'shared') b.shared = scene;
          else b.rooms[s] = scene;
        }),
      ]);
    }),
  ]);
}

export { loadScenes };
