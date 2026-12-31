/* The harbour's own: Bett Keel, harbourmaster, and the gull who thinks her hat is a berth. */
import { Cast, INK } from './cast.js';

(() => {
  const { line, oval, blob, poly } = Cast;
  const bone = (c, p, w, col) => { for (const [k, q] of [[w + 8, INK], [w, col]]) { c.beginPath(); p.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.lineJoin = c.lineCap = 'round'; c.lineWidth = k; c.strokeStyle = q; c.stroke(); } };
  const eye = (c, x, y, r, look, blink) => { if (blink) return line(c, [[x - r, y], [x, y + 3], [x + r, y]], 4); oval(c, x, y, r, r * 1.15, '#fff6e2', 5); oval(c, x + look[0] * r * .42, y + look[1] * r * .4, r * .42, r * .46, INK, 0); };
  Cast.keel = (c, p) => {
    const b = Math.sin(p.t * 1.4) * 1.6, m = p.notrumpet ? Math.min(.35, p.mouth) : p.mouth, L = p.look || [.5, 0], loud = m > .15 && !p.notrumpet ? 1 : 0;
    for (const x of [-20, 16]) blob(c, [[x - 18, -46], [x + 13, -46], [x + 18, -20], [x + 36, -14], [x + 38, 1], [x - 20, 1]], '#2a2430');
    for (const [x, q] of [[-18, '#d9cfba'], [15, '#efe6d2']]) { line(c, [[x, -110], [x - 1, -44]], 29); line(c, [[x, -110], [x - 1, -44]], 21, q); }
    // far arm, on the hip
    bone(c, [[36, -252 + b], [70, -206 + b], [40, -166 + b]], 24, '#1f3654');
    const coat = [[-42, -262 + b], [0, -276 + b], [44, -262 + b], [54, -180 + b], [66, -84], [40, -74], [14, -112], [-10, -112], [-40, -72], [-70, -84], [-54, -180 + b]]; blob(c, coat, '#2f4f78'); c.save(); c.beginPath(); c.rect(-100, -300, 74, 260); c.clip(); blob(c, coat.map(([x, y]) => [x * .98, y]), '#213a5c', 0); c.restore();
    blob(c, [[-12, -268 + b], [20, -268 + b], [24, -190 + b], [16, -128], [-10, -128], [-14, -190 + b]], '#f0e6cf', 6); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { line(c, [[4 + s * 22, -236 + i * 27 + b], [4 + s * 36, -238 + i * 27 + b]], 6, '#d9a93f'); oval(c, 4 + s * 21, -236 + i * 27 + b, 5, 5, '#d9a93f', 3); }
    for (const x of [-42, 42]) { blob(c, [[x - 19, -262 + b], [x, -272 + b], [x + 19, -262 + b], [x + 16, -250 + b], [x - 16, -250 + b]], '#d9a93f', 6); for (const q of [-11, -3, 5, 13]) line(c, [[x + q, -250 + b], [x + q, -238 + b]], 5, '#b8862e'); }
    line(c, [[-56, -140], [0, -130], [58, -140]], 15); line(c, [[-56, -140], [0, -130], [58, -140]], 8, '#6b3b2a');
    // head, plait and hat
    c.save(); c.translate(4, -272 + b); c.rotate((p.tilt || 0) + Math.sin(p.t * .9) * .02 - loud * .06);
    blob(c, [[-34, -30], [-48, 10], [-44, 60], [-52, 104], [-36, 112], [-26, 62], [-24, 10], [-18, -20]], '#b9b3c2', 7); for (const y of [22, 44, 66, 88]) line(c, [[-46, y], [-30, y + 6]], 4, '#8d8798'); line(c, [[-50, 100], [-34, 104]], 8, '#b6362f');
    blob(c, [[-36, -72], [0, -84], [38, -72], [46, -38], [36, 0], [8, 14], [-22, 4], [-40, -30]], '#a9714f'); c.save(); c.beginPath(); c.rect(-60, -100, 38, 130); c.clip(); blob(c, [[-36, -71], [0, -83], [-10, 10], [-22, 3], [-39, -30]], '#8f5c40', 0); c.restore();
    eye(c, -6, -42, 9, L, p.blink); eye(c, 23, -42, 9, L, p.blink); line(c, [[-20, -52], [-6, -60], [6, -54]], 6, '#d8d2dc'); line(c, [[12, -54], [25, -60], [38, -52]], 6, '#d8d2dc'); for (const q of [[-22, -36, -30, -40], [-22, -31, -31, -31], [37, -34, 44, -37]]) line(c, [[q[0], q[1]], [q[2], q[3]]], 3, '#7a4c34');
    blob(c, [[6, -40], [28, -24], [24, -14], [2, -16]], '#96603f', 5); if (!loud && m < .15) line(c, [[-4, 1], [10, 4], [24, -1]], 5); else oval(c, 12, 2, 9, 6 + m * 5, '#5b1424', 5);
    blob(c, [[-70, -62], [-56, -92], [-20, -104], [4, -132], [30, -104], [66, -96], [84, -64], [46, -72], [6, -78], [-34, -70]], '#22324c'); line(c, [[-62, -68], [-30, -80], [6, -88], [44, -82], [74, -72]], 5, '#d9a93f'); oval(c, 6, -104, 10, 10, '#d9a93f', 5);
    // the gull
    c.save(); c.translate(-20, -106); c.scale(.66, .66); c.rotate(loud * -.12); blob(c, [[-52, -20], [-16, -44], [22, -42], [36, -26], [16, -4], [-20, -2]], '#f4f6fb', 8); blob(c, [[-66, -22], [-28, -38], [10, -33], [0, -18], [-32, -12]], '#8d9bb4', 8); const g = Math.sin(p.t * 1.7) * 4; blob(c, [[12, -28], [14, -62 + g], [30, -72 + g], [46, -62 + g], [44, -42 + g], [32, -26]], '#f4f6fb', 8); poly(c, [[43, -62 + g], [70, -54 + g], [44, -47 + g]], '#e0a030', 6); oval(c, 33, -58 + g, 4, loud ? 5 : 3, INK, 0); c.restore();
    c.restore();
    // near arm and speaking trumpet
    if (loud) { bone(c, [[-40, -252 + b], [-62, -206 + b], [-8, -262 + b]], 25, '#365a88'); c.save(); c.translate(20, -272 + b); c.rotate(-.10); poly(c, [[0, -7], [70, -30], [74, 34], [0, 9]], '#c9973f', 7); oval(c, 74, 2, 9, 33, '#8a5f22', 6); c.restore(); oval(c, 0, -266 + b, 13, 12, '#a9714f', 6); }
    else { bone(c, [[-40, -252 + b], [-60, -200], [-34, -156 + b]], 25, '#365a88'); if (!p.notrumpet) { c.save(); c.translate(-30, -150 + b); c.rotate(1.25); poly(c, [[-6, -7], [60, -26], [64, 28], [-6, 9]], '#c9973f', 7); oval(c, 64, 1, 8, 28, '#8a5f22', 6); c.restore(); } oval(c, -30, -150 + b, 13, 12, '#a9714f', 6); }
  };
  Cast.tug = (c, t) => { blob(c, [[-70, 0], [-62, 26], [50, 28], [82, -2], [84, -14], [40, -6], [-60, -6]], '#6f3038', 7); line(c, [[-62, 6], [60, 6]], 5, '#efe0b8'); poly(c, [[-34, -8], [22, -8], [22, -40], [-34, -40]], '#e6d6b8', 6); for (const x of [-26, -6, 10]) poly(c, [[x, -32], [x + 11, -32], [x + 11, -20], [x, -20]], '#ffc25e', 4); poly(c, [[-22, -40], [-4, -40], [-6, -78], [-20, -78]], '#2c2834', 6); line(c, [[-21, -66], [-5, -66]], 8, '#c9523f'); line(c, [[44, -8], [44, -52]], 5); oval(c, 44, -54, 5, 5, '#ffe08a', 4); };
  Cast.Items.gap = c => Cast.Items.form(c);
})();
