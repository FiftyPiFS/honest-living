/* What the player has chosen in Settings. Kept apart from the save, so starting again doesn't lose it. */
const KEY = 'honest-living-settings';
const settings = {
  sound: true,
  music: 8,
  effects: 8,
  pace: 'normal',
  size: 'normal',
  labels: false,
  calm: !!matchMedia('(prefers-reduced-motion:reduce)').matches,
};
try {
  const kept = JSON.parse(localStorage.getItem(KEY));
  for (const k in settings) if (typeof kept?.[k] === typeof settings[k]) settings[k] = kept[k];
} catch (e) {}
const chosen = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {
    return {};
  }
};
// only what was actually changed is written down, so the rest can still follow the device
const change = (k, v) => {
  settings[k] = v;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...chosen(), [k]: v }));
  } catch (e) {}
};

export { change, settings };
