/* The pages around the game: the menus, playing by keyboard, the front page, and the copy kept for playing offline. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { chromium } from 'playwright-core';

const root = resolve(import.meta.dirname, '../..'),
  TYPES = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webmanifest': 'application/manifest+json',
    '.woff2': 'font/woff2',
  };
let browser;
const servers = [];
// a website of its own for each test. `changed` holds files that differ from the ones on disk, and `down` stops it answering
async function site() {
  const s = { changed: {}, down: false, asked: [] },
    server = createServer(async (q, r) => {
      if (s.down) return q.socket.destroy();
      const f = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html',
        path = resolve(root, f);
      s.asked.push(f);
      try {
        if (!path.startsWith(root + sep)) throw 0;
        const body = s.changed[f] ?? (await readFile(path));
        // GitHub Pages lets browsers keep everything for ten minutes, so `keeps` does too
        const keep = s.keeps ? { 'cache-control': 'max-age=600' } : {};
        r.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', ...keep }).end(body);
      } catch {
        r.writeHead(404).end();
      }
    }).listen(0, '127.0.0.1');
  servers.push(server);
  await new Promise(r => server.once('listening', r));
  s.url = `http://127.0.0.1:${server.address().port}/`;
  return s;
}
async function open(t, url, options = {}) {
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  t.after(() => c.close());
  const p = await c.newPage();
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  p.on('response', r => r.status() >= 400 && p.errors.push(`${r.status()} ${r.url()}`));
  await p.goto(url);
  return p;
}
const ready = p => p.waitForFunction(() => document.querySelector('#menu') && !document.querySelector('#menu').hidden),
  state = (p, f) => p.evaluate(`import('/src/engine/state.js').then(m => (${f})(m))`);
const SAVE = { room: 'market', x: 1290, y: 900, inv: ['pole'], f: { seen: 1 }, led: [['pole', 0]] };
const play = async p => {
  await p.evaluate(s => localStorage.setItem('honest-living', s), JSON.stringify(SAVE));
  await p.reload();
  await ready(p);
  await p.click('#cont');
  await p.waitForFunction(
    () => document.querySelector('#title').hidden && !document.querySelector('#fade').classList.contains('on'),
  );
  await p.waitForTimeout(400);
};

describe('site', { concurrency: 4 }, () => {
  before(async () => {
    browser = await chromium.launch({ channel: 'chrome' });
  });
  after(async () => {
    await browser?.close();
    for (const s of servers) {
      s.closeAllConnections();
      s.close();
    }
  });

  test('the front page leads to the game and notices a saved one', async t => {
    const s = await site(),
      p = await open(t, s.url);
    assert.equal(await p.textContent('#play'), 'Play');
    const lines = p.locator('#ledger button'),
      n = await lines.count();
    for (let i = 0; i < n; i++) await lines.nth(i).click();
    assert.match(await p.textContent('#sum'), /^Nothing owed/);
    await p.evaluate(s => localStorage.setItem('honest-living', s), JSON.stringify(SAVE));
    await p.reload();
    assert.match(await p.textContent('#saved'), /chapter 1/);
    await p.click('#play');
    await ready(p);
    assert.match(await p.textContent('#cont'), /Chapter one, Sump Street/);
    assert.deepEqual(p.errors, []);
  });

  test('every picture and icon the pages and the manifest mention is there', async () => {
    const pages = await Promise.all(
        ['index.html', 'play.html', '404.html'].map(f => readFile(resolve(root, f), 'utf8')),
      ),
      man = JSON.parse(await readFile(resolve(root, 'manifest.webmanifest'), 'utf8'));
    const named = new Set(
      [
        ...pages
          .join('')
          .matchAll(/(?:src|href|content)="(?:https:\/\/honestliving\.fiftypifs\.dev\/)?((?:art|styles|src)\/[^"]+)"/g),
      ].map(m => m[1]),
    );
    assert.ok(named.size > 25);
    for (const f of named) await readFile(resolve(root, f));
    for (const i of [...man.icons, ...man.screenshots]) {
      const b = await readFile(resolve(root, i.src));
      if (i.type === 'image/png') assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src);
    }
  });

  test('the picture carries on after a bad moment', async t => {
    // it used to stop for good, though people could still be talked to
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    const moving = async why => {
      const now = () => p.evaluate(() => import('/src/engine/state.js').then(m => m.T)),
        was = await now();
      await p.waitForTimeout(300);
      assert.ok((await now()) > was, why);
    };
    await p.evaluate(
      () =>
        new Promise(r => {
          const q = document.querySelector('#stage');
          q.style.display = 'none';
          setTimeout(() => {
            q.style.display = '';
            r();
          }, 200);
        }),
    );
    await moving('after the page had no size');
    await p.evaluate(
      () =>
        new Promise(r => {
          const P = HTMLCanvasElement.prototype,
            was = P.getContext;
          P.getContext = () => null;
          import('/src/engine/draw.js').then(async m => {
            await m.load('cistern');
            (await import('/src/engine/state.js')).G.room = 'cistern';
            setTimeout(() => {
              P.getContext = was;
              r();
            }, 300);
          });
        }),
    );
    await moving('after there was no memory for a canvas');
    assert.deepEqual(p.errors, []);
    await p.evaluate(() => {
      const P = CanvasRenderingContext2D.prototype,
        was = P.drawImage;
      P.drawImage = () => {
        P.drawImage = was;
        throw Error('one bad frame');
      };
    });
    await moving('after a frame that failed');
    assert.deepEqual(p.errors, ['one bad frame']);
  });

  test('a walk to where he already is ends, even if the first frame is late', async t => {
    // the frame is timed from before the walk began. It used to lose him for good
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    const got = await p.evaluate(async () => {
      const { walk } = await import('/src/engine/move.js'),
        { actor } = await import('/src/engine/state.js'),
        was = window.requestAnimationFrame;
      let first = true;
      window.requestAnimationFrame = f =>
        was.call(window, n => {
          const late = first && f.name === 'step';
          if (late) first = false;
          f(late ? n - 100 : n);
        });
      const go = (x, y) => Promise.race([walk(x, y), new Promise(r => setTimeout(r, 2000, 'never'))]),
        there = await go(actor.x, actor.y);
      window.requestAnimationFrame = was;
      return [there, first, Number.isFinite(actor.x), await go(actor.x + 60, actor.y)];
    });
    assert.deepEqual(got, [true, false, true, true]);
    assert.deepEqual(p.errors, []);
  });

  test('what he is using is in his hand while he reaches, and goes when he loses it', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    const got = await p.evaluate(async () => {
      const { act, run } = await import('/src/engine/input.js'),
        { G, actor } = await import('/src/engine/state.js'),
        seen = [];
      Object.assign(G.f, { tull: 1, wicked: 1 });
      G.inv = ['pole'];
      let now = '';
      Object.defineProperty(actor, 'tool', { get: () => now, set: v => seen.push((now = v)) });
      const done = run(() => act('fryer', 'use', 'pole'));
      const tap = setInterval(() => import('/src/engine/state.js').then(m => m.skip?.()), 50);
      await done;
      clearInterval(tap);
      return seen;
    });
    assert.deepEqual(got, ['pole', '', 'litpole', '']);
    assert.deepEqual(p.errors, []);
  });

  test('the next room is unpacked while the screen fades, so that it does not stall when it appears', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    const all = ['harbour.webp', 'harbour_mid.webp', 'harbour_near.webp', 'harbour_fg.webp'];
    const early = await p.evaluate(async all => {
      const { enter } = await import('/src/engine/move.js'),
        { G } = await import('/src/engine/state.js'),
        draw = CanvasRenderingContext2D.prototype.drawImage,
        timer = window.setTimeout,
        seen = new Set();
      CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) {
        if (G.room === 'market' && im.src) seen.add(im.src.split('/').pop());
        return draw.call(this, im, ...a);
      };
      // the first thing it waits for is the fade. Hold that open, as a slow machine draws too few frames in the time it takes
      let faded;
      window.setTimeout = f => {
        window.setTimeout = timer;
        faded = f;
      };
      const going = enter('harbour', 1000, 900);
      for (let i = 0; i < 100 && !all.every(f => seen.has(f)); i++) await new Promise(r => timer(r, 100));
      faded();
      await going;
      return [...seen];
    }, all);
    for (const f of all) assert.ok(early.includes(f), `${f} was left until he arrived`);
    assert.deepEqual(p.errors, []);
  });

  test('a room change survives a picture that never answers and a sound that fails', { timeout: 60000 }, async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    let asked = 0;
    await p.route('**/hock.webp', () => {
      asked++;
    });
    await p.evaluate(() => {
      for (const k of ['createOscillator', 'createGain', 'createBufferSource'])
        BaseAudioContext.prototype[k] = () => {
          throw Error('no sound');
        };
      import('/src/engine/move.js').then(m => m.enter('hock', 900, 900));
    });
    const there = () =>
      p.evaluate(() =>
        import('/src/engine/state.js').then(
          m => m.G.room === 'hock' && !document.querySelector('#fade').classList.contains('on'),
        ),
      );
    for (let i = 0; i < 80 && !(await there()); i++) await p.waitForTimeout(500);
    assert.ok(await there());
    assert.equal(asked, 1);
  });

  test('every room can be drawn with less movement', async t => {
    // it used to go black in rooms that nobody walks through
    const s = await site(),
      p = await open(t, s.url + 'play.html', { reducedMotion: 'reduce' });
    await ready(p);
    await play(p);
    await p.evaluate(async () => {
      const [{ G }, { load }, { ROOMS }] = await Promise.all(
        ['src/engine/state', 'src/engine/draw', 'content/rooms/index'].map(f => import(`/${f}.js`)),
      );
      for (const id in ROOMS)
        for (const f of [{}, { ch2: 1, ch3: 1, orrery: 1 }, { ch2: 1, ch3: 1, ch4: 1, ch5: 1 }]) {
          await load(id);
          G.room = id;
          Object.assign(G.f, f);
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
        }
    });
    assert.deepEqual(p.errors, []);
  });

  test('the page lists all the code the game starts with', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    const listed = await p.evaluate(() =>
      [...document.querySelectorAll('link[rel=modulepreload]')].map(l => l.getAttribute('href')),
    );
    const used = new Set(s.asked.filter(f => f.endsWith('.js')));
    assert.deepEqual([...used].sort(), [...listed].sort());
    assert.ok(listed.length > 20);
    assert.deepEqual(p.errors, []);
  });

  test('settings are kept, and take effect', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await p.click('#menu [data-open=settings]');
    await p.selectOption('[data-set=size]', 'larger');
    await p.selectOption('[data-set=pace]', 'tap');
    await p.fill('[data-set=music]', '0');
    await p.uncheck('[data-set=sound]');
    await p.check('[data-set=labels]');
    await p.click('#settings [data-close]');
    await play(p);
    assert.equal(await p.evaluate(() => document.documentElement.dataset.size), 'larger');
    assert.deepEqual(await p.evaluate(() => import('/src/engine/settings.js').then(m => m.settings)), {
      sound: false,
      music: 0,
      effects: 8,
      pace: 'tap',
      size: 'larger',
      labels: true,
      calm: false,
    });
    await p.evaluate(() => {
      import('/src/engine/speech.js').then(m => m.say('tobin', 'Hm.')).then(() => (window.said = 1));
    });
    await p.waitForTimeout(2200);
    assert.equal(await p.evaluate(() => window.said), undefined, 'the line waits for a tap');
    await p.keyboard.press('Space');
    await p.waitForFunction(() => window.said);
    assert.deepEqual(p.errors, []);
  });

  test('the menu holds the story still', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    const at = () => state(p, 'm => m.actor.x');
    await p.evaluate(() => {
      import('/src/engine/move.js').then(m => m.walk(700, 900)).then(() => (window.there = 1));
    });
    await p.waitForTimeout(300);
    await p.keyboard.press('Escape');
    assert.ok(await p.isVisible('#pause'));
    await p.waitForTimeout(100);
    const x = await at();
    await p.waitForTimeout(700);
    assert.equal(await at(), x, 'he stands still');
    await p.click('#pause [data-open=settings]');
    await p.keyboard.press('Escape');
    assert.ok(await p.isVisible('#pause'), 'Escape goes back one menu');
    await p.click('#pause [data-close]');
    await p.waitForFunction(() => window.there);
    assert.ok(Math.abs((await at()) - 700) < 5);
    await p.click('#pausing');
    await p.click('#quit');
    await ready(p);
    assert.ok(await p.isVisible('#cont'));
    assert.deepEqual(p.errors, []);
  });

  // where a hotspot is on the page, once the view has been moved to show it
  const spotAt = (p, id) =>
    p.evaluate(async id => {
      const [{ G, view }, { spots, at }, { cv }] = await Promise.all(
          ['state', 'hotspots', 'dom'].map(f => import(`/src/engine/${f}.js`)),
        ),
        s = spots().find(q => q[0] === id),
        [, , x, y, w, h] = s,
        r = cv.getBoundingClientRect(),
        d = cv.width / r.width;
      for (const v of [0.5, 0.3, 0.7, 0.1, 0.9])
        for (const u of [0.5, 0.3, 0.7, 0.1, 0.9]) {
          const e = {
            clientX: r.left + ((x + w * u - view.x) * view.s) / d,
            clientY: r.top + ((y + h * v) * view.s - view.y) / d,
          };
          if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && at(e)[2] === s)
            return { x: e.clientX, y: e.clientY };
        }
      throw Error(`${id} is off screen or covered`);
    }, id);
  const lit = p => p.evaluate(() => [...document.querySelectorAll('#verbs.known .lit')].map(b => b.dataset.v).join()),
    idle = async p => {
      while (!(await state(p, 'm => !m.busy && !m.actor.walk'))) {
        await p.keyboard.press('Space');
        await p.waitForTimeout(100);
      }
    };
  const inHock = async p => {
    await p.evaluate(() =>
      localStorage.setItem(
        'honest-living',
        JSON.stringify({
          room: 'hock',
          x: 700,
          y: 880,
          inv: ['pole'],
          f: { seen: 1, skim: 1, crab: 1 },
          led: [['pole', 0]],
        }),
      ),
    );
    await p.reload();
    await ready(p);
    await p.click('#cont');
    await p.waitForFunction(() => document.querySelector('#title').hidden);
    await p.waitForTimeout(300);
    await p.evaluate(() =>
      import('/src/engine/life.js').then(m => {
        m.LIFE.over = () => null;
      }),
    );
  };

  test('the mouse shows what can be done, and the buttons act on what was touched', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await inHock(p);
    const name = () => p.textContent('#line');
    assert.equal(await lit(p), '');
    let q = await spotAt(p, 'hcoat');
    await p.mouse.move(q.x, q.y);
    assert.match(await name(), /coat/i);
    assert.equal(await lit(p), 'look,take,use');
    const top = await p.locator('#verbs').boundingBox();
    await p.mouse.move(top.x + 5, top.y + 5);
    assert.match(await name(), /^Tap something/, 'nothing has been touched yet');
    assert.equal(await lit(p), '');
    await p.click('#verbs [data-v=look]');
    assert.match(await name(), /^Look at \.\.\./, 'a button pressed first still waits for a tap');
    q = await spotAt(p, 'hcoat');
    await p.mouse.click(q.x, q.y);
    await p.waitForFunction(() => /thirty-one/.test(document.querySelector('#speech').textContent));
    await idle(p);
    await p.mouse.move(top.x + 5, top.y + 5);
    assert.match(await name(), /coat/i, 'it stays named');
    await p.click('#verbs [data-v=take]');
    await p.waitForFunction(() => /NOW/.test(document.querySelector('#speech').textContent));
    await idle(p);
    await p.keyboard.press('Space');
    await p.waitForTimeout(400);
    assert.ok(!(await state(p, 'm => m.busy')), 'skipping a line too late does not do it again');
    await p.click('#inv button:nth-child(2)');
    assert.match(await name(), /^Use .+ with .*coat/i);
    await p.click('#verbs [data-v=look]');
    await p.waitForFunction(() => document.body.classList.contains('busy'));
    await idle(p);
    assert.deepEqual(p.errors, []);
  });

  test('on a phone, tapping the cat asks her, and tapping the floor lets go', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ready(p);
    await inHock(p);
    await p.evaluate(() => import('/src/engine/draw.js').then(m => m.cutTo(700)));
    await p.waitForTimeout(200);
    const show = id =>
      p.evaluate(
        id =>
          Promise.all([import('/src/engine/hotspots.js'), import('/src/engine/state.js')]).then(async ([i, m]) => {
            const q = i.spots().find(z => z[0] === id);
            m.actor.x = q[2] + q[4] / 2;
            await new Promise(r => setTimeout(r, 1500));
          }),
        id,
      );
    await show('pcat');
    const q = await spotAt(p, 'pcat');
    await p.touchscreen.tap(q.x, q.y);
    await p.waitForFunction(() => /looking at those rings/.test(document.querySelector('#speech').textContent));
    await idle(p);
    assert.match(await p.textContent('#line'), /Evidence/);
    assert.equal(await lit(p), 'look,talk,take,use');
    const floor = await p.evaluate(async () => {
      const { at } = await import('/src/engine/hotspots.js'),
        r = document.querySelector('#view').getBoundingClientRect();
      for (let y = r.bottom - 4; y > r.top; y -= 8)
        for (let x = r.left + 8; x < r.right; x += 12) if (!at({ clientX: x, clientY: y })[2]) return { x, y };
    });
    await p.touchscreen.tap(floor.x, floor.y);
    assert.equal(await lit(p), '');
    assert.match(await p.textContent('#line'), /^Tap something/);
    assert.deepEqual(p.errors, []);
  });

  test('it can be played with only a keyboard', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    const names = new Set();
    for (let i = 0; i < 30; i++) {
      await p.keyboard.press('ArrowRight');
      names.add(await p.textContent('#line'));
    }
    const all = await p.evaluate(() => import('/src/engine/hotspots.js').then(m => m.spots().map(s => s[1])));
    for (const n of all) assert.ok(names.has(n), `${n} can be reached`);
    for (let i = 0; i < 30 && !/Pel/.test(await p.textContent('#line')); i++) await p.keyboard.press('ArrowLeft');
    assert.match(await lit(p), /talk/);
    await p.keyboard.press('2');
    await p.waitForFunction(
      () => {
        document.activeElement?.blur?.();
        return (
          document.querySelectorAll('#choices button').length || document.querySelector('#speech').textContent.trim()
        );
      },
      null,
      { timeout: 15000 },
    );
    for (let i = 0; i < 40 && !(await p.locator('#choices button').count()); i++) {
      await p.keyboard.press('Space');
      await p.waitForTimeout(150);
    }
    assert.ok(await p.locator('#choices button').count(), 'she has something to say');
    await p.keyboard.press('1');
    await p.waitForFunction(() => !document.querySelectorAll('#choices button').length);
    assert.deepEqual(p.errors, []);
  });

  test('keeping a copy does not download anything twice', { timeout: 120000 }, async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html?offline');
    await p.waitForFunction(() => document.documentElement.dataset.offline === 'ready', null, { timeout: 60000 });
    const twice = [...new Set(s.asked.filter((f, i) => s.asked.indexOf(f) !== i))].filter(
      f => !['play.html', 'sw.js', 'offline-files.js', 'art/icon-48.png'].includes(f),
    ); // the page itself was asked for as play.html?offline, and the browser fetches the tab's icon whenever it likes
    assert.deepEqual(twice, []);
    assert.deepEqual(p.errors, []);
  });

  test('the game plays with no connection', { timeout: 120000 }, async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html?offline');
    await p.waitForFunction(() => document.documentElement.dataset.offline === 'ready', null, { timeout: 60000 });
    s.down = true;
    await p.goto(s.url);
    assert.ok(await p.isVisible('#play'));
    await p.click('#play');
    await ready(p);
    await p
      .click('#chapters [data-ch=five]', { force: true })
      .catch(() => p.evaluate(() => document.querySelector('#chapters [data-ch=five]').click()));
    await p.waitForFunction(() => document.querySelector('#title').hidden);
    const rooms = await p.evaluate(() => import('/content/rooms/index.js').then(m => Object.keys(m.ROOMS)));
    const bad = await p.evaluate(async rooms => {
      const { load } = await import('/src/engine/draw.js'),
        bad = [];
      for (const r of rooms) await load(r).catch(() => bad.push(r));
      return bad;
    }, rooms);
    assert.deepEqual(bad, []);
    assert.equal(rooms.length, 17);
    assert.deepEqual(p.errors, []);
  });

  test('the loading screen fills up, and gives way to the title', async t => {
    const s = await site(),
      p = await open(t, 'about:blank'),
      held = [];
    await p.route('**/market.webp', r => {
      held.push(r);
    });
    await p.goto(s.url + 'play.html', { waitUntil: 'commit' });
    await p.waitForFunction(() => +getComputedStyle(document.querySelector('#boot')).getPropertyValue('--p') > 0.3);
    await p.waitForTimeout(300);
    assert.ok(await p.isVisible('#boot svg'));
    assert.ok(!(await p.isVisible('#menu')), 'the title waits');
    for (const r of held) await r.continue();
    await p.waitForSelector('#boot', { state: 'hidden' });
    assert.ok(await p.isVisible('#new'));
    assert.deepEqual(p.errors, []);
  });

  test('a slow room brings the loading screen back, and a missing picture can be asked for again', async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html');
    await ready(p);
    await play(p);
    let broken = true;
    await p.route('**/edge.webp', r => (broken ? r.abort() : r.continue()));
    await p.evaluate(() => {
      // noted as it happens: on a slow machine it has given up before anyone outside the page can look
      const boot = document.querySelector('#boot');
      window.seen = [];
      new MutationObserver(() => {
        const now = boot.hidden ? 'away' : boot.querySelector('button').hidden ? 'loading' : 'stuck';
        if (now !== 'away' && now !== window.seen.at(-1)) window.seen.push(now);
      }).observe(boot, { attributes: true, subtree: true });
      import('/src/engine/move.js').then(m => m.enter('edge', 1000, 900)).then(() => (window.there = 1));
    });
    await p.waitForSelector('#boot button', { state: 'visible' });
    assert.deepEqual(
      await p.evaluate(() => window.seen.slice(0, 2)),
      ['loading', 'stuck'],
      'it tries again by itself first',
    );
    assert.match(await p.textContent('#boot p'), /Check your connection/);
    assert.equal(await state(p, 'm => m.G.room'), 'market');
    broken = false;
    await p.click('#boot button');
    await p.waitForFunction(() => window.there);
    assert.ok(!(await p.isVisible('#boot')));
    assert.equal(await state(p, 'm => m.G.room'), 'edge');
    assert.deepEqual(p.errors, []);
  });

  test('it says so when the game itself does not arrive', async t => {
    const s = await site(),
      p = await open(t, 'about:blank');
    await p.route('**/src/engine/draw.js', r => r.abort());
    await p.goto(s.url + 'play.html');
    await p.waitForSelector('#boot button', { state: 'visible' });
    await p.unroute('**/src/engine/draw.js');
    await p.click('#boot button');
    await ready(p);
  });

  // a file from before an update, which lacks something the new ones need
  const older = async f => (await readFile(resolve(root, f), 'utf8')).replace(/export \{ cutTo, /, 'export { ');
  test('a mixture of old and new files is put right without being asked', async t => {
    const s = await site(),
      p = await open(t, 'about:blank');
    s.keeps = true;
    const old = await older('src/engine/draw.js');
    // sent once only, so that it can't still be there when the page tries again
    Object.defineProperty(s.changed, 'src/engine/draw.js', {
      configurable: true,
      get: () => delete s.changed['src/engine/draw.js'] && old,
    });
    await p.goto(s.url + 'play.html');
    await ready(p);
    assert.equal(p.errors.length, 1, 'it was a mixture to begin with');
  });

  test('a mixture that will not go away says so, and can be tried again', async t => {
    const s = await site(),
      p = await open(t, 'about:blank');
    s.keeps = true;
    s.changed['src/engine/draw.js'] = await older('src/engine/draw.js');
    await p.goto(s.url + 'play.html');
    await p.waitForSelector('#boot button', { state: 'visible' });
    assert.equal(p.errors.length, 2, 'it tried once by itself, and only once');
    delete s.changed['src/engine/draw.js'];
    await p.click('#boot button');
    await ready(p);
  });

  test(
    'a kept copy with an old file in it is put right, but not without a connection',
    { timeout: 120000 },
    async t => {
      const s = await site(),
        p = await open(t, s.url + 'play.html?offline');
      await p.waitForFunction(() => document.documentElement.dataset.offline === 'ready', null, { timeout: 60000 });
      await p.evaluate(
        async old => {
          const c = await caches.open((await caches.keys())[0]),
            k = (await c.keys()).find(k => k.url.includes('src/engine/draw.js'));
          await c.put(k, new Response(old, { headers: { 'content-type': 'text/javascript' } }));
        },
        await older('src/engine/draw.js'),
      );
      s.down = true;
      await p.reload();
      await p.waitForSelector('#boot button', { state: 'visible' });
      assert.ok(
        await p.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())),
        'the copy is still there',
      );
      s.down = false;
      await p.click('#boot button');
      await ready(p);
    },
  );

  test('a part of the story that does not arrive can be asked for again', async t => {
    const s = await site(),
      p = await open(t, 'about:blank');
    let broken = true;
    await p.route('**/1-good-character/market.scene', r => (broken ? r.abort() : r.continue()));
    await p.goto(s.url + 'play.html');
    await p.waitForSelector('#boot button', { state: 'visible' });
    assert.ok(!(await p.isVisible('#menu')));
    broken = false;
    await p.click('#boot button');
    await ready(p);
    assert.deepEqual(p.errors, []);
  });

  test('a new version waits to be asked for, and only fetches what changed', { timeout: 120000 }, async t => {
    const s = await site(),
      p = await open(t, s.url + 'play.html?offline');
    await p.waitForFunction(() => document.documentElement.dataset.offline === 'ready', null, { timeout: 60000 });
    await p.reload();
    await ready(p);
    assert.ok(!(await p.isVisible('#update')));
    const list = await readFile(resolve(root, 'offline-files.js'), 'utf8'),
      css = (await readFile(resolve(root, 'styles/game.css'), 'utf8')) + '\n#title{--new:1}',
      print = createHash('sha256').update(css).digest('hex').slice(0, 12),
      next = f => list.replace(/("styles\/game.css": )"\w+"/, `$1"${f}"`).replace(/("version": )"\w+"/, `$1"${f}"`);
    const look = () =>
      p.evaluate(() =>
        navigator.serviceWorker
          .getRegistration()
          .then(r => r.update())
          .catch(() => {}),
      );
    // half published: the list is new but the file isn't
    s.changed['offline-files.js'] = next(print);
    s.asked.length = 0;
    await look();
    await p.waitForTimeout(1500);
    assert.ok(!(await p.isVisible('#update')), 'a half-published version is turned down');
    assert.deepEqual([...new Set(s.asked)].sort(), ['offline-files.js', 'styles/game.css', 'sw.js']);
    s.changed['styles/game.css'] = css;
    await look();
    await p.waitForSelector('#update', { state: 'visible', timeout: 15000 });
    const fresh = () => p.evaluate(() => getComputedStyle(document.querySelector('#title')).getPropertyValue('--new'));
    assert.equal(await fresh(), '');
    await p.click('#update');
    await p.waitForFunction(() => getComputedStyle(document.querySelector('#title')).getPropertyValue('--new') === '1');
    const copies = await p.evaluate(() => caches.keys());
    assert.equal(copies.length, 2, 'the last version is kept for any page still opening from it');
    assert.deepEqual(p.errors, []);
  });
});
