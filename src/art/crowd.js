/* Everybody else in Solgram. One puppet, many coats: Cast.person(c, pose) with pose.L = who they are.
   Same rules as Tobin's rig: faces right, near arm on the near side, elbows fold behind, heel lands first. */
import { Cast, INK, STRIDE } from './cast.js';

(() => {
  const { line, oval, blob, poly } = Cast;
  const solve = (sx, sy, hx, hy, U, F, side = 1) => {
    let dx = hx - sx,
      dy = hy - sy,
      d = Math.hypot(dx, dy) || 1;
    const m = Math.min(d, U + F - 2);
    dx /= d;
    dy /= d;
    const k = (U * U - F * F + m * m) / (2 * m),
      h = side * Math.sqrt(Math.max(0, U * U - k * k));
    return [sx + dx * k - dy * h, sy + dy * k + dx * h, sx + dx * m, sy + dy * m];
  };
  const shade = (hex, k) =>
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  const foot = (q, S) => {
    const u = (((q / (2 * Math.PI)) % 1) + 1) % 1;
    if (u < 0.6) {
      const t = u / 0.6,
        r = t < 0.16 ? -0.38 * (1 - t / 0.16) : t > 0.66 ? (0.62 * (t - 0.66)) / 0.34 : 0;
      return [S - 2 * S * t, r > 0 ? -Math.sin(r) * 36 : Math.sin(r) * 20, r];
    }
    const t = (u - 0.6) / 0.4,
      e = t * t * (3 - 2 * t),
      r = 0.62 - e;
    return [-S + 2 * S * e, -Math.sin(Math.PI * t) * 17 - (1 - e) * 21 - e * 7.4, r];
  };

  /* How people wear their hair, for anybody whose `do` says so. `behind` goes on before the face, and `crown` after it.
     Whatever a hat would cover is left out when there is one. */
  const cloud = (c, puffs, col) => {
    for (const [x, y, r] of puffs) oval(c, x, y, r, r, col, 11);
    for (const [x, y, r] of puffs) oval(c, x, y, r, r, col, 0);
  };
  const cap = (c, col) =>
    blob(
      c,
      [
        [-40, -32],
        [-45, -62],
        [-30, -84],
        [4, -90],
        [34, -79],
        [37, -64],
        [6, -73],
        [-20, -66],
        [-30, -36],
      ],
      col,
      6,
    );
  const fringe = (c, col) =>
    blob(
      c,
      [
        [-41, -14],
        [-47, -62],
        [-30, -86],
        [6, -92],
        [36, -80],
        [40, -58],
        [6, -61],
        [-16, -58],
        [-27, -16],
      ],
      col,
      6,
    );
  const HAIR = {
    coils: {
      behind: (c, L) =>
        cloud(
          c,
          L.hat
            ? [
                [-40, -48, 13],
                [-42, -30, 12],
                [-34, -14, 10],
              ]
            : [
                [-44, -28, 17],
                [-50, -54, 20],
                [-40, -82, 21],
                [-16, -100, 21],
                [12, -102, 19],
                [32, -88, 16],
                [-10, -76, 26],
              ],
          L.hair,
        ),
      crown: cap,
    },
    crop: { behind: () => {}, crown: cap },
    puffs: {
      behind: (c, L) => {
        cloud(
          c,
          L.hat
            ? [[-46, -30, 16]]
            : [
                [-42, -88, 21],
                [26, -98, 17],
              ],
          L.hair,
        );
      },
      crown: cap,
    },
    braids: {
      behind: (c, L) => {
        for (const [x, y] of [
          [-52, 8],
          [-43, 20],
          [-33, 26],
          [-23, 24],
        ]) {
          const at = [
            [-26, -62],
            [x + 2, -28],
            [x, y],
          ];
          line(c, at, 13);
          line(c, at, 7.5, L.hair);
          oval(c, x, y, 5, 5, '#e0b04a', 3);
        }
      },
      crown: cap,
    },
    plait: {
      behind: (c, L) => {
        for (let i = 5; i >= 0; i--) oval(c, -42 - Math.sin(i * 0.6) * 7, -44 + i * 15, 12 - i, 11, L.hair, 5);
        oval(c, -43, 40, 6, 6, L.scarf || '#b6362f', 4);
      },
    },
    straight: {
      behind: (c, L) =>
        blob(
          c,
          [
            [-30, -72],
            [-50, -56],
            [-56, -10],
            [-54, 30],
            [-22, 30],
            [-18, -20],
          ],
          L.hair,
          6,
        ),
      crown: fringe,
    },
    bob: {
      behind: (c, L) =>
        blob(
          c,
          [
            [-30, -74],
            [-52, -54],
            [-54, -2],
            [-40, 6],
            [-18, 2],
            [-20, -30],
          ],
          L.hair,
          6,
        ),
      crown: fringe,
    },
    topknot: {
      behind: (c, L) => {
        if (L.hat) return oval(c, -44, -40, 13, 12, L.hair, 6);
        oval(c, -14, -103, 16, 15, L.hair, 6);
        line(
          c,
          [
            [-24, -91],
            [-4, -93],
          ],
          6,
          L.scarf || '#b6362f',
        );
      },
      crown: cap,
    },
  };

  Cast.person = (c, p) => {
    if (p.laugh)
      p = { ...p, shut: 1, mouth: 0.55 + 0.45 * Math.abs(Math.sin(p.t * 9)), tilt: -0.16 + Math.sin(p.t * 4.5) * 0.06 };
    const L = p.L,
      w = p.walk,
      ph = p.phase || 0,
      sk = L.skirt,
      W = L.w || 1,
      hop = p.hop ? -Math.abs(Math.sin(p.t * 7 + (L.seed || 0))) * 20 : 0;
    const bob =
        (w
          ? 3 - Math.abs(Math.sin(ph)) * 8
          : p.laugh
            ? Math.sin(p.t * 18) * 3
            : Math.sin(p.t * 1.9 + (L.seed || 0)) * 1.5) + hop,
      sw = w ? Math.cos(ph) : 0,
      sy = -206 + bob,
      near = L.coat,
      far = shade(L.coat, 0.74),
      dark = shade(L.coat, 0.62),
      skin = L.skin,
      skinD = shade(skin, 0.86);
    c.save();
    if (w) c.rotate(L.stoop || 0.04);
    else if (L.stoop) c.rotate(L.stoop * 0.7);
    const leg = (s, col) => {
      const [fx, fy, r] = w ? foot(ph + (s > 0 ? 0 : Math.PI), sk ? 34 : STRIDE) : [s * -13, 0, 0],
        hy = -104 + bob;
      if (!sk) {
        const K = [
          [s * -7, hy],
          [(s * -7 + fx) / 2 + (w ? 15 : 2), (hy + fy) / 2 - 8],
          [fx - 3, fy - 24],
        ];
        line(c, K, 29);
        line(c, K, 21, col);
      }
      c.save();
      c.translate(fx, fy + hop);
      c.rotate(r);
      blob(
        c,
        [
          [-20, -34],
          [6, -35],
          [12, -19],
          [33, -16],
          [40, -4],
          [30, 1],
          [-18, 1],
          [-23, -12],
        ],
        L.bare ? (s > 0 ? shade(L.skin, 0.82) : shade(L.skin, 0.6)) : s > 0 ? L.boot : shade(L.boot, 0.66),
      );
      c.restore();
    };
    const arm = (sx, hx, hy, col, skn, side, k = 1) => {
      const [ex, ey, x, y] = solve(sx, sy, hx, hy, 47 * k, 43 * k, side),
        a = Math.atan2(y - ey, x - ex),
        cx = Math.cos(a),
        cy = Math.sin(a);
      oval(c, x + cx * 6, y + cy * 6, 11, 10, skn, 5);
      for (const [k, q] of [
        [33, INK],
        [25, col],
      ]) {
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(ex, ey);
        c.lineTo(x - cx * 4, y - cy * 4);
        c.lineJoin = c.lineCap = 'round';
        c.lineWidth = k;
        c.strokeStyle = q;
        c.stroke();
      }
      return [x + cx * 6, y + cy * 6];
    };
    const swing = (sx, q) =>
        L.hollow
          ? [sx, sx + 46 + Math.sin(ph + sx) * 5, sy + 74]
          : [sx, sx + Math.sin(q) * 86 + 3, sy + Math.cos(q) * 86 - Math.max(0, q) * 12],
      nx = -22 * W,
      fx = 25 * W,
      pr = L.prop,
      up = p.cheer ? 1 : 0,
      cl = p.climb ? Math.sin(ph) * 26 : 0;
    leg(-1, shade(L.legs, 0.74));
    // far arm: joins in only when there is something to hold
    if (p.pat) arm(fx, 10, sy - 122 - Math.abs(Math.sin(p.t * 5)) * 12, far, skinD, 1, 1.5);
    else if (up) arm(fx, fx + 40, sy - 78 + Math.sin(p.t * 9 + 1) * 8, far, skinD);
    else if (p.climb) arm(fx, fx + 40, sy - 30 - cl * 0.8, far, skinD);
    else if (pr === 'paper') arm(fx, 74, -190 + bob, far, skinD);
    else if (pr === 'crate') arm(fx, 74, -138 + bob, far, skinD);
    else if (pr === 'salver') arm(fx, 84, -150 + bob, far, skinD);
    else if (pr === 'tray') arm(fx, 62, -304 + bob, far, skinD);
    else if (pr === 'goose') {
      arm(fx, 58, -132 + bob, far, skinD);
    } else arm(...swing(fx, w ? sw * 0.5 : 0.14), far, skinD);
    leg(1, L.legs);
    // coat or skirts
    const hem = sk ? -26 : L.long ? -58 : -92,
      bw = 42 * W,
      sway = sw * 7;
    if (sk) {
      const s = [
        [-bw * 0.8, -146 + bob],
        [bw * 0.8, -146 + bob],
        [bw * 1.32 + sway, hem - 24],
        [bw * 1.2 + sway, hem],
        [0, hem + 7],
        [-bw * 1.25 + sway * 0.6, hem],
        [-bw * 1.36 + sway * 0.6, hem - 24],
      ];
      blob(c, s, sk);
      c.save();
      c.beginPath();
      c.rect(-140, -200, 140 - bw * 0.42, 240);
      c.clip();
      blob(
        c,
        s.map(([x, y]) => [x * 0.985, y]),
        shade(sk, 0.74),
        0,
      );
      c.restore();
      line(
        c,
        [
          [bw * 0.2, -130 + bob],
          [bw * 0.5 + sway, hem - 8],
        ],
        3,
        shade(sk, 0.62),
      );
      if (L.apron)
        blob(
          c,
          [
            [2, -146 + bob],
            [bw * 0.86, -146 + bob],
            [bw * 1.05 + sway, hem - 26],
            [bw * 0.3 + sway, hem - 20],
          ],
          L.apron,
          5,
        );
    }
    const T = [
      [-bw * 0.8, sy - 18],
      [0, sy - 30],
      [bw * 0.82, sy - 18],
      [bw * 1.02, sy + 46],
      [bw * (L.belly || 1.04), -132 + bob],
      [bw * 1.02 + sway * 0.5, (sk ? -128 : hem) + bob * 0.5],
      [0, (sk ? -122 : hem + 5) + bob * 0.5],
      [-bw * 1.02 + sway * 0.3, (sk ? -128 : hem) + bob * 0.5],
      [-bw * 1.04, sy + 46],
    ];
    blob(c, T, near);
    c.save();
    c.beginPath();
    c.rect(-160, -320, 160 - bw * 0.42, 330);
    c.clip();
    blob(
      c,
      T.map(([x, y]) => [x * 0.98, y]),
      dark,
      0,
    );
    c.restore();
    line(
      c,
      [
        [bw * 0.3, sy - 22],
        [bw * 0.42, sy + 40],
        [bw * 0.34, (sk ? -128 : hem) + bob * 0.5],
      ],
      4,
    );
    if (L.trim) {
      for (let i = 0; i < 3; i++) oval(c, bw * 0.56, sy + 14 + i * 26, 4.5, 4.5, L.trim, 3);
    }
    if (L.belt) {
      line(
        c,
        [
          [-bw, -130 + bob],
          [0, -122 + bob],
          [bw, -130 + bob],
        ],
        12,
      );
      line(
        c,
        [
          [-bw, -130 + bob],
          [0, -122 + bob],
          [bw, -130 + bob],
        ],
        6,
        L.belt,
      );
    }
    if (L.rag) {
      const hy = sk ? hem - 6 : hem - 4 + bob * 0.5,
        ww = bw * (sk ? 1.2 : 1.0),
        n = 5;
      for (let i = 0; i < n; i++) {
        const x = -ww + ((i + 0.5) * 2 * ww) / n + sway * 0.5,
          d = 9 + ((i * 7 + ((L.seed * 5) | 0)) % 13);
        poly(
          c,
          [
            [x - (ww / n) * 0.8, hy - 5],
            [x + (ww / n) * 0.8, hy - 5],
            [x + 3, hy + d],
          ],
          i ? sk || near : sk ? shade(sk, 0.74) : dark,
          5,
        );
      }
    }
    if (L.grub) {
      const y0 = sk ? hem : hem;
      c.save();
      c.globalAlpha = 0.4;
      oval(c, bw * 0.35 + sway * 0.4, y0 - 12 + bob * 0.5, bw * 0.58, 12, '#2a2018', 0);
      oval(c, -bw * 0.45 + sway * 0.3, y0 - 20 + bob * 0.5, bw * 0.42, 17, '#2a2018', 0);
      oval(c, bw * ((L.seed % 1) - 0.3), sy + 52, 15, 20, '#2f2519', 0);
      oval(c, bw * 0.5, sy + 8 + L.seed * 3, 9, 13, '#2f2519', 0);
      c.restore();
    }
    if (L.patch) {
      const q = (L.seed % 3) | 0;
      poly(
        c,
        [
          [bw * 0.5, -168 + bob],
          [bw * 0.92, -172 + bob],
          [bw * 0.9, -146 + bob],
          [bw * 0.52, -143 + bob],
        ],
        L.patch,
        4,
      );
      if (q)
        poly(
          c,
          [
            [-bw * 0.3, sy + 14],
            [bw * 0.1, sy + 10],
            [bw * 0.12, sy + 34],
            [-bw * 0.28, sy + 38],
          ],
          shade(L.patch, 0.8),
          4,
        );
      if (sk)
        poly(
          c,
          [
            [-4 + sway * 0.6, -78],
            [24 + sway * 0.6, -80],
            [27 + sway * 0.7, -52],
            [-2 + sway * 0.7, -50],
          ],
          shade(L.patch, 0.9),
          4,
        );
    }
    if (L.mask) {
      line(
        c,
        [
          [bw * 0.5, -126 + bob],
          [bw * 0.56 + sway * 0.3, -112 + bob],
        ],
        4,
      );
      oval(c, bw * 0.58 + sway * 0.4, -94 + bob, 14, 18, '#efe9dc', 5);
      oval(c, bw * 0.46 + sway * 0.4, -98 + bob, 3, 2.4, INK, 0);
      oval(c, bw * 0.74 + sway * 0.4, -98 + bob, 3, 2.4, INK, 0);
    }
    if (L.scarf)
      blob(
        c,
        [
          [-30 * W, sy - 28],
          [0, sy - 34],
          [32 * W, sy - 26],
          [30 * W, sy - 8],
          [0, sy],
          [-30 * W, sy - 8],
        ],
        L.scarf,
        6,
      );
    // the little one on the shoulders
    if (pr === 'child') {
      c.save();
      c.translate(-6, -318 + bob);
      line(
        c,
        [
          [-10, 20],
          [22, 40],
          [26, 78],
        ],
        17,
      );
      line(
        c,
        [
          [-10, 20],
          [22, 40],
          [26, 78],
        ],
        10,
        '#46566a',
      );
      blob(
        c,
        [
          [-22, -34],
          [18, -34],
          [24, 26],
          [-26, 26],
        ],
        L.kid,
        7,
      );
      for (const s of [0, 1]) {
        const y = -64 + Math.sin(p.t * 8 + s * 2) * 9;
        line(
          c,
          [
            [s ? 14 : -14, -26],
            [s ? 40 : -34, y],
          ],
          18,
        );
        line(
          c,
          [
            [s ? 14 : -14, -26],
            [s ? 40 : -34, y],
          ],
          10,
          L.kid,
        );
        oval(c, s ? 42 : -36, y - 6, 8, 8, skin, 4);
      }
      oval(c, 2, -58, 25, 25, skin, 7);
      blob(
        c,
        [
          [-26, -62],
          [-18, -88],
          [8, -92],
          [28, -72],
          [10, -74],
          [-12, -68],
        ],
        L.hair,
        6,
      );
      oval(c, 4, -58, 3.5, 4.5, INK, 0);
      oval(c, 18, -58, 3.5, 4.5, INK, 0);
      oval(c, 12, -46, 6, 5, '#5b1424', 3);
      c.restore();
    }
    // head
    c.save();
    c.translate(3, sy - 32);
    c.rotate(
      (L.snoot || 0) + (p.tilt || 0) + (w ? Math.sin(ph * 2) * 0.015 : Math.sin(p.t * 0.9 + (L.seed || 0)) * 0.02),
    );
    const fh = L.fh || 1;
    if (L.bun) oval(c, -40, -58, 17, 16, L.hair, 6);
    if (L.hairLong)
      blob(
        c,
        [
          [-44, -60],
          [-52, -16],
          [-40, 12],
          [-18, 6],
          [-26, -40],
        ],
        L.hair,
        6,
      );
    const hairdo = HAIR[L.do];
    hairdo?.behind(c, L);
    oval(c, -35, -30, 9, 12, skinD, 5);
    const H = [
      [-34, -70 * fh],
      [2, -80 * fh],
      [36, -68 * fh],
      [43, -36],
      [36, -4],
      [14, 9],
      [-16, 6],
      [-35, -14],
      [-39, -42],
    ];
    blob(c, H, skin);
    c.save();
    c.beginPath();
    c.rect(-70, -110, 48, 140);
    c.clip();
    blob(
      c,
      H.map(([x, y]) => [x * 0.97, y * 0.97]),
      skinD,
      0,
    );
    c.restore();
    if (L.rosy) {
      oval(c, 28, -17, 11, 7, 'rgba(214,70,60,.38)', 0);
    }
    if (L.grub) {
      c.save();
      c.globalAlpha = 0.3;
      const g = L.seed % 1;
      oval(c, 30 - g * 10, -14 - g * 6, 11, 7, '#2a1c14', 0);
      oval(c, -14 + g * 12, -58 + g * 10, 13, 6, '#2a1c14', 0);
      oval(c, 8, 3, 12, 5, '#2a1c14', 0);
      c.restore();
    }
    if (L.hollow) {
      for (const [x, l] of [
        [-34, 6],
        [-28, 14],
        [-21, 2],
      ])
        line(
          c,
          [
            [x + 14, -78],
            [x - 6, -56],
            [x - 10, -20],
            [x - 4, l],
          ],
          4.5,
          L.hair,
        );
      line(
        c,
        [
          [-14, -80],
          [4, -84],
          [18, -80],
        ],
        4,
        L.hair,
      );
      oval(c, 1, -36, 13, 14, 'rgba(38,26,40,.62)', 0);
      oval(c, 27, -36, 12, 13, 'rgba(38,26,40,.62)', 0);
      blob(
        c,
        [
          [20, -20],
          [33, -18],
          [30, -4],
          [22, -6],
        ],
        'rgba(38,26,40,.30)',
        0,
      );
    }
    if (hairdo?.crown) hairdo.crown(c, L.hair);
    else if (L.hair && !L.bald)
      blob(
        c,
        [
          [-40, -34],
          [-46, -62],
          [-30, -84],
          [6, -90],
          [34, -78],
          [24, -66],
          [-6, -68],
          [-22, -54],
          [-28, -36],
        ],
        L.hair,
        6,
      );
    const lk = p.side ? -1 : 1,
      eyes = (x, r) => {
        if (L.hollow) return oval(c, x, -36, r * 0.62, r * 0.5, '#d9d6cf', 2.5);
        if (p.blink || p.shut)
          return line(
            c,
            [
              [x - r, -38],
              [x, -35],
              [x + r, -38],
            ],
            4,
          );
        oval(c, x, -38, r, r * 1.12, '#fff6e2', 4.5);
        oval(c, x + lk * r * 0.42, -37 + (p.side ? 2 : 0), r * 0.44, r * 0.48, INK, 0);
        if (L.lid !== 0) {
          c.save();
          c.beginPath();
          c.rect(x - r - 3, -38 - r * 1.3, r * 2 + 6, r * (L.lid || 0.8));
          c.clip();
          oval(c, x, -38, r, r * 1.12, skinD, 4.5);
          c.restore();
          line(
            c,
            [
              [x - r, -38 - r * 1.3 + r * (L.lid || 0.8)],
              [x + r, -38 - r * 1.3 + r * (L.lid || 0.8)],
            ],
            4,
          );
        }
      };
    eyes(1, 9);
    eyes(26, 8.5);
    if (L.specs)
      for (const x of [1, 26]) {
        c.beginPath();
        c.arc(x, -37, 12, 0, 7);
        c.lineWidth = 4;
        c.strokeStyle = '#c9973f';
        c.stroke();
      }
    const an = L.cross ? 5 : -1,
      bc = L.brow || L.hair || '#4a3428';
    line(
      c,
      [
        [-11, -54 - an * 0.6],
        [1, -56],
        [11, -53 + an],
      ],
      5.5,
      bc,
    );
    line(
      c,
      [
        [17, -53 + an],
        [26, -56],
        [36, -54 - an * 0.6],
      ],
      5.5,
      bc,
    );
    const N = L.nose || 1;
    blob(
      c,
      [
        [11, -33],
        [13 + 13 * N, -22],
        [12 + 12 * N, -13],
        [6, -14],
      ],
      shade(skin, 0.93),
      4.5,
    );
    if (L.beard)
      blob(
        c,
        [
          [-34, -22],
          [-34, 12],
          [-8, 34],
          [24, 30],
          [40, 2],
          [38, -14],
          [22, -8],
          [4, -12],
          [-14, -10],
        ],
        L.beard,
        6,
      );
    if (L.tash)
      blob(
        c,
        [
          [-6, -8],
          [12, -14],
          [30, -12],
          [40, -2],
          [24, -3],
          [12, -5],
          [0, 1],
        ],
        L.tash,
        4,
      );
    const m = p.mouth || 0;
    if (p.tongue) {
      oval(c, 14, -1, 9, 7, '#5b1424', 4);
      blob(
        c,
        [
          [8, 0],
          [22, 0],
          [24, 16],
          [14, 20],
          [7, 12],
        ],
        '#e06a6a',
        4,
      );
    } else if (m > 0.15 || up) oval(c, 13, -1 + (up ? 5 : m * 3), 9, up ? 8 : 3 + m * 8, '#5b1424', 4.5);
    else
      line(
        c,
        L.cross
          ? [
              [3, 1],
              [13, -3],
              [25, 1],
            ]
          : [
              [3, -1],
              [13, 1],
              [25, -2],
            ],
        4.5,
      );
    const h = L.hat,
      hc = L.hatc,
      hd = hc && shade(hc, 0.75);
    if (h === 'cap') {
      blob(
        c,
        [
          [-46, -62],
          [-42, -92],
          [-4, -104],
          [36, -94],
          [46, -68],
          [16, -64],
          [-18, -62],
        ],
        hc,
      );
      blob(
        c,
        [
          [10, -72],
          [42, -76],
          [66, -62],
          [60, -55],
          [34, -60],
          [10, -60],
        ],
        hd,
        6,
      );
    }
    if (h === 'bowler') {
      blob(
        c,
        [
          [-36, -68],
          [-36, -104],
          [2, -120],
          [40, -104],
          [40, -68],
        ],
        hc,
      );
      blob(
        c,
        [
          [-58, -72],
          [-34, -66],
          [4, -64],
          [42, -66],
          [66, -74],
          [56, -58],
          [4, -54],
          [-48, -58],
        ],
        hd,
        7,
      );
    }
    if (h === 'top') {
      poly(
        c,
        [
          [-33, -66],
          [-38, -140],
          [42, -142],
          [38, -68],
        ],
        hc,
      );
      poly(
        c,
        [
          [-34, -70],
          [-35, -86],
          [39, -88],
          [38, -72],
        ],
        L.scarf || '#b6362f',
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
        hd,
        7,
      );
    }
    if (h === 'shawl')
      blob(
        c,
        [
          [-48, 2],
          [-56, -50],
          [-34, -92],
          [6, -102],
          [42, -86],
          [46, -66],
          [16, -76],
          [-16, -68],
          [-28, -40],
          [-24, -4],
        ],
        hc,
      );
    if (h === 'turban') {
      blob(
        c,
        [
          [-46, -48],
          [-54, -78],
          [-36, -106],
          [2, -116],
          [38, -102],
          [48, -76],
          [40, -62],
          [0, -72],
        ],
        hc,
      );
      for (const q of [
        [
          [-45, -56],
          [-10, -84],
          [42, -84],
        ],
        [
          [-50, -76],
          [-14, -102],
          [26, -104],
        ],
      ])
        line(c, q, 4, hd);
      if (L.trim) oval(c, 24, -84, 6, 7, L.trim, 4);
    }
    if (h === 'wrap') {
      oval(c, -24, -108, 20, 17, hc, 7);
      oval(c, 2, -114, 17, 15, hd, 7);
      blob(
        c,
        [
          [-44, -46],
          [-50, -76],
          [-30, -100],
          [6, -104],
          [38, -90],
          [43, -66],
          [4, -75],
          [-26, -62],
        ],
        hc,
      );
      line(
        c,
        [
          [-42, -62],
          [-4, -88],
          [38, -80],
        ],
        4,
        L.trim || hd,
      );
    }
    if (h === 'veil') {
      c.beginPath();
      for (const [i, q] of [
        [
          [-46, 24],
          [-56, -40],
          [-42, -86],
          [2, -102],
          [42, -84],
          [50, -40],
          [40, 6],
          [26, 30],
        ],
        [
          [-27, -28],
          [-25, -62],
          [0, -77],
          [36, -71],
          [47, -40],
          [40, -2],
          [18, 15],
          [-13, 8],
        ],
      ].entries()) {
        const n = q.length,
          mid = k => [(q[k % n][0] + q[(k + 1) % n][0]) / 2, (q[k % n][1] + q[(k + 1) % n][1]) / 2];
        c.moveTo(...mid(n - 1));
        for (let k = 0; k < n; k++) c.quadraticCurveTo(...q[k], ...mid(k));
        c.closePath();
        if (i) break;
      }
      c.lineWidth = 7;
      c.lineJoin = 'round';
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = hc;
      c.fill('evenodd');
      line(
        c,
        [
          [-40, 14],
          [-8, 20],
          [24, 12],
        ],
        4,
        hd,
      );
    }
    if (h === 'fur') {
      blob(
        c,
        [
          [-50, -56],
          [-48, -94],
          [4, -112],
          [50, -92],
          [50, -58],
          [0, -66],
        ],
        hc,
      );
      for (const x of [-34, -12, 10, 32])
        line(
          c,
          [
            [x, -88],
            [x + 5, -76],
          ],
          4,
          hd,
        );
      blob(
        c,
        [
          [-48, -58],
          [-28, -62],
          [-26, -12],
          [-46, -16],
        ],
        hc,
        6,
      );
    }
    if (h === 'kepi') {
      poly(
        c,
        [
          [-38, -62],
          [-34, -108],
          [36, -110],
          [42, -68],
        ],
        hc,
        7,
      );
      line(
        c,
        [
          [-37, -72],
          [41, -77],
        ],
        6,
        '#c9a24a',
      );
      oval(c, 22, -92, 8, 8, '#d9b04a', 4);
      blob(
        c,
        [
          [16, -74],
          [44, -76],
          [66, -62],
          [58, -56],
          [34, -62],
          [12, -62],
        ],
        '#22222c',
        6,
      );
    }
    if (h === 'lady') {
      blob(
        c,
        [
          [-52, -66],
          [-20, -78],
          [30, -82],
          [66, -74],
          [60, -62],
          [4, -58],
          [-46, -56],
        ],
        hc,
      );
      blob(
        c,
        [
          [-28, -74],
          [-20, -100],
          [16, -106],
          [34, -80],
        ],
        hd,
        6,
      );
      blob(
        c,
        [
          [-22, -88],
          [-52, -124],
          [-28, -138],
          [-4, -104],
        ],
        '#f2e6d6',
        6,
      );
    }
    if (h === 'band') {
      poly(
        c,
        [
          [-40, -58],
          [40, -66],
          [40, -80],
          [-40, -72],
        ],
        hc,
        5,
      );
      poly(
        c,
        [
          [-40, -64],
          [-62, -50],
          [-58, -74],
        ],
        hc,
        5,
      );
    }
    if (h === 'sou') {
      blob(
        c,
        [
          [-40, -60],
          [-34, -96],
          [4, -106],
          [38, -92],
          [44, -64],
          [0, -70],
        ],
        hc,
      );
      blob(
        c,
        [
          [-62, -48],
          [-44, -70],
          [0, -74],
          [46, -70],
          [60, -58],
          [0, -62],
          [-40, -56],
        ],
        hd,
        7,
      );
    }
    L.face?.(c, p);
    c.restore();
    L.body?.(c, p, bob, sy);
    // near arm and whatever it is carrying
    const hang = (x, y) => {
      if (pr === 'basket') {
        c.beginPath();
        c.arc(x, y + 24, 24, Math.PI, 0);
        c.lineWidth = 9;
        c.strokeStyle = INK;
        c.stroke();
        c.lineWidth = 4;
        c.strokeStyle = '#b0803f';
        c.stroke();
        blob(
          c,
          [
            [x - 32, y + 22],
            [x + 32, y + 22],
            [x + 25, y + 56],
            [x - 25, y + 56],
          ],
          '#b0803f',
          7,
        );
        line(
          c,
          [
            [x - 27, y + 36],
            [x + 27, y + 36],
          ],
          3,
          '#7a5528',
        );
        if (L.fish)
          for (const [q, r] of [
            [-15, -0.5],
            [3, 0.1],
            [18, 0.5],
          ]) {
            c.save();
            c.translate(x + q, y + 18);
            c.rotate(r);
            blob(
              c,
              [
                [-9, 14],
                [-11, -8],
                [0, -22],
                [11, -8],
                [9, 14],
              ],
              q === 3 ? '#8fa9be' : '#a9bfd0',
              4.5,
            );
            oval(c, 2, -10, 2.6, 2.6, INK, 0);
            c.restore();
          }
        else {
          oval(c, x - 12, y + 18, 11, 9, L.load || '#7f9f4a', 5);
          oval(c, x + 10, y + 17, 12, 10, L.load2 || '#c8433a', 5);
        }
      }
      if (pr === 'bucket') {
        line(
          c,
          [
            [x - 18, y + 28],
            [x, y],
            [x + 18, y + 28],
          ],
          4,
        );
        poly(
          c,
          [
            [x - 23, y + 26],
            [x + 23, y + 26],
            [x + 17, y + 62],
            [x - 17, y + 62],
          ],
          '#7d8792',
          7,
        );
        oval(c, x, y + 26, 22, 6, '#a5def2', 5);
      }
      if (pr === 'case') {
        poly(
          c,
          [
            [x - 32, y + 9],
            [x + 32, y + 9],
            [x + 32, y + 52],
            [x - 32, y + 52],
          ],
          '#6b3b2a',
          7,
        );
        line(
          c,
          [
            [x - 32, y + 24],
            [x + 32, y + 24],
          ],
          4,
          '#c9973f',
        );
      }
      if (pr === 'lantern') {
        poly(
          c,
          [
            [x - 11, y + 14],
            [x + 11, y + 14],
            [x + 14, y + 42],
            [x - 14, y + 42],
          ],
          '#ffcf6a',
          7,
        );
        line(
          c,
          [
            [x, y],
            [x, y + 14],
          ],
          5,
        );
      }
    };
    if (p.laugh) arm(nx, 12, sy + 62, near, skin);
    else if (up) arm(nx, nx - 38, sy - 78 + Math.sin(p.t * 9) * 8, near, skin, -1);
    else if (p.climb) arm(nx, nx + 76, sy - 26 + cl * 0.8, near, skin);
    else if (p.clutch) arm(nx, 22 * W, sy + 48, near, skin);
    else if (pr === 'sack') {
      const [x, y] = arm(nx, -30, sy - 52, near, skin, -1);
      blob(
        c,
        [
          [x - 98, y - 26],
          [x - 60, y - 62],
          [x - 8, y - 50],
          [x + 6, y - 12],
          [x - 24, y + 18],
          [x - 84, y + 22],
        ],
        L.sackc || '#c9b184',
        7,
      );
      line(
        c,
        [
          [x - 74, y - 34],
          [x - 60, y - 6],
        ],
        3,
        '#94804f',
      );
      line(
        c,
        [
          [x - 44, y - 40],
          [x - 36, y - 12],
        ],
        3,
        '#94804f',
      );
      oval(c, x, y, 11, 10, skin, 5);
    } else if (pr === 'ladder') {
      const [x, y] = arm(nx, 24, sy + 8, near, skin);
      for (const o of [-13, 13]) {
        line(
          c,
          [
            [-196, y + o * 0.7 - 6],
            [214, y + o * 0.7 - 12],
          ],
          14,
        );
        line(
          c,
          [
            [-196, y + o * 0.7 - 6],
            [214, y + o * 0.7 - 12],
          ],
          7,
          '#a87a4c',
        );
      }
      for (let i = -180; i < 210; i += 36) {
        line(
          c,
          [
            [i, y - 17],
            [i, y + 1],
          ],
          6,
          '#8c5a34',
        );
      }
      oval(c, x, y + 3, 11, 10, skin, 5);
    } else if (pr === 'pipe') {
      const [x, y] = arm(nx, 24, sy + 8, near, skin);
      line(
        c,
        [
          [-206, y - 12],
          [206, y - 18],
        ],
        25,
      );
      line(
        c,
        [
          [-206, y - 12],
          [206, y - 18],
        ],
        15,
        '#7f8f8c',
      );
      line(
        c,
        [
          [-200, y - 16],
          [200, y - 22],
        ],
        3,
        '#b6c6c0',
      );
      for (const q of [-206, 200])
        line(
          c,
          [
            [q, y - 30],
            [q, y + 2],
          ],
          14,
          '#5f6f6c',
        );
      oval(c, x, y + 1, 11, 10, skin, 5);
    } else if (pr === 'cudgel') {
      const [x, y] = arm(nx, 14, sy - 10, near, skin);
      blob(
        c,
        [
          [x + 6, y + 8],
          [x + 9, y - 3],
          [x - 62, y - 52],
          [x - 92, y - 58],
          [x - 96, y - 36],
          [x - 70, y - 24],
        ],
        '#7a4c2c',
        7,
      );
      oval(c, x - 80, y - 46, 3.5, 3.5, '#c3cdd8', 3);
      oval(c, x - 64, y - 36, 3.5, 3.5, '#c3cdd8', 3);
      oval(c, x, y, 11, 10, skin, 5);
    } else if (pr === 'wares') {
      const [x, y] = arm(nx, 46, sy + 26, near, skin);
      for (const i of [0, 1, 2]) {
        const q = x + 2 + i * 17,
          h = 30 + ((i * 13) % 22) + (w ? Math.sin(ph + i) * 3 : 0);
        line(
          c,
          [
            [x + 2 + i * 5, y + 6],
            [q, y + h],
          ],
          3,
          '#e8c25a',
        );
        oval(c, q, y + h + 9, 10, 10, '#d9a43f', 4.5);
        oval(c, q, y + h + 9, 5, 5, '#fff6e2', 0);
      }
      oval(c, x, y, 11, 10, skin, 5);
    } else if (pr === 'parasol') {
      const [x, y] = arm(nx, 58, sy + 14, near, skin);
      line(
        c,
        [
          [x - 1, y + 20],
          [x + 4, -372 + bob],
        ],
        9,
      );
      line(
        c,
        [
          [x - 1, y + 20],
          [x + 4, -372 + bob],
        ],
        4,
        '#e8d8b0',
      );
      const u = x + 2,
        v = -372 + bob;
      blob(
        c,
        [
          [u - 104, v + 28],
          [u - 70, v - 22],
          [u, v - 48],
          [u + 70, v - 24],
          [u + 104, v + 24],
          [u + 70, v + 14],
          [u + 36, v + 26],
          [u, v + 14],
          [u - 36, v + 28],
          [u - 70, v + 16],
        ],
        L.parasol,
        7,
      );
      for (const q of [-40, 0, 40])
        line(
          c,
          [
            [u, v - 44],
            [u + q, v + 14],
          ],
          3,
          shade(L.parasol, 0.7),
        );
      oval(c, x, y, 10, 9, skin, 5);
    } else if (pr === 'tray') {
      arm(nx, -58, -304 + bob, near, skin, -1);
      blob(
        c,
        [
          [-66, -322 + bob],
          [72, -322 + bob],
          [64, -304 + bob],
          [-58, -304 + bob],
        ],
        '#8f98a4',
        7,
      );
      for (const x of [-42, -14, 14, 42])
        blob(
          c,
          [
            [x - 15, -322 + bob],
            [x - 12, -340 + bob],
            [x + 12, -340 + bob],
            [x + 15, -322 + bob],
          ],
          '#d99a4e',
          6,
        );
    } else if (pr === 'salver') {
      // dinner under a silver lid, which rattles when he talks about it
      const y = -158 + bob,
        r = p.calm ? 0 : p.mouth * Math.sin(p.t * 34) * 3;
      c.save();
      c.translate(70, y - 8);
      c.rotate(r * 0.02);
      oval(c, 0, -46 - Math.abs(r), 6, 6, '#e4e9f0', 5);
      c.beginPath();
      c.ellipse(0, -Math.abs(r), 38, 40, 0, Math.PI, 0);
      c.closePath();
      c.lineWidth = 7;
      c.strokeStyle = INK;
      c.stroke();
      c.fillStyle = '#b4bdca';
      c.fill();
      c.beginPath();
      c.ellipse(4, -3 - Math.abs(r), 27, 29, 0, Math.PI * 1.1, Math.PI * 1.45);
      c.lineWidth = 6;
      c.strokeStyle = '#f2f5fa';
      c.stroke();
      c.restore();
      blob(
        c,
        [
          [18, y - 8],
          [122, y - 8],
          [112, y + 3],
          [28, y + 3],
        ],
        '#cdd4de',
        6,
      );
      arm(nx, 34, y + 8, near, skin, -1);
    } else if (pr === 'paper') {
      poly(
        c,
        [
          [34, -262 + bob],
          [92, -270 + bob],
          [94, -176 + bob],
          [36, -168 + bob],
        ],
        '#efe6cc',
        7,
      );
      line(
        c,
        [
          [44, -248 + bob],
          [84, -253 + bob],
        ],
        8,
        '#4a3a4a',
      );
      for (let i = 0; i < 5; i++)
        line(
          c,
          [
            [45, -232 + i * 12 + bob],
            [84, -237 + i * 12 + bob],
          ],
          3,
          '#9a8f94',
        );
      arm(nx, 34, -186 + bob, near, skin);
    } else if (pr === 'crate') {
      poly(
        c,
        [
          [36, -178 + bob],
          [100, -178 + bob],
          [100, -122 + bob],
          [36, -122 + bob],
        ],
        '#9a6a3a',
        7,
      );
      line(
        c,
        [
          [38, -160 + bob],
          [98, -160 + bob],
        ],
        4,
      );
      line(
        c,
        [
          [38, -141 + bob],
          [98, -141 + bob],
        ],
        4,
      );
      arm(nx, 40, -128 + bob, near, skin);
    } else if (pr === 'stick') {
      const s = w ? Math.sin(ph + 2) * 22 : 0,
        [x, y] = arm(nx, 46 + s * 0.4, -124 + bob, near, skin);
      line(
        c,
        [
          [x - 6, y - 6],
          [x + 6, y - 9],
          [x + s, 0],
        ],
        13,
      );
      line(
        c,
        [
          [x - 6, y - 6],
          [x + 6, y - 9],
          [x + s, 0],
        ],
        6,
        '#7a4c2c',
      );
      oval(c, x, y, 10, 9, skin, 5);
    } else if (pr === 'saw') {
      const [x, y] = arm(nx, 12, sy - 14, near, skin);
      poly(
        c,
        [
          [x - 6, y - 8],
          [x - 120, y - 66],
          [x - 132, y - 44],
          [x - 10, y + 10],
        ],
        '#c3cdd8',
        6,
      );
      for (let i = 0; i < 6; i++)
        line(
          c,
          [
            [x - 28 - i * 17, y + 2 - i * 9],
            [x - 34 - i * 17, y + 8 - i * 9],
          ],
          4,
        );
    } else
      hang(
        ...arm(
          ...swing(nx, (w ? -sw : 0.1) * (pr && pr !== 'child' && pr !== 'goose' ? 0.2 : L.fast ? 0.8 : 0.56)),
          near,
          skin,
        ),
      );
    c.restore();
  };

  // somebody under a blanket, against a wall, not well
  Cast.huddle = (c, p) => {
    const v = p.v || 0,
      sh = Math.sin(p.t * 31) * (Math.sin(p.t * 0.9 + v) > 0.1 ? 1.5 : 0.3),
      br = Math.sin(p.t * 1.3 + v) * 1.6,
      B = v ? '#5f5a48' : '#6a5560',
      D = shade(B, 0.7),
      sk = v ? '#c39a7c' : '#d3b8a2';
    c.save();
    c.translate(sh, 0);
    blob(
      c,
      [
        [-66, 0],
        [-70, -52],
        [-50, -112 + br],
        [-18, -140 + br],
        [18, -130 + br],
        [48, -92],
        [78, -70],
        [84, -22],
        [76, 0],
      ],
      B,
    );
    c.save();
    c.beginPath();
    c.rect(-90, -160, 56, 170);
    c.clip();
    blob(
      c,
      [
        [-66, 0],
        [-70, -52],
        [-50, -112 + br],
        [-18, -140 + br],
        [18, -130 + br],
        [48, -92],
        [78, -70],
        [84, -22],
        [76, 0],
      ],
      D,
      0,
    );
    c.restore();
    line(
      c,
      [
        [20, -82],
        [44, -44],
        [40, -6],
      ],
      4,
      D,
    );
    line(
      c,
      [
        [-24, -70],
        [-14, -30],
        [-22, -4],
      ],
      4,
      D,
    );
    poly(
      c,
      [
        [-44, -46],
        [-22, -50],
        [-20, -26],
        [-42, -22],
      ],
      v ? '#7a5a44' : '#4f5a5c',
      4,
    );
    oval(c, 12, -98 + br, 27, 29, '#241a24', 6);
    oval(c, 16, -95 + br, 20, 23, sk, 0);
    blob(
      c,
      [
        [-6, -112 + br],
        [8, -122 + br],
        [30, -114 + br],
        [22, -102 + br],
        [6, -104 + br],
      ],
      v ? '#8d8790' : '#6b4028',
      0,
    );
    for (const x of [11, 25]) {
      oval(c, x, -94 + br, 6, 6, 'rgba(60,34,52,.5)', 0);
      line(
        c,
        p.look && !v
          ? [
              [x - 4, -94 + br],
              [x + 4, -94 + br],
            ]
          : [
              [x - 4, -95 + br],
              [x, -92 + br],
              [x + 4, -95 + br],
            ],
        3.4,
      );
    }
    line(
      c,
      [
        [14, -81 + br],
        [20, -82 + br],
        [25, -80 + br],
      ],
      3,
    );
    for (const [x, y] of [
      [50, -50],
      [60, -44],
    ])
      oval(c, x + sh * 1.5, y, 9, 8, sk, 5);
    for (const x of [58, 82])
      blob(
        c,
        [
          [x - 12, -14],
          [x + 10, -14],
          [x + 20, -2],
          [x - 12, 0],
        ],
        shade(sk, 0.85),
        5,
      );
    c.restore();
    poly(
      c,
      [
        [108, -22],
        [130, -22],
        [127, 0],
        [111, 0],
      ],
      '#7d7a70',
      5,
    );
    oval(c, 119, -22, 11, 3.5, '#2a2620', 3);
  };
  Cast.rat = (c, p) => {
    const s = Math.sin(p.t * 26);
    line(
      c,
      [
        [-22, -9],
        [-42, -4 + s * 2],
        [-60, -9],
      ],
      5,
    );
    line(
      c,
      [
        [-22, -9],
        [-42, -4 + s * 2],
        [-60, -9],
      ],
      2.5,
      '#b98a86',
    );
    for (const x of [-14, 10])
      line(
        c,
        [
          [x, -6],
          [x + s * 6, 0],
        ],
        5,
      );
    blob(
      c,
      [
        [-26, -6],
        [-22, -20],
        [-2, -25],
        [16, -20],
        [32, -9],
        [18, -4],
      ],
      '#4f4540',
      4.5,
    );
    oval(c, 10, -21, 5, 5, '#8a6a66', 3);
    oval(c, 20, -13, 2, 2, INK, 0);
  };
  // birds and beasts
  // `doze` runs from 0 (up and about) to 1 (asleep): she nods, sits down, then turns her head right round and puts it under her wing
  Cast.goose = (c, p) => {
    const w = p.walk,
      s = w ? Math.sin(p.phase * 1.5) : 0,
      d = p.doze || 0,
      part = (a, b) => {
        const k = Math.max(0, Math.min(1, (d - a) / (b - a)));
        return k * k * (3 - 2 * k);
      },
      mix = (a, b, k) => a + (b - a) * k;
    const shut = part(0, 0.2),
      sit = part(0.2, 0.6),
      tuck = part(0.5, 1),
      nod = d < 1 ? Math.sin(Math.min(1, d / 0.5) * Math.PI * 2) ** 2 * 13 : 0,
      n = Math.sin(p.t * 3) * 3 * (1 - shut) + nod,
      breath = p.calm ? 0 : Math.sin(p.t * 1.5) * tuck;
    for (const q of [-1, 1]) {
      const x = q * 7 + q * s * 9;
      line(
        c,
        [
          [q * 7, -30],
          [x, -4],
        ],
        9,
      );
      line(
        c,
        [
          [q * 7, -30],
          [x, -4],
        ],
        4,
        '#e08a2e',
      );
      poly(
        c,
        [
          [x - 5, -3],
          [x + 15, 0],
          [x - 5, 2],
        ],
        '#e08a2e',
        4,
      );
    }
    c.save();
    c.translate(0, sit * 21);
    c.translate(0, -24);
    c.scale(1 - breath * 0.012, 1 + breath * 0.05);
    c.translate(0, 24);
    blob(
      c,
      [
        [-58, -62],
        [-34, -72],
        [18, -66],
        [34, -46],
        [14, -24],
        [-26, -24],
        [-48, -44],
      ],
      '#f2efe6',
      7,
    );
    const u = 1 - tuck,
      hx = u * u * 40 + 2 * u * tuck * 26 + tuck * tuck * 2,
      hy = u * u * -118 + 2 * u * tuck * -142 + tuck * tuck * -70 + n * u,
      neck = [
        [24, -50],
        [mix(42, 40, tuck), mix(-80 + n, -82, tuck)],
        [hx - mix(4, -12, tuck), hy + mix(6, -8, tuck)],
      ];
    line(c, neck, 24);
    line(c, neck, 16, '#f2efe6');
    c.save();
    c.translate(hx, hy);
    c.rotate(-tuck * 0.5 + nod * 0.02);
    const f = mix(1, -1, tuck);
    c.scale(Math.abs(f) < 0.2 ? (f < 0 ? -0.2 : 0.2) : f, 1);
    oval(c, 0, 0, 14, 12, '#f2efe6', 6);
    poly(
      c,
      [
        [10, -6],
        [32, 2],
        [11, 9],
      ],
      '#e08a2e',
      5,
    );
    if (shut < 0.6) {
      oval(c, 3, -3, 3, 3, INK, 0);
      line(
        c,
        [
          [-4, -10 + shut * 8],
          [8, -6 + shut * 5],
        ],
        4,
      );
    } else
      line(
        c,
        [
          [-3, -3],
          [2, 0],
          [8, -3],
        ],
        3.5,
      );
    c.restore();
    if (tuck > 0.3) {
      c.save();
      c.globalAlpha = Math.min(1, (tuck - 0.3) * 3);
      blob(
        c,
        [
          [-54, -60],
          [-30, -73],
          [-8, -70],
          [-2, -54],
          [-16, -38],
          [-38, -42],
        ],
        '#e9e4d6',
        5,
      );
      line(
        c,
        [
          [-42, -54],
          [-26, -47],
          [-12, -50],
        ],
        4,
        '#c9c2b2',
      );
      c.restore();
    } else
      line(
        c,
        [
          [-34, -54],
          [-10, -40],
          [10, -46],
        ],
        4,
        '#c9c2b2',
      );
    c.restore();
    if (d === 1)
      for (const i of [0, 1]) {
        const k = p.calm ? 0.3 + i * 0.4 : (p.t * 0.22 + i / 2) % 1,
          z = 5 + k * 5,
          x = 34 + k * 34 + (p.calm ? 0 : Math.sin(k * 7) * 5),
          y = -78 - k * 78;
        c.save();
        c.globalAlpha = Math.min(1, k * 5, (1 - k) * 2.5);
        const l = [
          [x - z, y - z],
          [x + z, y - z],
          [x - z, y + z],
          [x + z, y + z],
        ];
        c.lineJoin = c.lineCap = 'round';
        for (const [lw, col] of [
          [8, INK],
          [3.5, '#f2efe6'],
        ]) {
          c.beginPath();
          l.forEach((q, m) => (m ? c.lineTo(...q) : c.moveTo(...q)));
          c.lineWidth = lw;
          c.strokeStyle = col;
          c.stroke();
        }
        c.restore();
      }
  };
  Cast.gull = (c, p) => {
    const w = p.walk,
      s = w ? Math.sin(p.phase * 2) : 0,
      pk = p.peck ? Math.max(0, Math.sin(p.t * 5)) : 0;
    for (const q of [-1, 1])
      line(
        c,
        [
          [q * 6, -22],
          [q * 6 + q * s * 8, 0],
          [q * 6 + q * s * 8 + 10, 0],
        ],
        6,
        '#d98a3a',
      );
    blob(
      c,
      [
        [-58, -34],
        [-20, -56],
        [20, -54],
        [34, -38],
        [16, -18],
        [-18, -16],
      ],
      '#f4f6fb',
      6,
    );
    blob(
      c,
      [
        [-72, -36],
        [-30, -52],
        [10, -46],
        [0, -32],
        [-34, -26],
      ],
      '#8d9bb4',
      6,
    );
    c.save();
    c.translate(24, -48);
    c.rotate(pk * 0.9);
    blob(
      c,
      [
        [-12, 4],
        [-10, -26],
        [6, -36],
        [22, -26],
        [20, -6],
        [8, 10],
      ],
      '#f4f6fb',
      6,
    );
    poly(
      c,
      [
        [19, -26],
        [46, -19],
        [20, -12],
      ],
      '#e0a030',
      5,
    );
    oval(c, 10, -23, 3.4, 3.4, INK, 0);
    line(
      c,
      [
        [2, -32],
        [17, -27],
      ],
      4.5,
    );
    c.restore();
  };
  // someone, a long way off: silhouettes for sky and distance
  Cast.bird = (c, t) => {
    const f = Math.sin(t * 7) * 9;
    c.beginPath();
    c.moveTo(-17, -f);
    c.quadraticCurveTo(-7, -7 - f * 0.3, 0, 0);
    c.quadraticCurveTo(7, -7 - f * 0.3, 17, -f);
    c.lineWidth = 3.6;
    c.lineCap = 'round';
    c.stroke();
  };
  // the northbound express: seven seconds of being looked at
  Cast.express = (c, t) => {
    for (let i = 0; i < 5; i++) {
      const x = i * 640;
      poly(
        c,
        [
          [x + 6, -420],
          [x + 626, -420],
          [x + 626, -26],
          [x + 6, -26],
        ],
        '#7a2b35',
        10,
      );
      poly(
        c,
        [
          [x, -452],
          [x + 632, -452],
          [x + 622, -418],
          [x + 10, -418],
        ],
        '#eef4ff',
        8,
      );
      poly(
        c,
        [
          [x + 8, -150],
          [x + 624, -150],
          [x + 624, -124],
          [x + 8, -124],
        ],
        '#d9a43f',
        5,
      );
      for (let k = 0; k < 4; k++) {
        const wx = x + 40 + k * 146;
        poly(
          c,
          [
            [wx, -366],
            [wx + 116, -366],
            [wx + 116, -196],
            [wx, -196],
          ],
          '#ffd98c',
          9,
        );
        const n = i * 4 + k;
        if (n % 5 === 3) continue;
        const sk = ['#e0a883', '#c98b66', '#f0c4a0', '#a9714f'][n % 4],
          y = -238 + Math.sin(t * 2 + n) * 4;
        c.save();
        c.beginPath();
        c.rect(wx + 4, -362, 108, 162);
        c.clip();
        blob(
          c,
          [
            [wx + 14, -190],
            [wx + 24, -218 + 4],
            [wx + 92, -218 + 4],
            [wx + 104, -190],
          ],
          ['#3f6f6a', '#4b3a78', '#8a5b3a', '#34567c'][n % 4],
          7,
        );
        oval(c, wx + 58, y - 20, 32, 36, sk, 7);
        oval(c, wx + 47, y - 26, 4, 5, INK, 0);
        oval(c, wx + 69, y - 26, 4, 5, INK, 0);
        if (n % 3 === 0) {
          oval(c, wx + 58, y - 2, 10, 7, '#5b1424', 4);
          blob(
            c,
            [
              [wx + 51, y - 1],
              [wx + 65, y - 1],
              [wx + 66, y + 14],
              [wx + 52, y + 14],
            ],
            '#e06a6a',
            4,
          );
        } else
          line(
            c,
            [
              [wx + 46, y],
              [wx + 58, y - 5],
              [wx + 70, y],
            ],
            5,
          );
        if (n % 2)
          blob(
            c,
            [
              [wx + 24, y - 40],
              [wx + 30, y - 74],
              [wx + 86, y - 74],
              [wx + 94, y - 40],
            ],
            ['#22303f', '#5b6b5a'][(n % 4) >> 1],
            7,
          );
        else
          blob(
            c,
            [
              [wx + 24, y - 30],
              [wx + 34, y - 62],
              [wx + 84, y - 62],
              [wx + 94, y - 28],
              [wx + 74, y - 44],
              [wx + 42, y - 44],
            ],
            ['#4a2e20', '#b9b3c2'][(n % 4) >> 1],
            7,
          );
        c.restore();
      }
      for (const q of [120, 510]) oval(c, x + q, -20, 34, 34, '#2c2834', 9);
    }
  };

  // ---- who is out today ---------------------------------------------------
  const pick = a => a[(Math.random() * a.length) | 0],
    SK = ['#f0c4a0', '#e0a883', '#c98b66', '#a9714f', '#8a5a40'],
    HR = ['#3a2a24', '#6b4028', '#a8602c', '#8d8790', '#d8d2dc', '#241c22'],
    CO = ['#5b7a8c', '#7c5470', '#4f7a5c', '#8a5b3a', '#9a4a42', '#54608c', '#8c7f4a', '#6b5a78', '#3f6f74', '#a06a3c'];
  const KINDS = {
    docker: () => ({
      w: 1.16,
      hat: pick(['cap', 'band', 'cap']),
      prop: pick(['sack', 'sack', 'crate', null]),
      belt: '#4d3322',
      cross: 1,
      nose: 1.3,
      tash: Math.random() < 0.4 ? pick(HR) : 0,
      beard: 0,
    }),
    matron: () => ({
      w: 1.12,
      skirt: pick(CO),
      hat: pick(['shawl', 'shawl', null]),
      bun: 1,
      prop: pick(['basket', 'basket', 'bucket']),
      apron: pick(['#e6dcc8', 0]),
      rosy: 1,
      cross: Math.random() < 0.6,
    }),
    clerk: () => ({
      w: 0.9,
      long: 1,
      hat: pick(['bowler', 'top']),
      hatc: '#2f2c3c',
      coat: pick(['#3c4058', '#4a3f52', '#35505a']),
      prop: pick(['paper', 'case', 'paper']),
      specs: Math.random() < 0.5,
      snoot: -0.13,
      lid: 1.15,
      nose: 1.6,
      trim: '#c9973f',
    }),
    oldboy: () => ({
      w: 0.94,
      long: 1,
      stoop: 0.15,
      prop: 'stick',
      bald: 1,
      hair: '#d8d2dc',
      beard: '#e6e2ea',
      hat: pick(['cap', 'bowler', null]),
      cross: 1,
      nose: 1.7,
      slow: 1,
    }),
    urchin: () => ({
      s: 0.72,
      w: 0.92,
      fh: 1.12,
      fast: 1,
      hat: pick(['cap', null, 'band']),
      prop: null,
      lid: 0,
      rosy: 1,
      scarf: pick(CO),
    }),
    pieman: () => ({ w: 1.05, prop: 'tray', coat: '#d9d0b8', scarf: '#b6362f', hat: null, tash: '#3a231d', rosy: 1 }),
    ladder: () => ({ w: 1, prop: 'ladder', hat: 'cap', lid: 1, nose: 1.2 }),
    goose: () => ({ w: 1.05, skirt: pick(CO), prop: 'goose', hat: 'shawl', cross: 1, nose: 1.4 }),
    surveyor: () => ({
      w: 0.98,
      long: 1,
      coat: '#2f3f5c',
      hat: 'top',
      hatc: '#22283a',
      prop: pick(['case', 'paper', 'lantern']),
      snoot: -0.1,
      trim: '#d9a93f',
      scarf: '#e6dcc4',
      lid: 1.1,
      nose: 1.4,
      boot: '#1f1c28',
    }),
    sailor: () => ({
      w: 1.02,
      coat: pick(['#1f6f78', '#34567c', '#e6dcc8']),
      hat: pick(['band', 'cap', 'sou']),
      hatc: pick(['#b6362f', '#22526a', '#e0a726']),
      prop: pick(['bucket', 'sack', 'crate', null]),
      scarf: pick(['#b6362f', '#e0a726', 0]),
      beard: Math.random() < 0.35 ? pick(HR) : 0,
    }),
    cutter: () => ({
      w: 1.22,
      long: 1,
      coat: pick(['#7c4b3a', '#5f5a6b', '#8a6a4a']),
      hat: 'fur',
      hatc: pick(['#c9bba8', '#8d7f74']),
      prop: pick(['saw', 'saw', 'sack', 'lantern']),
      beard: Math.random() < 0.55 ? pick(HR) : 0,
      rosy: 1,
      cross: 1,
      scarf: pick(CO),
    }),
    // below: nobody's in charge, and everybody's carrying something that was somebody else's
    tough: () => ({
      w: 1.2,
      hat: pick(['cap', 'band', null]),
      prop: pick(['cudgel', 'cudgel', null]),
      belt: '#3a2a22',
      cross: 1,
      nose: 1.5,
      lid: 1,
      tash: Math.random() < 0.3 ? pick(HR) : 0,
    }),
    lookout: () => ({
      s: 0.92,
      w: 0.86,
      long: 1,
      hat: 'shawl',
      hatc: pick(['#3c4a4e', '#4a3c52', '#4c4436']),
      prop: null,
      lid: 1.1,
      stoop: 0.09,
      scarf: pick(['#5a3f4a', '#3f5a52']),
    }),
    ragpicker: () => ({
      w: 1,
      long: 1,
      stoop: 0.13,
      hat: pick(['shawl', 'cap', 'band']),
      prop: 'sack',
      sackc: pick(['#8a7a86', '#7f8a6c', '#9a7a5c']),
      scarf: pick(CO),
      nose: 1.4,
      slow: Math.random() < 0.5,
    }),
    hawker: () => ({
      w: 1.02,
      long: 1,
      hat: 'cap',
      prop: 'wares',
      trim: '#d9a43f',
      tash: pick(HR),
      lid: 0.9,
      nose: 1.4,
      scarf: pick(['#9a4a42', '#8c7f4a']),
    }),
    pipe: () => ({ w: 1.06, hat: pick(['cap', 'band']), prop: 'pipe', cross: 1, belt: '#4d3322' }),
    servant: () => ({
      w: 1.08,
      coat: pick(['#a5392f', '#94402f', '#8d3a34']),
      skirt: '#963730',
      hat: 'shawl',
      hatc: '#7f2f2a',
      belt: '#d8c9a8',
      mask: 1,
      prop: pick(['basket', 'bucket', 'lantern']),
      load: '#e9e2d0',
      load2: '#e9e2d0',
      scarf: 0,
      lid: 0.6,
      calm: 1,
    }),
    // the harbour
    fishwife: () => ({
      w: 1.14,
      skirt: pick(CO),
      hat: 'shawl',
      bun: 1,
      prop: 'basket',
      fish: 1,
      apron: '#c9d4d6',
      rosy: 1,
      cross: 1,
    }),
    watch: () => ({
      w: 1.12,
      long: 1,
      coat: '#6f747e',
      legs: '#3c3f4a',
      hat: 'kepi',
      hatc: '#565b66',
      prop: pick(['lantern', null]),
      belt: '#22222c',
      trim: '#d9b04a',
      cross: 1,
      lid: 1,
      boot: '#1f1c28',
      tash: pick(HR),
      scarf: 0,
    }),
    // money. It comes through the port and goes straight up the hill
    toff: () => ({
      w: 1.12,
      long: 1,
      belly: 1.2,
      coat: pick(['#3b2f4e', '#2f4a46', '#4e2f38']),
      hat: 'top',
      hatc: '#241f2e',
      prop: 'case',
      snoot: -0.16,
      trim: '#e8c25a',
      scarf: '#efe6d2',
      lid: 1.2,
      nose: 1.5,
      tash: '#d8d2dc',
      boot: '#1f1c28',
    }),
    lady: () => {
      const q = pick(['#7a4a7c', '#3f6f8a', '#a04a5c']);
      return {
        w: 0.94,
        coat: q,
        skirt: shade(q, 1.12),
        hat: 'lady',
        hatc: shade(q, 0.8),
        bun: 1,
        prop: 'parasol',
        parasol: pick(['#f0dcc0', '#e6b8b0', '#c8dce0']),
        snoot: -0.16,
        lid: 1.1,
        trim: '#e8c25a',
        scarf: '#efe6d2',
      };
    },
    // a Hollow: what is left when there is nobody left. Never speaks, never looks
    hollow: () => ({
      hollow: 1,
      w: 0.74,
      long: 1,
      s: 0.96,
      stoop: 0.34,
      coat: pick(['#57534e', '#4d4a50', '#5a5046']),
      legs: '#4a4644',
      skin: pick(['#bda48f', '#a88b77', '#85685a']),
      hair: pick(['#8a8580', '#5a5450']),
      bald: 1,
      bare: 1,
      rag: 1,
      hat: null,
      prop: null,
      scarf: 0,
      brow: '#7a7470',
      nose: 1.1,
    }),
    parent: () => ({
      w: 1.08,
      prop: 'child',
      kid: pick(['#c8433a', '#e0a726', '#5b9fc0', '#7f9f4a']),
      hat: null,
      rosy: 1,
      lid: 0.4,
    }),
  };
  /* Solgram is the capital of an empire, and the empire comes to see it. Most people were born here, or their grandparents were. The rest
     came in through the port, from everywhere, and do every job there is. Where somebody's from is settled after what they do, and never by it. */
  const NATIVE = { skin: ['#f3cdb0', '#f0c4a0', '#e8b48e', '#e0a883'], hair: HR },
    ABROAD = [
      {
        skin: ['#8a583e', '#744630', '#5c3828', '#4b2e24'],
        hair: ['#1f1718', '#2a1c18', '#33231f'],
        grey: '#b9b4bd',
        her: ['coils', 'puffs', 'braids', 'braids'],
        him: ['coils', 'crop', 'crop', 'braids'],
        wear: ['wrap', 0],
      },
      {
        skin: ['#f0cfa4', '#e6bc8a', '#d6a674'],
        hair: ['#1c181f', '#262028', '#332a2c'],
        grey: '#cfcbd6',
        her: ['straight', 'bob', 'topknot'],
        him: ['topknot', 'crop', 'bob'],
      },
      {
        skin: ['#c98b66', '#b57a54', '#a06a48', '#8f5c3e'],
        hair: ['#1f1718', '#2c2024', '#3a2620'],
        grey: '#d8d2dc',
        her: ['plait', 'plait', 'straight'],
        him: [0, 'crop', 0],
        wear: ['veil', 'turban'],
      },
      {
        skin: ['#d9a27c', '#c68c68', '#b0785a'],
        hair: ['#2a1c18', '#4a2c1c', '#1f1718'],
        grey: '#d8d2dc',
        her: ['braids', 'plait', 'bob'],
        him: ['straight', 'plait', 'crop'],
      },
    ],
    CLOTH = ['#b6362f', '#e0a726', '#2f7f86', '#7a4a7c', '#3f6a52', '#c9683a', '#efe6d2'];
  const settle = (L, abroad) => {
    if (L.hollow) return;
    const home = Math.random() < abroad ? pick(ABROAD) : NATIVE,
      old = L.bald || L.kind === 'oldboy',
      her = L.skirt || (/urchin|parent|sailor|cutter|lookout/.test(L.kind) && Math.random() < 0.5);
    L.skin = pick(home.skin);
    if (home === NATIVE) return;
    L.hair = old ? home.grey : pick(home.hair);
    if (L.tash) L.tash = L.hair;
    if (L.beard) L.beard = L.hair;
    if (her) L.beard = L.tash = 0;
    if (!old) L.do = pick(her ? home.her : home.him);
    if (L.do && L.do !== 'plait') L.bun = 0;
    // a uniform is a uniform, and so is anything that keeps the weather off
    const wear = home.wear?.[her ? 0 : 1];
    if (!wear || /kepi|fur|sou/.test(L.hat) || L.kind === 'servant' || Math.random() > 0.45) return;
    L.hat = wear;
    if (wear === 'veil') L.do = L.bun = 0;
    L.hatc = pick(CLOTH);
  };
  const DRAB = ['#5c5a52', '#5f5048', '#4c5a56', '#655a44', '#574a5a', '#4a5560'];
  Cast.look = (kind, under, abroad = 0.38) => {
    const L = {
      kind,
      seed: Math.random() * 9,
      s: 1,
      skin: pick(SK),
      hair: pick(HR),
      coat: pick(CO),
      legs: pick(['#46566a', '#5a4a44', '#3c3a4a', '#6a6250']),
      boot: pick(['#5a3a28', '#3a2c30', '#6b4630']),
      hatc: pick(CO),
      scarf: Math.random() < 0.3 ? pick(CO) : 0,
      ...KINDS[kind](),
    };
    L.s *= 0.9 + Math.random() * 0.22;
    settle(L, abroad);
    if (under && kind !== 'servant') {
      L.coat = pick(DRAB);
      if (L.skirt) L.skirt = pick(DRAB);
      if (/turban|wrap|veil/.test(L.hat)) L.hatc = shade(L.hatc, 0.72);
      else if (L.hat && !/shawl/.test(L.hat)) {
        L.hat = L.hat === 'band' ? 'band' : 'cap';
        L.hatc = pick(DRAB);
      }
      if (L.apron) L.apron = '#a89c86';
      if (Math.random() < 0.8 && !L.hollow) L.patch = pick(CO);
      L.grub = 1;
      L.rosy = 0;
      if (Math.random() < 0.55) L.rag = 1;
      if (kind === 'urchin' && Math.random() < 0.7) L.bare = 1;
      if (L.hollow) L.coat = pick(['#57534e', '#4d4a50', '#5a5046']);
    }
    return L;
  };
})();
