/* Reads every scene and reports mistakes: npm run check. See rules.js for what it looks for. */
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// the game's modules expect a page. Nothing is drawn here, so an empty one will do
const blank = () =>
  new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : blank()),
    apply: blank,
    set: () => true,
  });
Object.assign(globalThis, {
  document: blank(),
  window: globalThis,
  matchMedia: blank(),
  CSS: blank(),
  Image: blank(),
  addEventListener() {},
});

const root = new URL('../../', import.meta.url),
  text = p => readFile(new URL(p, root), 'utf8');
for (const a of ['cast', 'cast-journey', 'cast-harbour', 'crowd', 'cast-family']) await import(`../../src/art/${a}.js`); // the same order as main.js
const { parse, parseTodo } = await import('../../src/script/scene.js'),
  { check } = await import('./rules.js'),
  { circle } = await import('./imports.js');
const { ROOMS } = await import('../../content/rooms/index.js'),
  { CHAPTERS } = await import('../../content/chapters/index.js'),
  { NAMES, LEDGER } = await import('../../content/items.js'),
  { talkers } = await import('../../content/people.js'),
  { ROUTE } = await import('../../src/engine/covers.js'),
  state = await import('../../src/engine/state.js');

state.setBusy(true); // so that nothing tries to save
const broken = [];
async function read(file, as = parse) {
  try {
    return { file, scene: as(await text(file)) };
  } catch (e) {
    broken.push(e.code === 'ENOENT' ? `${file}: missing` : `${file}:${e.line || '?'}: ${e.message}`);
    return { file, scene: as('') };
  }
}
const rooms = {};
for (const r in ROOMS)
  rooms[r] = { spots: ROOMS[r].spots.map(s => s[0]), ...(await read(`content/rooms/${r}/${r}.scene`)) };
for (const r in ROOMS)
  for (const [to] of ROOMS[r].signs || [])
    if (!rooms[r].spots.includes(to))
      broken.push(`content/rooms/${r}/room.js: a sign is for "${to}", which isn't a hotspot here`);
const chapters = [];
for (const c of CHAPTERS) {
  const dir = `content/chapters/${c.folder}/`,
    scenes = {},
    listed = [...c.scenes, 'todo'];
  for (const f of await readdir(new URL(dir, root)))
    if (f.endsWith('.scene') && !listed.includes(f.slice(0, -6)))
      broken.push(`${dir}${f}: not listed in chapter.js, so the game won't load it`);
  for (const s of c.scenes)
    if (s !== 'shared') {
      scenes[s] = await read(`${dir}${s}.scene`);
      if (!ROOMS[s]) broken.push(`${dir}${s}.scene: there is no room called "${s}"`);
    }
  const todo = await read(`${dir}todo.scene`, parseTodo);
  state.setG(state.fresh());
  c.start?.();
  const { G } = state;
  chapters.push({
    number: c.number,
    scenes,
    shared: await read(`${dir}shared.scene`),
    todo: { list: todo.scene, file: todo.file },
    owes: G.led.filter(l => !l[1]).map(l => l[0]),
    gives: [...G.inv],
    settled: G.led.filter(l => l[1]).map(l => l[0]),
    flags: Object.keys(G.f),
  });
}
// flags that the JavaScript uses: G.f.name, F().name, or f.name where f stands for them
const files = {};
for (const d of ['src/', 'content/'])
  for (const f of await readdir(new URL(d, root), { recursive: true }))
    if (f.endsWith('.js')) files[d + f] = await text(d + f);
const code = Object.values(files),
  round = circle(files);
if (round) broken.push(`these files import each other in a circle: ${round.join(' > ')}`);
const names = re => [...new Set(code.flatMap(t => [...t.matchAll(re)].map(m => m[1])))];
const flagsInCode = {
  read: names(/(?:\bG\.f|\bF\(\)|\bf)\.(\w+)/g),
  set: [...names(/(?:\bG\.f|\bF\(\))\.(\w+) = /g), ...chapters.flatMap(c => c.flags)],
};
const sounds = [...(await text('src/engine/sound.js')).matchAll(/(\w+): \(\) =>/g)].map(m => m[1]);

const { errors, warnings } = check({
  rooms,
  chapters,
  items: Object.keys(NAMES),
  ledger: Object.keys(LEDGER),
  people: [...new Set([...Object.keys(talkers), ...Object.values(ROOMS).flatMap(r => (r.npcs || []).map(n => n.who))])],
  tunes: [...Object.keys(ROOMS), 'lit', 'end'],
  routes: Object.keys(ROUTE),
  sounds,
  pieces: [...CHAPTERS, ...Object.values(ROOMS)].flatMap(c => Object.keys(c.pieces || {})),
  checks: CHAPTERS.flatMap(c => Object.keys(c.checks || {})),
  flagsInCode,
});
errors.unshift(...broken);
for (const w of warnings) console.log(`note   ${w}`);
for (const e of errors) console.log(`ERROR  ${e}`);
console.log(
  `${Object.keys(rooms).length} rooms and ${chapters.length} chapters checked: ${errors.length ? `${errors.length} to fix` : 'no mistakes'}${warnings.length ? `, ${warnings.length} worth a look` : ''}.`,
);
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(errors.length ? 1 : 0);
