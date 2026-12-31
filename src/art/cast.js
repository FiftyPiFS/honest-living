/* The cast: every character is a cut-out puppet drawn in ink and flat colour.
   Feet (or counter edge) sit at 0,0; up is negative. `p` is the pose. */
const INK = '#1a0f1e',
  STRIDE = 50; // STRIDE: half a step, in sprite units; the engine paces the walk from it
const Cast = (() => {
  // --- pen ------------------------------------------------------------
  const smooth = (c, pts, closed = true) => {
    c.beginPath();
    const n = pts.length,
      mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (closed) {
      let m = mid(pts[n - 1], pts[0]);
      c.moveTo(...m);
      for (let i = 0; i < n; i++) {
        m = mid(pts[i], pts[(i + 1) % n]);
        c.quadraticCurveTo(...pts[i], ...m);
      }
      c.closePath();
    } else {
      c.moveTo(...pts[0]);
      for (let i = 1; i < n - 1; i++) {
        const m = i === n - 2 ? pts[n - 1] : mid(pts[i], pts[i + 1]);
        c.quadraticCurveTo(...pts[i], ...m);
      }
      if (n === 2) c.lineTo(...pts[1]);
    }
  };
  const fin = (c, fill, lw) => {
    c.lineJoin = c.lineCap = 'round';
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = INK;
      c.stroke();
    }
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
  };
  const blob = (c, pts, fill, lw = 8) => {
    smooth(c, pts);
    fin(c, fill, lw);
  };
  const poly = (c, pts, fill, lw = 8) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    fin(c, fill, lw);
  };
  const oval = (c, x, y, rx, ry, fill, lw = 8, r = 0) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, r, 0, 7);
    fin(c, fill, lw);
  };
  const line = (c, pts, w = 4, col = INK) => {
    smooth(c, pts, false);
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  };
  const limb = (c, pts, w, col) => {
    line(c, pts, w + 8, INK);
    line(c, pts, w, col);
  };
  const clip = (c, pts, f) => {
    c.save();
    smooth(c, pts);
    c.clip();
    f();
    c.restore();
  };
  const eye = (c, x, y, r, look, blink, white = '#fff6e2') => {
    if (blink) {
      line(
        c,
        [
          [x - r, y + 1],
          [x, y + r * 0.5],
          [x + r, y + 1],
        ],
        4,
      );
      return;
    }
    oval(c, x, y, r, r * 1.18, white, 5);
    oval(c, x + look[0] * r * 0.42, y + look[1] * r * 0.4, r * 0.42, r * 0.46, INK, 0);
    oval(c, x + look[0] * r * 0.42 - r * 0.15, y + look[1] * r * 0.4 - r * 0.2, r * 0.13, r * 0.13, '#fff', 0);
  };
  const mouth = (c, x, y, w, m, mood = 0) => {
    if (m < 0.15) {
      line(
        c,
        [
          [x - w, y - mood * 3],
          [x, y + mood * 7],
          [x + w, y - mood * 4],
        ],
        4.5,
      );
      return;
    }
    oval(c, x, y + m * 4, w * (0.95 - m * 0.25), 4 + m * w * 0.75, '#5b1424', 5);
    c.save();
    c.beginPath();
    c.ellipse(x, y + m * 4, w * (0.95 - m * 0.25), 4 + m * w * 0.75, 0, 0, 7);
    c.clip();
    oval(c, x, y + m * w * 0.75 + 9, w * 0.7, w * 0.45, '#c4545a', 0);
    c.restore();
  };

  // what Tobin holds out in front of him. x and y are his hand.
  const SMALL = /^(bun|bunbag|wool|key|glass|brine|cosy|thimble)$/;
  function held(c, p, x, y) {
    const item = Cast.Items[p.tool];
    c.save();
    c.translate(x, y);
    if (p.tool === 'rod') fishing(c, p);
    else if (/^(lit)?pole$/.test(p.tool)) {
      // the whole length of it, with the end from the bag's picture on the end
      const stick = [
        [-54, 62],
        [44, -50],
      ];
      line(c, stick, 13);
      line(c, stick, 7, '#9a6a3a');
      c.translate(20, -22);
      item(c);
    } else {
      const saw = p.tool === 'icesaw',
        k = SMALL.test(p.tool) ? 0.8 : 1.25;
      c.translate(10, 0);
      c.scale(saw ? -k : k, k);
      c.translate(saw ? -26 : 14, saw ? 18 : -12);
      item(c);
    }
    c.restore();
  }
  // the lamp pole with a line on it. landed goes from 0, still in the water, to 1, out and wriggling; at 2 it has frozen
  function fishing(c, p) {
    const n = Math.min(1, p.landed || 0),
      stiff = p.landed > 1,
      tug = n > 0 && n < 1 ? Math.sin(n * Math.PI) * 16 : 0,
      tip = [76, -92 + tug],
      water = 112,
      end = [tip[0] + 2, water + (tip[1] + 62 - water) * n],
      stick = [[-58, 70], [20, -26], tip];
    line(c, stick, 13);
    line(c, stick, 7, '#9a6a3a');
    line(c, [tip, end], 3, '#efe6cc');
    if (!n) return;
    c.beginPath();
    c.rect(-200, -300, 500, 300 + water);
    c.clip();
    c.translate(end[0], end[1] + 28);
    c.rotate(-Math.PI / 2 + (stiff ? 0 : Math.sin(p.t * 24) * 0.28));
    Cast.Items.fish(c);
    if (stiff)
      for (const [x, y] of [
        [-18, -6],
        [2, 5],
        [16, -4],
      ]) {
        line(
          c,
          [
            [x - 6, y],
            [x + 6, y],
          ],
          3,
          '#f4fbff',
        );
        line(
          c,
          [
            [x, y - 6],
            [x, y + 6],
          ],
          3,
          '#f4fbff',
        );
      }
  }

  // --- Tobin Latch, twelve and three-quarters ---------------------------
  function tobin(c, p) {
    const w = p.walk,
      ph = p.phase,
      bob = w ? 3 - Math.abs(Math.sin(ph)) * 8 : Math.sin(p.t * 2.2) * 1.6,
      m = p.mouth,
      look = p.look || [0.6, 0];
    c.save();
    if (w) c.rotate(0.045); // lean into it
    // one step: heel lands in front, foot stays planted while the body passes over it, toe pushes off behind
    const foot = q => {
      const u = (((q / (2 * Math.PI)) % 1) + 1) % 1,
        S = STRIDE;
      if (u < 0.6) {
        const t = u / 0.6,
          r = t < 0.16 ? -0.38 * (1 - t / 0.16) : t > 0.66 ? (0.62 * (t - 0.66)) / 0.34 : 0;
        return [S - 2 * S * t, r > 0 ? -Math.sin(r) * 36 : Math.sin(r) * 20, r];
      }
      const t = (u - 0.6) / 0.4,
        e = t * t * (3 - 2 * t),
        r = 0.62 + (-0.38 - 0.62) * e;
      return [-S + 2 * S * e, -Math.sin(Math.PI * t) * 17 - (1 - e) * 21 - e * 7.4, r];
    };
    const leg = (s, col) => {
      const [fx, fy, r] = w ? foot(ph + (s > 0 ? 0 : Math.PI)) : [s * -14 - 2, 0, 0],
        hx = s * -7,
        hy = -92 + bob;
      limb(
        c,
        [
          [hx, hy],
          [(hx + fx) / 2 + (w ? 15 : 3), (hy + fy) / 2 - 8],
          [fx - 3, fy - 24],
        ],
        19,
        col,
      );
      c.save();
      c.translate(fx, fy);
      c.rotate(r);
      blob(
        c,
        [
          [-20, -36],
          [6, -37],
          [12, -20],
          [34, -17],
          [41, -4],
          [30, 1],
          [-18, 1],
          [-23, -12],
        ],
        s > 0 ? '#7d5236' : '#432b22',
      );
      line(
        c,
        [
          [-17, -4],
          [36, -4],
        ],
        4,
      );
      line(
        c,
        [
          [-14, -25],
          [8, -25],
        ],
        4,
        s > 0 ? '#b98a55' : '#6b4a30',
      );
      c.restore();
    };
    leg(-1, '#3b3348');
    // arms: shoulder and hand are placed, the elbow is solved so it always folds behind and below
    const sw = w ? Math.cos(ph) * 26 : 0,
      sy = -162 + bob;
    const arm = (sx, hx, hy, sleeve, cuff, skin) => {
      const U = 41,
        F = 38;
      let dx = hx - sx,
        dy = hy - sy,
        d = Math.hypot(dx, dy) || 1;
      const m = Math.min(d, U + F - 2);
      dx /= d;
      dy /= d;
      hx = sx + dx * m;
      hy = sy + dy * m;
      const k = (U * U - F * F + m * m) / (2 * m),
        h = Math.sqrt(Math.max(0, U * U - k * k)),
        ex = sx + dx * k - dy * h,
        ey = sy + dy * k + dx * h,
        a = Math.atan2(hy - ey, hx - ex),
        cx = Math.cos(a),
        cy = Math.sin(a);
      // hand first, so the sleeve swallows the wrist
      c.save();
      c.translate(hx + cx * 4, hy + cy * 4);
      c.rotate(a);
      oval(c, 5, 0, 12, 10, skin, 5);
      limb(
        c,
        [
          [1, -7],
          [8, -12],
        ],
        5,
        skin,
      );
      oval(c, 5, 0, 10, 8, skin, 0);
      c.restore();
      const path = () => {
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(ex, ey);
        c.lineTo(hx - cx * 5, hy - cy * 5);
        c.lineJoin = c.lineCap = 'round';
      };
      path();
      c.lineWidth = 34;
      c.strokeStyle = INK;
      c.stroke();
      path();
      c.lineWidth = 26;
      c.strokeStyle = sleeve;
      c.stroke();
      line(
        c,
        [
          [hx - cx * 5 - cy * 11, hy - cy * 5 + cx * 11],
          [hx - cx * 5 + cy * 11, hy - cy * 5 - cx * 11],
        ],
        5,
        cuff,
      );
    };
    // swing: positive is forward. Each arm goes with the opposite leg.
    const swing = (sx, q) => [sx, sx + Math.sin(q) * 74 + 2, sy + Math.cos(q) * 76 - Math.max(0, q) * 12];
    const farArm = () =>
      p.reach && p.pole
        ? arm(24, 62, -206 + bob, '#b0761f', '#7a4e14', '#dc9c72')
        : arm(...swing(24, w ? Math.cos(ph) * 0.62 : 0.16), '#b0761f', '#7a4e14', '#dc9c72');
    const nearArm = () =>
      p.reach
        ? p.pole
          ? arm(-20, 44, -122 + bob, '#e0a436', '#8f5e18', '#f0b68a')
          : arm(-20, 52, sy - 14, '#e0a436', '#8f5e18', '#f0b68a')
        : arm(...swing(-20, w ? -Math.cos(ph) * 0.62 : 0.1), '#e0a436', '#8f5e18', '#f0b68a');
    farArm();
    leg(1, '#4a4058');
    // the coat: four sizes too large, buttoned one hole out
    const coat = [
      [-34, -178 + bob],
      [0, -190 + bob],
      [34, -178 + bob],
      [42, -120 + bob],
      [50 + sw * 0.12, -76],
      [44, -63],
      [8, -69],
      [-30, -61],
      [-52 + sw * 0.1, -73],
      [-44, -120 + bob],
    ];
    blob(c, coat, '#d99a2b');
    clip(c, coat, () => {
      blob(
        c,
        [
          [-70, -200],
          [-20, -190],
          [-14, -120],
          [-24, -40],
          [-80, -40],
        ],
        '#b0761f',
        0,
      );
      line(
        c,
        [
          [4, -186 + bob],
          [9, -120 + bob],
          [6, -50],
        ],
        5,
      );
      oval(c, 15, -140 + bob, 5, 5, '#6b3a1c', 3);
      oval(c, 17, -112 + bob, 5, 5, '#6b3a1c', 3);
      oval(c, 15, -84 + bob, 5, 5, '#8fb3a8', 3);
      poly(
        c,
        [
          [22, -106 + bob],
          [44, -110 + bob],
          [45, -84 + bob],
          [23, -80 + bob],
        ],
        '#6f8f7c',
        4,
      );
      line(
        c,
        [
          [25, -103 + bob],
          [28, -98 + bob],
        ],
        3,
      );
      line(
        c,
        [
          [38, -105 + bob],
          [41, -99 + bob],
        ],
        3,
      );
      poly(
        c,
        [
          [-32, -100 + bob],
          [-10, -98 + bob],
          [-10, -92 + bob],
          [-32, -93 + bob],
        ],
        '#8f5e18',
        4,
      );
    });
    // ledger strap and ledger
    line(
      c,
      [
        [26, -178 + bob],
        [-10, -130 + bob],
        [-38, -92 + bob],
      ],
      9,
    );
    line(
      c,
      [
        [26, -178 + bob],
        [-10, -130 + bob],
        [-38, -92 + bob],
      ],
      5,
      '#6b3b2a',
    );
    c.save();
    c.translate(-38, -72 + bob);
    c.rotate(-0.12 + sw * 0.003);
    poly(
      c,
      [
        [-20, -20],
        [16, -20],
        [16, 24],
        [-20, 24],
      ],
      '#7c2b34',
      7,
    );
    poly(
      c,
      [
        [12, -16],
        [16, -16],
        [16, 20],
        [12, 20],
      ],
      '#efe0b8',
      0,
    );
    line(
      c,
      [
        [-13, -8],
        [7, -8],
      ],
      4,
      '#e2b34a',
    );
    c.restore();
    // scarf
    blob(
      c,
      [
        [-30, -196 + bob],
        [0, -202 + bob],
        [32, -194 + bob],
        [33, -176 + bob],
        [0, -168 + bob],
        [-32, -177 + bob],
      ],
      '#b6362f',
      7,
    );
    blob(
      c,
      [
        [2, -180 + bob],
        [20, -180 + bob],
        [23 - sw * 0.15, -146 + bob],
        [17 - sw * 0.3, -124 + bob],
        [2 - sw * 0.3, -128 + bob],
      ],
      '#96282a',
      7,
    );
    if (p.reach && p.tool && !p.pole) {
      const rub = /^(longbrush|icesaw|quill)$/.test(p.tool) ? Math.sin(p.t * 9) * 13 : 0;
      held(c, p, 52 + rub, sy - 14);
      arm(-20, 52 + rub, sy - 14, '#e0a436', '#8f5e18', '#f0b68a');
    } else nearArm();
    // head
    c.save();
    c.translate(2, -204 + bob * 1.2);
    c.rotate((p.tilt || 0) + (w ? Math.sin(ph * 2) * 0.02 : Math.sin(p.t * 1.1) * 0.015));
    oval(c, -45, -36, 14, 18, '#e3a67c', 7, -0.25);
    line(
      c,
      [
        [-50, -42],
        [-43, -36],
        [-46, -28],
      ],
      4,
      '#b8714c',
    );
    const hd = [
      [-42, -78],
      [0, -90],
      [44, -76],
      [54, -42],
      [44, -8],
      [18, 8],
      [-18, 6],
      [-42, -14],
      [-48, -44],
    ];
    blob(c, hd, '#f0b68a');
    clip(c, hd, () => {
      blob(
        c,
        [
          [-70, -100],
          [-26, -90],
          [-28, -30],
          [-8, 20],
          [-70, 20],
        ],
        '#dd9a70',
        0,
      );
      oval(c, 34, -18, 15, 9, 'rgba(226,96,76,.32)', 0);
      oval(c, -14, -16, 13, 9, 'rgba(226,96,76,.25)', 0);
      oval(c, 41, -9, 12, 6, 'rgba(58,38,26,.34)', 0);
      oval(c, -20, -60, 12, 7, 'rgba(58,38,26,.26)', 0);
    });
    for (const [x, y] of [
      [-20, -24],
      [-11, -19],
      [-3, -25],
      [30, -26],
      [38, -22],
    ])
      oval(c, x, y, 2.3, 2, '#b8653f', 0);
    eye(c, -4, -44, 13, look, p.blink);
    eye(c, 30, -44, 12, look, p.blink);
    const br = p.mood === -1 ? 6 : 0;
    line(
      c,
      [
        [-18, -63 - br],
        [-4, -67 + br * 0.6],
        [8, -63 + br],
      ],
      5.5,
      '#5a2e18',
    );
    line(
      c,
      [
        [20, -63 + br],
        [32, -67 + br * 0.6],
        [43, -62 - br],
      ],
      5.5,
      '#5a2e18',
    );
    blob(
      c,
      [
        [14, -38],
        [26, -28],
        [25, -20],
        [12, -21],
      ],
      '#eaa277',
      4.5,
    );
    mouth(c, 14, -5, 13, m, p.mood === -1 ? -0.5 : 0.7);
    // hair & cap
    blob(
      c,
      [
        [-47, -40],
        [-52, -66],
        [-40, -82],
        [-20, -76],
        [-30, -62],
        [-35, -46],
      ],
      '#8a3f1c',
      6,
    );
    blob(
      c,
      [
        [2, -78],
        [14, -62],
        [22, -74],
        [32, -62],
        [36, -78],
      ],
      '#8a3f1c',
      5,
    );
    blob(
      c,
      [
        [-56, -72],
        [-50, -108],
        [-8, -124],
        [40, -112],
        [54, -82],
        [20, -74],
        [-20, -74],
      ],
      '#5b6b5a',
    );
    clip(
      c,
      [
        [-56, -72],
        [-50, -108],
        [-8, -124],
        [40, -112],
        [54, -82],
        [20, -74],
        [-20, -74],
      ],
      () => {
        for (let i = -60; i < 70; i += 20) {
          line(
            c,
            [
              [i, -130],
              [i + 12, -60],
            ],
            3,
            '#47564a',
          );
        }
        line(
          c,
          [
            [-60, -96],
            [60, -100],
          ],
          3,
          '#47564a',
        );
      },
    );
    blob(
      c,
      [
        [8, -84],
        [48, -90],
        [78, -74],
        [72, -66],
        [40, -72],
        [8, -70],
      ],
      '#47564a',
      7,
    );
    oval(c, -4, -121, 5, 4, '#47564a', 5);
    c.restore();
    c.restore();
  }

  // --- Aunt Pel, seated, never idle -------------------------------------
  function pel(c, p) {
    const b = Math.sin(p.t * 1.7) * 1.5,
      k = Math.sin(p.t * 7) * (p.busy === false ? 0 : 1),
      m = p.mouth;
    // boots & skirts
    for (const x of [-34, 26])
      blob(
        c,
        [
          [x - 20, -34],
          [x + 14, -34],
          [x + 18, -14],
          [x + 34, -10],
          [x + 36, 0],
          [x - 20, 0],
        ],
        '#4a2f26',
      );
    const sk = [
      [-66, -132],
      [0, -142],
      [64, -130],
      [92, -86],
      [84, -28],
      [60, -16],
      [10, -22],
      [-44, -14],
      [-82, -26],
      [-90, -84],
    ];
    blob(c, sk, '#6a4a6e');
    clip(c, sk, () => {
      const q = [
        ['#8a5b3a', -90, -100, 46, 42],
        ['#4f7a72', -46, -70, 44, 60],
        ['#b38a3c', 4, -110, 38, 46],
        ['#9a3e3e', 40, -76, 52, 40],
        ['#53618f', -10, -52, 40, 50],
        ['#7f8f4a', -84, -52, 36, 50],
        ['#a0607a', 38, -36, 44, 40],
        ['#c0a078', -30, -132, 34, 36],
      ];
      q.forEach(([f, x, y, w, h], i) => {
        c.save();
        c.translate(x + w / 2, y + h / 2);
        c.rotate(((i % 3) - 1) * 0.13);
        poly(
          c,
          [
            [-w / 2, -h / 2],
            [w / 2, -h / 2 + 3],
            [w / 2 - 3, h / 2],
            [-w / 2 + 2, h / 2 - 2],
          ],
          f,
          4,
        );
        c.setLineDash([5, 6]);
        c.strokeStyle = 'rgba(255,240,210,.65)';
        c.lineWidth = 2.2;
        c.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
        c.setLineDash([]);
        c.restore();
      });
    });
    // satchel
    blob(
      c,
      [
        [-118, -98],
        [-70, -104],
        [-62, -60],
        [-72, -26],
        [-112, -28],
        [-122, -60],
      ],
      '#7a5230',
    );
    blob(
      c,
      [
        [-120, -98],
        [-68, -104],
        [-66, -72],
        [-92, -62],
        [-120, -70],
      ],
      '#8f6338',
      6,
    );
    line(
      c,
      [
        [-104, -100],
        [-112, -124],
      ],
      6,
      '#a5b36a',
    );
    line(
      c,
      [
        [-94, -100],
        [-90, -128],
      ],
      6,
      '#a5b36a',
    );
    poly(
      c,
      [
        [-84, -104],
        [-74, -106],
        [-70, -132],
        [-80, -132],
      ],
      '#7fb0a6',
      5,
    );
    // torso
    const to = [
      [-54, -232 + b],
      [0, -244 + b],
      [54, -230 + b],
      [68, -176 + b],
      [62, -124],
      [0, -116],
      [-62, -124],
      [-70, -176 + b],
    ];
    blob(c, to, '#8c3f3c');
    clip(c, to, () => {
      poly(
        c,
        [
          [-80, -260],
          [-26, -260],
          [-30, -100],
          [-90, -100],
        ],
        '#6e2f35',
        0,
      );
      poly(
        c,
        [
          [20, -206 + b],
          [48, -210 + b],
          [50, -176 + b],
          [24, -174 + b],
        ],
        '#5f8478',
        4,
      );
    });
    line(
      c,
      [
        [-60, -136],
        [0, -126],
        [62, -136],
      ],
      16,
    );
    line(
      c,
      [
        [-60, -136],
        [0, -126],
        [62, -136],
      ],
      9,
      '#4d3322',
    );
    poly(
      c,
      [
        [42, -134],
        [66, -138],
        [68, -106],
        [46, -102],
      ],
      '#a9a7a0',
      6,
    );
    line(
      c,
      [
        [68, -130],
        [80, -124],
        [69, -112],
      ],
      5,
      '#a9a7a0',
    );
    blob(
      c,
      [
        [-64, -236 + b],
        [0, -254 + b],
        [64, -234 + b],
        [52, -206 + b],
        [6, -196 + b],
        [-54, -204 + b],
      ],
      '#4f6d78',
      7,
    );
    // head
    c.save();
    c.translate(4, -248 + b);
    c.rotate((p.tilt || 0) + Math.sin(p.t * 0.9) * 0.02);
    blob(
      c,
      [
        [-50, -92],
        [-16, -112],
        [30, -106],
        [56, -78],
        [62, -36],
        [70, -12],
        [44, -14],
        [-40, -4],
        [-66, -10],
        [-58, -50],
      ],
      '#7d7078',
    );
    oval(c, -30, -108, 26, 22, '#8c7f86', 7);
    for (const q of [
      [-60, -40, -86, -44],
      [58, -60, 84, -70],
      [62, -30, 88, -28],
      [10, -110, 18, -130],
    ])
      line(
        c,
        [
          [q[0], q[1]],
          [(q[0] + q[2]) / 2, q[1] - 6],
          [q[2], q[3]],
        ],
        6,
        '#7d7078',
      );
    const f = [
      [-40, -84],
      [0, -94],
      [42, -82],
      [50, -44],
      [40, -6],
      [12, 12],
      [-20, 10],
      [-42, -10],
      [-48, -46],
    ];
    blob(c, f, '#c98b66');
    clip(c, f, () => {
      blob(
        c,
        [
          [-70, -100],
          [-24, -90],
          [-28, -30],
          [-10, 20],
          [-70, 20],
        ],
        '#b07452',
        0,
      );
      oval(c, 28, -20, 14, 9, 'rgba(200,70,60,.3)', 0);
    });
    blob(
      c,
      [
        [-46, -58],
        [-34, -90],
        [4, -100],
        [44, -84],
        [48, -60],
        [26, -78],
        [-8, -80],
        [-30, -70],
      ],
      '#94878d',
      6,
    );
    eye(c, -10, -44, 10, p.look || [-0.4, 0.1], p.blink);
    eye(c, 25, -44, 10, p.look || [-0.4, 0.1], p.blink);
    line(
      c,
      [
        [-26, -58],
        [-10, -64],
        [3, -58],
      ],
      6,
      '#5e5158',
    );
    line(
      c,
      [
        [15, -59],
        [28, -64],
        [41, -56],
      ],
      6,
      '#5e5158',
    );
    line(
      c,
      [
        [-28, -34],
        [-20, -30],
      ],
      3,
      '#8d5638',
    );
    line(
      c,
      [
        [37, -32],
        [44, -35],
      ],
      3,
      '#8d5638',
    );
    line(
      c,
      [
        [-20, -20],
        [-26, -10],
        [-20, 0],
      ],
      3,
      '#8d5638',
    );
    line(
      c,
      [
        [34, -20],
        [39, -10],
        [33, -1],
      ],
      3,
      '#8d5638',
    );
    line(
      c,
      [
        [-14, -72],
        [14, -74],
      ],
      3,
      '#a8694a',
    );
    blob(
      c,
      [
        [6, -42],
        [20, -26],
        [16, -18],
        [-1, -20],
      ],
      '#bb7a56',
      4.5,
    );
    mouth(c, 8, -4, 15, m, 0.8);
    c.restore();
    // knitting: a scarf with no visible plan
    blob(
      c,
      [
        [-22, -152],
        [28, -156],
        [34, -110],
        [26, -64],
        [40, -40],
        [10, -34],
        [-14, -60],
        [-10, -108],
      ],
      '#d0a53c',
      7,
    );
    for (let y = -140; y < -44; y += 20)
      line(
        c,
        [
          [-14 + (y > -70 ? 6 : 0), y],
          [8, y + 5],
          [30, y - 2],
        ],
        5,
        y % 40 ? '#b6362f' : '#4f7a72',
      );
    line(
      c,
      [
        [-46, -196 - k * 4],
        [26, -148 + k * 3],
      ],
      6,
      '#e8dcc0',
    );
    line(
      c,
      [
        [54, -198 + k * 4],
        [-14, -148 - k * 3],
      ],
      6,
      '#e8dcc0',
    );
    limb(
      c,
      [
        [-56, -208 + b],
        [-74, -168],
        [-34, -164 - k * 4],
      ],
      28,
      '#7d3639',
    );
    limb(
      c,
      [
        [56, -206 + b],
        [76, -166],
        [38, -164 + k * 4],
      ],
      28,
      '#96474a',
    );
    oval(c, -28, -166 - k * 4, 14, 13, '#c98b66', 6);
    oval(c, 34, -166 + k * 4, 14, 13, '#d39870', 6);
  }

  // --- Bosko Tull: very little man, very large moustache ------------------
  function tull(c, p) {
    const b = Math.sin(p.t * 1.9) * 2,
      m = p.mouth,
      h = -8 + b;
    blob(
      c,
      [
        [-58, 10],
        [-54, -26 + b],
        [0, -38 + b],
        [54, -26 + b],
        [58, 10],
      ],
      '#d9d0b8',
    );
    line(
      c,
      [
        [-22, -30 + b],
        [-18, 8],
      ],
      5,
      '#8c3a30',
    );
    line(
      c,
      [
        [22, -30 + b],
        [18, 8],
      ],
      5,
      '#8c3a30',
    );
    c.save();
    c.translate(0, h - 22);
    c.rotate((p.tilt || 0) + Math.sin(p.t * 1.2) * 0.025);
    oval(c, -52, -36, 10, 14, '#d98f6a', 6);
    oval(c, 52, -36, 10, 14, '#d98f6a', 6);
    const f = [
      [-44, -66],
      [0, -78],
      [44, -66],
      [54, -34],
      [42, 0],
      [0, 12],
      [-42, 0],
      [-54, -34],
    ];
    blob(c, f, '#e8a27a');
    clip(c, f, () => {
      oval(c, -32, -16, 14, 10, 'rgba(214,70,50,.4)', 0);
      oval(c, 32, -16, 14, 10, 'rgba(214,70,50,.4)', 0);
    });
    eye(c, -17, -42, 9, p.look || [-0.4, 0.1], p.blink);
    eye(c, 17, -42, 9, p.look || [-0.4, 0.1], p.blink);
    line(
      c,
      [
        [-34, -58],
        [-18, -64],
        [-5, -56],
      ],
      8,
      '#2f1d1a',
    );
    line(
      c,
      [
        [5, -56],
        [18, -64],
        [34, -58],
      ],
      8,
      '#2f1d1a',
    );
    if (m > 0.15) oval(c, 0, 4 + m * 3, 13, 5 + m * 9, '#5b1424', 5);
    const mw = m * 5;
    blob(
      c,
      [
        [0, -22],
        [30, -26],
        [58, -10 - mw],
        [92, -30 - mw * 2],
        [82, 2 - mw],
        [44, 10 - mw],
        [6, -4],
        [-6, -4],
        [-44, 10 - mw],
        [-82, 2 - mw],
        [-92, -30 - mw * 2],
        [-58, -10 - mw],
        [-30, -26],
      ],
      '#3a231d',
      7,
    );
    line(
      c,
      [
        [12, -16],
        [44, -8 - mw],
        [74, -12 - mw],
      ],
      3,
      '#6b4433',
    );
    line(
      c,
      [
        [-12, -16],
        [-44, -8 - mw],
        [-74, -12 - mw],
      ],
      3,
      '#6b4433',
    );
    oval(c, 0, -26, 15, 12, '#e0876a', 6);
    poly(
      c,
      [
        [-34, -70],
        [34, -70],
        [40, -98],
        [0, -90],
        [-40, -98],
      ],
      '#f1e7cb',
      7,
    );
    line(
      c,
      [
        [-34, -76],
        [34, -76],
      ],
      5,
      '#b6362f',
    );
    c.restore();
    oval(c, -46, 2, 17, 12, '#e8a27a', 6);
    if (!p.skim) oval(c, 48, 2, 17, 12, '#e8a27a', 6);
    else {
      line(
        c,
        [
          [52, 0],
          [66, -46 + Math.sin(p.t * 3) * 5],
        ],
        9,
      );
      line(
        c,
        [
          [52, 0],
          [66, -46 + Math.sin(p.t * 3) * 5],
        ],
        4,
        '#c9973f',
      );
      oval(c, 68, -54 + Math.sin(p.t * 3) * 5, 18, 12, '#d9ad55', 6);
      oval(c, 50, 0, 15, 12, '#e8a27a', 6);
    }
  }

  // --- Mrs Ottoline Quibb, Lamp Office (Lower) ----------------------------
  function quibb(c, p) {
    const b = Math.sin(p.t * 1.4) * 1.5,
      m = p.mouth;
    blob(
      c,
      [
        [-66, 14],
        [-58, -24],
        [-20, -48 + b],
        [20, -48 + b],
        [58, -24],
        [66, 14],
      ],
      '#3c4568',
    );
    poly(
      c,
      [
        [-17, -52 + b],
        [17, -52 + b],
        [12, 10],
        [-12, 10],
      ],
      '#e6dcc4',
      6,
    );
    oval(c, 0, -34 + b, 8, 9, '#c9973f', 5);
    for (const s of [-1, 1]) {
      line(
        c,
        [
          [s * 50, -26],
          [s * 58, -12],
        ],
        7,
        '#c9973f',
      );
    }
    limb(
      c,
      [
        [0, -44 + b],
        [0, -66 + b],
      ],
      17,
      '#d9b396',
    );
    blob(
      c,
      [
        [-20, -58 + b],
        [0, -64 + b],
        [20, -58 + b],
        [18, -44 + b],
        [-18, -44 + b],
      ],
      '#f4ecd6',
      5,
    );
    c.save();
    c.translate(0, -70 + b);
    c.rotate((p.tilt || 0) + Math.sin(p.t * 0.8) * 0.02);
    blob(
      c,
      [
        [-26, -58],
        [-34, -84],
        [-16, -108],
        [16, -108],
        [34, -84],
        [26, -58],
      ],
      '#a9a4ae',
      7,
    );
    for (const y of [-72, -86, -98])
      line(
        c,
        [
          [-22, y],
          [0, y + 5],
          [22, y],
        ],
        3,
        '#77727e',
      );
    line(
      c,
      [
        [-40, -98],
        [22, -78],
      ],
      8,
    );
    line(
      c,
      [
        [-40, -98],
        [22, -78],
      ],
      4,
      '#d9a93f',
    );
    line(
      c,
      [
        [38, -110],
        [-10, -84],
      ],
      8,
    );
    line(
      c,
      [
        [38, -110],
        [-10, -84],
      ],
      4,
      '#b6362f',
    );
    const f = [
      [-26, -62],
      [0, -68],
      [26, -62],
      [30, -34],
      [20, -4],
      [0, 10],
      [-20, -4],
      [-30, -34],
    ];
    blob(c, f, '#e8c4a6', 7);
    blob(
      c,
      [
        [-30, -40],
        [-28, -66],
        [0, -74],
        [28, -66],
        [30, -40],
        [16, -60],
        [-16, -60],
      ],
      '#a9a4ae',
      5,
    );
    line(
      c,
      [
        [-22, -48],
        [-6, -53],
      ],
      4,
      '#5e5866',
    );
    line(
      c,
      [
        [6, -55],
        [22, -52],
      ],
      4,
      '#5e5866',
    );
    for (const x of [-15, 15]) {
      oval(c, x, -34, 14, 14, 'rgba(214,236,226,.95)', 5);
      p.blink
        ? line(
            c,
            [
              [x - 8, -34],
              [x + 8, -34],
            ],
            4,
          )
        : (oval(c, x + (p.look ? p.look[0] : 0) * 4, -33, 6, 7, INK, 0), oval(c, x - 3, -38, 2.4, 2.4, '#fff', 0));
      c.beginPath();
      c.arc(x, -34, 14, 0, 7);
      c.lineWidth = 4;
      c.strokeStyle = '#c9973f';
      c.stroke();
    }
    line(
      c,
      [
        [-3, -34],
        [3, -34],
      ],
      4,
      '#c9973f',
    );
    blob(
      c,
      [
        [-3, -30],
        [4, -30],
        [9, -12],
        [0, -10],
      ],
      '#dba888',
      4,
    );
    mouth(c, 0, -1, 8, m, -0.4);
    c.restore();
    // pen hand
    const pw = Math.sin(p.t * 5) * 3;
    oval(c, 40, 2, 13, 9, '#e8c4a6', 5);
    line(
      c,
      [
        [42 + pw, 4],
        [56 + pw, -34],
      ],
      7,
    );
    line(
      c,
      [
        [42 + pw, 4],
        [56 + pw, -34],
      ],
      3,
      '#e8dcc0',
    );
  }

  // the good ring out of Mother Sallow's case, stone downwards
  function ring(c) {
    oval(c, 0, 0, 10, 10, undefined, 9);
    c.lineWidth = 4;
    c.strokeStyle = '#d9a441';
    c.stroke();
    poly(
      c,
      [
        [-6, 12],
        [0, 6],
        [6, 12],
        [0, 20],
      ],
      '#8df0b4',
      3,
    );
  }

  // --- Evidence, a thread cat --------------------------------------------
  function cat(c, p) {
    const t = p.t,
      w = p.walk,
      sniff = p.sniff || 0,
      sit = p.sit || 0,
      y = -46,
      g = '#77758a',
      d = '#5a586e';
    // sitting: the front legs stay straight while everything else tips back on to her haunches
    const tip = -0.5 * sit,
      low = 14 * sit,
      turn = (x, q) => [
        -42 + (x + 42) * Math.cos(tip) - (q + 34) * Math.sin(tip),
        -34 + low + (x + 42) * Math.sin(tip) + (q + 34) * Math.cos(tip),
      ];
    if (sit)
      for (const x of [34, 48]) {
        const a = turn(x, y + 2);
        limb(c, [a, [a[0] + 2, a[1] / 2], [a[0] + 3, -4]], 9, x === 34 ? g : d);
      }
    c.save();
    c.translate(-42, -34 + low);
    c.rotate(tip);
    c.translate(42, 34);
    line(
      c,
      [
        [-52, y - 2],
        [-88, y - 20 + Math.sin(t * 2) * 8],
        [-84, y - 70 + Math.sin(t * 2.4) * 10],
        [-104 + Math.sin(t * 1.6) * 10, y - 92],
      ],
      17,
    );
    line(
      c,
      [
        [-52, y - 2],
        [-88, y - 20 + Math.sin(t * 2) * 8],
        [-84, y - 70 + Math.sin(t * 2.4) * 10],
        [-104 + Math.sin(t * 1.6) * 10, y - 92],
      ],
      9,
      d,
    );
    if (!sit)
      for (const [x, s] of [
        [-42, 0],
        [-26, 2],
        [34, 3.1],
        [48, 1],
      ]) {
        const a = w ? Math.sin(p.phase * 1.6 + s) * 18 : 0;
        limb(
          c,
          [
            [x, y + 6],
            [x + a * 0.4 - 3, y + 26],
            [x + a, -4],
          ],
          9,
          s === 2 || s === 1 ? g : d,
        );
      }
    blob(
      c,
      [
        [-58, y - 10],
        [-20, y - 22],
        [30, y - 16],
        [58, y - 22],
        [60, y + 6],
        [20, y + 10],
        [-30, y + 14],
        [-60, y + 8],
      ],
      g,
      7,
    );
    for (const x of [-34, -14, 6, 26])
      line(
        c,
        [
          [x, y - 17],
          [x + 4, y - 6],
        ],
        5,
        d,
      );
    c.restore();
    if (sit) {
      oval(c, -36, -31 * sit, 33, 30 * sit, g, 7);
      oval(c, -16, -7, 17 * sit, 6, g, 6);
    }
    const head = turn(72 + sniff * 4, y - 26 + sniff * (24 + (p.calm ? 0 : Math.sin(t * 16) * 1.5)));
    c.save();
    c.translate(...head);
    c.rotate(Math.sin(t * 1.3) * 0.08 + sniff * 0.25);
    poly(
      c,
      [
        [-22, -14],
        [-22, -46],
        [-2, -24],
      ],
      g,
      7,
    );
    poly(
      c,
      [
        [6, -24],
        [26, -44],
        [24, -12],
      ],
      g,
      7,
    );
    blob(
      c,
      [
        [-26, -16],
        [0, -28],
        [28, -16],
        [30, 6],
        [10, 20],
        [-12, 18],
        [-28, 4],
      ],
      g,
      7,
    );
    if (p.blink) {
      line(
        c,
        [
          [-14, -4],
          [-3, -4],
        ],
        4,
      );
      line(
        c,
        [
          [9, -4],
          [20, -4],
        ],
        4,
      );
    } else {
      oval(c, -8, -4, 7, 8, '#ffd84a', 4);
      oval(c, 14, -4, 7, 8, '#ffd84a', 4);
      oval(c, -7, -4, 2, 7, INK, 0);
      oval(c, 15, -4, 2, 7, INK, 0);
    }
    blob(
      c,
      [
        [0, 4],
        [8, 4],
        [4, 9],
      ],
      '#d98a8a',
      3,
    );
    for (const s of [-1, 1]) {
      line(
        c,
        [
          [4 + s * 12, 7],
          [4 + s * 34, 3],
        ],
        2,
        '#e9e4ef',
      );
      line(
        c,
        [
          [4 + s * 12, 10],
          [4 + s * 33, 14],
        ],
        2,
        '#e9e4ef',
      );
    }
    poly(
      c,
      [
        [-26, 4],
        [-25, -8],
        [-31, -14],
        [-34, -4],
      ],
      g,
      0,
    );
    if (p.has === 'skimmer') {
      line(
        c,
        [
          [-22, 14],
          [46, 16],
        ],
        9,
      );
      line(
        c,
        [
          [-22, 14],
          [46, 16],
        ],
        4,
        '#c9973f',
      );
      oval(c, 58, 18, 18, 12, '#d9ad55', 5);
      for (const q of [-7, 0, 7]) oval(c, 58 + q, 18, 2, 2, INK, 0);
    }
    if (p.has === 'ring') {
      c.save();
      c.translate(6, 26);
      ring(c);
      c.restore();
    }
    if (p.has === 'wool') {
      oval(c, 6, 22, 17, 16, '#b6362f', 6);
      line(
        c,
        [
          [-6, 16],
          [6, 22],
          [16, 32],
        ],
        3,
        '#e06a5a',
      );
      line(
        c,
        [
          [-4, 28],
          [6, 20],
          [18, 16],
        ],
        3,
        '#7c1f22',
      );
      line(
        c,
        [
          [0, 36],
          [-30, 60],
          [-60, 66],
          [-110, 60 + Math.sin(t * 3) * 6],
        ],
        4,
        '#b6362f',
      );
    }
    c.restore();
  }

  // --- the crab in the valve ---------------------------------------------
  function crab(c, p) {
    const t = p.t,
      w = p.walk ? Math.sin(p.phase * 2) : 0;
    for (const s of [-1, 1])
      for (const k of [0, 1, 2])
        limb(
          c,
          [
            [s * 30, -20],
            [s * (50 + k * 9), -34 + k * 7 + w * 5 * (k % 2 ? 1 : -1)],
            [s * (56 + k * 10), 0 - (k % 2 ? w : -w) * 4],
          ],
          6,
          '#b34a2c',
        );
    for (const s of [-1, 1]) {
      const o = p.bun ? -14 : Math.sin(t * 3 + s) * 5;
      limb(
        c,
        [
          [s * 34, -32],
          [s * 58, -46 + o],
        ],
        10,
        '#d2603a',
      );
      blob(
        c,
        [
          [s * 50, -50 + o],
          [s * 74, -48 + o],
          [s * 82, -74 + o],
          [s * 68, -66 + o],
          [s * 58, -84 + o],
          [s * 46, -68 + o],
        ],
        '#e07a48',
        6,
      );
    }
    blob(
      c,
      [
        [-46, -26],
        [-34, -48],
        [0, -56],
        [34, -48],
        [46, -26],
        [28, -8],
        [-28, -8],
      ],
      '#d2603a',
      7,
    );
    for (const q of [
      [-18, -38],
      [10, -42],
      [22, -30],
      [-28, -26],
      [-2, -24],
    ])
      oval(c, q[0], q[1], 4, 3, '#f0a070', 0);
    for (const s of [-1, 1]) {
      limb(
        c,
        [
          [s * 12, -48],
          [s * 15, -66],
        ],
        5,
        '#d2603a',
      );
      eye(c, s * 15, -72, 9, p.look || [0.2, 0], p.blink);
    }
    line(
      c,
      [
        [-12, -18],
        [0, -14],
        [12, -18],
      ],
      4,
    );
    poly(
      c,
      [
        [-20, -54],
        [20, -54],
        [16, -66],
        [-16, -66],
      ],
      '#c9973f',
      0,
    );
    if (p.bun) {
      oval(c, 0, -96, 32, 22, '#d99a4e', 7);
      line(
        c,
        [
          [-14, -104],
          [0, -108],
          [12, -105],
        ],
        4,
        '#f3c988',
      );
    }
  }

  // --- objects --------------------------------------------------------------
  const Items = {
    ledger(c) {
      poly(
        c,
        [
          [-30, -34],
          [26, -38],
          [32, 32],
          [-24, 38],
        ],
        '#7c2b34',
        7,
      );
      poly(
        c,
        [
          [26, -32],
          [32, -30],
          [35, 28],
          [30, 31],
        ],
        '#efe0b8',
        4,
      );
      line(
        c,
        [
          [-18, -18],
          [16, -20],
        ],
        5,
        '#e2b34a',
      );
      line(
        c,
        [
          [-16, -6],
          [10, -8],
        ],
        4,
        '#e2b34a',
      );
      line(
        c,
        [
          [-24, -34],
          [-17, 36],
        ],
        5,
        '#4d1a22',
      );
    },
    pole(c) {
      line(
        c,
        [
          [-34, 38],
          [24, -28],
        ],
        13,
      );
      line(
        c,
        [
          [-34, 38],
          [24, -28],
        ],
        7,
        '#9a6a3a',
      );
      line(
        c,
        [
          [18, -20],
          [30, -34],
        ],
        13,
      );
      line(
        c,
        [
          [18, -20],
          [30, -34],
        ],
        7,
        '#c9973f',
      );
      line(
        c,
        [
          [14, -34],
          [28, -36],
          [34, -22],
        ],
        7,
        '#c9973f',
      );
    },
    litpole(c) {
      Items.pole(c);
      blob(
        c,
        [
          [22, -38],
          [30, -62],
          [38, -40],
          [34, -30],
          [26, -30],
        ],
        '#ff9b2e',
        5,
      );
      blob(
        c,
        [
          [27, -38],
          [31, -50],
          [35, -38],
          [31, -33],
        ],
        '#ffe9a0',
        0,
      );
    },
    wool(c) {
      oval(c, 0, 0, 31, 29, '#b6362f', 7);
      for (const k of [-16, -6, 4, 14])
        line(
          c,
          [
            [-24, k - 4],
            [0, k + 8],
            [24, k - 6],
          ],
          3,
          k % 4 ? '#e06a5a' : '#7c1f22',
        );
      line(
        c,
        [
          [20, 20],
          [36, 32],
          [44, 24],
        ],
        5,
        '#b6362f',
      );
    },
    skimmer(c) {
      line(
        c,
        [
          [-34, 34],
          [8, -8],
        ],
        13,
      );
      line(
        c,
        [
          [-34, 34],
          [8, -8],
        ],
        6,
        '#c9973f',
      );
      oval(c, 16, -16, 24, 20, '#d9ad55', 7, -0.7);
      for (const [x, y] of [
        [8, -12],
        [16, -20],
        [24, -26],
        [20, -10],
        [10, -22],
      ])
        oval(c, x, y, 2.6, 2.6, INK, 0);
    },
    bun(c) {
      blob(
        c,
        [
          [-34, 8],
          [-26, -18],
          [0, -28],
          [28, -18],
          [34, 8],
          [20, 20],
          [-20, 20],
        ],
        '#d99a4e',
        7,
      );
      line(
        c,
        [
          [-14, -14],
          [2, -18],
          [14, -12],
        ],
        5,
        '#f3c988',
      );
      for (const [x, y] of [
        [-10, 0],
        [4, -4],
        [16, 4],
        [-20, 6],
      ])
        oval(c, x, y, 2.4, 1.8, '#8a4e1e', 0);
    },
    ref(c) {
      poly(
        c,
        [
          [-26, -36],
          [26, -32],
          [22, 36],
          [-30, 32],
        ],
        '#efe0b8',
        6,
      );
      for (const y of [-20, -8, 4])
        line(
          c,
          [
            [-18, y],
            [14, y + 2],
          ],
          4,
          '#5a4a58',
        );
      line(
        c,
        [
          [-14, 20],
          [-2, 12],
          [4, 22],
          [14, 14],
        ],
        4,
        '#3c4568',
      );
      oval(c, 12, 26, 9, 9, '#4f7a42', 5);
    },
  };
  return { tobin, pel, tull, quibb, cat, ring, crab, Items, line, oval, blob, poly };
})();

export { Cast, INK, STRIDE };
