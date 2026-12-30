import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lines } from '../src/content/lines.js';
import { tuning } from '../src/content/tuning.js';
import { words } from '../src/content/words.js';
import { mumble } from '../src/game/mumble.js';
import { always, near, numbersFrom } from './raccoon-help.js';

// A chance of one half means no wander up or down.
const steady = (words, who = 'janitor') => mumble(words, who, always(0.5));

test('each run of vowels is a syllable', () => {
  assert.equal(steady("Tonight's sponsor").length, 4);
  // The full stop's rest is the only gap longer than none, so it marks where the second phrase starts.
  const said = steady('Great. More beeping.');
  assert.equal(said.length, 5);
  assert.ok(said[1].at > said[0].at + said[0].lasts);
  for (let i = 2; i < 5; i += 1) assert.ok(Math.abs(said[i].at - said[i - 1].at - said[i - 1].lasts) <= 1e-9);
});

test('every phrase has at least one', () => {
  assert.equal(steady('R, A, C.').length, 3);
});

// The silence before each syllable that has any.
const gaps = (said) => said.flatMap((syllable, i) => {
  const gap = syllable.at - (i === 0 ? 0 : said[i - 1].at + said[i - 1].lasts);
  return gap > 1e-9 ? [Math.round(gap * 1000) / 1000] : [];
});

test('it rests at punctuation', () => {
  // Short lines, because a long one is sped up and its rests shrink with it.
  assert.deepEqual(gaps(steady('So, so... so. So')), [0.12, 0.5, 0.28]);
  assert.deepEqual(gaps(steady('So? So! So: so')), [0.28, 0.28, 0.28]);
  // The colon in a time is not the end of a phrase.
  assert.deepEqual(gaps(steady('At 2:47 so')), []);
  near(steady('...Huh.')[0].at, 0.5);
});

test('the last syllable is longer', () => {
  const [first, last] = steady('Go go');
  near(first.lasts, 0.19);
  near(last.lasts, 0.19 * 1.5);
});

test('a stretched word drags', () => {
  const said = steady('Goooood evening', 'host');
  near(said[0].lasts, 0.56);
  near(said[1].lasts, 0.14);
  // Two of the same letter is ordinary spelling, not a stretch.
  near(steady('Good evening', 'host')[0].lasts, 0.14);
});

test('the voice falls over a phrase', () => {
  const said = steady('tap tap tap');
  near(said[0].from, 98);
  near(said[1].from, 98 * 0.91);
  near(said[2].from, 98 * 0.82);
  for (const syllable of said) near(syllable.to, syllable.from);
  // There is nowhere to fall to in a phrase of one syllable.
  near(steady('Go')[0].from, 98);
});

test('questions, shouts and stops end differently', () => {
  const ends = [
    ['Go?', 98, 98 * 1.45],
    ['Go!', 98 * 1.25, 98 * 1.25 * 0.85],
    ['Go.', 98, 98 * 0.82],
    ['Go...', 98, 98],
    ['Go,', 98, 98],
    ['Go: ', 98, 98],
    ['Go', 98, 98],
  ];
  for (const [words, from, to] of ends) {
    const [syllable] = steady(words);
    near(syllable.from, from);
    near(syllable.to, to);
  }
  // Only the last syllable of the phrase takes the ending.
  const [first] = steady('Go go?');
  near(first.from, 98);
  near(first.to, 98);
});

test('the host is higher, quicker and bouncier', () => {
  // Chance at its two ends shows how far each voice can wander.
  for (const [who, pitch, share, length] of [['janitor', 98, 0.05, 0.19], ['host', 165, 0.22, 0.14]]) {
    const [low] = mumble('Go', who, always(0));
    const [high] = mumble('Go', who, always(1 - 1e-12));
    assert.ok(Math.abs(low.from - pitch * (1 - share)) <= 1e-6);
    assert.ok(Math.abs(high.from - pitch * (1 + share)) <= 1e-6);
    near(mumble('Go go', who, always(0.5))[0].lasts, length);
  }
});

test('mouths come from the list', () => {
  tuning.mouths.forEach((mouth, i) => {
    const [syllable] = mumble('Go', 'janitor', always((i + 0.5) / tuning.mouths.length));
    assert.deepEqual(syllable.mouth, mouth);
  });
});

test('no line outlasts its caption', () => {
  // A host bit is several captions, some of them the janitor answering.
  const captions = [
    ...lines.flatMap(({ says }) => [says].flat().map((caption) => caption.janitor ?? caption)),
    ...Object.values(words.captions),
  ];
  const chance = numbersFrom(1);
  for (const caption of captions) {
    for (const who of ['janitor', 'host']) {
      const said = mumble(caption, who, chance);
      let free = 0;
      for (const syllable of said) {
        assert.ok(syllable.at >= free - 1e-9, `two syllables overlap: ${caption}`);
        free = syllable.at + syllable.lasts;
      }
      assert.ok(free <= tuning.longestMumble + 1e-9, `${who} takes ${free} seconds: ${caption}`);
    }
  }
});

test('a line too long for its caption is sped up to fit exactly', () => {
  // Far longer than any caption, so both its rests and its syllables must shrink together.
  const said = steady(`...${'tap '.repeat(40)}`);
  const last = said.at(-1);
  near(last.at + last.lasts, 3.6);
  near(said[0].at / said[0].lasts, 0.5 / 0.19);
});
