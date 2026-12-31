/* Loads the art, then the story, then starts the game. */
import './art/cast.js';
import './art/cast-journey.js';
import './art/cast-harbour.js';
import './art/crowd.js';
import './art/cast-family.js';
import { CHAPTERS } from '../content/chapters/index.js';
import { ROOMS } from '../content/rooms/index.js';
import { boot } from './engine/game.js';
import { loadScenes } from './script/run.js';

await loadScenes(CHAPTERS, Object.keys(ROOMS));
boot();
