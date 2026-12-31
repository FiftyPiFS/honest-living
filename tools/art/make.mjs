/* Makes the pictures in art/ from the game's own rooms and characters: npm run art
   Run it after changing a room or a character that appears in them. art/title.webp is separate: it is rendered by tools/backgrounds (build.py title). */
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url),
  TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
  };
const server = createServer(async (q, r) => {
  const f = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1);
  try {
    const body = await readFile(new URL(f, root));
    r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }).end(body);
  } catch {
    r.writeHead(404).end();
  }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await chromium.launch({ channel: 'chrome' }),
  url = `http://127.0.0.1:${server.address().port}/play.html`;
const keep = (name, data) =>
  writeFile(new URL(`art/${name}`, root), Buffer.from(data.split(',')[1], 'base64')).then(() =>
    console.log(`art/${name}`),
  );

const page = await browser.newPage({ viewport: { width: 1400, height: 720 }, deviceScaleFactor: 2 });
page.on('pageerror', e => {
  throw e;
});
await page.goto(url);
await page.waitForFunction(() => !document.querySelector('#menu').hidden);
await page.evaluate(async () => {
  const get = f => import(`/${f}.js`),
    [state, draw, people, dom, cast] = await Promise.all(
      ['src/engine/state', 'src/engine/draw', 'content/passers-by', 'src/engine/dom', 'src/art/cast'].map(get),
    ),
    { ROOMS } = await get('content/rooms/index'),
    { grown } = await get('src/engine/speech');
  for (const k in people.CROWD) people.CROWD[k].max = 0;
  document.querySelector('#panel').hidden = document.querySelector('#title').hidden = true;
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // a room as it looks in the game, w pixels wide. `tobin` is where he stands, `crop` is [x, y, w, h] in room pixels
  window.room = async ({ id, f, tobin, crop, w, wait = 900, quality = 0.84, type = 'image/webp', then }) => {
    state.setG({ room: id, x: tobin[0], y: tobin[1], inv: ['pole'], f: { seen: 1, seenfalls: 1, ...f }, led: [] });
    await draw.load(id);
    const { actor, view, anim } = state;
    Object.assign(actor, {
      x: tobin[0],
      y: tobin[1],
      dir: tobin[2] || 1,
      walk: 0,
      reach: tobin[3] || 0,
      pole: tobin[3] || 0,
    });
    anim.water = anim.umb = f.wet ? 1 : 0;
    state.setLit(f.lit ? 1 : 0);
    view.focus = ROOMS[id].w / 2;
    draw.cutTo(ROOMS[id].w / 2);
    await new Promise(r => setTimeout(r, wait));
    await new Promise(requestAnimationFrame);
    const [x, y, cw, ch] = crop,
      c = canvas(w, Math.round((w * ch) / cw)),
      k = c.getContext('2d');
    k.imageSmoothingQuality = 'high';
    k.drawImage(dom.cv, (x - view.x) * view.s, y * view.s - view.y, cw * view.s, ch * view.s, 0, 0, c.width, c.height);
    if (then) await then(k, c);
    return c.toDataURL(type, quality);
  };
  // one character on a see-through background, trimmed, with everybody to the same scale
  window.person = ({ who, scale = 1, pose = {} }) => {
    const K = 1.5,
      c = canvas(900, 1100),
      k = c.getContext('2d'),
      size =
        who === 'tobin'
          ? 1
          : (() => {
              try {
                return grown({ who, s: 1 }) || 1;
              } catch {
                return 1;
              }
            })();
    k.translate(450, 1000);
    k.scale(K * size * scale, K * size * scale);
    cast.Cast[who](k, { t: 1.2, mouth: 0, blink: false, look: [0, 0], tilt: 0, ...pose });
    const d = k.getImageData(0, 0, 900, 1100).data;
    let a = 900,
      b = 0,
      t = 1100,
      e = 0;
    for (let y = 0; y < 1100; y++)
      for (let x = 0; x < 900; x++)
        if (d[(y * 900 + x) * 4 + 3] > 8) {
          a = Math.min(a, x);
          b = Math.max(b, x);
          t = Math.min(t, y);
          e = Math.max(e, y);
        }
    const o = canvas(b - a + 9, e - t + 9);
    o.getContext('2d').drawImage(c, 4 - a, 4 - t);
    return { data: o.toDataURL('image/webp', 0.9), w: o.width, h: o.height };
  };
  window.item = id => {
    const c = canvas(192, 192),
      k = c.getContext('2d');
    k.translate(96, 96);
    k.scale(2, 2);
    cast.Cast.Items[id](k);
    return c.toDataURL('image/webp', 0.9);
  };
  // Tobin's face in lamplight. `room` leaves space round it, for phones that cut icons into circles
  window.icon = (size, room = 0) => {
    const c = canvas(size, size),
      k = c.getContext('2d'),
      u = size / 100,
      r = room ? 0 : 22 * u;
    k.beginPath();
    k.roundRect(0, 0, size, size, r);
    k.clip();
    const g = k.createRadialGradient(68 * u, 26 * u, 4 * u, 55 * u, 45 * u, 80 * u);
    g.addColorStop(0, '#ffe6a0');
    g.addColorStop(0.3, '#e8a03c');
    g.addColorStop(0.75, '#a8432f');
    g.addColorStop(1, '#5c2235');
    k.fillStyle = g;
    k.fillRect(0, 0, size, size);
    const z = (room ? 0.43 : 0.53) * u;
    k.translate(47 * u, (room ? 146 : 163) * u);
    k.scale(z, z);
    cast.Cast.tobin(k, { t: 1.2, mouth: 0, blink: false, look: [0.5, 0], tilt: 0, mood: 1 });
    return c.toDataURL('image/png');
  };
  const boards = Object.assign(new Image(), { src: '/art/title.webp' });
  await boards.decode();
  window.withTitle = (k, c) => {
    const g = k.createLinearGradient(0, 0, c.width * 0.7, 0);
    g.addColorStop(0, 'rgba(26,12,34,.55)');
    g.addColorStop(1, 'rgba(26,12,34,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, c.width, c.height);
    const w = c.width * 0.56;
    k.shadowColor = 'rgba(10,4,16,.7)';
    k.shadowBlur = 30;
    k.shadowOffsetY = 14;
    k.drawImage(boards, c.width * 0.015, 0, w, (w * 1120) / 1600);
  };
});

const EDGE = { id: 'edge', f: { lit: 1, crab: 1 }, tobin: [1150, 905, 1, 1], wait: 14000 }; // by then the ship behind him has sailed on
const ROOMS = {
  hero: { ...EDGE, crop: [0, 0, 2100, 1080], w: 2100, quality: 0.8 },
  market: { id: 'market', f: {}, tobin: [1290, 900], crop: [420, 40, 1720, 968], w: 1200 },
  ship: { id: 'ship', f: { ch2: 1, whale: 1, trust: 1 }, tobin: [960, 900], crop: [190, 60, 1720, 968], w: 1200 },
  clink: { id: 'clink', f: { ch2: 1, ch3: 1 }, tobin: [780, 900, -1], crop: [190, 60, 1720, 968], w: 1200 },
  clocks: { id: 'clocks', f: { ch2: 1, ch3: 1, ch4: 1 }, tobin: [1010, 930], crop: [190, 60, 1720, 968], w: 1200 },
  belfry: {
    id: 'belfry',
    f: { ch2: 1, ch3: 1, ch4: 1, ch5: 1, holmup: 1 },
    tobin: [760, 920, -1],
    crop: [190, 60, 1720, 968],
    w: 1200,
  },
};
const draw = async names => {
  for (const n of names) await keep(`${n}.webp`, await page.evaluate(r => room(r), ROOMS[n]));
};
await draw(['hero']);
await keep(
  'share.jpg',
  await page.evaluate(r => room({ ...r, then: withTitle }), {
    ...EDGE,
    wait: 900,
    crop: [0, 0, 2057, 1080],
    w: 1200,
    quality: 0.88,
    type: 'image/jpeg',
  }),
);
await draw(['market', 'ship', 'clink', 'clocks', 'belfry']);
const sizes = {};
for (const [who, pose] of [
  ['tobin', {}],
  ['pel', {}],
  ['gran', {}],
  ['maddock', {}],
  ['fen', {}],
  ['cat', { has: '', walk: 0 }],
]) {
  const p = await page.evaluate(a => person(a), { who, pose });
  sizes[who] = [p.w, p.h];
  await keep(`${who}.webp`, p.data);
}
console.log('sizes, for the landing page:', JSON.stringify(sizes));
for (const i of ['pole', 'skimmer', 'mug', 'brush', 'icesaw', 'spoon'])
  await keep(`item-${i}.webp`, await page.evaluate(i => item(i), i));
for (const s of [48, 180, 192, 512])
  await keep(`icon-${s}.png`, await page.evaluate(s => icon(s, s === 180 ? 1 : 0), s)); // 180 is Apple's, which rounds the corners itself
await keep('icon-mask-512.png', await page.evaluate(() => icon(512, 1)));

// what the app stores and install prompts show: the game as it's played
for (const [name, w, h, f, id, x] of [
  ['wide', 1280, 720, { ch2: 1, ch3: 1, wet: 1, tram: 1 }, 'harbour', 900],
  ['tall', 390, 844, {}, 'market', 1290],
]) {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }),
    p = await context.newPage();
  await p.goto(url);
  await p.evaluate(s => localStorage.setItem('honest-living', JSON.stringify(s)), {
    room: id,
    x,
    y: 900,
    inv: f.ch3 ? ['pole', 'order', 'key'] : [],
    f: { seen: 1, ...f },
    led: [],
  });
  await p.reload();
  await p.waitForFunction(() => !document.querySelector('#menu').hidden);
  await p.click('#cont');
  await p.waitForTimeout(2500);
  await writeFile(new URL(`art/screen-${name}.jpg`, root), await p.screenshot({ type: 'jpeg', quality: 82 }));
  console.log(`art/screen-${name}.jpg`);
  await context.close();
}
await browser.close();
server.close();
