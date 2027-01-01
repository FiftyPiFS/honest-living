/* The family, the Office and everyone else in chapters one to five. Mostly Cast.person with things pinned on. */
import { Cast, INK } from './cast.js';

const LK = (() => {
  const { line, oval, blob, poly } = Cast,
    B = { seed: 2.3, s: 1, scarf: 0, legs: '#4a4a5a', boot: '#3a2c30' };
  const stripes = (c, p, b, sy, w = 40) => {
    for (let y = sy + 4; y < -112; y += 22)
      line(
        c,
        [
          [-w * 0.9, y + b * 0.1],
          [w * 0.9, y + 2],
        ],
        7,
        '#d9d4c4',
      );
  };
  const arrows = c => {};
  return {
    gran: {
      ...B,
      w: 1.08,
      skirt: '#5f6478',
      coat: '#7a7f94',
      skin: '#e0a883',
      hair: '#ece8f0',
      bun: 1,
      specs: 1,
      nose: 1.6,
      lid: 0.55,
      rosy: 1,
      apron: '#e6dcc8',
      scarf: '#8a5a8c',
      brow: '#c9c4d0',
      stoop: 0.05,
      face: c => {
        for (const [x, y, r] of [
          [-52, -64, -0.5],
          [-44, -72, -0.1],
          [-34, -76, 0.3],
        ]) {
          c.save();
          c.translate(x, y);
          c.rotate(r);
          line(
            c,
            [
              [0, 0],
              [0, -26],
              [6, -30],
            ],
            5,
            '#c9973f',
          );
          c.restore();
        }
      },
    },
    maddock: {
      ...B,
      w: 1.22,
      belly: 1.25,
      coat: '#7a7f94',
      legs: '#6a6f84',
      skin: '#e0a883',
      hair: '#2c2024',
      nose: 1.8,
      lid: 1,
      tash: '#2c2024',
      hat: null,
      body: (c, p, b, sy) => {
        if (p.coat) {
          blob(
            c,
            [
              [-50, sy - 18],
              [-30, sy - 30],
              [-14, sy],
              [-20, -60 + b],
              [-26, -34],
              [-66, -34],
              [-62, sy + 40],
            ],
            '#5a4632',
          );
          blob(
            c,
            [
              [50, sy - 18],
              [32, sy - 28],
              [26, sy],
              [34, -60 + b],
              [30, -34],
              [70, -34],
              [64, sy + 40],
            ],
            '#6b553c',
          );
          for (const [x, y] of [
            [-44, -130],
            [-46, -84],
            [50, -126],
            [50, -80],
          ])
            poly(
              c,
              [
                [x - 11, y],
                [x + 11, y],
                [x + 10, y + 26],
                [x - 10, y + 26],
              ],
              '#8a7050',
              4,
            );
        } else stripes(c, p, b, sy, 48);
      },
      face: (c, p) => {
        if (p.hat) {
          poly(
            c,
            [
              [-33, -66],
              [-38, -146],
              [42, -148],
              [38, -68],
            ],
            '#241f2e',
          );
          poly(
            c,
            [
              [-34, -70],
              [-35, -88],
              [39, -90],
              [38, -72],
            ],
            '#e8c25a',
            5,
          );
          blob(
            c,
            [
              [-58, -68],
              [0, -62],
              [64, -70],
              [58, -56],
              [0, -50],
              [-52, -54],
            ],
            '#1a1622',
            7,
          );
        }
      },
    },
    fen: {
      ...B,
      w: 0.86,
      long: 1,
      coat: '#2f7a68',
      skirt: '#24594e',
      skin: '#e8b48e',
      hair: '#a8402c',
      bun: 1,
      hat: 'lady',
      hatc: '#1f5a4c',
      snoot: -0.12,
      lid: 1.05,
      trim: '#e8c25a',
      scarf: '#f2e6d6',
      nose: 1.3,
      face: c => {
        line(
          c,
          [
            [-46, -96],
            [24, -74],
          ],
          5,
          '#e8c25a',
        );
        oval(c, -48, -97, 6, 6, '#f6f0e0', 4);
      },
    },
    sallow: {
      ...B,
      do: 'plait',
      w: 1.2,
      coat: '#6a4a7c',
      skirt: '#4a3458',
      skin: '#a9714f',
      hair: '#4a4048',
      hat: 'shawl',
      hatc: '#a8442f',
      nose: 1.5,
      lid: 1.1,
      trim: '#e8c25a',
      scarf: '#d9a43f',
      face: c => {
        oval(c, -38, -8, 9, 9, '#e8c25a', 5);
        c.beginPath();
        c.arc(26, -37, 14, 0, 7);
        c.lineWidth = 6;
        c.strokeStyle = '#c9973f';
        c.stroke();
        line(
          c,
          [
            [38, -30],
            [46, 10],
          ],
          3,
          '#c9973f',
        );
      },
    },
    dennick: {
      ...B,
      w: 1.12,
      belly: 1.2,
      coat: '#5a6f7c',
      skin: '#e0a883',
      hair: '#8d8790',
      bald: 1,
      tash: '#8d8790',
      nose: 1.7,
      lid: 0.9,
      hat: 'band',
      hatc: '#8a5b3a',
      patch: '#a06a3c',
      body: (c, p, b, sy) =>
        blob(
          c,
          [
            [-14, sy + 14],
            [44, sy + 10],
            [50, -86 + b],
            [-18, -84 + b],
          ],
          '#cfd6d6',
          6,
        ),
    },
    cuthbert: {
      ...B,
      s: 1.2,
      w: 1.5,
      belly: 1.1,
      coat: '#5f5048',
      skin: '#c98b66',
      hair: '#3a2a24',
      hat: 'cap',
      hatc: '#4c4436',
      cross: 1,
      nose: 1.8,
      lid: 1,
      belt: '#3a2a22',
      patch: '#7c5470',
      grub: 1,
      fh: 0.82,
    },
    ulla: {
      ...B,
      w: 1.26,
      long: 1,
      coat: '#8a4a3a',
      skin: '#e8b48e',
      hair: '#d9b46a',
      hat: 'fur',
      hatc: '#d6c8b4',
      rosy: 1,
      scarf: '#4f7a5c',
      nose: 1.2,
      hairLong: 1,
      belt: '#3a2a22',
    },
    grice: {
      ...B,
      do: 'crop',
      w: 1.08,
      long: 1,
      coat: '#4a4f62',
      legs: '#3c3f4a',
      skin: '#8a5a40',
      hair: '#d8d2dc',
      beard: '#d8d2dc',
      hat: 'kepi',
      hatc: '#3f4456',
      belt: '#22222c',
      trim: '#d9b04a',
      lid: 0.6,
      nose: 1.4,
      body: (c, p, b) => {
        if (!p.nokeys) {
          c.beginPath();
          c.arc(34, -112 + b, 13, 0, 7);
          c.lineWidth = 5;
          c.strokeStyle = '#c9973f';
          c.stroke();
          for (const r of [-0.4, 0, 0.4])
            line(
              c,
              [
                [34 + r * 20, -100 + b],
                [34 + r * 40, -78 + b],
              ],
              5,
              '#c9973f',
            );
        }
      },
    },
    lady: {
      ...B,
      w: 1.0,
      coat: '#8a5a9c',
      skirt: '#a06ab4',
      skin: '#f0c4a0',
      hair: '#d8d2dc',
      bun: 1,
      hat: 'lady',
      hatc: '#6a4078',
      prop: 'parasol',
      parasol: '#f0dcc0',
      snoot: -0.14,
      lid: 1,
      trim: '#e8c25a',
      scarf: '#efe6d2',
      rosy: 1,
      face: (c, p) => {
        if (p.tiara) {
          c.save();
          c.translate(3, -96);
          c.scale(0.95, 0.95);
          Cast.Items.tiara(c);
          c.restore();
        }
        if (p.parrot) {
          c.save();
          c.translate(...(p.tiara ? [2, -104] : [-62, 34]));
          c.scale(0.72, 0.72);
          Cast.parrot(c, { t: p.t, mouth: p.parrot === 2 ? p.squawk : 0, blink: p.blink });
          c.restore();
        }
      },
    },
    holm: {
      ...B,
      w: 0.84,
      long: 1,
      coat: '#2c2a38',
      legs: '#22222c',
      skin: '#e9d0bc',
      hair: '#4a3f3a',
      specs: 1,
      nose: 1.4,
      lid: 0.7,
      trim: '#8f98a4',
      scarf: '#e6dcc4',
      snoot: -0.05,
      face: (c, p) => {
        if (!p.nopen) {
          line(
            c,
            [
              [-44, -34],
              [2, -66],
            ],
            4,
            '#f4f0e4',
          );
          blob(
            c,
            [
              [-46, -32],
              [-84, -30],
              [-100, -58],
              [-66, -54],
            ],
            '#a88bd0',
            5,
          );
        }
      },
    },
    pym: {
      ...B,
      do: 'plait',
      w: 0.96,
      coat: '#4a6a72',
      skirt: '#33505a',
      skin: '#c98b66',
      hair: '#6b4028',
      bun: 1,
      specs: 1,
      lid: 0.8,
      trim: '#c9973f',
      scarf: '#efe6d2',
      brow: '#4a2c1c',
    },
    vane: {
      ...B,
      w: 0.92,
      long: 1,
      coat: '#5a5488',
      skin: '#f0c4a0',
      hair: '#a8602c',
      tash: '#a8602c',
      nose: 1.6,
      snoot: -0.12,
      lid: 1,
      scarf: '#a5def2',
      face: c => {
        line(
          c,
          [
            [0, -88],
            [0, -120],
          ],
          5,
          '#c9973f',
        );
        poly(
          c,
          [
            [-22, -122],
            [10, -122],
            [10, -130],
            [26, -118],
            [10, -106],
            [10, -114],
            [-22, -114],
          ],
          '#e8c25a',
          5,
        );
      },
    },
    hobday: {
      ...B,
      w: 0.86,
      s: 1.06,
      long: 1,
      coat: '#2b2a36',
      legs: '#3c3b4a',
      boot: '#17151e',
      skin: '#ecc9a8',
      hair: '#b9b4bd',
      bald: 1,
      brow: '#8d8790',
      nose: 1.8,
      lid: 1,
      snoot: -0.1,
      prop: 'salver',
      // a stiff white front and a bow tie
      body: (c, p, bob, sy) => {
        blob(
          c,
          [
            [2, sy - 24],
            [32, sy - 21],
            [29, sy + 26],
            [19, sy + 56],
            [7, sy + 26],
          ],
          '#f4f0e6',
          5,
        );
        for (const y of [4, 22]) oval(c, 19, sy + y, 2.6, 2.6, '#c9973f', 2);
        for (const s of [-1, 1])
          poly(
            c,
            [
              [18, sy - 17],
              [18 + s * 17, sy - 26],
              [18 + s * 17, sy - 8],
            ],
            '#17151e',
            3,
          );
      },
      // what hair he has left, combed
      face: c => {
        blob(
          c,
          [
            [-40, -22],
            [-46, -48],
            [-36, -64],
            [-28, -50],
            [-29, -26],
          ],
          '#b9b4bd',
          5,
        );
        for (const x of [-22, -8, 6])
          line(
            c,
            [
              [x - 14, -72],
              [x, -83],
              [x + 18, -80],
            ],
            3.5,
            '#8d8790',
          );
      },
    },
    mossop: {
      ...B,
      w: 1.26,
      long: 1,
      belly: 1.2,
      coat: '#3f6a52',
      legs: '#2c4438',
      skin: '#e0a883',
      hair: '#8d8790',
      hat: 'top',
      hatc: '#2c4a3a',
      scarf: '#e8c25a',
      tash: '#d8d2dc',
      nose: 1.7,
      lid: 1.2,
      trim: '#e8c25a',
      belt: '#c9973f',
    },
    harbin: {
      ...B,
      w: 1,
      long: 1,
      coat: '#54608c',
      skin: '#c39a7c',
      hair: '#8d8790',
      nose: 1.4,
      lid: 0.8,
      rag: 1,
      patch: '#8c7f4a',
      bare: 1,
      trim: '#c9973f',
    },
    nobby: {
      ...B,
      w: 0.9,
      long: 1,
      coat: '#655a44',
      skin: '#a9714f',
      hair: '#8d8790',
      beard: '#8d8790',
      hat: 'cap',
      hatc: '#4c5a56',
      rag: 1,
      patch: '#a06a3c',
      nose: 1.7,
      lid: 0.9,
      stoop: 0.12,
      grub: 1,
    },
  };
})();
for (const k in LK) Cast[k] = (c, p) => Cast.person(c, { ...p, L: p.bare ? { ...LK[k], hat: null } : LK[k] });
(() => {
  const { line, oval, blob, poly } = Cast,
    I = Cast.Items;
  Cast.parrot = (c, p) => {
    const t = p.t,
      b = Math.sin(t * 3) * 2,
      m = p.mouth;
    line(
      c,
      [
        [-8, -6],
        [-8, 0],
      ],
      5,
    );
    line(
      c,
      [
        [8, -6],
        [8, 0],
      ],
      5,
    );
    blob(
      c,
      [
        [-14, -20],
        [-34, 26],
        [-20, 34],
        [2, -10],
      ],
      '#2f6fb0',
      6,
    );
    blob(
      c,
      [
        [-22, -10],
        [-26, -50 + b],
        [0, -72 + b],
        [24, -52 + b],
        [22, -12],
        [0, -2],
      ],
      '#d9433a',
      7,
    );
    blob(
      c,
      [
        [-22, -44 + b],
        [-4, -50 + b],
        [0, -16],
        [-18, -8],
      ],
      '#e8b83a',
      5,
    );
    oval(c, 6, -74 + b, 23, 22, '#d9433a', 7);
    oval(c, 14, -78 + b, 8, 8, '#fff6e2', 4);
    oval(c, 16, -78 + b, 3.4, p.blink ? 0.6 : 3.4, INK, 0);
    blob(
      c,
      [
        [24, -84 + b],
        [44, -76 + b],
        [38, -58 + b - m * 4],
        [24, -66 + b],
      ],
      '#3a3444',
      5,
    );
    if (m > 0.2)
      blob(
        c,
        [
          [24, -64 + b],
          [34, -56 + b + m * 6],
          [22, -56 + b],
        ],
        '#3a3444',
        4,
      );
    blob(
      c,
      [
        [0, -94 + b],
        [-12, -114 + b],
        [4, -108 + b],
        [10, -118 + b],
        [14, -94 + b],
      ],
      '#e8b83a',
      5,
    );
  };
  Cast.dorothy = (c, p) => {
    const br = Math.sin(p.t * 1.1) * 5,
      up = p.up ? 1 : 0,
      eat = p.eat ? Math.sin(p.t * 5) : 0;
    c.save();
    if (up) c.translate(0, -44 + (p.walk ? Math.sin(p.phase * 2) * 4 : 0));
    if (up)
      for (const [x, k] of [
        [-150, 0],
        [-96, 1.6],
        [96, 0.8],
        [146, 2.4],
      ]) {
        const s = p.walk ? Math.sin(p.phase + k) * 18 : 0;
        line(
          c,
          [
            [x, -30],
            [x + s, 44],
          ],
          40,
        );
        line(
          c,
          [
            [x, -30],
            [x + s, 40],
          ],
          28,
          '#5f4a38',
        );
      }
    blob(
      c,
      [
        [-210, 0],
        [-222, -80],
        [-170, -170 - br],
        [-40, -196 - br],
        [90, -176 - br],
        [176, -120],
        [190, 0],
      ],
      '#8a6a4c',
      10,
    );
    for (let i = 0; i < 13; i++) {
      const x = -200 + i * 30;
      line(
        c,
        [
          [x, -96 - 50 * Math.sin(i * 0.26 + 0.3)],
          [x - 8, -20],
          [x + 6, 8 + (i % 3) * 5],
        ],
        8,
        i % 2 ? '#6e523a' : '#a08262',
      );
    }
    c.translate(p.eat ? 214 : 196, p.eat ? -58 + Math.sin(p.t * 2.5) * 5 : up ? -96 : -44);
    c.rotate(p.eat ? 0.5 + eat * 0.035 : up ? 0.05 : 0.22 + Math.sin(p.t * 1.1) * 0.03);
    blob(
      c,
      [
        [-66, -40],
        [-30, -78],
        [30, -70],
        [72, -26],
        [84, 18],
        [52, 44],
        [-14, 40],
        [-60, 14],
      ],
      '#9a7a58',
      9,
    );
    blob(
      c,
      [
        [44, -14],
        [88, 0],
        [92, 30],
        [58, 46],
        [34, 26],
      ],
      '#d6b896',
      7,
    );
    oval(c, 66, 10, 5, 7, INK, 0);
    oval(c, 82, 14, 4, 6, INK, 0);
    blob(
      c,
      [
        [-40, -60],
        [-74, -112],
        [-40, -136],
        [-52, -104],
        [-14, -72],
      ],
      '#efe0c4',
      8,
    );
    blob(
      c,
      [
        [8, -72],
        [10, -124],
        [48, -138],
        [30, -108],
        [40, -66],
      ],
      '#efe0c4',
      8,
    );
    if (up) {
      oval(c, 14, -24, 10, 11, '#fff6e2', 5);
      oval(c, 17, -22, 5, 5, INK, 0);
    } else
      line(
        c,
        [
          [2, -20],
          [14, -14],
          [27, -20],
        ],
        6,
      );
    blob(
      c,
      [
        [-58, -62],
        [-10, -92],
        [40, -70],
        [34, -34],
        [14, -46],
        [-4, -30],
        [-22, -44],
        [-44, -26],
      ],
      '#6e523a',
      7,
    );
    if (!up)
      for (let i = 0; i < 3; i++) {
        const k = (p.t * 0.4 + i / 3) % 1;
        c.globalAlpha = 0.4 * (1 - k);
        oval(c, 100 + k * 60, 20 - k * 50, 8 + k * 16, 8 + k * 14, '#eef4ff', 0);
      }
    c.globalAlpha = 1;
    c.restore();
  };
  // ---- things
  const note = (col, mark, seal) => c => {
    c.rotate(-0.08);
    poly(
      c,
      [
        [-26, -34],
        [26, -34],
        [26, 34],
        [-26, 34],
      ],
      col,
      7,
    );
    for (let i = 0; i < 4; i++)
      line(
        c,
        [
          [-17, -22 + i * 11],
          [15 - i * 4, -22 + i * 11],
        ],
        4,
        '#8d7f8a',
      );
    if (seal) oval(c, 13, 22, 10, 10, seal, 5);
    if (mark) {
      c.fillStyle = '#7c2b34';
      c.font = '700 24px "Chelsea Market",serif';
      c.textAlign = 'center';
      c.fillText(mark, 0, 14);
    }
  };
  I.slip = note('#efe0b8', '?');
  I.signedslip = note('#efe0b8', '', '#4f7a5c');
  I.release = note('#dfe6ea', 'XII');
  I.signedrelease = note('#dfe6ea', '', '#c9523f');
  I.ticket = note('#d9b8a0', '9411');
  I.pawn = note('#c9a0b0', 'O');
  I.docket = note('#cfe0c8', '!');
  I.stamped = note('#cfe0c8', '', '#54608c');
  I.vaultslip = note('#e8d0f0', '', '#e8b84a');
  I.wick = c => {
    for (let i = 0; i < 4; i++) {
      oval(c, 0, -14 + i * 10, 24 - i * 2, 8, '#e6dcc8', 5);
    }
    line(
      c,
      [
        [18, -16],
        [34, -34],
      ],
      6,
      '#e6dcc8',
    );
  };
  I.line = c => {
    oval(c, 0, 0, 28, 28, '#8c5a34', 7);
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(0, 0, 10 + i * 4.4, 0, 7);
      c.lineWidth = 2.6;
      c.strokeStyle = '#efe6cc';
      c.stroke();
    }
    line(
      c,
      [
        [24, 10],
        [36, 30],
        [28, 36],
      ],
      4,
      '#c3cdd8',
    );
  };
  I.rod = c => {
    line(
      c,
      [
        [-34, 34],
        [30, -34],
      ],
      13,
    );
    line(
      c,
      [
        [-34, 34],
        [30, -34],
      ],
      6,
      '#a87a4c',
    );
    line(
      c,
      [
        [30, -34],
        [34, 10],
        [26, 18],
      ],
      3,
      '#efe6cc',
    );
  };
  I.fish = c => {
    blob(
      c,
      [
        [-34, 0],
        [-10, -18],
        [20, -12],
        [32, 0],
        [20, 12],
        [-10, 18],
      ],
      '#8fb4cc',
      7,
    );
    poly(
      c,
      [
        [-30, 0],
        [-46, -16],
        [-46, 16],
      ],
      '#6f98b4',
      6,
    );
    oval(c, 18, -4, 5, 5, '#fff', 3);
    oval(c, 19, -4, 2, 2, INK, 0);
    line(
      c,
      [
        [-14, -8],
        [6, -10],
      ],
      3,
      '#e6fbff',
    );
  };
  I.beater = c => {
    line(
      c,
      [
        [-28, 30],
        [12, -12],
      ],
      13,
    );
    line(
      c,
      [
        [-28, 30],
        [12, -12],
      ],
      6,
      '#a87a4c',
    );
    oval(c, 18, -18, 18, 18, '#d8c9a0', 7);
  };
  I.icesaw = c => {
    c.rotate(-0.5);
    poly(
      c,
      [
        [-40, -8],
        [22, -14],
        [22, 12],
        [-36, 6],
      ],
      '#c3cdd8',
      6,
    );
    for (let i = 0; i < 6; i++)
      line(
        c,
        [
          [-30 + i * 9, 8],
          [-26 + i * 9, 14],
        ],
        4,
      );
    poly(
      c,
      [
        [20, -16],
        [42, -14],
        [42, 14],
        [20, 14],
      ],
      '#8c5a34',
      6,
    );
  };
  I.hay = c => {
    blob(
      c,
      [
        [-32, 20],
        [-26, -14],
        [0, -26],
        [28, -14],
        [34, 20],
      ],
      '#d9b85a',
      7,
    );
    for (let i = 0; i < 9; i++)
      line(
        c,
        [
          [-26 + i * 6, 18],
          [-30 + i * 8, -14 - (i % 3) * 6],
        ],
        3,
        '#a8842f',
      );
  };
  I.badge = c => {
    oval(c, 0, 0, 30, 30, '#e8b84a', 7);
    oval(c, 0, 0, 21, 21, '#c9973f', 4);
    poly(
      c,
      [
        [-7, 12],
        [-10, -6],
        [10, -6],
        [7, 12],
      ],
      '#fff0b8',
      4,
    );
    line(
      c,
      [
        [0, -8],
        [0, -16],
      ],
      4,
    );
  };
  I.trambell = c => {
    blob(
      c,
      [
        [-28, 18],
        [-20, -14],
        [0, -26],
        [20, -14],
        [28, 18],
      ],
      '#d9a43f',
      7,
    );
    oval(c, 0, 24, 7, 7, '#8a5f22', 5);
    line(
      c,
      [
        [0, -26],
        [0, -38],
      ],
      7,
    );
  };
  I.coat = c => {
    blob(
      c,
      [
        [-14, -34],
        [14, -34],
        [34, -10],
        [26, 36],
        [-26, 36],
        [-34, -10],
      ],
      '#6b553c',
      7,
    );
    line(
      c,
      [
        [0, -30],
        [0, 34],
      ],
      4,
    );
    for (const x of [-15, 15])
      for (const y of [-6, 14])
        poly(
          c,
          [
            [x - 8, y],
            [x + 8, y],
            [x + 7, y + 13],
            [x - 7, y + 13],
          ],
          '#8a7050',
          4,
        );
  };
  I.spoon = c => {
    c.rotate(0.6);
    line(
      c,
      [
        [0, 38],
        [0, -8],
      ],
      13,
    );
    line(
      c,
      [
        [0, 38],
        [0, -8],
      ],
      6,
      '#dfe6ee',
    );
    oval(c, 0, -22, 13, 17, '#dfe6ee', 6);
  };
  I.thimble = c => {
    blob(
      c,
      [
        [-22, 24],
        [-15, -20],
        [0, -28],
        [15, -20],
        [22, 24],
      ],
      '#c3cdd8',
      7,
    );
    line(
      c,
      [
        [-22, 20],
        [22, 20],
      ],
      6,
      '#8f98a4',
    );
    for (let i = 0; i < 6; i++) oval(c, -8 + (i % 3) * 8, -10 + ((i / 3) | 0) * 11, 2, 2, INK, 0);
  };
  I.parrot = c => {
    c.translate(0, 34);
    c.scale(0.72, 0.72);
    Cast.parrot(c, { t: 0, mouth: 0 });
  };
  I.tophat = c => {
    poly(
      c,
      [
        [-20, 14],
        [-24, -32],
        [24, -32],
        [20, 14],
      ],
      '#241f2e',
      7,
    );
    poly(
      c,
      [
        [-21, 8],
        [-22, -4],
        [22, -4],
        [21, 8],
      ],
      '#e8c25a',
      4,
    );
    blob(
      c,
      [
        [-38, 12],
        [0, 20],
        [38, 12],
        [30, 26],
        [-30, 26],
      ],
      '#1a1622',
      7,
    );
  };
  I.guardkey = c => {
    c.rotate(0.5);
    oval(c, 0, -22, 14, 14, '#8f98a4', 7);
    oval(c, 0, -22, 6, 6, INK, 0);
    line(
      c,
      [
        [0, -8],
        [0, 34],
      ],
      13,
    );
    line(
      c,
      [
        [0, -8],
        [0, 34],
      ],
      6,
      '#8f98a4',
    );
    line(
      c,
      [
        [2, 26],
        [16, 26],
      ],
      9,
      '#8f98a4',
    );
    line(
      c,
      [
        [2, 14],
        [13, 14],
      ],
      9,
      '#8f98a4',
    );
  };
  I.quill = c => {
    c.rotate(0.5);
    blob(
      c,
      [
        [0, 34],
        [-14, 4],
        [-10, -34],
        [8, -40],
        [14, -6],
      ],
      '#a88bd0',
      6,
    );
    line(
      c,
      [
        [0, 40],
        [0, -30],
      ],
      3.5,
      '#f4f0e4',
    );
  };
  I.hands = c => {
    for (const [r, l] of [
      [-0.35, 40],
      [0.5, 26],
    ]) {
      c.save();
      c.translate(0, 28);
      c.rotate(r);
      line(
        c,
        [
          [0, 0],
          [0, -l],
        ],
        14,
      );
      poly(
        c,
        [
          [-9, -l],
          [0, -l - 20],
          [9, -l],
        ],
        '#3c3a46',
        6,
      );
      line(
        c,
        [
          [0, 0],
          [0, -l],
        ],
        7,
        '#3c3a46',
      );
      c.restore();
    }
    oval(c, 0, 28, 8, 8, '#8f98a4', 5);
  };
  I.trumpet = c => {
    c.rotate(-0.4);
    poly(
      c,
      [
        [-34, -6],
        [24, -26],
        [28, 28],
        [-34, 8],
      ],
      '#c9973f',
      7,
    );
    oval(c, 26, 1, 8, 27, '#8a5f22', 6);
  };
  I.tiara = c => {
    blob(
      c,
      [
        [-34, 20],
        [-34, -2],
        [-20, 6],
        [-12, -18],
        [0, 0],
        [12, -18],
        [20, 6],
        [34, -2],
        [34, 20],
      ],
      '#e8c25a',
      7,
    );
    for (const [x, y, q] of [
      [-12, -18, '#7fd8ff'],
      [12, -18, '#7fd8ff'],
      [0, 8, '#e8506a'],
    ])
      oval(c, x, y, 6, 6, q, 4);
  };
  I.jailkeys = c => {
    c.beginPath();
    c.arc(0, -14, 17, 0, 7);
    c.lineWidth = 13;
    c.strokeStyle = INK;
    c.stroke();
    c.lineWidth = 6;
    c.strokeStyle = '#c9973f';
    c.stroke();
    for (const r of [-0.5, 0, 0.5]) {
      c.save();
      c.rotate(r);
      line(
        c,
        [
          [0, 6],
          [0, 36],
        ],
        10,
      );
      line(
        c,
        [
          [0, 6],
          [0, 36],
        ],
        5,
        '#c9973f',
      );
      line(
        c,
        [
          [0, 32],
          [8, 32],
        ],
        6,
        '#c9973f',
      );
      c.restore();
    }
  };
  I.asterisk = c => {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      line(
        c,
        [
          [0, -28],
          [0, 28],
        ],
        19,
      );
      c.restore();
    }
    for (let i = 0; i < 3; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      line(
        c,
        [
          [0, -28],
          [0, 28],
        ],
        10,
        '#ecd9a8',
      );
      c.restore();
    }
  };
  I.bunbag = c => {
    blob(
      c,
      [
        [-30, 32],
        [-34, -6],
        [-18, -18],
        [18, -18],
        [34, -6],
        [30, 32],
      ],
      '#c9b184',
      7,
    );
    for (const x of [-14, 2, 16]) oval(c, x, -20, 13, 10, '#d99a4e', 6);
  };
  I.cosy = c => {
    blob(
      c,
      [
        [-36, 32],
        [-34, -10],
        [-14, -30],
        [14, -30],
        [34, -10],
        [36, 32],
      ],
      '#c23a30',
      7,
    );
    for (const y of [-8, 8, 22])
      line(
        c,
        [
          [-33, y],
          [33, y],
        ],
        7,
        y === 8 ? '#e0a726' : '#4f7796',
      );
    oval(c, 0, -34, 10, 10, '#e0a726', 6);
  };
  I.order2 = I.order;
  const crew =
    (k, dy = 0, extra) =>
    c => {
      oval(c, 0, 0, 40, 40, '#4d3059', 5);
      c.save();
      c.beginPath();
      c.arc(0, 0, 38, 0, 7);
      c.clip();
      c.translate(-2, 236 + dy);
      c.scale(0.86, 0.86);
      Cast.person(c, { t: 0, mouth: 0, L: { ...LK[k], prop: null }, ...extra });
      c.restore();
    };
  I.gran = crew('gran');
  I.maddock = crew('maddock', 0, { coat: 1 });
  I.fen = crew('fen', 6);
  I.evidence = c => {
    oval(c, 0, 0, 40, 40, '#4d3059', 5);
    c.save();
    c.beginPath();
    c.arc(0, 0, 38, 0, 7);
    c.clip();
    c.translate(-38, 34);
    c.scale(0.8, 0.8);
    Cast.cat(c, { t: 0, has: '', walk: 0, mouth: 0 });
    c.restore();
  };
})();

export { LK };
