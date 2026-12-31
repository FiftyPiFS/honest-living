/* Finds files that import each other in a circle. Which of them runs first is then a matter of luck, and none can be tested without the rest. */
import { posix } from 'node:path';

// files: { path: code }. Returns the first circle it meets, as a list of paths, or null
export function circle(files) {
  const done = new Set(),
    path = [];
  const follow = f => {
    if (path.includes(f)) return [...path.slice(path.indexOf(f)), f];
    if (done.has(f) || !(f in files)) return null;
    path.push(f);
    for (const [, to] of files[f].matchAll(/^(?:import|export)\b[^;]*?'(\.[^']+)';/gm)) {
      const found = follow(posix.join(posix.dirname(f), to));
      if (found) return found;
    }
    path.pop();
    done.add(f);
    return null;
  };
  for (const f in files) {
    const found = follow(f);
    if (found) return found;
  }
  return null;
}
