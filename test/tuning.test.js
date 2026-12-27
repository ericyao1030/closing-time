import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tuning } from '../src/content/tuning.js';

test('tuning numbers match the spec', () => {
  assert.deepEqual(tuning, {
    walkSpeed: 2.0,
    bodyWidth: 0.5,
    mopWidth: 0.6,
    mopReach: 1.4,
    squareSize: 0.1,
    ordinaryPasses: 1,
    stainPasses: 3,
    tinyPatchSquares: 12,
    longestWalkPart: 0.05,
    largestTurnPart: 0.05,
    eyeHeight: 1.6,
    viewHeight: 68,
    lookDownLimit: 75 * Math.PI / 180,
    lookUpLimit: 60 * Math.PI / 180,
    lookSpeed: 0.0022,
    slowestLook: 0.25,
    fastestLook: 3,
    largestLookInFrame: 0.5,
    longestFrame: 0.1,
    fadeTime: 0.2,
    wallHeight: 3.2,
    machineHeight: 1.9,
    lampHeight: 3.1,
    mopLift: 0.1,
  });
});
test('nothing can change the tuning numbers by accident', () => {
  assert.ok(Object.isFrozen(tuning));
});
