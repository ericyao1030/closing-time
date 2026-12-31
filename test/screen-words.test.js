// What the page is told to show, worked out without a page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { tuning } from '../src/content/tuning.js';
import { songs } from '../src/content/songs.js';
import { words } from '../src/content/words.js';
import { models } from '../src/content/models.js';
import { screenWords } from '../src/game/screen-words.js';
import { credits } from '../src/game/screen-words.js';
import { createTalk, interrupt, say, stepTalk, tune } from '../src/rules/talk.js';
import { createLessons } from '../src/rules/lessons.js';

// By the door, facing away from the switch, with him nowhere and nothing to say.
function newShift(moment = 'mopping') {
  return {
    room, places,
    player: { ...room.start },
    raccoon: { doing: 'hidden', shoos: 0, routes: { room } },
    floor: { messesMade: 0, messesCleaned: 0 },
    night: { moment },
    lessons: createLessons(true),
    talk: createTalk(),
    hint: null, hintAhead: false, arrow: null,
  };
}

test('each lesson has its words', () => {
  const shift = newShift();
  assert.equal(screenWords(shift).line, '');
  const { lessons } = shift;
  Object.assign(lessons, createLessons());
  const shown = () => screenWords(shift).line;
  assert.equal(shown(), words.lessons.look);
  lessons.turned = 10;
  assert.equal(shown(), words.lessons.walk);
  lessons.walked = 10;
  assert.equal(shown(), words.lessons.mop);
  lessons.mopped = true;
  assert.equal(shown(), words.lessons.stop);
  Object.assign(lessons, { stopped: true, leftStain: true });
  assert.equal(shown(), words.lessons.stain);
});

test("a hint takes a lesson's place", () => {
  const shift = newShift();
  shift.lessons = createLessons();
  shift.hint = 'mop';
  assert.equal(screenWords(shift).line, words.hints.mop);
});

test('a hint says which way', () => {
  const shift = newShift();
  for (const hint of ['grime', 'slush', 'switch']) {
    Object.assign(shift, { hint, hintAhead: false });
    assert.equal(screenWords(shift).line, words.hints[hint].thisWay);
    shift.hintAhead = true;
    assert.equal(screenWords(shift).line, words.hints[hint].ahead);
  }
  // The mop is off, so there is nowhere to point.
  Object.assign(shift, { hint: 'mop', hintAhead: true });
  assert.equal(screenWords(shift).line, words.hints.mop);
});

test('each label has its words', () => {
  const shift = newShift('lights');
  const { x, y, height } = places.lightSwitch;
  // Left of the switch, turned and tilted straight at it.
  const tilt = Math.atan2(height - tuning.eyeHeight, 2);
  shift.player = { x: x - 2, y, heading: Math.PI / 2, tilt };
  assert.equal(screenWords(shift).label, words.labels.switch);
  Object.assign(shift.raccoon, { doing: 'sitting', x: x - 1, y, height: 0, isBlue: false, isTried: false });
  assert.equal(screenWords(shift).label, words.labels.raccoon);
  shift.raccoon.doing = 'hidden';
  shift.player.heading = -Math.PI / 2;
  assert.equal(screenWords(shift).label, '');
});

test('only the arrow shows in the dark', () => {
  const shift = newShift('dark');
  Object.assign(shift, { lessons: createLessons(), hint: 'switch', arrow: 'left' });
  say(shift.talk, words.captions.done);
  assert.deepEqual(screenWords(shift), {
    caption: '', speaker: null, line: '', label: '', arrow: 'left', report: null,
  });
  // Out of the dark, the same things all show.
  shift.night.moment = 'lights';
  assert.deepEqual(screenWords(shift), {
    caption: words.captions.done, speaker: 'janitor', line: words.hints.switch.thisWay, label: '', arrow: 'left',
    report: null,
  });
});

test('the report comes at the ending', () => {
  const shift = newShift('ended');
  Object.assign(shift, { lessons: createLessons(), hint: 'switch', arrow: 'left' });
  say(shift.talk, words.captions.done);
  Object.assign(shift.floor, { messesMade: 14, messesCleaned: 11 });
  shift.raccoon.shoos = 9;
  const { title, made, cleaned, shooed, worked } = words.ending;
  assert.deepEqual(screenWords(shift), {
    caption: '', speaker: null, line: '', label: '', arrow: null,
    report: { title, lines: [[made, 14], [cleaned, 11], [shooed, 9], [worked, 0]] },
  });
});

test('you can tell whose caption it is', () => {
  const shift = newShift();
  const speaker = () => screenWords(shift).speaker;
  assert.equal(speaker(), null);
  say(shift.talk, words.captions.done);
  assert.equal(speaker(), 'janitor');

  // A bit: the host asks, then he answers.
  shift.talk = createTalk();
  const bit = { says: ['Is anybody out there?', { janitor: 'No.' }] };
  stepTalk(shift.talk, { comments: [], bit }, 0);
  assert.equal(screenWords(shift).caption, 'Radio: Is anybody out there?');
  assert.equal(speaker(), 'radio');
  stepTalk(shift.talk, { comments: [], bit: null }, tuning.captionTime);
  assert.equal(screenWords(shift).caption, 'No.');
  assert.equal(speaker(), 'janitor');

  for (const caption of [words.radio.tuning[1], words.radio.static]) {
    shift.talk = createTalk();
    tune(shift.talk, caption);
    assert.equal(speaker(), 'radio');
  }
  // Brackets alone do not make it the radio's.
  interrupt(shift.talk, words.crash.here);
  assert.equal(speaker(), 'janitor');
});

test('every model is credited', () => {
  assert.deepEqual(credits(models), [
    {
      title: '"Raccoon" by Poly by Google (poly.pizza), changed for this game',
      licence: [
        'Licensed under Creative Commons: By Attribution 3.0',
        'https://creativecommons.org/licenses/by/3.0/',
      ],
    },
    { title: '"Arcade Machine Pack" by BenjaTheMaker (opengameart.org), changed for this game', licence: [] },
  ]);
});

test('every song is credited', () => {
  assert.deepEqual(credits(songs), [
    {
      title: '"BossaBossa" by Kevin MacLeod (incompetech.com)',
      licence: [
        'Licensed under Creative Commons: By Attribution 4.0',
        'https://creativecommons.org/licenses/by/4.0/',
      ],
    },
    { title: '"Winter Blues" by HoliznaCC0', licence: [] },
    { title: '"Galaxy Guppy" by ko0x (100kb.de)', licence: [] },
    { title: '"Chill lofi inspired" by omfgdude (opengameart.org)', licence: [] },
  ]);
});

test('a song without a site has no brackets', () => {
  const winterBlues = songs.filter((song) => song.title === 'Winter Blues');
  assert.equal(credits(winterBlues)[0].title, '"Winter Blues" by HoliznaCC0');
});
