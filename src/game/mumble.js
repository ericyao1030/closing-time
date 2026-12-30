import { tuning } from '../content/tuning.js';

// A phrase ends at one of these. A colon counts only before a space, so "2:47" stays whole.
const marks = /(\.\.\.|[.,!?]|:(?= ))/;

// Where the last syllable of a phrase starts and ends, given the pitch it would have had.
const ending = (mark, pitch) => {
  if (mark === '?') return [pitch, pitch * (1 + tuning.questionRise)];
  if (mark === '!') {
    const jumped = pitch * (1 + tuning.shoutJump);
    return [jumped, jumped * (1 - tuning.shoutDrop)];
  }
  if (mark === '.') return [pitch, pitch * (1 - tuning.stopFall)];
  return [pitch, pitch];
};

const restAfter = (mark) => {
  if (mark === ',') return tuning.rests.comma;
  return mark === '...' ? tuning.rests.dots : tuning.rests.other;
};

export function mumble(words, who, chance) {
  const voice = tuning.voices[who];
  const said = [];
  let at = 0;
  // Splitting on a captured mark gives text and marks turn about.
  const parts = words.split(marks);
  for (let p = 0; p < parts.length; p += 2) {
    const phrase = parts[p];
    const mark = parts[p + 1];
    if (!/[a-z0-9]/i.test(phrase)) {
      if (mark) at += restAfter(mark);
      continue;
    }
    // "R, A, C." has a letter with no vowel, and it is still said.
    const count = Math.max(1, (phrase.match(/[aeiouy]+/gi) ?? []).length);
    const stretched = /([aeiouy])\1\1/i.test(phrase);
    for (let i = 0; i < count; i += 1) {
      let lasts = voice.syllable;
      if (i === 0 && stretched) lasts *= tuning.stretch;
      if (i === count - 1) lasts *= tuning.lastSyllable;
      const fallen = count === 1 ? 0 : voice.fall * (i / (count - 1));
      const wandered = voice.pitch * (1 + voice.wander * (2 * chance() - 1));
      const pitch = wandered * (1 - fallen);
      const [from, to] = i === count - 1 ? ending(mark, pitch) : [pitch, pitch];
      const mouth = tuning.mouths[Math.floor(chance() * tuning.mouths.length)];
      said.push({ at, lasts, from, to, mouth });
      at += lasts;
    }
    if (mark) at += restAfter(mark);
  }
  // The rest after the last phrase is silence nobody hears, so the end of the last syllable is the end.
  const last = said.at(-1);
  const squeeze = Math.min(1, tuning.longestMumble / (last.at + last.lasts));
  return said.map((syllable) => ({ ...syllable, at: syllable.at * squeeze, lasts: syllable.lasts * squeeze }));
}
