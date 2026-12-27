import { tuning } from '../content/tuning.js';

const screen = document.getElementById('screen');
const title = document.getElementById('title');
const prompt = document.getElementById('prompt');
const lookBox = document.getElementById('look-box');
const look = document.getElementById('look');
const speed = document.getElementById('speed');

look.min = tuning.slowestLook;
look.max = tuning.fastestLook;

export function showSessionText(text) {
  title.textContent = text.title;
  prompt.textContent = text.prompt;
  screen.hidden = !text.prompt;
  lookBox.hidden = !text.slider;
  // A hidden slider that kept the keyboard would let the arrow keys change it.
  if (!text.slider) look.blur();
}

export function lookSlider() {
  return Number(look.value);
}

// The page's own script draws the box, because it must work without this file.
export function showBroken(message, detail) {
  window.showBroken(message, detail);
}

export function showSpeed(text) {
  speed.textContent = text;
  speed.hidden = !text;
}
