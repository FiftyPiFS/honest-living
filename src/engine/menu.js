/* The title screen's menus, the one behind the Menu button, and what the settings do. */
import { goOffline, installer, newVersion } from '../offline.js';
import { overlay } from './covers.js';
import { $, setCalm } from './dom.js';
import { showLabels } from './draw.js';
import { change, settings } from './settings.js';
import { levels } from './sound.js';
import { setPaused, setStarted, skip, started } from './state.js';

const root = document.documentElement;
const APPLY = { sound: levels, music: levels, effects: levels, calm: setCalm, size: v => (root.dataset.size = v) };
const set = (k, v) => {
  change(k, v);
  APPLY[k]?.(v);
};
const show = id => {
  const d = $('#' + id);
  if (!d.open) d.showModal();
  d.scrollTop = 0;
};
const pause = () => {
  if (started && $('#over').hidden) {
    setPaused(true);
    show('pause');
  }
};
const fill = () =>
  document
    .querySelectorAll('[data-set]')
    .forEach(e => (e[e.type === 'checkbox' ? 'checked' : 'value'] = settings[e.dataset.set]));

function startMenus() {
  for (const k in settings) APPLY[k]?.(settings[k]);
  document.querySelectorAll('[data-open]').forEach(
    b =>
      (b.onclick = () => {
        fill();
        show(b.dataset.open);
      }),
  );
  document.querySelectorAll('dialog').forEach(d => {
    d.querySelector('[data-close]').onclick = () => d.close();
    d.onclick = e => {
      if (e.target === d && e.clientY) {
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      }
    };
  });
  $('#pause').addEventListener('close', () => setPaused(false));
  document
    .querySelectorAll('[data-set]')
    .forEach(
      e =>
        (e.oninput = () =>
          set(e.dataset.set, e.type === 'checkbox' ? e.checked : e.type === 'range' ? +e.value : e.value)),
    );
  $('#pausing').onclick = pause;
  $('#quit').onclick = () => location.reload(); // the save is from the last thing he finished doing, so nothing half done is kept
  $('#story').onclick = () => {
    $('#help').close();
    $('#pause').close();
    overlay($('#pitch').innerHTML, 'Back');
  };
  const full = $('#full input');
  $('#full').hidden = !document.fullscreenEnabled;
  full.onchange = () =>
    (full.checked ? root.requestFullscreen() : document.exitFullscreen()).catch(() => {
      full.checked = !!document.fullscreenElement;
    });
  document.addEventListener('fullscreenchange', () => (full.checked = !!document.fullscreenElement));
  addEventListener('keydown', e => {
    if (!started || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      e.preventDefault();
      skip ? skip() : pause();
    }
    if (k === 'l') showLabels();
    if (k === 'm') set('sound', !settings.sound);
  });
  installer({ button: $('#install'), confirm: $('#doinstall'), how: $('#how'), open: () => show('installing') });
  goOffline(text => {
    $('#offline').textContent = text;
  });
}
// each time the title screen appears
const title = () =>
  newVersion(update => {
    const b = $('#update');
    b.hidden = false;
    b.onclick = update;
  });

function toTitle() {
  setStarted(false);
  $('#hud').hidden = true;
  $('#title').hidden = false;
  $('#cont').hidden = true;
  title();
}

export { startMenus, title, toTitle };
