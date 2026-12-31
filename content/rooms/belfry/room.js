/* The Belfry */
import { Cast } from '../../../src/art/cast.js';
import { ctx } from '../../../src/engine/dom.js';
import { T } from '../../../src/engine/draw.js';
import { F, anim, view } from '../../../src/engine/state.js';

const room_belfry = { name: 'The Belfry', w: 2100, bg: 'belfry.webp', mid: 'belfry_mid.webp', fg: 'belfry_fg.webp', y0: 830, y1: 1000, x0: 150, x1: 1960, tint: ['rgba(190,200,255,.12)', 'rgba(24,22,84,.44)'], rim: '#ffd89a', tune: 'rock', glows: [[420, 485, 110], [1690, 500, 110]],
  first: `t: The top of the Spire.
    ~400
    t: You can see everything. You can see the lighthouses. You can see the ships coming in. You can see all the way down to where you can't see.
    t: And that's the last bell. I've heard it every night of my life. I didn't know it was so BIG.`,
  npcs: [{ who: 'holm', x: 330, y: 880, s: .9, h: 370, when: () => F().holmup, pose: () => ({ nopen: 1 }) }], after: () => cosyOn(),
  spots: [['bell5', 'the last bell', 880, 230, 340, 360, [1050, 880]], ['rope5', 'bell rope', 1240, 440, 100, 330, [1230, 880]], ['bsign', 'sign', 1400, 550, 190, 230, [1480, 880]], ['bchair', "bell-ringer's chair", 1690, 590, 170, 200, [1680, 880]], ['btable', 'table', 1870, 620, 140, 160, [1860, 880]], ['hatch', 'hatch', 100, 620, 210, 220, [330, 890]], ['bview', 'all of Solgram', 250, 150, 1550, 480, [900, 880]]] };

function cosyOn() { if (!F().muffled) return; const sw = Math.sin(T * 9) * (anim.ring || 0) * 14; ctx.save(); ctx.translate((1050 - view.x) * view.s, 300 * view.s - view.y); ctx.scale(view.s, view.s); ctx.rotate(sw * .004); Cast.blob(ctx, [[-192, 262], [-150, 190], [-112, 60], [-90, -20], [0, -46], [90, -20], [112, 60], [150, 190], [192, 262], [90, 292], [-90, 292]], '#c23a30', 9); for (const [y, w, c] of [[30, 104, '#e0a726'], [95, 122, '#4f7796'], [160, 140, '#e6dcc8'], [222, 168, '#7f9f4a']]) { Cast.line(ctx, [[-w, y], [0, y + 14], [w, y]], 20); Cast.line(ctx, [[-w, y], [0, y + 14], [w, y]], 13, c); } Cast.oval(ctx, 0, -52, 30, 30, '#e0a726', 8); ctx.restore(); }

export { room_belfry };
