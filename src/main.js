/* Starts the game, with the story arriving alongside the first pictures. */
import './art/cast.js';
import './art/cast-journey.js';
import './art/cast-harbour.js';
import './art/crowd.js';
import './art/cast-family.js';
import { CHAPTERS } from '../content/chapters/index.js';
import { ROOMS } from '../content/rooms/index.js';
import { boot } from './engine/game.js';
import { loadScenes } from './script/load.js';

window.arrived?.(); // see play.html. An older one has no such thing
boot(loadScenes(CHAPTERS, Object.keys(ROOMS)));
