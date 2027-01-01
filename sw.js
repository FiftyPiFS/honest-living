/* Keeps a whole copy of the game, so it plays offline and never mixes two versions.
   offline-files.js lists every file with a fingerprint of what's in it. `npm run check` writes that list. */
importScripts('offline-files.js');
const { version, files } = self.OFFLINE,
  NAME = `honest-living-${version}`,
  base = new URL('./', self.location).href;
const kept = f => `${base}${f}?v=${files[f]}`; // the fingerprint is part of the address, so an old copy can't be mistaken for a new one
const print = async b =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))]
    .slice(0, 6)
    .map(n => n.toString(16).padStart(2, '0'))
    .join('');

async function fetchOne(cache, f) {
  if (await cache.match(kept(f))) return;
  const had = await caches.match(kept(f));
  if (had) return cache.put(kept(f), had); // unchanged since the last version
  // the page has often just downloaded it, so try the browser's own copy first. If that's an old one, ask the site
  const get = async (at, cache) => {
    const r = await fetch(at, { cache });
    if (!r.ok) throw Error(`${f}: ${r.status}`);
    const body = await r.arrayBuffer();
    return (await print(body)) === files[f] && [r, body];
  };
  const got = (await get(base + f, 'force-cache').catch(() => null)) || (await get(kept(f), 'no-cache'));
  if (!got) throw Error(`${f} isn't the version in the list`); // a site that's still being published. The browser tries again later
  const [r, body] = got;
  await cache.put(
    kept(f),
    new Response(body, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } }),
  );
}
self.addEventListener('install', e =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(NAME),
        queue = Object.keys(files);
      await Promise.all(
        Array.from({ length: 4 }, async () => {
          for (let f; (f = queue.shift());) await fetchOne(cache, f);
        }),
      );
    })(),
  ),
);
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      // the last version's copy stays until the next update, in case a page is still opening from it. Without it the page would get a mixture of old and new
      const old = (await caches.keys()).filter(k => k.startsWith('honest-living-') && k !== NAME);
      for (const k of old.slice(0, -1)) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('message', e => {
  if (e.data === 'take over') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(base)) return;
  if (e.request.cache === 'reload' && !e.request.destination) return; // play.html is fetching the code afresh
  let f = decodeURIComponent(u.href.slice(base.length).split(/[?#]/)[0]) || 'index.html';
  if (f === 'play') f = 'play.html';
  if (!Object.hasOwn(files, f)) return;
  e.respondWith((async () => (await (await caches.open(NAME)).match(kept(f))) || fetch(e.request))());
});
