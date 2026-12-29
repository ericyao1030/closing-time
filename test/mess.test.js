import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createFloor,
  addMess,
  messKind,
  messLeft,
  grimeLeft,
  mopFloor,
  passesLeft,
  messCount,
  missedPatches,
  blockFloor,
  cleanedAt,
  isCircleClean,
  isClean,
  anythingCleaned,
} from '../src/rules/floor.js';
import { room } from '../src/content/room.js';
import { cleanAll } from './raccoon-help.js';

const empty = { width: 4, depth: 4, machines: [], stainWidth: 0.6, stains: [] };
const on = (x, y) => ({ x, y, on: true });
const print = (id, x, y) => ({ id, kind: 'print', x, y });
const drink = (id, x, y) => ({ id, kind: 'drink', x, y });
const popcorn = (id, x, y) => ({ id, kind: 'popcorn', x, y });

function cleanFloor(room = empty) {
  const floor = createFloor(room);
  cleanAll(floor, room);
  return floor;
}

// Every square with mess on it, as { column, row, kind }.
function messSquares(floor) {
  const found = [];
  for (let row = 0; row < floor.rows; row += 1) {
    for (let column = 0; column < floor.columns; column += 1) {
      const kind = messKind(floor, column, row);
      if (kind) found.push({ column, row, kind });
    }
  }
  return found;
}

test('a print covers four squares', () => {
  const floor = cleanFloor();
  addMess(floor, print(1, 2, 2));
  assert.equal(messLeft(floor, 1), 4);
  assert.equal(messKind(floor, 19, 19), 'print');
  assert.equal(messKind(floor, 20, 20), 'print');
  assert.equal(messKind(floor, 21, 20), null);
});

test('a spill covers a circle', () => {
  const floor = cleanFloor();
  addMess(floor, drink(1, 2, 2));
  assert.equal(messLeft(floor, 1), 32);
});

test('mess lands only on clean floor', () => {
  const floor = createFloor(empty);
  // The mop's edge reaches the middle line and no further.
  cleanAll(floor, { width: 1.4, depth: 4 });
  for (let y = 1; y < 3; y += 0.05) mopFloor(floor, on(1.7, y));
  const grime = grimeLeft(floor);
  addMess(floor, drink(1, 2, 2));
  assert.equal(messLeft(floor, 1), 16);
  for (const { column, row } of messSquares(floor)) assert.equal(passesLeft(floor, column, row), 0);
  assert.equal(grimeLeft(floor), grime);
});

test('mess never lands under a machine', () => {
  const floor = cleanFloor(room);
  addMess(floor, drink(1, 3.5, 4));
  const found = messSquares(floor);
  assert.ok(found.length > 0);
  assert.deepEqual(found.filter(({ row }) => row >= 28 && row <= 37), []);
});

test('one mess never covers another', () => {
  const floor = cleanFloor();
  addMess(floor, drink(1, 2, 2));
  const first = messSquares(floor);
  addMess(floor, popcorn(2, 2.3, 2));
  assert.equal(messLeft(floor, 1), 32);
  for (const { column, row } of first) assert.equal(messKind(floor, column, row), 'drink');
  const second = messSquares(floor).filter(({ kind }) => kind === 'popcorn');
  assert.equal(messLeft(floor, 2), second.length);
  assert.ok(second.length > 0 && second.length < 32);
});

test('prints with one number are one mess', () => {
  const floor = cleanFloor();
  for (const x of [1, 1.5, 2]) addMess(floor, print(1, x, 1));
  addMess(floor, print(2, 3, 3));
  assert.equal(messCount(floor), 2);
});

test('a print with no clean floor to land on is not a mess', () => {
  const floor = createFloor(empty);
  addMess(floor, print(1, 2, 2));
  assert.equal(messCount(floor), 0);
});

test('one pass cleans it', () => {
  const floor = cleanFloor();
  addMess(floor, drink(1, 2, 2));
  mopFloor(floor, on(2, 2));
  assert.equal(messLeft(floor, 1), 0);
  assert.equal(messCount(floor), 0);
  assert.deepEqual(messSquares(floor), []);
});

test('a mop that is off leaves it', () => {
  const floor = cleanFloor();
  addMess(floor, drink(1, 2, 2));
  mopFloor(floor, { x: 2, y: 2, on: false });
  assert.equal(messLeft(floor, 1), 32);
});

test('mess is never Old Grime', () => {
  // Two floors mopped alike, one with mess, so any difference is the mess's doing.
  const messy = createFloor(room);
  const plain = createFloor(room);
  const same = () => {
    assert.equal(grimeLeft(messy), grimeLeft(plain));
    assert.deepEqual(missedPatches(messy), missedPatches(plain));
  };
  const mopBoth = (mop) => {
    mopFloor(messy, mop);
    mopFloor(plain, mop);
    same();
  };
  for (const floor of [messy, plain]) cleanAll(floor, { width: 5.5, depth: 9 });
  assert.ok(grimeLeft(messy) > 1000);
  addMess(messy, print(1, 1.5, 5));
  same();
  addMess(messy, drink(2, 5.9, 4.8));
  same();
  assert.ok(messLeft(messy, 2) < 32, 'the spill reaches the grime');
  assert.equal(messCount(messy), 2);
  for (const x of [1.3, 1.5]) mopBoth(on(x, 5));
  // Small steps, so the last of the spill clears itself beside grime out of reach.
  for (let x = 5.4; x < 6; x += 0.05) mopBoth(on(x, 4.8));
  assert.equal(messCount(messy), 0);
});

test('small leftovers clear themselves', () => {
  const leftAfterOneIsMopped = (...places) => {
    const floor = cleanFloor();
    for (const [x, y] of places) addMess(floor, print(1, x, y));
    mopFloor(floor, on(1, 1));
    return [messLeft(floor, 1), messSquares(floor).length];
  };
  assert.deepEqual(leftAfterOneIsMopped([1, 1], [2, 1], [3, 1], [1, 3]), [0, 0]);
  assert.deepEqual(leftAfterOneIsMopped([1, 1], [2, 1], [3, 1], [1, 3], [2, 3]), [16, 16]);
});

test('a small mess stays until it is touched', () => {
  const floor = cleanFloor();
  addMess(floor, print(1, 2, 2));
  mopFloor(floor, on(1, 1));
  assert.equal(messLeft(floor, 1), 4);
});

test('a mess landing under a resting mop is wiped', () => {
  const floor = cleanFloor();
  mopFloor(floor, on(2, 2));
  addMess(floor, print(1, 2, 2));
  mopFloor(floor, on(2, 2));
  assert.equal(messLeft(floor, 1), 0);
});

test('he blocks the floor under him', () => {
  const grimy = createFloor(empty);
  blockFloor(grimy, { x: 2, y: 2 });
  for (const x of [1.8, 2, 2.2]) mopFloor(grimy, on(x, 2));
  let dirty = 0;
  for (let row = 0; row < 40; row += 1) {
    for (let column = 0; column < 40; column += 1) {
      const away = Math.hypot((column + 0.5) * 0.1 - 2, (row + 0.5) * 0.1 - 2);
      if (away > 0.3) continue;
      dirty += passesLeft(grimy, column, row);
    }
  }
  assert.equal(dirty, 32);
  assert.equal(passesLeft(grimy, 16, 20), 0); // the mop works right beside him

  const messy = cleanFloor();
  addMess(messy, drink(1, 2, 2));
  blockFloor(messy, { x: 2, y: 2 });
  mopFloor(messy, on(2, 2));
  assert.equal(messLeft(messy, 1), 32);
});

test('it is cleaned when he goes', () => {
  const grimy = createFloor(empty);
  const messy = cleanFloor();
  addMess(messy, drink(1, 2, 2));
  for (const floor of [grimy, messy]) {
    blockFloor(floor, { x: 2, y: 2 });
    mopFloor(floor, on(2, 2));
    blockFloor(floor, null);
    mopFloor(floor, on(2, 2));
  }
  assert.equal(grimeLeft(grimy), 1600 - 32);
  assert.equal(messLeft(messy, 1), 0);
});

test('sitting down does not add a pass', () => {
  const floor = createFloor({ ...empty, stains: [{ x: 2, y: 2 }] });
  mopFloor(floor, on(2, 2));
  blockFloor(floor, { x: 2, y: 2 });
  mopFloor(floor, on(2, 2));
  blockFloor(floor, null);
  mopFloor(floor, on(2, 2));
  assert.equal(passesLeft(floor, 20, 20), 2);
});

test('tiny bits still clear under him', () => {
  // One row of 18 squares. He covers the middle 6, and the mop reaches the first 6.
  const floor = createFloor({ ...empty, width: 1.8, depth: 0.1 });
  blockFloor(floor, { x: 0.9, y: 0.05 });
  mopFloor(floor, on(0.3, 0.05));
  assert.equal(grimeLeft(floor), 0);
});

test('leftovers of a mess clear under him too', () => {
  const floor = cleanFloor();
  addMess(floor, print(1, 2, 2));
  addMess(floor, print(1, 3, 2));
  blockFloor(floor, { x: 3, y: 2 });
  mopFloor(floor, on(2, 2));
  assert.equal(messLeft(floor, 1), 0);
});

test('the freshest floor has the highest order', () => {
  const machines = [{ left: 0, top: 3, width: 1, depth: 1 }];
  const floor = createFloor({ ...empty, machines });
  mopFloor(floor, on(1, 1));
  mopFloor(floor, on(3, 3));
  assert.ok(cleanedAt(floor, { x: 1, y: 1 }) > 0);
  assert.ok(cleanedAt(floor, { x: 3, y: 3 }) > cleanedAt(floor, { x: 1, y: 1 }));
  assert.equal(cleanedAt(floor, { x: 2, y: 2 }), 0);
  assert.equal(cleanedAt(floor, { x: 0.5, y: 3.5 }), 0);
});

test('cleaning a mess makes the floor fresh', () => {
  const floor = cleanFloor();
  addMess(floor, print(1, 1, 1));
  mopFloor(floor, on(1, 1));
  assert.ok(cleanedAt(floor, { x: 1, y: 1 }) > cleanedAt(floor, { x: 3.9, y: 3.9 }));
});

test('clean floor beside a machine counts as a clean circle', () => {
  const floor = cleanFloor(room);
  const spot = { x: 3.5, y: 4 };
  assert.equal(isCircleClean(floor, spot, 0.6), true);
  addMess(floor, print(1, 3.5, 4.1));
  assert.equal(isCircleClean(floor, spot, 0.6), false);
  assert.equal(isCircleClean(createFloor(room), spot, 0.6), false);
});

test('a spot is clean without grime, mess or a machine', () => {
  const floor = cleanFloor(room);
  assert.equal(isClean(floor, { x: 3.5, y: 4 }), true);
  assert.equal(isClean(floor, { x: 3.5, y: 3.5 }), false);
  addMess(floor, print(1, 3.5, 4));
  assert.equal(isClean(floor, { x: 3.5, y: 4 }), false);
  assert.equal(isClean(createFloor(room), { x: 3.5, y: 4 }), false);
});

test('the night knows when mopping began', () => {
  const floor = createFloor(empty);
  assert.equal(anythingCleaned(floor), false);
  mopFloor(floor, { x: 2, y: 2, on: false });
  assert.equal(anythingCleaned(floor), false);
  mopFloor(floor, on(2, 2));
  assert.equal(anythingCleaned(floor), true);
});
