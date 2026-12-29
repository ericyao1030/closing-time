import assert from 'node:assert/strict';
import { test } from 'node:test';
import { places, room as realRoom } from '../src/content/room.js';
import { createPlayer, stepPlayer } from '../src/rules/player.js';

const testRoom = {
  width: 6, depth: 6,
  machines: [{ name: 'block', left: 2, top: 2, width: 2, depth: 1 }],
  start: { x: 3, y: 4, heading: 0 },
};

test('you start where the room says', () => {
  assert.deepEqual(createPlayer(testRoom), { x: 3, y: 4, heading: 0, clickedOn: false });
});

const open = { ...testRoom, machines: [] };
const startingAt = (x, y, room = testRoom) => ({ ...room, start: { x, y, heading: 0 } });
const still = { forward: 0, sideways: 0, turn: 0, click: false, holdMop: false };

// One step from the start, returning the player and the mop's path.
function walk(room, seconds, wishes, player = createPlayer(room)) {
  const path = stepPlayer(player, room, seconds, { ...still, ...wishes });
  return { player, path };
}

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
}

function isAt(spot, x, y) {
  near(spot.x, x);
  near(spot.y, y);
}

test('you walk at walking speed', () => {
  const { player } = walk(startingAt(3, 5), 0.5, { forward: 1 });
  isAt(player, 3, 4);
});

test('a diagonal is no faster', () => {
  const { player } = walk(open, 1, { forward: 1, sideways: 1 });
  near(Math.hypot(player.x - 3, player.y - 4), 2);
});

test('half a push is half speed', () => {
  const { player } = walk(open, 1, { forward: 0.5 });
  near(Math.hypot(player.x - 3, player.y - 4), 1);
});

test('backward and left work', () => {
  const { player } = walk(open, 0.5, { forward: -1 });
  isAt(player, 3, 5);
  walk(open, 0.5, { sideways: -1 }, player);
  isAt(player, 2, 5);
});

test('you walk the way you face', () => {
  const { player } = walk(open, 0, { turn: Math.PI / 2 });
  walk(open, 1, { forward: 1 }, player);
  isAt(player, 5, 4);
});

test('a machine stops you', () => {
  const { player } = walk(startingAt(3, 5), 100, { forward: 1 });
  isAt(player, 3, 3.25);
});

test('you slide along a machine', () => {
  const { player } = walk(startingAt(3, 3.5), 0.5, { forward: 1, sideways: 1 });
  isAt(player, 3 + 1 / Math.SQRT2, 3.25);
});

test('you do not stick to a machine', () => {
  const along = walk(startingAt(3, 3.25), 0.2, { sideways: 1 }).player;
  isAt(along, 3.4, 3.25);
  const away = walk(startingAt(3, 3.25), 1, { forward: -1 }).player;
  isAt(away, 3, 5.25);
});

test('each side of a machine stops you', () => {
  const back = walk(startingAt(3, 1), 10, { forward: -1 }).player;
  isAt(back, 3, 1.75);
  const left = walk(startingAt(1, 2.5), 10, { sideways: 1 }).player;
  isAt(left, 1.75, 2.5);
  const right = walk(startingAt(5, 2.5), 10, { sideways: -1 }).player;
  isAt(right, 4.25, 2.5);
});

test('a corner of the room holds you', () => {
  const first = walk(testRoom, 100, { forward: -1, sideways: -1 }).player;
  isAt(first, 0.25, 5.75);
  const second = walk(open, 100, { forward: 1, sideways: 1 }).player;
  isAt(second, 5.75, 0.25);
});

// Take one step per set of wishes and note whether the mop was on after each.
function mopAfterEach(...steps) {
  const player = createPlayer(testRoom);
  return steps.map((wishes) => walk(testRoom, 0.1, wishes, player).path.at(-1).on);
}

test('the mop starts off', () => {
  assert.deepEqual(mopAfterEach({}), [false]);
});

test('a click starts it and another stops it', () => {
  assert.deepEqual(mopAfterEach({ click: true }, {}, { click: true }), [true, true, false]);
});

test('holding mops only while held', () => {
  assert.deepEqual(mopAfterEach({ holdMop: true }, {}), [true, false]);
});

test('letting go leaves a clicked mop on', () => {
  assert.deepEqual(mopAfterEach({ click: true }, { holdMop: true }, {}), [true, true, true]);
});

test('a click during a hold still switches', () => {
  assert.deepEqual(mopAfterEach({ holdMop: true, click: true }, {}), [true, true]);
});

test('a click works when no time passes', () => {
  const { path } = walk(testRoom, 0, { click: true });
  assert.equal(path.length, 1);
  assert.equal(path[0].on, true);
});

// Where the mop ends up after standing still at a spot.
function mopFrom(x, y) {
  return walk(startingAt(x, y), 0, {}).path.at(-1);
}

test('the mop is 1.4 m in front', () => {
  isAt(mopFrom(4.5, 3.2), 4.5, 1.8);
});

test('the mop stops at a machine', () => {
  isAt(mopFrom(3, 3.25), 3, 3);
});

test('the mop stops at a wall', () => {
  const player = createPlayer({ ...testRoom, start: { x: 5.5, y: 4, heading: Math.PI / 2 } });
  const wishes = [{ click: true }, {}, {}];
  for (const step of wishes) {
    const { path } = walk(testRoom, 0.1, step, player);
    for (const spot of path) isAt(spot, 6, 4);
  }
});

test('the mop stops on the side of a machine', () => {
  const { path } = walk(startingAt(4.5, 3.2), 0, { turn: -Math.PI / 4 });
  isAt(path.at(-1), 4, 2.7);
});

test('the mop passes a corner to open floor', () => {
  const player = createPlayer(startingAt(4.5, 3.2));
  walk(testRoom, 0, { turn: -Math.PI / 4 }, player);
  const { path } = walk(testRoom, 0, { turn: Math.PI / 4 }, player);
  isAt(path.at(-1), 4.5, 1.8);
});

// The longest jump between one mop position and the next.
function longestGap(path) {
  return Math.max(...path.slice(1).map((spot, i) => Math.hypot(spot.x - path[i].x, spot.y - path[i].y)));
}

test('a long walk is split up', () => {
  const { path } = walk(open, 1, { forward: 1 });
  assert.ok(path.length >= 30, `${path.length} positions`);
  assert.ok(longestGap(path) <= 0.05 + 1e-9, `gap of ${longestGap(path)}`);
});

test('a quick turn is split up', () => {
  const { path } = walk(open, 0, { turn: 2 * Math.PI });
  assert.ok(path.length >= 126, `${path.length} positions`);
  assert.ok(longestGap(path) <= 0.07 + 1e-9, `gap of ${longestGap(path)}`);
});

// Not a case anyone aims for, but the start of a step can leave you there.
test('the mop works in line with the side of a machine', () => {
  isAt(mopFrom(2, 3.5), 2, 3);
});

const level = { ...testRoom, start: { ...testRoom.start, tilt: 0 } };
const degrees = Math.PI / 180;

test('looking up tilts the view up', () => {
  const { player } = walk(level, 0.1, { tilt: 0.2 });
  near(player.tilt, 0.2);
});

test('you cannot look past the lower limit', () => {
  const { player } = walk(level, 0.1, { tilt: -5 });
  near(player.tilt, -75 * degrees);
  walk(level, 0.1, { tilt: 0.1 }, player);
  near(player.tilt, -75 * degrees + 0.1);
});

test('you cannot look past the upper limit', () => {
  const { player } = walk(level, 0.1, { tilt: 5 });
  near(player.tilt, 60 * degrees);
  walk(level, 0.1, { tilt: -0.1 }, player);
  near(player.tilt, 60 * degrees - 0.1);
});

test('looking up or down never moves the mop', () => {
  const wishes = { forward: 1, turn: 0.5 };
  const ahead = walk(level, 0.5, { ...wishes, tilt: 0 });
  const down = walk(level, 0.5, { ...wishes, tilt: -1 });
  assert.deepEqual(down.path, ahead.path);
  for (const key of ['x', 'y', 'heading']) assert.equal(down.player[key], ahead.player[key]);
});

// Where he sits, in the middle of the open room.
const sitting = { x: 3, y: 3 };

// As walk, with him in the room as well.
function walkByHim(solid, room, seconds, wishes, player = createPlayer(room)) {
  const path = stepPlayer(player, room, seconds, { ...still, ...wishes }, solid);
  return { player, path };
}

test('he stops you like a machine', () => {
  const back = walkByHim(sitting, startingAt(3, 5, open), 10, { forward: 1 }).player;
  isAt(back, 3, 3.45);
  const front = walkByHim(sitting, startingAt(3, 1, open), 10, { forward: -1 }).player;
  isAt(front, 3, 2.55);
  const left = walkByHim(sitting, startingAt(1, 3, open), 10, { sideways: 1 }).player;
  isAt(left, 2.55, 3);
  const right = walkByHim(sitting, startingAt(5, 3, open), 10, { sideways: -1 }).player;
  isAt(right, 3.45, 3);
});

test('you slide along him', () => {
  const { player } = walkByHim(sitting, startingAt(3, 3.45, open), 0.2, { forward: 1, sideways: 1 });
  isAt(player, 3 + 0.4 / Math.SQRT2, 3.45);
});

test('he does not stop the mop', () => {
  const { path } = walkByHim(sitting, startingAt(3, 3.6, open), 0, {});
  isAt(path.at(-1), 3, 2.2);
});

test('standing where he sits never traps you', () => {
  const seat = places.slushSeat;
  // He stops your middle half his width and half yours from his own middle.
  const overlaps = (spot) => Math.abs(spot.x - seat.x) < 0.45 - 1e-9 && Math.abs(spot.y - seat.y) < 0.45 - 1e-9;
  const ways = [];
  for (const forward of [-1, 0, 1]) {
    for (const sideways of [-1, 0, 1]) if (forward || sideways) ways.push({ forward, sideways });
  }
  // 20 by 10 spots spread over all the ground that overlaps him.
  for (let column = 0; column < 20; column += 1) {
    for (let row = 0; row < 10; row += 1) {
      const x = seat.x - 0.44 + column * 0.88 / 19;
      const y = seat.y - 0.44 + row * 0.88 / 9;
      for (const way of ways) {
        const from = `${x}, ${y} going ${way.forward}, ${way.sideways}`;
        // A short step first: you go the way you walk, and are never jumped to an edge.
        const { player } = walkByHim(seat, startingAt(x, y, realRoom), 0.01, way);
        const stride = 0.02 / Math.hypot(way.forward, way.sideways);
        isAt(player, x + way.sideways * stride, y - way.forward * stride);
        walkByHim(seat, realRoom, 1, way, player);
        assert.ok(!overlaps(player), `trapped from ${from}`);
        walkByHim(seat, realRoom, 1, { forward: -way.forward, sideways: -way.sideways }, player);
        assert.ok(!overlaps(player), `back in from ${from}`);
      }
    }
  }
});
