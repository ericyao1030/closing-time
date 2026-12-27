import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { tuning } from '../src/content/tuning.js';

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
