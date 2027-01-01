/* Paints the past Astronomers Royal who hang in the High Observatory, with the game's own people: node tools/backgrounds/portraits.mjs
   It makes portraits.png beside this file, six across and two down, and rooms.py hangs it up. Run it again after changing how people are drawn. */
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url);
const server = createServer(async (q, r) => {
  const f = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1);
  if (!f) return r.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html>');
  try {
    const body = await readFile(new URL(f, root));
    r.writeHead(200, { 'content-type': 'text/javascript' }).end(body);
  } catch {
    r.writeHead(404).end();
  }
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await chromium.launch({ channel: 'chrome' }),
  page = await browser.newPage();
page.on('pageerror', e => {
  throw e;
});
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const data = await page.evaluate(async () => {
  const { Cast, INK } = await import('/src/art/cast.js');
  await import('/src/art/crowd.js');
  const { line, oval, blob, poly } = Cast,
    GOLD = '#e8c25a',
    star = (c, x, y, r, col = GOLD) =>
      poly(
        c,
        Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5 - Math.PI / 2,
            q = i % 2 ? r * 0.45 : r;
          return [x + Math.cos(a) * q, y + Math.sin(a) * q];
        }),
        col,
        2,
      ),
    glass = (c, x, r = 14) => {
      oval(c, x, -38, r, r, 'rgba(190,225,255,.3)', 0);
      c.beginPath();
      c.arc(x, -38, r, 0, 7);
      c.lineWidth = 5;
      c.strokeStyle = GOLD;
      c.stroke();
    };
  const B = { seed: 1.3, legs: '#333', boot: '#222', long: 1, lid: 0.8, nose: 1.3 };
  // some of them loved their comforts, and some of them forgot to have any
  const SITTERS = [
    // slept until noon, and discovered a planet by leaning back
    {
      back: '#5b4a2c',
      L: {
        w: 1.2,
        coat: '#7a3550',
        skin: '#f0c4a0',
        hair: '#d8d2dc',
        rosy: 1,
        lid: 1.5,
        scarf: '#f4ead2',
        tash: '#d8d2dc',
        face: c => {
          blob(
            c,
            [
              [-44, -62],
              [-30, -98],
              [4, -112],
              [-34, -126],
              [-72, -92],
              [-78, -50],
              [-62, -48],
              [-58, -74],
            ],
            '#5f86b8',
            6,
          );
          line(
            c,
            [
              [-42, -62],
              [0, -80],
              [38, -70],
            ],
            13,
            '#f4ead2',
          );
          oval(c, -70, -42, 11, 11, '#f4ead2', 5);
        },
      },
    },
    // wrote four hundred books, all of them about Tuesday
    {
      back: '#2c3f4a',
      flip: 1,
      L: {
        w: 0.84,
        coat: '#3a3a52',
        skin: '#6a4430',
        hair: '#2a1c18',
        do: 'coils',
        scarf: '#efe6d2',
        face: c => {
          glass(c, 1);
          glass(c, 27, 13);
          for (const [x, y, r] of [
            [-46, -66, -0.7],
            [-38, -74, -0.2],
          ]) {
            c.save();
            c.translate(x, y);
            c.rotate(r);
            line(
              c,
              [
                [0, 0],
                [0, -34],
              ],
              5,
              '#e0a726',
            );
            c.restore();
          }
        },
      },
    },
    // the hat like a chimney
    {
      back: '#4a2f2a',
      L: {
        w: 1.3,
        belly: 1.2,
        coat: '#2f4a46',
        skin: '#e0a883',
        hair: '#6b4028',
        hat: 'top',
        hatc: '#241f2e',
        tash: '#6b4028',
        nose: 1.8,
        scarf: '#efe6d2',
        trim: GOLD,
        snoot: -0.1,
      },
    },
    // had not been downstairs since he was forty
    {
      back: '#33324e',
      flip: 1,
      L: {
        w: 0.94,
        coat: '#5a3a7a',
        skin: '#b57a54',
        hair: '#ece8f0',
        beard: '#ece8f0',
        hat: 'turban',
        hatc: '#efe6d2',
        lid: 1.1,
        nose: 1.6,
        trim: GOLD,
      },
    },
    // in a hat with the sky on it
    {
      back: '#2f4436',
      L: {
        w: 1,
        coat: '#2b4a7c',
        skin: '#c98b66',
        hair: '#a8602c',
        beard: '#a8602c',
        scarf: GOLD,
        face: c => {
          blob(
            c,
            [
              [-48, -64],
              [-26, -96],
              [-2, -136],
              [22, -98],
              [46, -66],
              [0, -74],
            ],
            '#26366e',
            6,
          );
          star(c, -12, -88, 9);
          star(c, 14, -84, 7);
          star(c, -1, -110, 6);
        },
      },
    },
    // liked dinners
    {
      back: '#5a3038',
      flip: 1,
      L: {
        w: 1.34,
        belly: 1.25,
        coat: '#8a5a2a',
        skin: '#e9b08c',
        hair: '#8d8790',
        rosy: 1,
        lid: 1.2,
        hat: 'lady',
        hatc: '#7a4a7c',
        bun: 1,
        scarf: '#f4ead2',
        trim: GOLD,
        snoot: -0.1,
      },
    },
    // forgot dinners
    {
      back: '#3b3a30',
      L: {
        w: 0.74,
        coat: '#4c5a56',
        skin: '#e6bc8a',
        hair: '#1c181f',
        lid: 0,
        nose: 1.5,
        face: c => {
          for (const [x, y, u, v] of [
            [-38, -70, -62, -92],
            [-22, -84, -34, -116],
            [0, -88, 2, -122],
            [20, -84, 38, -112],
          ])
            line(
              c,
              [
                [x, y],
                [(x + u) / 2 + 5, (y + v) / 2],
                [u, v],
              ],
              9,
              '#1c181f',
            );
          glass(c, 1, 16);
          glass(c, 28, 15);
        },
      },
    },
    // Sir Peregrine Ould, who put in the heating
    {
      back: '#27405a',
      flip: 1,
      L: {
        w: 1.2,
        coat: '#7c2b34',
        skin: '#f0c4a0',
        hair: '#d8d2dc',
        hat: 'fur',
        hatc: '#6b4a38',
        rosy: 1,
        tash: '#d8d2dc',
        nose: 1.7,
        scarf: '#d8c9a8',
      },
    },
    // never once looked away from the eyepiece, not even for this
    {
      back: '#4a3a52',
      L: {
        w: 0.92,
        coat: '#3f6a52',
        skin: '#6a4430',
        hair: '#1f1718',
        do: 'braids',
        trim: GOLD,
        scarf: '#c8433a',
        face: c => {
          line(
            c,
            [
              [26, -38],
              [72, -62],
            ],
            24,
          );
          line(
            c,
            [
              [26, -38],
              [72, -62],
            ],
            15,
            '#c9973f',
          );
          oval(c, 74, -63, 7, 12, '#e8c25a', 5);
        },
      },
    },
    {
      back: '#3a4a3c',
      L: {
        w: 1.04,
        coat: '#a04a5c',
        skin: '#a9714f',
        hair: '#8d8790',
        hat: 'veil',
        hatc: '#c9973f',
        lid: 1.1,
        scarf: '#efe6d2',
        rosy: 1,
      },
    },
    {
      back: '#4c3a28',
      flip: 1,
      L: {
        w: 1,
        coat: '#3b2f4e',
        skin: '#e6bc8a',
        hair: '#262028',
        do: 'topknot',
        hatc: '#3a2c30',
        tash: '#262028',
        specs: 1,
        scarf: GOLD,
      },
    },
  ];
  const W = 300,
    H = 410,
    cv = Object.assign(document.createElement('canvas'), { width: W * 6, height: H * 2 }),
    c = cv.getContext('2d');
  let n = 7;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  SITTERS.forEach(({ back, L, flip }, i) => {
    c.save();
    c.translate((i % 6) * W, Math.floor(i / 6) * H);
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    c.fillStyle = back;
    c.fillRect(0, 0, W, H);
    // brushed in by somebody in a hurry to get to the face
    for (let k = 0; k < 90; k++) {
      const x = rnd() * W,
        y = rnd() * H,
        a = rnd() * 0.8 - 1.2;
      c.strokeStyle = rnd() < 0.5 ? 'rgba(255,226,170,.07)' : 'rgba(10,6,16,.10)';
      c.lineWidth = 14 + rnd() * 20;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 70, y + Math.sin(a) * 70);
      c.stroke();
    }
    const glow = c.createRadialGradient(W / 2, H * 0.42, 30, W / 2, H * 0.42, 230);
    glow.addColorStop(0, 'rgba(255,220,160,.34)');
    glow.addColorStop(1, 'rgba(0,0,0,.34)');
    c.fillStyle = glow;
    c.fillRect(0, 0, W, H);
    c.translate(W / 2, H);
    c.scale(flip ? -1.75 : 1.75, 1.75);
    c.translate(-4, 136);
    Cast.person(c, { t: 0, mouth: 0, L: { ...B, ...L } });
    c.restore();
  });
  return cv.toDataURL('image/png');
});
await writeFile(new URL('portraits.png', import.meta.url), Buffer.from(data.split(',')[1], 'base64'));
await browser.close();
server.close();
