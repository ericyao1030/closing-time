import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockFloor, createFloor } from '../src/rules/floor.js';
import {
  crashDirection, createPointer, patchToPointAt, sideOf, sideOfEyes,
} from '../src/rules/pointing.js';
import { tuning } from '../src/content/tuning.js';

const openRoom = { width: 12, depth: 9, machines: [], stainWidth: 0.6, stains: [] };
const me = { x: 6, y: 4.8, heading: 0, tilt: 0 };

const squareOf = (floor, column, row) => row * floor.columns + column;

// A floor with nothing on it but one marked square at each place given.
function floorWith(marks, ...places) {
  const floor = createFloor(openRoom);
  floor.passes.fill(0);
  const layer = marks(floor);
  for (const [column, row] of places) layer[squareOf(floor, column, row)] = 1;
  return floor;
}
const grime = (floor) => floor.passes;

const isSpot = (spot, x, y) =>
  assert.ok(Math.abs(spot.x - x) < 1e-9 && Math.abs(spot.y - y) < 1e-9, JSON.stringify(spot));

test('it takes the nearest patch', () => {
  // The second is nearest in a straight line; the first is nearest row by row
  // and the third is nearest counting across plus down.
  const floor = floorWith(grime, [60, 10], [80, 68], [60, 80]);
  isSpot(patchToPointAt(createPointer(), floor, me, 'grime'), 8.05, 6.85);
  // A wide patch is measured to the square it points at, not to its closest edge.
  for (let column = 66; column < 115; column += 1) floor.passes[squareOf(floor, column, 48)] = 1;
  isSpot(patchToPointAt(createPointer(), floor, me, 'grime'), 8.05, 6.85);
});

test('it keeps its patch until that square is clean', () => {
  const floor = floorWith(grime, [60, 10], [90, 48]);
  const pointer = createPointer();
  isSpot(patchToPointAt(pointer, floor, me, 'grime'), 9.05, 4.85);
  const nearTheOther = { ...me, y: 1.5 };
  isSpot(patchToPointAt(pointer, floor, nearTheOther, 'grime'), 9.05, 4.85);
  floor.passes[squareOf(floor, 90, 48)] = 0;
  isSpot(patchToPointAt(pointer, floor, nearTheOther, 'grime'), 6.05, 1.05);
  floor.passes[squareOf(floor, 60, 10)] = 0;
  assert.equal(patchToPointAt(pointer, floor, nearTheOther, 'grime'), null);
});

// Counting looks at squares, unlike timing, always gives the same answer.
test('it searches only when it must', () => {
  const floor = floorWith(grime, [60, 10], [100, 48]);
  let looks = 0;
  floor.passes = new Proxy(floor.passes, {
    get(squares, name) {
      looks += 1;
      return squares[name];
    },
  });
  const pointer = createPointer();
  patchToPointAt(pointer, floor, me, 'grime');
  assert.ok(looks > floor.columns * floor.rows, `${looks} looks, so it did not search`);
  looks = 0;
  patchToPointAt(pointer, floor, me, 'grime');
  assert.ok(looks <= 1, `${looks} looks`);
});

const slush = (floor) => floor.slush.marks;

test('it leaves out Slush under him', () => {
  const floor = floorWith(slush, [70, 48], [100, 48]);
  const pointer = createPointer();
  isSpot(patchToPointAt(pointer, floor, me, 'slush'), 7.05, 4.85);
  // He sits on the chosen one, so it chooses again.
  blockFloor(floor, { x: 7.05, y: 4.85 });
  isSpot(patchToPointAt(pointer, floor, me, 'slush'), 10.05, 4.85);
  isSpot(patchToPointAt(createPointer(), floor, me, 'slush'), 10.05, 4.85);
});

test('a new kind means a new choice', () => {
  const floor = floorWith(grime, [90, 48]);
  floor.slush.marks[squareOf(floor, 70, 48)] = 1;
  const pointer = createPointer();
  isSpot(patchToPointAt(pointer, floor, me, 'grime'), 9.05, 4.85);
  isSpot(patchToPointAt(pointer, floor, me, 'slush'), 7.05, 4.85);
  // And back, although the square it chose for Slush has no grime either.
  isSpot(patchToPointAt(pointer, floor, me, 'grime'), 9.05, 4.85);
  // Both on one square: clean in one kind is not clean in the other.
  floor.slush.marks[squareOf(floor, 90, 48)] = 1;
  isSpot(patchToPointAt(pointer, floor, me, 'slush'), 7.05, 4.85);
});

const degrees = (angle) => angle * Math.PI / 180;
const at = (angle, distance, from = me) => ({
  x: from.x + Math.sin(from.heading + angle) * distance,
  y: from.y - Math.cos(from.heading + angle) * distance,
});
const eachSide = [[-1, 'left'], [1, 'right']];

test('the arrow hides when the target is in view', () => {
  for (const [way] of eachSide) {
    for (const distance of [0.5, 11]) {
      assert.equal(sideOf(me, at(way * degrees(34), distance), []), null);
    }
  }
});

test('it takes the shorter turn', () => {
  const spun = { ...me, heading: 4 * Math.PI + 1 };
  for (const player of [me, spun, { ...me, heading: -4 * Math.PI - 1 }]) {
    for (const [way, side] of eachSide) {
      for (const angle of [36, 170]) {
        assert.equal(sideOf(player, at(way * degrees(angle), 3, player), []), side, `${way * angle}`);
      }
    }
  }
});

// Straight ahead of you, between you and anything more than 2 metres away.
const inTheWay = [{ left: 5.5, top: 2.5, width: 1, depth: 0.5 }];

test('it points up when a machine is in the way', () => {
  assert.equal(sideOf(me, at(0, 4), inTheWay), 'up');
  assert.equal(sideOf(me, at(0, 1), inTheWay), null);
  // Further round than the view, turning comes first.
  assert.equal(sideOf(me, at(degrees(90), 4), inTheWay), 'right');
});

// Eyes so many degrees to one side of you and above your eye level, 3 metres off.
function eyesAt(side, up = 0) {
  return { ...at(degrees(side), 3), height: tuning.eyeHeight + 3 * Math.tan(degrees(up)) };
}

test('his eyes: left, right, up and down', () => {
  for (const [way, side] of eachSide) {
    assert.equal(sideOfEyes(me, eyesAt(way * 31)), side);
    // A side wins over looking too low.
    assert.equal(sideOfEyes(me, eyesAt(way * 31, 45)), side);
    assert.equal(sideOfEyes(me, eyesAt(way * 29)), null);
  }
  assert.equal(sideOfEyes(me, eyesAt(0, 31)), 'up');
  assert.equal(sideOfEyes(me, eyesAt(0, -31)), 'down');
  assert.equal(sideOfEyes(me, eyesAt(0, 29)), null);
  assert.equal(sideOfEyes(me, eyesAt(0, -29)), null);
  // What counts is where you are looking, not how high the eyes are.
  assert.equal(sideOfEyes({ ...me, tilt: degrees(45) }, eyesAt(0, 10)), 'down');
  assert.equal(sideOfEyes({ ...me, tilt: degrees(-45) }, eyesAt(0, -10)), 'up');
  // Looking steeply up, a wide turn on the floor is a small one from your eyes.
  assert.equal(sideOfEyes({ ...me, tilt: degrees(60) }, eyesAt(40, 60)), null);
});

test('the crash says where it was', () => {
  assert.equal(crashDirection(me, at(0, 4), []), 'here');
  assert.equal(crashDirection(me, at(0, 4), inTheWay), 'ahead');
  for (const [way, side] of eachSide) {
    assert.equal(crashDirection(me, at(way * degrees(36), 4), []), side);
    assert.equal(crashDirection(me, at(way * degrees(120), 4), []), side);
    assert.equal(crashDirection(me, at(way * degrees(121), 4), []), 'behind');
  }
});
