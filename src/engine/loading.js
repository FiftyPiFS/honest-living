/* The loading screen. It is already up when the page opens; later it only comes back if a room is slow to arrive. */
import { $ } from './dom.js';
import { settings } from './settings.js';

const SLOW = 500, box = $('#boot'), words = box.querySelector('p'), again = box.querySelector('button'), usual = words.textContent, pause = ms => new Promise(r => setTimeout(r, ms));
let loads = 0, timer = 0;
const progress = q => box.style.setProperty('--p', q);
const show = () => { progress(0); box.classList.remove('done'); box.hidden = false; };
const hide = () => { box.hidden = true; };
// the first time it's opened, he gets to land and light the lamp before the title appears
async function ready() {
  progress(1); let seen = settings.calm; try { seen ||= sessionStorage.getItem('honest-living-opened'); sessionStorage.setItem('honest-living-opened', '1'); } catch (e) {}
  if (!seen) await pause(Math.max(250, 1500 - performance.now())); box.classList.add('done'); if (!settings.calm) await pause(300); hide();
}
// shows how `work` is getting on, if it takes long enough to notice
async function during(work) {
  if (!loads++) { progress(0); timer = setTimeout(show, SLOW); }
  try { return await work; } finally { if (!--loads) { clearTimeout(timer); hide(); } }
}
// something won't come. Settles when the player asks to try again
let asking = null;
const stuck = () => asking ||= new Promise(r => {
  if (box.hidden) show(); box.classList.add('stuck'); words.textContent = "Some of the pictures didn't arrive. Check your connection."; again.hidden = false; again.focus();
  again.onclick = () => { asking = null; box.classList.remove('stuck'); words.textContent = usual; again.hidden = true; r(); };
});
// a picture, asked for three times before giving up
const picture = (src, made = () => {}, tries = 3) => new Promise(r => { const go = n => { const i = new Image(); made(i); i.onload = () => r(i); i.onerror = () => n > 1 ? setTimeout(go, 600, n - 1) : stuck().then(() => go(tries)); i.src = src; }; go(tries); });

export { during, picture, progress, ready };
