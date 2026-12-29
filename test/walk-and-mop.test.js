import assert from 'node:assert/strict';
import { test } from 'node:test';
import { room } from '../src/content/room.js';
import { createFloor, grimeLeft, missedPatches, mopFloor, passesLeft } from '../src/rules/floor.js';
import { createPlayer, stepPlayer } from '../src/rules/player.js';

const still = { forward: 0, sideways: 0, turn: 0, click: false, holdMop: false };

// A player in the real room. Only `step` changes the player or the floor.
function startNight() {
  const player = createPlayer(room);
  const floor = createFloor(room);

  function step(changedWishes) {
    const path = stepPlayer(player, room, 1 / 60, { ...still, ...changedWishes });
    for (const mop of path) mopFloor(floor, mop);
  }

  // Turns the shorter way. Heading 0 faces the back wall, and right is positive.
  function faceTowards(x, y) {
    let left;
    do {
      const angle = Math.atan2(x - player.x, player.y - y) - player.heading;
      left = Math.atan2(Math.sin(angle), Math.cos(angle));
      step({ turn: Math.max(-0.05, Math.min(0.05, left)) });
    } while (Math.abs(left) > 0.05);
  }

  function walkTo(x, y) {
    for (let steps = 0; Math.hypot(x - player.x, y - player.y) > 0.03; steps += 1) {
      if (steps === 3000) throw new Error(`blocked on the way to (${x}, ${y}), at (${player.x}, ${player.y})`);
      faceTowards(x, y);
      step({ forward: 1 });
    }
  }

  // 126 turns of 0.05 radians make one full circle.
  function lookAround() {
    for (let turns = 0; turns < 126; turns += 1) step({ turn: 0.05 });
  }

  function sweepLine([fromX, fromY], [toX, toY]) {
    const gaps = Math.max(1, Math.round(Math.hypot(toX - fromX, toY - fromY)));
    for (let stop = 0; stop <= gaps; stop += 1) {
      walkTo(fromX + (toX - fromX) * stop / gaps, fromY + (toY - fromY) * stop / gaps);
      lookAround();
    }
  }

  // Swing the mop back and forth across a stain.
  function scrub([x, y]) {
    faceTowards(x, y);
    const swing = (steps, turn) => {
      for (let done = 0; done < steps; done += 1) step({ turn });
    };
    swing(16, 0.05);
    for (let times = 0; times < 3; times += 1) {
      swing(32, -0.05);
      swing(32, 0.05);
    }
  }

  return { player, floor, step, walkTo, lookAround, sweepLine, scrub };
}

// The rows of one lap, each from one end to the other.
const firstLap = [
  [[6, 7.9], [1, 7.9]],
  [[1, 7.9], [1, 1.8]],
  [[0.5, 0.6], [0.5, 0.6]],
  [[1, 1.8], [7.7, 1.8]],
  [[7.7, 0.6], [8.8, 0.6]],
  [[8.8, 1.8], [11, 1.8]],
  [[11.5, 0.6], [11.5, 0.6]],
  [[11, 1.8], [11, 7.9]],
  [[11, 7.9], [6, 7.9]],
  [[6, 7.9], [6, 1.8]],
  [[6, 4.8], [1, 4.8]],
  [[1, 4.8], [11, 4.8]],
  [[1, 1.2], [1, 1.2]],
];

// Back to each stain: the points to walk through, the last one to stand at.
const scrubRoute = [
  { stain: [10.1, 4.8], walk: [[8.7, 4.8]] },
  { stain: [8.4, 4.6], walk: [[7.0, 4.6]] },
  { stain: [11.0, 6.3], walk: [[11, 4.9]] },
  { stain: [11.5, 3.6], walk: [[11.5, 5.0]] },
  { stain: [11.6, 8.4], walk: [[11.6, 7.0]] },
  { stain: [9.7, 8.4], walk: [[11.1, 8.4]] },
  { stain: [8.5, 7.1], walk: [[9.9, 7.1]] },
  { stain: [7.2, 8.4], walk: [[8.6, 8.4]] },
  { stain: [4.9, 8.6], walk: [[6.3, 8.6]] },
  { stain: [5.3, 6.9], walk: [[5.3, 8.3]] },
  { stain: [3.2, 7.8], walk: [[4.6, 7.8]] },
  { stain: [1.3, 8.6], walk: [[2.7, 8.6]] },
  { stain: [0.5, 6.6], walk: [[0.5, 8.0]] },
  { stain: [1.5, 5.1], walk: [[1.5, 6.5]] },
  { stain: [3.3, 5.1], walk: [[1.5, 4.8], [4.7, 5.1]] },
  { stain: [6.0, 4.8], walk: [[6, 4.8], [6, 3.4]] },
  { stain: [5.3, 2.6], walk: [[5.4, 4.0]] },
  { stain: [1.0, 3.3], walk: [[5.4, 4.8], [1, 4.7]] },
  { stain: [0.7, 0.7], walk: [[0.7, 2.1]] },
  { stain: [1.9, 2.0], walk: [[3.3, 2.0]] },
  { stain: [3.5, 1.8], walk: [[2.1, 1.8]] },
  { stain: [6.8, 1.3], walk: [[5.4, 1.3]] },
  { stain: [8.3, 0.5], walk: [[8.3, 1.9]] },
  { stain: [8.5, 2.3], walk: [[7.1, 2.3]] },
  { stain: [10.2, 1.2], walk: [[8.8, 1.2]] },
];

function isInAStain(column, row) {
  return room.stains.some(({ x, y }) =>
    Math.hypot((column + 0.5) * 0.1 - x, (row + 0.5) * 0.1 - y) <= room.stainWidth / 2 + 1e-9);
}

function dirtySquares(floor) {
  const dirty = [];
  for (let row = 0; row < floor.rows; row += 1) {
    for (let column = 0; column < floor.columns; column += 1) {
      if (passesLeft(floor, column, row) > 0) dirty.push({ column, row });
    }
  }
  return dirty;
}

test('a player can mop the whole arcade', () => {
  const { floor, step, walkTo, sweepLine, scrub } = startNight();
  assert.equal(grimeLeft(floor), 9000);
  step({ click: true });

  for (const [from, to] of firstLap) sweepLine(from, to);
  // Ordinary grime is reachable everywhere, but one lap is not enough for stains.
  assert.ok(grimeLeft(floor) > 0, 'the first lap left nothing for the second');
  const outsideStains = dirtySquares(floor).filter(({ column, row }) => !isInAStain(column, row));
  assert.deepEqual(outsideStains, []);

  for (const { stain, walk } of scrubRoute) {
    for (const [x, y] of walk) walkTo(x, y);
    scrub(stain);
  }

  assert.equal(grimeLeft(floor), 0);
  assert.deepEqual(missedPatches(floor), []);
});

test('a fast swing leaves no gaps', () => {
  const emptyRoom = { ...room, width: 4, depth: 4, machines: [], stains: [], start: { x: 2, y: 2, heading: 0 } };
  const floor = createFloor(emptyRoom);
  const player = createPlayer(emptyRoom);

  // One whole circle in a single step.
  const path = stepPlayer(player, emptyRoom, 1 / 60, { ...still, turn: 2 * Math.PI, holdMop: true });
  for (const mop of path) mopFloor(floor, mop);

  let swept = 0;
  const missed = [];
  for (let row = 0; row < floor.rows; row += 1) {
    for (let column = 0; column < floor.columns; column += 1) {
      const fromYou = Math.hypot((column + 0.5) * 0.1 - 2, (row + 0.5) * 0.1 - 2);
      if (fromYou < 1.2 || fromYou > 1.6) continue;
      swept += 1;
      if (passesLeft(floor, column, row) > 0) missed.push({ column, row });
    }
  }
  assert.ok(swept > 0);
  assert.equal(missed.length, 0, `${missed.length} of ${swept} squares in the swing are still dirty`);
});

test('moving with the mop off cleans nothing', () => {
  const { floor, step, lookAround } = startNight();

  for (let steps = 0; steps < 60; steps += 1) step({ forward: 1 }); // one second
  lookAround();

  assert.equal(grimeLeft(floor), 9000);
});
