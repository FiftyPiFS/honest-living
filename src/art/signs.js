/* Painted wooden signs for the ways out. A room lists its own in `signs`:
   { to, at: [x, y], w, text, small, points, post, tilt, wood, when }
   `to` is the hotspot it's a sign for: tapping the sign is the same as tapping that. `at` is the middle of the board. `text` can be several lines. `points` is 'left' or 'right'.
   `post` is the ground it stands on; leave it out for a sign nailed to a wall. */
import { ctx } from '../engine/dom.js';
import { view } from '../engine/state.js';

const FACE = '"Chelsea Market",serif';
const height = s => 22 + [].concat(s.text).length * 32 + (s.small ? 22 : 0);

function board(w, h, points) { // an arrow-ended plank, or a plain one
  const x = w / 2, y = h / 2, tip = Math.min(30, h * .4); ctx.beginPath();
  if (points === 'left') { ctx.moveTo(-x, 0); ctx.lineTo(-x + tip, -y); } else ctx.moveTo(-x, -y);
  if (points === 'right') { ctx.lineTo(x - tip, -y); ctx.lineTo(x, 0); ctx.lineTo(x - tip, y); } else { ctx.lineTo(x, -y + 2); ctx.lineTo(x - 2, y); }
  if (points === 'left') ctx.lineTo(-x + tip, y); else ctx.lineTo(-x + 3, y - 1);
  ctx.closePath();
}

function sign(s) {
  const { at: [x, y], w, points, wood = '#6b4632' } = s, lines = [].concat(s.text), h = height(s), nudge = points === 'left' ? 9 : points === 'right' ? -9 : 0;
  ctx.save(); ctx.translate((x - view.x) * view.s, y * view.s - view.y); ctx.scale(view.s, view.s);
  if (s.post) {
    const g = ctx.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#7a5038'); g.addColorStop(.5, '#5a3826'); g.addColorStop(1, '#2c1a18');
    ctx.fillStyle = 'rgba(20,10,30,.3)'; ctx.beginPath(); ctx.ellipse(6, s.post - y, 30, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.fillRect(-8, -h / 2 - 14, 16, s.post - y + h / 2 + 14);
  }
  ctx.rotate(s.tilt || 0);
  ctx.save(); ctx.translate(4, 7); board(w, h, points); ctx.fillStyle = 'rgba(12,6,18,.5)'; ctx.fill(); ctx.restore();
  board(w, h, points); ctx.fillStyle = wood; ctx.fill();
  ctx.save(); ctx.clip();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(255,220,170,.22)'); g.addColorStop(.35, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,4,20,.42)'); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 1.6; for (let i = 1; i < h / 7; i++) { const q = -h / 2 + i * 7; ctx.strokeStyle = i % 3 ? 'rgba(20,8,12,.2)' : 'rgba(255,215,160,.12)'; ctx.beginPath(); ctx.moveTo(-w / 2, q + Math.sin(i * 2.1) * 2); ctx.bezierCurveTo(-w / 6, q + Math.sin(i) * 5, w / 6, q - Math.sin(i * 1.7) * 5, w / 2, q + Math.cos(i) * 2); ctx.stroke(); }
  ctx.restore();
  board(w, h, points); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(26,12,20,.75)'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const write = (t, size, ty) => { ctx.font = `${size}px ${FACE}`; ctx.fillStyle = 'rgba(20,8,14,.75)'; ctx.fillText(t, nudge + 1.5, ty + 2.5, w - 34); ctx.fillStyle = '#ead2a6'; ctx.fillText(t, nudge, ty, w - 34); };
  lines.forEach((t, i) => write(t, 28, -h / 2 + 27 + i * 32)); if (s.small) write(s.small, 17, h / 2 - 20);
  ctx.restore();
}

const showing = room => (room.signs || []).filter(s => !s.when || s.when());
const drawSigns = room => showing(room).forEach(sign);
const signAt = (room, x, y) => showing(room).find(s => Math.abs(x - s.at[0]) <= s.w / 2 && Math.abs(y - s.at[1]) <= height(s) / 2)?.to;

export { drawSigns, signAt };
