/* Loads the art, then the story, then starts the game. */
import './art/cast.js';
import './art/cast-journey.js';
import './art/cast-harbour.js';
import './art/crowd.js';
import './art/cast-family.js';
import { setupChapters } from '../content/chapters/index.js';
import { boot } from './engine/game.js';

setupChapters();
boot();
