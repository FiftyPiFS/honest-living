/* The page: the canvas and a shorthand for finding things. */
const $ = s => document.querySelector(s), stage = $('#stage'), cv = $('#view'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

export { $, calm, ctx, cv, stage };
