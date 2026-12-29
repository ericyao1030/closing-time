import { tuning } from '../content/tuning.js';

export function createCaptions() {
  // The first one is showing and the rest are waiting.
  return { queue: [], shown: 0 };
}

export function say(captions, words) {
  captions.queue.push(words);
}

export function interrupt(captions, words) {
  // The one that was showing is dropped, not said again later.
  captions.queue.splice(0, 1, words);
  captions.shown = 0;
}

export function isSaying(captions, words) {
  return captions.queue.includes(words);
}

export function clearCaptions(captions) {
  captions.queue = [];
  captions.shown = 0;
}

export function captionNow(captions) {
  return captions.queue[0] ?? null;
}

export function stepCaptions(captions, seconds) {
  captions.shown += seconds;
  // A long step can finish several, and what is left over belongs to the next.
  while (captions.queue.length > 0 && captions.shown >= tuning.captionTime) {
    captions.queue.shift();
    captions.shown -= tuning.captionTime;
  }
  // Nothing showing must not use up the next one's time.
  if (captions.queue.length === 0) captions.shown = 0;
}
