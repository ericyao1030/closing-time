import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFloor, grimeLeft, missedPatches, mopFloor, passesLeft } from '../src/rules/floor.js';
import { room } from '../src/content/room.js';
import { tuning } from '../src/content/tuning.js';

test('the whole arcade starts grimy', () => {
  assert.equal(grimeLeft(createFloor(room)), 9000);
});

test('stains need three passes and the rest one', () => {
  const floor = createFloor(room);
  const found = [0, 0, 0, 0];
  for (let row = 0; row < 90; row += 1) {
    for (let column = 0; column < 120; column += 1) {
      found[passesLeft(floor, column, row)] += 1;
    }
  }
  assert.deepEqual(found, [1800, 8200, 0, 800]);
});

const openRoom = {
  width: 2,
  depth: 2,
  machines: [],
  stainWidth: 0.6,
  stains: [{ x: 1, y: 1 }],
};
const unstained = { ...openRoom, stains: [] };
const on = (x, y) => ({ x, y, on: true });

function dirtyAfter(room, ...moves) {
  const floor = createFloor(room);
  for (const mop of moves) mopFloor(floor, mop);
  return grimeLeft(floor);
}

test('the mop cleans a circle', () => {
  assert.equal(dirtyAfter(unstained, on(1, 1)), 368);
});

test('a square on the edge counts', () => {
  assert.equal(dirtyAfter(unstained, on(1.05, 1.05)), 371);
});

const off = (x, y) => ({ x, y, on: false });

test('a mop that is off cleans nothing', () => {
  assert.equal(dirtyAfter(unstained, off(1, 1), off(1.7, 1)), 400);
});

test('the mop can overlap a wall', () => {
  assert.equal(dirtyAfter(unstained, on(0, 0)), 392);
});

const S = on(1, 1);
const A = on(1.7, 1);

function passesAfter(...moves) {
  const floor = createFloor(openRoom);
  for (const mop of moves) mopFloor(floor, mop);
  return passesLeft(floor, 10, 10);
}

test('waiting does nothing more', () => {
  assert.equal(passesAfter(S, S, S), 2);
});

test('tapping does nothing more', () => {
  assert.equal(passesAfter(S, off(1, 1), S), 2);
});

test('moving over it with the mop off does not count', () => {
  assert.equal(passesAfter(off(1, 1)), 3);
});

test('switching on over a square counts', () => {
  assert.equal(passesAfter(off(1, 1), S), 2);
});

test('coming back counts', () => {
  assert.equal(passesAfter(S, A, S), 1);
});

test('three passes clean a stain', () => {
  assert.equal(passesAfter(S, A, S, A, S), 0);
});

test('leaving with the mop off still counts as leaving', () => {
  assert.equal(passesAfter(S, off(1.7, 1), S), 1);
});

test('a small wobble does not count', () => {
  assert.equal(passesAfter(S, on(1.05, 1)), 2);
});

test('scrubbing half a stain cleans half', () => {
  const floor = createFloor(openRoom);
  mopFloor(floor, on(0.7, 1));
  assert.equal(passesLeft(floor, 7, 10), 2);
  assert.equal(passesLeft(floor, 12, 10), 3);
});

// A room built from text, one character to a square: '#' machine, 's' stain.
function roomFromMap(rows) {
  const size = tuning.squareSize;
  const machines = [];
  const stains = [];
  rows.forEach((text, row) => {
    [...text].forEach((character, column) => {
      if (character === '#') {
        machines.push({ left: column * size, top: row * size, width: size, depth: size });
      }
      if (character === 's') stains.push({ x: (column + 0.5) * size, y: (row + 0.5) * size });
    });
  });
  return {
    width: rows[0].length * size,
    depth: rows.length * size,
    machines,
    stainWidth: size,
    stains,
  };
}

const firstSquare = on(0.05, 0.05);

test('12 ordinary squares clear themselves', () => {
  assert.equal(dirtyAfter(roomFromMap(['.####............']), firstSquare), 0);
});

test('13 ordinary squares stay', () => {
  assert.equal(dirtyAfter(roomFromMap(['.####.............']), firstSquare), 13);
});

test('touching at a corner does not join patches', () => {
  const map = ['.####.......#######', '############.......'];
  assert.equal(dirtyAfter(roomFromMap(map), firstSquare), 0);
});

// Far enough left of the map that only its first square, the stain, is covered.
const stainOnly = on(-0.2, 0.05);

test('a bit that needs scrubbing stays', () => {
  const floor = createFloor(roomFromMap(['s....']));
  mopFloor(floor, stainOnly);
  assert.equal(grimeLeft(floor), 5);
  assert.equal(passesLeft(floor, 0, 0), 2);
});

test('it clears once it is scrubbed', () => {
  const away = on(-5, 0.05);
  assert.equal(dirtyAfter(roomFromMap(['s....']), stainOnly, away, stainOnly), 0);
});

function mopped(room, ...moves) {
  const floor = createFloor(room);
  for (const mop of moves) mopFloor(floor, mop);
  return floor;
}

test('a missed patch is counted and pointed at', () => {
  const floor = mopped(roomFromMap(['.####.............']), firstSquare);
  assert.deepEqual(missedPatches(floor), [{ squares: 13, pointAt: { column: 11, row: 0 } }]);
});

test('it points at dirt even if the middle is a machine', () => {
  const floor = createFloor(roomFromMap(['.....', '.###.', '.###.', '.###.', '.....']));
  assert.deepEqual(missedPatches(floor), [{ squares: 16, pointAt: { column: 2, row: 0 } }]);
  assert.equal(passesLeft(floor, 2, 0), 1);
});

test('separate patches are listed separately', () => {
  assert.deepEqual(missedPatches(createFloor(roomFromMap(['...#..']))), [
    { squares: 3, pointAt: { column: 1, row: 0 } },
    { squares: 2, pointAt: { column: 4, row: 0 } },
  ]);
});

test('a clean floor has no missed patches', () => {
  const floor = mopped(roomFromMap(['.####............']), firstSquare);
  assert.deepEqual(missedPatches(floor), []);
});
