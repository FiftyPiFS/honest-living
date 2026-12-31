/* Installing the game as an app, and keeping a copy of it so that it plays without a connection. sw.js does the keeping. */
const local = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
const installed = () =>
  matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone === true;
let asked = null,
  onAsk;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  asked = e;
  onAsk?.();
});

// a copy on the player's own machine would hide a developer's changes, so there it has to be asked for: play.html?offline
async function goOffline(say) {
  if (!navigator.serviceWorker || !window.isSecureContext || (local() && !/[?&]offline\b/.test(location.search)))
    return say('');
  if (navigator.connection?.saveData && !navigator.serviceWorker.controller)
    return say("Your device is saving data, so the game hasn't been downloaded for playing offline.");
  say('Downloading the game, so it can be played offline.');
  try {
    const r = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }),
      w = r.active || r.installing || r.waiting;
    const ready = () => {
      say('Downloaded. The game will play without a connection.');
      document.documentElement.dataset.offline = 'ready';
    };
    if (r.active) return ready();
    w.addEventListener('statechange', () => {
      if (w.state === 'activated') {
        ready();
        navigator.storage?.persist?.();
      }
      if (w.state === 'redundant')
        say("The game couldn't be downloaded for playing offline. It will try again next time.");
    });
  } catch (e) {
    say("This browser can't keep the game for playing offline.");
  }
}
// calls back if a newer game has been downloaded and is waiting. Taking it reloads the page
async function newVersion(tell) {
  const r = await navigator.serviceWorker?.getRegistration().catch(() => null);
  if (!r) return;
  const offer = () => {
    if (r.waiting && navigator.serviceWorker.controller)
      tell(() => {
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
        r.waiting.postMessage('take over');
      });
  };
  offer();
  r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', offer));
}
// the Install button: the browser's own prompt where there is one, and directions where there isn't
function installer({ button, confirm, how, open }) {
  if (installed()) {
    button.hidden = true;
    return;
  }
  const apple =
    /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const explain = () => {
    confirm.hidden = !asked;
    how.textContent = asked
      ? 'It gets its own icon and window, and plays without a connection.'
      : apple
        ? 'Tap the Share button, then Add to Home Screen. The game gets its own icon and plays without a connection.'
        : "Look for Install, or Add to Home screen, in your browser's menu. If it isn't there, this browser can't install games, but you can still play here.";
  };
  button.onclick = () => {
    explain();
    open();
  };
  onAsk = explain;
  confirm.onclick = async () => {
    const e = asked;
    asked = null;
    confirm.closest('dialog')?.close();
    await e.prompt();
  };
  addEventListener('appinstalled', () => {
    button.hidden = true;
  });
}

export { goOffline, installer, newVersion };
