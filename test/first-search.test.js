import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFloor, mopFloor } from '../src/rules/floor.js';
import { room } from '../src/content/room.js';

// The first clean of the night looks over the whole floor. That took over 4 ms
// on a slow computer, a visible stutter. Counting looks at squares, unlike timing,
// always gives the same answer.
test('the first search looks at each square only a few times', () => {
  const floor = createFloor(room);
  let looks = 0;
  floor.passes = new Proxy(floor.passes, {
    get(squares, name) {
      looks += 1;
      return squares[name];
    },
  });
  mopFloor(floor, { x: 6, y: 7, on: true });
  assert.ok(looks <= 3 * 120 * 90, `${looks} looks`);
});

test('the first search clears every tiny patch, whatever its shape', () => {
  // Joined only at the bottom, so two of its squares look like a patch's first.
  const cup = [[20, 80], [22, 80], [20, 81], [21, 81], [22, 81]];
  const stainedCup = cup.map(([column, row]) => [column + 10, row]);
  const line = (length, row) => Array.from({ length }, (_, step) => [50 + step, row]);
  const floor = createFloor(room);
  floor.passes.fill(0);
  const at = ([column, row]) => row * floor.columns + column;
  for (const square of [...cup, ...stainedCup, ...line(12, 80), ...line(13, 84)]) {
    floor.passes[at(square)] = 1;
  }
  floor.passes[at(stainedCup[1])] = 2;
  floor.passes[at([60, 60])] = 2; // something elsewhere for the mop to clean
  mopFloor(floor, { x: 6.05, y: 6.05, on: true });
  const left = (squares) => squares.filter((square) => floor.passes[at(square)] > 0).length;
  assert.equal(left(cup), 0);
  assert.equal(left(stainedCup), 5);
  assert.equal(left(line(12, 80)), 0);
  assert.equal(left(line(13, 84)), 13);
});
