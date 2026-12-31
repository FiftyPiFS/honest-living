/* The page: the canvas and a shorthand for finding things. */
import { settings } from './settings.js';

const $ = s => document.querySelector(s),
  stage = $('#stage'),
  cv = $('#view'),
  ctx = cv.getContext('2d');
let calm = settings.calm;
const setCalm = on => (calm = on); // less movement

export { $, calm, ctx, cv, setCalm, stage };
