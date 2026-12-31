/* Writes offline-files.js: every file the game needs, each with a fingerprint of what's in it.
   Players only get a new version when this list changes, so in CI an out-of-date list is a failure. */
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../../', import.meta.url), DIRS = ['art', 'content', 'fonts', 'src', 'styles'], ONLINE = /^art\/(share|screen-tall)|(^|\/)\./; // only wanted by other websites and app stores
const names = ['index.html', 'play.html', 'manifest.webmanifest'];
for (const d of DIRS) for (const f of await readdir(new URL(d, root), { recursive: true, withFileTypes: true })) if (f.isFile()) names.push(`${f.parentPath}/${f.name}`.slice(root.pathname.length).replace(/^\/+/, ''));
const print = b => createHash('sha256').update(b).digest('hex').slice(0, 12), files = {}; let size = 0;
for (const f of names.filter(f => !ONLINE.test(f)).sort()) { const b = await readFile(new URL(f, root)); files[f] = print(b); size += b.length; }
const version = print(JSON.stringify(files)), list = `// Written by tools/offline/list.js. Don't edit it by hand.\nself.OFFLINE = ${JSON.stringify({ version, files }, null, 1)};\n`, at = new URL('offline-files.js', root);
const old = await readFile(at, 'utf8').catch(() => '');
if (old === list) console.log(`Offline copy: ${names.length} files, ${(size / 1e6).toFixed(1)} MB, up to date.`);
else if (process.env.CI) { console.log('ERROR  offline-files.js is out of date, so players would keep the old version. Run "npm run check" and commit it.'); process.exit(1); }
else { await writeFile(at, list); console.log(`Offline copy: ${names.length} files, ${(size / 1e6).toFixed(1)} MB. Updated offline-files.js; commit it with your change.`); }
