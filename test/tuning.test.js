import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tuning } from '../src/content/tuning.js';

test('tuning numbers match the spec', () => {
  assert.deepEqual(tuning, {
    walkSpeed: 1.5,
    bodyWidth: 0.5,
    mopWidth: 0.6,
    mopReach: 0.9,
    squareSize: 0.1,
    ordinaryPasses: 1,
    stainPasses: 3,
    tinyPatchSquares: 12,
    longestWalkPart: 0.05,
    largestTurnPart: 0.05,
  });
});
test('nothing can change the tuning numbers by accident', () => {
  assert.ok(Object.isFrozen(tuning));
});
