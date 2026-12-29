import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tuning } from '../src/content/tuning.js';
import { createLessons, currentLesson, hasLearntMop, stepLessons } from '../src/rules/lessons.js';

const quiet = { turned: 0, walked: 0, mopOn: false, byClick: false, leftStain: false, scrubbedStain: false };

function step(lessons, facts = {}, seconds = 0.1) {
  stepLessons(lessons, { ...quiet, ...facts }, seconds);
  return currentLesson(lessons);
}

const look = { turned: tuning.lookLesson };
const walk = { walked: tuning.walkLesson };
const clickedOn = { mopOn: true, byClick: true };

test('the lessons come in order', () => {
  const lessons = createLessons();
  assert.equal(currentLesson(lessons), 'look');
  assert.equal(step(lessons, look), 'walk');
  assert.equal(step(lessons, walk), 'mop');
  assert.equal(step(lessons, clickedOn), 'stop');
  assert.equal(step(lessons), null);
});

test('looking adds up left and right', () => {
  const eighth = Math.PI / 4;
  const lessons = createLessons();
  step(lessons, { turned: eighth });
  assert.equal(step(lessons, { turned: eighth }), 'walk');

  const short = createLessons();
  step(short, { turned: eighth });
  assert.equal(step(short, { turned: eighth - 1e-6 }), 'look');
});

test('walking adds up to two metres', () => {
  const short = createLessons();
  step(short, look);
  step(short, { walked: 1 });
  assert.equal(step(short, { walked: 0.99 }), 'walk');

  const lessons = createLessons();
  step(lessons, look);
  step(lessons, { walked: 1 });
  assert.equal(step(lessons, { walked: 1 }), 'mop');
});

test('a lesson already done never shows', () => {
  const lessons = createLessons();
  step(lessons, clickedOn);
  step(lessons);
  step(lessons, walk);
  assert.equal(currentLesson(lessons), 'look');
  assert.equal(step(lessons, look), null);
});

// Ready for "Click again to stop": looked and walked, with the mop not yet on.
function readyToMop() {
  const lessons = createLessons();
  step(lessons, look);
  step(lessons, walk);
  return lessons;
}

test('"stop" goes after five seconds', () => {
  const lessons = createLessons();
  step(lessons, clickedOn, 60);
  // Time spent behind an earlier lesson does not count.
  step(lessons, { ...clickedOn, ...look }, 60);
  step(lessons, { ...clickedOn, ...walk }, 60);
  assert.equal(currentLesson(lessons), 'stop');
  assert.equal(step(lessons, clickedOn, 4.9), 'stop');
  assert.equal(step(lessons, clickedOn, 0.1), null);
});

test('"stop" goes when the mop goes off', () => {
  const lessons = readyToMop();
  assert.equal(step(lessons, clickedOn), 'stop');
  assert.equal(step(lessons), null);
});

test('the space bar skips "stop"', () => {
  const lessons = readyToMop();
  assert.equal(step(lessons, { mopOn: true, byClick: false }), null);
  step(lessons);
  assert.equal(step(lessons, clickedOn), null);

  // Mopped with the space bar while an earlier lesson still shows.
  const early = createLessons();
  step(early, { mopOn: true, byClick: false });
  step(early, { ...clickedOn, ...look });
  assert.equal(step(early, { ...clickedOn, ...walk }), null);
});

test('only "stop" times out', () => {
  const hour = 3600;
  const lessons = createLessons();
  assert.equal(step(lessons, {}, hour), 'look');
  step(lessons, look);
  assert.equal(step(lessons, {}, hour), 'walk');
  step(lessons, walk);
  assert.equal(step(lessons, {}, hour), 'mop');
  step(lessons, { ...clickedOn, leftStain: true });
  step(lessons);
  assert.equal(step(lessons, {}, hour), 'stain');
});

test('the stain lesson waits for the others', () => {
  const lessons = createLessons();
  assert.equal(step(lessons, { leftStain: true }), 'look');
  assert.equal(step(lessons, look), 'walk');
  assert.equal(step(lessons, walk), 'mop');
  assert.equal(step(lessons, clickedOn), 'stop');
  assert.equal(step(lessons), 'stain');
});

test('the stain lesson goes for good', () => {
  const lessons = readyToMop();
  step(lessons, clickedOn);
  assert.equal(step(lessons, { leftStain: true }), 'stain');
  assert.equal(step(lessons, { scrubbedStain: true }), null);
  assert.equal(step(lessons, { leftStain: true }), null);

  const early = readyToMop();
  step(early, { scrubbedStain: true });
  step(early, clickedOn);
  assert.equal(step(early, { leftStain: true }), null);
});

test('a second night has no lessons', () => {
  const lessons = createLessons(true);
  assert.equal(currentLesson(lessons), null);
  assert.equal(hasLearntMop(lessons), true);
  assert.equal(step(lessons, { leftStain: true }), null);

  const first = createLessons();
  assert.equal(hasLearntMop(first), false);
  step(first, clickedOn);
  step(first);
  assert.equal(hasLearntMop(first), true);
});
