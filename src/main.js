/* Loads the art, then the story, then starts the game. */
import './art/cast.js';
import './art/cast-journey.js';
import './art/cast-harbour.js';
import './art/crowd.js';
import './art/cast-family.js';
import { CHAPTERS, SCENE_ROOMS, setupChapters } from '../content/chapters/index.js';
import { boot } from './engine/game.js';
import { loadScenes } from './script/run.js';

setupChapters();
await loadScenes(CHAPTERS, SCENE_ROOMS);
boot();
