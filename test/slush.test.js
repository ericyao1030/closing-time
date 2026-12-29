import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addMess, blockFloor, createFloor, hasSpread, isCircleClean, isClean, messCount, messKind, messLeft, missedSlush,
  mopFloor, passesLeft, planSlush, slushInReach, slushLeft, spreadSlush, startSlush,
} from '../src/rules/floor.js';
import { slushOrder } from '../src/rules/slush.js';
import { squareMiddle } from '../src/rules/grid.js';
import { places, room } from '../src/content/room.js';
import { cleanAll } from './raccoon-help.js';

const empty = { width: 4, depth: 4, machines: [], stainWidth: 0.6, stains: [] };

test('Slush covers exactly a fifth of the real room', () => {
  const floor = createFloor(room);
  const order = slushOrder(floor, places.slushFoot, 1800);
  assert.equal(order.length, 1800);
  assert.equal(new Set(order).size, 1800);
  const middles = order.map((square) => squareMiddle(floor, square));
  const underMachine = ({ x, y }) => room.machines.some(({ left, top, width, depth }) =>
    x > left && x < left + width && y > top && y < top + depth);
  assert.deepEqual(middles.filter(underMachine), []);
  const { x, y } = places.slushFoot;
  const furthest = Math.max(...middles.map((middle) => Math.hypot(middle.x - x, middle.y - y)));
  assert.ok(furthest >= 3.5 && furthest <= 4.5, `the furthest is ${furthest} metres away`);
});

test('it reaches the nearest squares first', () => {
  const order = slushOrder(createFloor(empty), { x: 1.55, y: 2.05 }, 1600);
  assert.equal(order.length, 1600);
  // With nothing in the way, the shortest walk is corners first and then sides.
  const walk = (square) => {
    const across = Math.abs((square % 40) - 15);
    const down = Math.abs(Math.floor(square / 40) - 20);
    const corners = Math.min(across, down);
    return 0.1 * (Math.max(across, down) - corners) + 0.1 * Math.SQRT2 * corners;
  };
  assert.equal(walk(order[0]), 0);
  for (let i = 1; i < order.length; i += 1) {
    const further = walk(order[i]) - walk(order[i - 1]);
    assert.ok(further >= -1e-9, `square ${i} is nearer than the one before it`);
    if (further <= 1e-9) assert.ok(order[i] > order[i - 1], 'the lower square goes first in a tie');
  }
});

test('it flows round a machine', () => {
  // The machine leaves a way through only along the front wall.
  const machines = [{ left: 1.4, top: 0, width: 0.2, depth: 1.5 }];
  const floor = createFloor({ ...empty, width: 3, depth: 2, machines });
  const middles = slushOrder(floor, { x: 1.05, y: 0.55 }, 600).map((square) => squareMiddle(floor, square));
  assert.equal(middles.length, 600 - 30);
  const wayRound = middles.findIndex(({ x }) => x > 1.4 && x < 1.6);
  const farSide = middles.findIndex(({ x }) => x > 1.6);
  assert.ok(wayRound > 0 && farSide > wayRound);
  // The far side beside the start is a long walk, so the whole near side is first.
  const beside = middles.findIndex(({ x, y }) => x > 1.6 && y < 0.6);
  assert.ok(beside > middles.findLastIndex(({ x }) => x < 1.4));
});

test('it never cuts the corner of a machine', () => {
  // Three by three squares. The start is front left, with a machine to its right.
  const machines = [{ left: 0.1, top: 0.2, width: 0.1, depth: 0.1 }];
  const floor = createFloor({ ...empty, width: 0.3, depth: 0.3, machines });
  assert.deepEqual(slushOrder(floor, { x: 0.05, y: 0.25 }, 9), [6, 3, 0, 4, 1, 5, 2, 8]);
  // Back right, with a machine in front of it.
  const inFront = [{ left: 0.2, top: 0.1, width: 0.1, depth: 0.1 }];
  const turned = createFloor({ ...empty, width: 0.3, depth: 0.3, machines: inFront });
  assert.deepEqual(slushOrder(turned, { x: 0.25, y: 0.05 }, 9), [2, 1, 0, 4, 3, 7, 6, 8]);
});

const on = (x, y) => ({ x, y, on: true });

function cleanFloor(ofRoom) {
  const floor = createFloor(ofRoom);
  cleanAll(floor, ofRoom);
  return floor;
}

// Clean floor where the crash has just happened.
function crashed(ofRoom, foot) {
  const floor = cleanFloor(ofRoom);
  planSlush(floor, foot);
  startSlush(floor);
  return floor;
}

// The squares with this kind of mess, as grid indexes.
function squaresOf(floor, kind) {
  const found = [];
  for (let square = 0; square < floor.columns * floor.rows; square += 1) {
    const row = Math.floor(square / floor.columns);
    if (messKind(floor, square % floor.columns, row) === kind) found.push(square);
  }
  return found;
}

test('it spreads over six seconds', () => {
  const floor = cleanFloor(room);
  planSlush(floor, places.slushFoot);
  spreadSlush(floor, 10);
  assert.equal(slushLeft(floor), 0);
  startSlush(floor);
  assert.equal(slushLeft(floor), 0);
  for (const [seconds, squares, spread] of [[3, 900, false], [2.99, 1797, false], [0.01, 1800, true], [54, 1800, true]]) {
    spreadSlush(floor, seconds);
    assert.equal(slushLeft(floor), squares);
    assert.equal(hasSpread(floor), spread);
  }
  assert.equal(squaresOf(floor, 'slush').length, 1800);
});

test('large and small steps spread the same', () => {
  const after = (step, times) => {
    const floor = crashed(room, places.slushFoot);
    for (let i = 0; i < times; i += 1) spreadSlush(floor, step);
    assert.equal(hasSpread(floor), true, `steps of ${step}`);
    return squaresOf(floor, 'slush');
  };
  const inOne = after(6, 1);
  assert.equal(inOne.length, 1800);
  assert.deepEqual(after(0.1, 60), inOne);
  assert.deepEqual(after(1 / 60, 360), inOne);
});

// One row of squares, so it is easy to say which are left. Slush starts at the left.
const strip = (squares) => ({ ...empty, width: squares / 10, depth: 0.1 });
const leftEnd = { x: 0.05, y: 0.05 };
const secondsFor = (squares) => squares / 300;

test('a spot you mop stays clean', () => {
  const floor = crashed(room, places.slushFoot);
  spreadSlush(floor, 2);
  const before = squaresOf(floor, 'slush');
  mopFloor(floor, on(10.2, 1.2));
  const after = new Set(squaresOf(floor, 'slush'));
  const wiped = before.filter((square) => !after.has(square));
  assert.equal(wiped.length, 32);
  mopFloor(floor, { x: 1, y: 8, on: false });
  spreadSlush(floor, 4);
  assert.deepEqual(squaresOf(floor, 'slush').filter((square) => wiped.includes(square)), []);
  assert.equal(slushLeft(floor), 1800 - 32);
});

test('a resting mop wipes Slush as it arrives', () => {
  const floor = crashed(strip(30), leftEnd);
  const mop = on(1.5, 0.05);
  mopFloor(floor, mop);
  for (let i = 0; i < 12; i += 1) {
    spreadSlush(floor, 0.01);
    mopFloor(floor, mop);
  }
  const under = [12, 13, 14, 15, 16, 17];
  assert.deepEqual(squaresOf(floor, 'slush'), Array.from({ length: 30 }, (_, i) => i).filter((i) => !under.includes(i)));
});

test('one wipe cleans it', () => {
  const floor = crashed(strip(30), leftEnd);
  spreadSlush(floor, 1);
  mopFloor(floor, { ...on(1.5, 0.05), on: false });
  assert.equal(slushLeft(floor), 30);
  mopFloor(floor, on(1.5, 0.05));
  assert.equal(slushLeft(floor), 24);
  assert.equal(messKind(floor, 14, 0), null);
  assert.equal(floor.slushWiped, 6);
  assert.equal(isClean(floor, { x: 1.5, y: 0.05 }), true);
});

test('Slush is not clean floor', () => {
  const floor = crashed(strip(30), leftEnd);
  const spot = { x: 1.5, y: 0.05 };
  assert.equal(isCircleClean(floor, spot, 0.6), true);
  spreadSlush(floor, 1);
  assert.equal(isClean(floor, spot), false);
  assert.equal(isCircleClean(floor, spot, 0.6), false);
  addMess(floor, { id: 1, kind: 'drink', ...spot });
  assert.equal(messCount(floor), 0);
});

const drink = (id, x, y) => ({ id, kind: 'drink', x, y });
const print = (id, x, y) => ({ id, kind: 'print', x, y });
const bluePrint = (x, y) => ({ id: null, kind: 'blue print', x, y });

test('it covers a Raccoon Mess', () => {
  const floor = crashed(strip(40), leftEnd);
  addMess(floor, drink(1, 2, 0.05)); // squares 17 to 22
  spreadSlush(floor, secondsFor(20));
  assert.equal(messLeft(floor, 1), 3);
  assert.equal(messCount(floor), 1);
  spreadSlush(floor, secondsFor(20));
  assert.equal(messLeft(floor, 1), 0);
  assert.equal(messCount(floor), 0);
  mopFloor(floor, on(2, 0.05));
  assert.equal(floor.messesMade, 1);
  assert.equal(floor.messesCleaned, 0);
});

test('a mess partly covered and then mopped is one you cleaned', () => {
  const floor = crashed(strip(40), leftEnd);
  addMess(floor, drink(1, 2, 0.05));
  spreadSlush(floor, secondsFor(20));
  mopFloor(floor, on(2, 0.05));
  assert.equal(messCount(floor), 0);
  assert.equal(floor.messesCleaned, 1);
});

test('messes made and cleaned are counted once each', () => {
  const floor = cleanFloor(empty);
  for (let i = 0; i < 10; i += 1) addMess(floor, print(1, 0.5 + i * 0.3, 1));
  assert.equal(floor.messesMade, 1);
  assert.equal(floor.messesCleaned, 0);
  addMess(floor, print(2, 0.5, 1)); // on top of the first, so it lands on nothing
  assert.equal(floor.messesMade, 1);
  addMess(floor, drink(3, 2, 3));
  assert.equal(floor.messesMade, 2);
  mopFloor(floor, on(0.5, 1));
  assert.equal(floor.messesCleaned, 0, 'most of the trail is still there');
  for (let x = 0.8; x < 3.6; x += 0.3) mopFloor(floor, on(x, 1));
  assert.equal(floor.messesCleaned, 1);
  mopFloor(floor, on(2, 3));
  assert.equal(floor.messesCleaned, 2);
});

test('a trail that goes on after its first prints were mopped is still one mess', () => {
  const floor = cleanFloor(empty);
  addMess(floor, print(1, 1, 1));
  mopFloor(floor, on(1, 1));
  assert.equal(floor.messesCleaned, 1);
  addMess(floor, print(1, 2, 1));
  assert.equal(floor.messesMade, 1);
  assert.equal(floor.messesCleaned, 0, 'it is dirty again');
  mopFloor(floor, on(2, 1));
  assert.equal(floor.messesCleaned, 1);
});

test('blue prints are not Raccoon Messes', () => {
  const floor = cleanFloor(empty);
  addMess(floor, bluePrint(2, 2));
  assert.deepEqual(squaresOf(floor, 'blue print'), [19 * 40 + 19, 19 * 40 + 20, 20 * 40 + 19, 20 * 40 + 20]);
  assert.equal(messCount(floor), 0);
  assert.equal(floor.messesMade, 0);
  mopFloor(floor, on(2, 2));
  assert.deepEqual(squaresOf(floor, 'blue print'), []);
  assert.equal(floor.messesCleaned, 0);
  assert.equal(isClean(floor, { x: 2, y: 2 }), true);
});

test('a blue print landing under a resting mop is wiped', () => {
  const floor = cleanFloor(empty);
  mopFloor(floor, on(2, 2));
  addMess(floor, bluePrint(2, 2));
  mopFloor(floor, on(2, 2));
  assert.deepEqual(squaresOf(floor, 'blue print'), []);
});

test('blue prints land only on clean floor', () => {
  const grimy = createFloor(empty);
  addMess(grimy, bluePrint(2, 2));
  assert.deepEqual(squaresOf(grimy, 'blue print'), []);

  const slushy = crashed(empty, { x: 2.05, y: 2.05 });
  spreadSlush(slushy, 1);
  addMess(slushy, bluePrint(2, 2));
  assert.deepEqual(squaresOf(slushy, 'blue print'), []);

  const messy = cleanFloor(empty);
  addMess(messy, drink(1, 2, 2));
  addMess(messy, bluePrint(2, 2));
  assert.deepEqual(squaresOf(messy, 'blue print'), []);
  assert.equal(messLeft(messy, 1), 32);
  // The other way round, a mess cannot cover a blue print.
  addMess(messy, bluePrint(3, 3));
  addMess(messy, print(2, 3, 3));
  assert.equal(messLeft(messy, 2), 0);
  assert.equal(isCircleClean(messy, { x: 3, y: 3 }, 0.6), false);
});

test('no square has two kinds', () => {
  const floor = crashed(empty, { x: 2.05, y: 2.05 });
  addMess(floor, drink(1, 1.5, 2));
  addMess(floor, print(2, 2, 1));
  addMess(floor, bluePrint(2, 3));
  spreadSlush(floor, 6);
  assert.equal(squaresOf(floor, 'slush').length, 1600);
  assert.equal(messCount(floor), 0);
  // One wipe leaves the square bare, so nothing was hiding under the Slush.
  for (const [x, y] of [[1.5, 2], [2, 1], [2, 3]]) {
    mopFloor(floor, on(x, y));
    mopFloor(floor, { x, y, on: false });
    assert.equal(isCircleClean(floor, { x, y }, 0.6), true);
  }
});

test('tiny bits of Slush clear once it has spread', () => {
  // Wiping the left 6 squares leaves the rest as one patch.
  const leftAfterOneWipe = (squares, seconds) => {
    const floor = crashed(strip(squares), leftEnd);
    spreadSlush(floor, seconds);
    mopFloor(floor, on(0.3, 0.05));
    return floor;
  };
  const twelve = leftAfterOneWipe(18, 6);
  assert.equal(slushLeft(twelve), 0);
  assert.equal(twelve.slushWiped, 18, 'bits that clear themselves count too');
  assert.equal(slushLeft(leftAfterOneWipe(19, 6)), 13);

  const early = leftAfterOneWipe(18, 1);
  assert.equal(slushLeft(early), 12, 'it is still spreading');
  spreadSlush(early, 5);
  assert.equal(slushLeft(early), 12, 'nothing goes until you wipe Slush');
});

test('the first wipe after it has spread clears tiny bits everywhere', () => {
  const floor = crashed(strip(60), leftEnd);
  spreadSlush(floor, 1);
  mopFloor(floor, on(5, 0.05)); // leaves 7 squares at the right end
  spreadSlush(floor, 5);
  assert.equal(slushLeft(floor), 54);
  mopFloor(floor, on(0.3, 0.05));
  assert.deepEqual(squaresOf(floor, 'slush'), Array.from({ length: 41 }, (_, i) => i + 6));
});

test('later wipes clear tiny bits beside them', () => {
  const floor = crashed(strip(40), leftEnd);
  spreadSlush(floor, 6);
  mopFloor(floor, on(0.3, 0.05));
  assert.equal(slushLeft(floor), 34);
  mopFloor(floor, on(2.5, 0.05)); // squares 22 to 27, with 16 left of them and 12 right
  assert.deepEqual(squaresOf(floor, 'slush'), Array.from({ length: 16 }, (_, i) => i + 6));
});

test('a thin rim round him clears', () => {
  // 6 squares to mop, 5 of rim, 6 under him and 5 more of rim.
  const floor = crashed(strip(22), leftEnd);
  spreadSlush(floor, 6);
  blockFloor(floor, { x: 1.4, y: 0.05 });
  assert.equal(slushInReach(floor), 16);
  mopFloor(floor, on(0.3, 0.05));
  assert.deepEqual(squaresOf(floor, 'slush'), [11, 12, 13, 14, 15, 16]);
  assert.equal(slushInReach(floor), 0);
});

test('Slush under him cannot be mopped', () => {
  const floor = crashed(strip(6), leftEnd);
  const spot = { x: 0.3, y: 0.05 };
  spreadSlush(floor, 6);
  blockFloor(floor, spot);
  mopFloor(floor, { ...spot, on: true });
  assert.equal(slushInReach(floor), 0);
  assert.equal(slushLeft(floor), 6);
  blockFloor(floor, null);
  assert.equal(slushInReach(floor), 6);
  mopFloor(floor, { ...spot, on: true });
  assert.equal(slushLeft(floor), 0);
});

test('missed Slush leaves out the squares under him', () => {
  const floor = crashed(strip(22), leftEnd);
  spreadSlush(floor, 1);
  assert.deepEqual(missedSlush(floor), [{ squares: 22, pointAt: { column: 10, row: 0 } }]);
  blockFloor(floor, { x: 1.4, y: 0.05 });
  assert.deepEqual(missedSlush(floor), [
    { squares: 11, pointAt: { column: 5, row: 0 } },
    { squares: 5, pointAt: { column: 19, row: 0 } },
  ]);
});

test('progress counts only its own kind', () => {
  const floor = createFloor(strip(40));
  assert.equal(floor.grimeWiped, 0);
  mopFloor(floor, on(0.3, 0.05));
  assert.equal(floor.grimeWiped, 6);
  cleanAll(floor, strip(40));
  assert.equal(floor.grimeWiped, 40, 'tiny bits count too');
  assert.equal(floor.slushWiped, 0);
  addMess(floor, print(1, 1, 0.1));
  addMess(floor, bluePrint(2, 0.1));
  mopFloor(floor, on(1, 0.05));
  mopFloor(floor, on(2, 0.05));
  assert.equal(messCount(floor), 0);
  assert.deepEqual(squaresOf(floor, 'blue print'), []);
  assert.deepEqual([floor.grimeWiped, floor.slushWiped], [40, 0]);
  planSlush(floor, leftEnd);
  startSlush(floor);
  spreadSlush(floor, 1);
  mopFloor(floor, on(1, 0.05));
  assert.deepEqual([floor.grimeWiped, floor.slushWiped], [40, 6]);
});

test('leaving a stain half scrubbed is noticed', () => {
  const floor = createFloor({ ...empty, stains: [{ x: 2, y: 2 }] });
  const pass = () => {
    mopFloor(floor, on(2, 2));
    mopFloor(floor, on(1, 1));
  };
  mopFloor(floor, on(3, 3));
  mopFloor(floor, on(1, 1));
  assert.equal(floor.leftStain, false, 'ordinary grime is no stain');
  mopFloor(floor, on(2, 2));
  assert.equal(floor.leftStain, false, 'the mop is still there');
  mopFloor(floor, on(1, 1));
  assert.equal(floor.leftStain, true);
  pass();
  assert.equal(floor.scrubbedStain, false);
  mopFloor(floor, on(2, 2));
  assert.equal(passesLeft(floor, 20, 20), 0);
  assert.equal(floor.scrubbedStain, true);
});

test('a stain hidden under a machine is never left', () => {
  const machines = [{ left: 1, top: 1, width: 2, depth: 2 }];
  const floor = createFloor({ ...empty, machines, stains: [{ x: 2, y: 2 }] });
  mopFloor(floor, on(2, 2));
  mopFloor(floor, on(0.5, 0.5));
  assert.equal(floor.leftStain, false);
});
