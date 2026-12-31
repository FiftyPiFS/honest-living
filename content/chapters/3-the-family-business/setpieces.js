/* The parts of chapter three that move things about. The scenes call these with "run NAME", and ask the checks with "is NAME". */
import { T } from '../../../src/engine/draw.js';
import { G, actor } from '../../../src/engine/state.js';

const pieces = {
  // Uncle Maddock's stories keep Gran laughing for a while
  'story-starts': () => {
    G.f.telling = T + 26;
  },
  'story-ends': () => {
    G.f.telling = T + 14;
  },
  'round-the-table': () => {
    actor.x = 700;
    actor.y = 890;
  },
};
const checks = { laughing: () => G.f.telling > T };

export { checks, pieces };
