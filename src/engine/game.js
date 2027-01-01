/* Starting, continuing, repairing old saves, and the title screen. */
import { CHAPTERS } from '../../content/chapters/index.js';
import { ROOMS } from '../../content/rooms/index.js';
import { beginChapter } from '../script/run.js';
import { drawInv } from './bag.js';
import { $ } from './dom.js';
import { cutTo, load, loop, showLabels } from './draw.js';
import { line, listen, run } from './input.js';
import { picture, progress, ready } from './loading.js';
import { startMenus, title } from './menu.js';
import { music } from './move.js';
import { ac, audio } from './sound.js';
import { G, actor, anim, chapter, fresh, has, setG, setLit, setStarted, skip, started } from './state.js';

let marks = [];
window.claude?.hot?.snapshot?.(() => ({ G, started }));
// saves from before these were fixed could be stuck for good: hand back whatever went missing
// two rooms had other names, when chapter two went over the mountains by train
const MOVED = { summit: 'coldstore', train: 'truck' };
function saved() {
  const s = JSON.parse(localStorage.getItem('honest-living'));
  if (!s?.f) return s;
  for (const was in MOVED) {
    if (s.room === was) s.room = MOVED[was];
    if (s.f['v_' + was]) s.f['v_' + MOVED[was]] = 1;
  }
  return s;
}
function mend() {
  const f = G.f;
  if (f.ch3 && !f.ch5 && !has('order')) {
    G.inv.push('order');
    const l = G.led.find(q => q[0] === 'gap');
    if (l) l[1] = 0;
  }
  if (f.ch5 && f.cosyoff && f.muffled) {
    f.muffled = 0;
    if (!has('cosy') && G.led.some(l => l[0] === 'cosy' && !l[1])) G.inv.push('cosy');
  }
  // turning the sluice a second time used to empty his bag. This is everything he must be holding, going by what has happened since chapter two
  if (!f.ch3) return;
  const owed = i => G.led.some(l => l[0] === i && !l[1]);
  const held = {
    badge: f.badge,
    thimble: owed('thimble'),
    spoon: owed('spoon'),
    parrot: owed('parrot'),
    trambell: owed('trambell'),
    coat: f.coat && !f.coatback,
    pawn: f.bellask && !G.led.some(l => l[0] === 'trambell'),
    release: f.form12 && !f.freed && !has('signedrelease'),
    tophat: f.hatted && !f.inspector,
    ...Object.fromEntries(['gran', 'maddock', 'fen', 'evidence'].map(i => [i, f.ch4 && !f.ch5])),
    ...Object.fromEntries(
      ['quill', 'hands', 'tiara', 'asterisk', 'trumpet', 'jailkeys'].map(i => [i, f.ch5 && owed(i)]),
    ),
    cosy: owed('cosy') && !f.muffled,
    bunbag: f.starback && !f.crabout,
  };
  for (const i in held) if (held[i] && !has(i)) G.inv.push(i);
}
const mark = () =>
  Object.values(ROOMS).flatMap(r => (r.npcs || []).map(n => [n, { walk: 0, phase: 0, flip: undefined, ...n }])); // where everybody stands before anything has happened
async function begin(how) {
  audio();
  ac?.resume?.();
  $('#title').hidden = true;
  $('#hud').hidden = false;
  Object.assign(anim, {
    umb: 0,
    quill: 0,
    sit: 0,
    water: 0,
    truck: null,
    red: 0,
    speed: 1,
    ox: 0,
    landed: 0,
    happy: 0,
    ring: 0,
    needle: undefined,
    doze: undefined,
    loot: '',
    cage: undefined,
    buns: [],
  });
  for (const [n, was] of marks) Object.assign(n, was);
  actor.mood = 0;
  actor.pole = 0;
  actor.tool = '';
  actor.visit = (actor.visit || 0) + 1;
  if (how === 'cont') {
    if (G.room === 'ship' && G.f.scrubbed) {
      G.room = 'rock';
      G.x = 330;
      G.y = 890;
      G.inv = [...G.inv.filter(i => !/brush/.test(i) && i !== 'pole'), 'pole'];
    }
    if (G.f.wet) anim.water = anim.umb = 1;
    mend();
    G.f.telling = 0;
  } else setG(fresh()); // telling is timed by a clock that starts again with the page
  const c = CHAPTERS[['one', 'two', 'three', 'four', 'five'].indexOf(how)];
  if (c) {
    c.start?.();
    if (c.at) [G.room, G.x, G.y] = c.at;
  }
  await load(G.room);
  actor.x = G.x;
  actor.y = G.y;
  cutTo(G.x);
  setLit(G.f.lit ? 1 : 0);
  setStarted(true);
  music(G.room);
  $('#place').textContent = ROOMS[G.room].name;
  drawInv();
  line();
  if (c) run(() => beginChapter(c.number));
}
const kept = () => {
  try {
    const s = saved();
    return !!(s?.f && ROOMS[s.room] && !s.f.end && Object.keys(s.f).length);
  } catch (e) {
    return false;
  }
};
function sure() {
  return new Promise(r => {
    const o = $('#over'),
      done = v => {
        o.hidden = true;
        r(v);
      };
    o.innerHTML =
      '<div class="end"><h2>Start again?</h2><p>You have a game in progress. Starting here will replace it.</p></div><div class="row"><button class="big" id="keep">Keep my game</button><button class="big" id="wipe">Start again</button></div>';
    o.hidden = false;
    $('#keep').onclick = () => done(false);
    $('#wipe').onclick = () => done(true);
    $('#keep').focus();
  });
}
function boot(story) {
  marks = mark();
  listen();
  startMenus();
  $('#hint').onclick = () => {
    showLabels();
  };
  document.querySelectorAll('[data-ch]').forEach(
    b =>
      (b.onclick = async () => {
        b.closest('dialog')?.close();
        if (!kept() || (await sure())) begin(b.dataset.ch);
      }),
  );
  $('#cont').onclick = () => begin('cont');
  $('#map').onclick = $('#card').onclick = () => skip?.();
  document.addEventListener('visibilitychange', () => {
    if (ac) document.hidden ? ac.suspend() : ac.resume();
  });
  addEventListener('keydown', e => {
    if (e.key === ' ' && skip && !e.target.closest('button')) {
      e.preventDefault();
      skip();
    }
  });
  // the first room, the title screen's own pictures, the lettering and the story
  const parts = [0, 0, 0, 0],
    got = (i, q) => {
      parts[i] = q;
      progress(parts[0] * 0.7 + parts[1] * 0.2 + parts[2] * 0.05 + parts[3] * 0.05);
    };
  Promise.all([
    load('market', q => got(0, q)),
    Promise.all(['art/hero.webp', 'art/title.webp'].map(f => picture(f))).then(() => got(1, 1)),
    Promise.all(
      [
        '400 20px "Chelsea Market"',
        '500 20px "Alegreya Sans"',
        '700 20px "Alegreya Sans"',
        '800 20px "Alegreya Sans"',
      ].map(f => document.fonts.load(f).catch(() => {})),
    ).then(() => got(2, 1)),
    story.then(() => got(3, 1)),
  ]).then(() => {
    ready();
    $('#menu').hidden = false;
    requestAnimationFrame(loop);
    title();
    const start = d => {
      let s = d?.G;
      if (!s)
        try {
          s = saved();
        } catch (e) {}
      if (s?.f && ROOMS[s.room] && !s.f.end && Object.keys(s.f).length) {
        setG(s);
        $('#cont').hidden = false;
        $('#cont small').textContent =
          `Chapter ${['one', 'two', 'three', 'four', 'five'][chapter() - 1]}, ${ROOMS[s.room].name}`;
        $('#new').classList.add('quiet');
        if (d?.started) begin('cont');
      }
    };
    window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
  });
}

export { boot, mend };
