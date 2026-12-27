import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  countFrame, createSpeedLog, dotsPerPixel, speedMode, speedText, startCounting,
} from '../src/game/speed.js';

test('the web address chooses the mode', () => {
  assert.equal(speedMode(''), 'off');
  assert.equal(speedMode('?speed'), 'normal');
  assert.equal(speedMode('?speed=hard'), 'hard');
  assert.equal(speedMode('?other'), 'off');
});

test('sharp screens are limited', () => {
  for (const mode of ['normal', 'off']) {
    assert.equal(dotsPerPixel(1, mode), 1);
    assert.equal(dotsPerPixel(2, mode), 1.5);
    assert.equal(dotsPerPixel(3, mode), 1.5);
  }
});

test('hard draws twice as many dots each way', () => {
  assert.equal(dotsPerPixel(1, 'hard'), 2);
  assert.equal(dotsPerPixel(2, 'hard'), 3);
});

const picture = { width: 1920, height: 1080, chip: 'Test chip' };

// Feeds frames to a log as the game loop would, each a given gap after the last.
function player() {
  const log = createSpeedLog();
  let now = 1000;
  const frame = (gap, rulesTime = 0.3) => {
    now += gap;
    countFrame(log, now, rulesTime);
  };
  const frames = (count, gap) => {
    for (let i = 0; i < count; i += 1) frame(gap);
  };
  startCounting(log);
  frame(0);
  return { log, frame, frames };
}

function warmedUp() {
  const game = player();
  game.frames(100, 50);
  return game;
}

test('shares are worked out from the frame times', () => {
  const { log, frame, frames } = warmedUp();
  frames(94, 16);
  frame(16, 1.5);
  frames(3, 25);
  frames(2, 40);
  assert.equal(speedText(log, picture), [
    '100 frames in 1.7 s',
    'On time (20 ms): 95.0%',
    'Hitches (over 34 ms): 2.0%',
    'Longest rules: 1.5 ms',
    'Picture: 1920 x 1080',
    'Test chip',
  ].join('\n'));
});

test('exactly 20 ms is on time and exactly 34 is not a hitch', () => {
  const { log, frame } = warmedUp();
  frame(20);
  frame(34);
  const text = speedText(log, picture);
  assert.match(text, /^On time \(20 ms\): 50\.0%$/m);
  assert.match(text, /^Hitches \(over 34 ms\): 0\.0%$/m);
});

test('the first frame after a pause is skipped', () => {
  const { log, frame } = warmedUp();
  frame(16);
  startCounting(log);
  frame(9000);
  frame(16);
  const text = speedText(log, picture);
  assert.match(text, /^2 frames in 0\.0 s$/m);
  assert.match(text, /^Hitches \(over 34 ms\): 0\.0%$/m);
});

test('rules time in skipped frames is ignored', () => {
  const { log, frame, frames } = player();
  frame(50, 50);
  frames(99, 50);
  startCounting(log);
  frame(16, 50);
  frame(16, 1.2);
  assert.match(speedText(log, picture), /^Longest rules: 1\.2 ms$/m);
});

test('a near miss is never rounded into a pass', () => {
  const { log, frames } = warmedUp();
  frames(9496, 16);
  frames(101, 40);
  frames(403, 25);
  const text = speedText(log, picture);
  assert.match(text, /^10000 frames in /m);
  assert.match(text, /^On time \(20 ms\): 94\.9%$/m);
  assert.match(text, /^Hitches \(over 34 ms\): 1\.1%$/m);
});

test('no frames yet gives no shares', () => {
  const text = speedText(createSpeedLog(), picture);
  assert.match(text, /^0 frames in 0\.0 s$/m);
  assert.match(text, /^On time \(20 ms\): -$/m);
  assert.match(text, /^Hitches \(over 34 ms\): -$/m);
});

test('the chip is left out if unknown', () => {
  const text = speedText(createSpeedLog(), { ...picture, chip: '' });
  assert.ok(text.endsWith('Picture: 1920 x 1080'));
});

test('the longest rules time is rounded up, never down into a pass', () => {
  const longest = (rulesTime) => {
    const { log, frame } = warmedUp();
    frame(16, rulesTime);
    return speedText(log, picture).match(/^Longest rules: .*$/m)[0];
  };
  assert.equal(longest(4.04), 'Longest rules: 4.1 ms');
  assert.equal(longest(4), 'Longest rules: 4.0 ms');
  // A time measured as the gap between two clock readings is inexact: this 1.1
  // comes out slightly over, which must not count as over.
  assert.equal(longest(1.1), 'Longest rules: 1.1 ms');
  assert.equal(longest(1000.2 - 999.1), 'Longest rules: 1.1 ms');
});
