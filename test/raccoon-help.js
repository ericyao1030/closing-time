import assert from 'node:assert/strict';
import { tuning } from '../src/content/tuning.js';
import { mopFloor } from '../src/rules/floor.js';

export function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 1e-9, `${actual} is not near ${expected}`);
}

// A repeatable stand-in for chance: the same seed gives the same numbers.
export function numbersFrom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// Three sweeps, because a stain needs three passes. Each goes half a mop at a
// time and one step past the walls, so no corner is missed.
export function cleanAll(floor, room) {
  const step = tuning.mopWidth / 2;
  for (let sweep = 0; sweep < 3; sweep += 1) {
    for (let y = 0; y < room.depth + step; y += step) {
      for (let x = 0; x < room.width + step; x += step) mopFloor(floor, { x, y, on: true });
    }
  }
}

// A chance that repeats these numbers for ever.
export function always(...numbers) {
  let next = 0;
  return () => {
    const number = numbers[next % numbers.length];
    next += 1;
    return number;
  };
}
