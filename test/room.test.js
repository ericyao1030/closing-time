import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { tuning } from '../src/content/tuning.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { nothingBetween } from '../src/rules/sight.js';

// Decimals such as 2.8 / 0.1 do not come out exact, so measure in whole squares.
const squares = (metres) => Math.round(metres / tuning.squareSize);

const inMachine = (x, y) =>
  room.machines.some(
    (m) => x > m.left && x < m.left + m.width && y > m.top && y < m.top + m.depth,
  );

// The middle of every square in the grid.
function squareMiddles() {
  const middles = [];
  for (let row = 0; row < squares(room.depth); row += 1) {
    for (let column = 0; column < squares(room.width); column += 1) {
      middles.push({
        x: (column + 0.5) * tuning.squareSize,
        y: (row + 0.5) * tuning.squareSize,
      });
    }
  }
  return middles;
}

test('the room matches the spec', () => {
  assert.deepEqual(room, {
    width: 12,
    depth: 9,
    machines: [
      { name: 'back wall machines', left: 1.0, top: 0.0, width: 6.0, depth: 0.8 },
      { name: 'slush machine', left: 9.5, top: 0.0, width: 1.5, depth: 0.8 },
      { name: 'back left aisle machines', left: 2.0, top: 2.8, width: 3.0, depth: 1.0 },
      { name: 'back right aisle machines', left: 7.0, top: 2.8, width: 3.0, depth: 1.0 },
      { name: 'front left aisle machines', left: 2.0, top: 5.8, width: 3.0, depth: 1.0 },
      { name: 'front right aisle machines', left: 7.0, top: 5.8, width: 3.0, depth: 1.0 },
    ],
    start: { x: 6.0, y: 8.2, heading: 0, tilt: -25 * Math.PI / 180 },
    door: { left: 5.5, width: 1.0 },
    stainWidth: 0.6,
    stains: [
      { x: 10.2, y: 1.2 },
      { x: 3.5, y: 1.8 },
      { x: 1.0, y: 3.3 },
      { x: 6.0, y: 4.8 },
      { x: 8.4, y: 4.6 },
      { x: 11.0, y: 6.3 },
      { x: 3.2, y: 7.8 },
      { x: 7.2, y: 8.4 },
      { x: 6.8, y: 1.3 },
      { x: 0.5, y: 6.6 },
      { x: 11.5, y: 3.6 },
      { x: 3.3, y: 5.1 },
      { x: 0.7, y: 0.7 },
      { x: 9.7, y: 8.4 },
      { x: 5.3, y: 6.9 },
      { x: 1.3, y: 8.6 },
      { x: 8.5, y: 2.3 },
      { x: 5.3, y: 2.6 },
      { x: 11.6, y: 8.4 },
      { x: 1.5, y: 5.1 },
      { x: 4.9, y: 8.6 },
      { x: 8.5, y: 7.1 },
      { x: 8.3, y: 0.5 },
      { x: 10.1, y: 4.8 },
      { x: 1.9, y: 2.0 },
    ],
  });
});

test('every machine is inside the room', () => {
  for (const { name, left, top, width, depth } of room.machines) {
    assert.ok(left >= 0 && top >= 0, `${name} starts outside the room`);
    assert.ok(squares(left + width) <= squares(room.width), `${name} is too far right`);
    assert.ok(squares(top + depth) <= squares(room.depth), `${name} is too far forward`);
  }
});

test('every machine lands on whole squares', () => {
  for (const { name, left, top, width, depth } of room.machines) {
    for (const edge of [left, top, left + width, top + depth]) {
      const inSquares = edge / tuning.squareSize;
      assert.ok(
        Math.abs(inSquares - Math.round(inSquares)) < 1e-9,
        `${name} has an edge at ${edge}`,
      );
    }
  }
});

test('there are 9000 floor squares', () => {
  const floor = squareMiddles().filter(({ x, y }) => !inMachine(x, y));
  assert.equal(floor.length, 9000);
});

test('you start on open floor', () => {
  const { x, y } = room.start;
  const half = tuning.bodyWidth / 2;
  assert.ok(x - half >= 0 && x + half <= room.width, 'overlaps a side wall');
  assert.ok(y - half >= 0 && y + half <= room.depth, 'overlaps the back or front wall');
  for (const m of room.machines) {
    const overlaps =
      x - half < m.left + m.width &&
      x + half > m.left &&
      y - half < m.top + m.depth &&
      y + half > m.top;
    assert.ok(!overlaps, `overlaps ${m.name}`);
  }
});

test('every stain is on open floor', () => {
  const floor = squareMiddles().filter(({ x, y }) => !inMachine(x, y));
  for (const stain of room.stains) {
    const covered = floor.filter(
      ({ x, y }) => Math.hypot(x - stain.x, y - stain.y) <= room.stainWidth / 2,
    );
    assert.equal(covered.length, 32, `stain at (${stain.x}, ${stain.y})`);
  }
});

test('there are 25 stains, well apart', () => {
  assert.equal(room.stains.length, 25);
  for (const [i, one] of room.stains.entries()) {
    for (const other of room.stains.slice(i + 1)) {
      const apart = Math.hypot(one.x - other.x, one.y - other.y);
      assert.ok(apart >= 1.5 - 1e-9, `stains at (${one.x}, ${one.y}) and (${other.x}, ${other.y})`);
    }
  }
});

test('the story\'s places match the spec', () => {
  assert.deepEqual(places, {
    slushFoot: { x: 10.25, y: 0.85 },
    slushSeat: { x: 9.9, y: 1.9 },
    perch: { x: 7.2, y: 6.3, height: 1.9 },
    lightSwitch: { x: 6.8, y: 9.0, height: 1.3 },
  });
});

test('the story\'s places fit the room', () => {
  const { slushFoot, slushSeat, perch } = places;
  assert.ok(canStand(createRoutes(room), slushSeat), 'he cannot stand on his seat');
  assert.ok(slushFoot.x > 0 && slushFoot.x < room.width && slushFoot.y > 0 && slushFoot.y < room.depth);
  assert.ok(!inMachine(slushFoot.x, slushFoot.y), 'the slush foot is inside a machine');
  const cabinet = room.machines.find((m) => m.name === 'front right aisle machines');
  assert.ok(perch.x > cabinet.left && perch.x < cabinet.left + cabinet.width);
  assert.ok(perch.y > cabinet.top && perch.y < cabinet.top + cabinet.depth);
});

test('the light switch is on the wall by the door', () => {
  const { lightSwitch } = places;
  const { left, width } = room.door;
  assert.equal(lightSwitch.y, room.depth, 'it is not on the front wall');
  assert.ok(lightSwitch.x > 0 && lightSwitch.x < room.width);
  const fromDoor = Math.max(left - lightSwitch.x, lightSwitch.x - (left + width));
  assert.ok(fromDoor > 0, 'it is in front of the door');
  assert.ok(fromDoor <= 0.5, `it is ${fromDoor} metres from the door`);
  for (const { name, left: from, top, width: across, depth } of room.machines) {
    const touches = lightSwitch.x >= from && lightSwitch.x <= from + across
      && lightSwitch.y >= top && lightSwitch.y <= top + depth;
    assert.ok(!touches, `it is on the ${name}`);
  }
});

test('you can stand in reach of the light switch', () => {
  const { lightSwitch } = places;
  const routes = createRoutes(room);
  const inReach = squareMiddles().filter((spot) =>
    Math.hypot(spot.x - lightSwitch.x, spot.y - lightSwitch.y) <= tuning.switchReach
    && canStand(routes, spot) && nothingBetween(spot, lightSwitch, room.machines));
  assert.ok(inReach.length > 0, 'there is nowhere to stand');
  assert.ok(inReach.some(({ x }) => Math.abs(x - lightSwitch.x) < 0.1), 'you cannot stand straight in front of it');
});
