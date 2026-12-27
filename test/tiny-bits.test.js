import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFloor, mopFloor, passesLeft } from '../src/rules/floor.js';
import { tuning } from '../src/content/tuning.js';

const small = {
  width: 3, depth: 3, stainWidth: 0.6,
  machines: [{ left: 1, top: 1, width: 0.5, depth: 0.3 }],
  stains: [{ x: 0.6, y: 0.6 }, { x: 2.2, y: 2 }],
};

// A repeatable stand-in for chance: the same seed gives the same numbers.
function numbersFrom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// A slow, plain version of the mopping rules, kept apart from the real one so
// the two can be compared. Each square is { column, row, passes, underMop }.
function plainFloor(floor) {
  const squares = [];
  for (let row = 0; row < floor.rows; row += 1) {
    for (let column = 0; column < floor.columns; column += 1) {
      squares.push({ column, row, passes: passesLeft(floor, column, row), underMop: false });
    }
  }
  return squares;
}

const touchAlongASide = (a, b) => Math.abs(a.column - b.column) + Math.abs(a.row - b.row) === 1;

function plainPatches(squares) {
  const waiting = new Set(squares.filter((square) => square.passes > 0));
  const patches = [];
  for (const first of waiting) {
    waiting.delete(first);
    const patch = [first];
    for (const square of patch) {
      for (const other of waiting) {
        if (touchAlongASide(square, other)) {
          waiting.delete(other);
          patch.push(other);
        }
      }
    }
    patches.push(patch);
  }
  return patches;
}

// Returns how many tiny patches it cleared.
function plainMop(squares, mop) {
  const size = tuning.squareSize;
  let cleaned = false;
  for (const square of squares) {
    const away = Math.hypot((square.column + 0.5) * size - mop.x, (square.row + 0.5) * size - mop.y);
    if (away > tuning.mopWidth / 2 + 1e-9) {
      square.underMop = false;
    } else if (mop.on && !square.underMop) {
      square.underMop = true;
      if (square.passes > 0) {
        square.passes -= 1;
        cleaned = true;
      }
    }
  }
  if (!cleaned) return 0;
  const tiny = plainPatches(squares).filter((patch) =>
    patch.length <= tuning.tinyPatchSquares && patch.every((square) => square.passes === 1));
  for (const square of tiny.flat()) square.passes = 0;
  return tiny.length;
}

const keepInRoom = (metres) => Math.min(3, Math.max(0, metres));

test('the cheaper search matches a plain search of the whole floor', () => {
  let tinyPatchesCleared = 0;
  for (let seed = 1; seed <= 40; seed += 1) {
    const next = numbersFrom(seed);
    const floor = createFloor(small);
    const squares = plainFloor(floor);
    let x = 1.5;
    let y = 1.5;
    for (let move = 1; move <= 150; move += 1) {
      x = keepInRoom(x + (next() - 0.5) * 0.8);
      y = keepInRoom(y + (next() - 0.5) * 0.8);
      const mop = { x, y, on: next() < 0.8 };
      mopFloor(floor, mop);
      tinyPatchesCleared += plainMop(squares, mop);
      for (const { column, row, passes } of squares) {
        assert.equal(passesLeft(floor, column, row), passes, `seed ${seed}, move ${move}, square ${column},${row}`);
      }
    }
  }
  assert.ok(tinyPatchesCleared > 100, `only ${tinyPatchesCleared} tiny patches were met`);
});
