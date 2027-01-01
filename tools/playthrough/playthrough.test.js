/* Plays the game in a real browser. `npm test` uses the installed Chrome.
   GAME_DIR=/some/other/copy npm test   plays another copy of the game. */
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { ROUTE } from './route.js';
import { fastClock, driver } from './page.js';

const root = resolve(process.env.GAME_DIR || new URL('../..', import.meta.url).pathname),
  SAVE = 'honest-living';
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
};
let server, browser, url;

async function open(t) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } }),
    page = await context.newPage(),
    errors = [];
  t.after(() => context.close());
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('response', r => {
    if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(`${r.status()} ${r.url()}`);
  });
  await page.addInitScript(fastClock);
  const load = async () => {
    await page.goto(url);
    await page.waitForFunction(() => !document.querySelector('#menu').hidden);
    await page.evaluate(driver);
  };
  await load();
  return {
    errors,
    start: b => page.evaluate(b => play.start(b), b),
    state: () => page.evaluate(() => play.state()),
    async play(text) {
      const list = text
          .split('\n')
          .map(l => l.replace(/#.*/, '').trim())
          .filter(Boolean),
        bad = await page.evaluate(l => play.steps(l), list);
      if (bad) assert.fail([bad, ...errors].join('\n  page error: '));
    },
    // change the saved game, as if it had been left like that, and press Continue
    async resume(change) {
      await page.evaluate(
        ([k, c]) => {
          const s = JSON.parse(localStorage.getItem(k));
          s.room = c.room || s.room;
          s.inv = c.inv || s.inv;
          Object.assign(s.f, c.f);
          for (const [i, d] of c.led || []) {
            const l = s.led.find(q => q[0] === i);
            if (l) l[1] = d;
            else s.led.push([i, d]);
          }
          localStorage.setItem(k, JSON.stringify(s));
        },
        [SAVE, change],
      );
      await load();
      await page.evaluate(() => play.start('#cont'));
    },
  };
}

// each test has its own browser profile, so four can play at once
describe('playthrough', { concurrency: 4 }, () => {
  before(async () => {
    server = createServer(async (q, r) => {
      const path = resolve(
        root,
        '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'),
      );
      try {
        if (!path.startsWith(root + sep)) throw 0;
        const body = await readFile(path);
        r.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }).end(body);
      } catch {
        r.writeHead(404).end();
      }
    }).listen(0, '127.0.0.1');
    await new Promise(r => server.once('listening', r));
    url = `http://127.0.0.1:${server.address().port}/play.html`;
    browser = await chromium.launch({ channel: 'chrome' });
  });
  after(async () => {
    await browser?.close();
    server?.close();
  });

  test('new game to the credits, trying every known trap', { timeout: 600000 }, async t => {
    const g = await open(t);
    await g.start('#new');
    for (const part of Object.values(ROUTE)) await g.play(part);
    const s = await g.state();
    assert.ok(s.ended, 'the ending was reached');
    assert.ok(s.title, 'the credits lead back to the title');
    assert.deepEqual(s.unpaid, [], 'everything borrowed was returned');
    assert.deepEqual(g.errors, []);
  });

  for (const [n, name] of [
    [2, 'two'],
    [3, 'three'],
    [4, 'four'],
    [5, 'five'],
  ])
    test(`chapter ${n} can be finished from chapter select`, { timeout: 300000 }, async t => {
      const g = await open(t);
      await g.start(`[data-ch=${name}]`);
      assert.equal((await g.state()).chapter, n);
      await g.play(ROUTE[name]);
      assert.deepEqual(g.errors, []);
    });

  test('chapter 5 starts afresh when replayed without reloading', { timeout: 300000 }, async t => {
    const g = await open(t);
    await g.start('[data-ch=five]');
    await g.play(ROUTE.five);
    await g.start('[data-ch=five]');
    assert.equal((await g.state()).needle, 0, 'the gauge reads empty again');
  });

  const STUCK = {
    'a lit pole in the Cold Store': [
      'two',
      { room: 'coldstore', inv: ['form', 'scarf', 'litpole', 'line'], f: { form: 1, scarf: 1, lined: 1 } },
      'line + litpole\nrod on shole\nexpect has fish\nexpect has pole',
    ],
    'an old save at Cold Halt, which is now the Cold Store': [
      'two',
      { room: 'summit', inv: ['form', 'scarf', 'pole'], f: { form: 1, scarf: 1, glassup: 1, v_summit: 1, fed: 1 } },
      'expect room coldstore\nuse strain\nexpect room truck',
    ],
    'an old save with the red glass already in the lamp at the Edge-fall': [
      'two',
      { room: 'falls', inv: ['form', 'scarf', 'pole'], f: { form: 1, scarf: 1, seenfalls: 1, glass: 1, glassup: 1 } },
      'pole on stove\nuse fleft\nlitpole on calllamp\nexpect room coldstore',
    ],
    'a lit pole aboard ship': [
      'two',
      { room: 'ship', inv: ['litpole', 'brush'], f: { whale: 1, trust: 1, brush: 1 } },
      'brush + litpole\nexpect has longbrush',
    ],
    'the order given away too early': [
      'four',
      { inv: ['pole', 'key', 'badge', 'gran', 'maddock', 'fen', 'evidence'], led: [['gap', 1]] },
      'expect has order\nexpect owed gap',
    ],
    'the cosy put back on the bell': [
      'five',
      { room: 'belfry', inv: ['pole'], f: { holmdone: 1, muffled: 1, cosyoff: 1, cosyask: 1 }, led: [['cosy', 0]] },
      'expect has cosy\nuse hatch\nuse down\ncosy on pel\nexpect returned cosy',
    ],
    'the sluice in chapter three': [
      'three',
      {
        inv: ['pole', 'order', 'key'],
        f: { badge: 1, coat: 1, bellask: 1, form12: 1, spoonok: 1 },
        led: [
          ['coat', 0],
          ['thimble', 0],
        ],
      },
      'expect has badge\nexpect has coat\nexpect has pawn\nexpect has release\nexpect has thimble',
    ],
    'the sluice in chapter four': [
      'four',
      { inv: ['pole', 'order', 'key'], f: { hatted: 1 }, led: [['tophat', 0]] },
      'expect has gran\nexpect has maddock\nexpect has fen\nexpect has evidence\nmaddock + tophat\nexpect lacks tophat',
    ],
    'the sluice in chapter five': [
      'five',
      { inv: ['pole', 'order', 'key'], f: { starback: 1 }, led: [['asterisk', 1]] },
      'expect has quill\nexpect has hands\nexpect has tiara\nexpect has trumpet\nexpect has jailkeys\nexpect has bunbag\nexpect lacks asterisk',
    ],
  };
  for (const [what, [chapter, change, then]] of Object.entries(STUCK))
    test(`a save stuck by ${what} recovers`, { timeout: 120000 }, async t => {
      const g = await open(t);
      await g.start(`[data-ch=${chapter}]`);
      await g.resume(change);
      await g.play(then);
      assert.deepEqual(g.errors, []);
    });

  test('the picture keeps moving after continuing on the truck', { timeout: 120000 }, async t => {
    const g = await open(t);
    await g.start('[data-ch=two]');
    await g.resume({ room: 'truck', inv: ['form', 'scarf', 'pole'], f: { fed: 1 } });
    await g.play('watch 16');
    assert.deepEqual(g.errors, []);
  });
});
