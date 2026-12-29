import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patches, squareMiddle, tinyPatchesFrom } from '../src/rules/grid.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test('the middle of a square', () => {
  const first = squareMiddle({ columns: 120 }, 0);
  near(first.x, 0.05);
  near(first.y, 0.05);
  const diagonal = squareMiddle({ columns: 120 }, 121);
  near(diagonal.x, 0.15);
  near(diagonal.y, 0.15);
});

// Five columns: two squares side by side, one below the second, and one that only meets it at a corner.
const marks = [
  1, 3, 0, 0, 0,
  0, 2, 0, 0, 0,
  0, 0, 1, 0, 0,
];

test('patches touch along sides, not corners', () => {
  assert.deepEqual(patches({ columns: 5, marks }), [[0, 1, 6], [12]]);
});

test('a patch stays if it may not be cleared', () => {
  const grid = { columns: 5, marks };
  const noThrees = (patch) => patch.every((square) => marks[square] < 3);
  // One start in each patch. The first patch holds a 3.
  assert.deepEqual(tinyPatchesFrom(grid, [0, 12], noThrees), [[], [12]]);
});
