import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { playNight } from '../src/game/frame.js';
import { createFloor, grimeLeft, messCount } from '../src/rules/floor.js';
import { createPlayer } from '../src/rules/player.js';
import { canShoo, createRaccoon, startVisit } from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { always, cleanAll } from './raccoon-help.js';

const routes = createRoutes(room);
const frame = 0.02; // seconds
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };

const [trot, spill, sit] = tricks;
const visits = {
  trot: { trick: trot, place: { x: 4.5, y: 4.8, to: { x: 7.5, y: 4.8 } } },
  spill: { trick: spill, place: { x: 6, y: 4.4, cup: { x: 6, y: 4.8 } } },
  sit: { trick: sit, place: { x: 6, y: 5 } },
};

// The player stands in the middle aisle, facing the back wall, and the mop is off.
function begin(visit, playerY, cleanTo = room.depth) {
  const floor = createFloor(room);
  cleanAll(floor, { width: room.width, depth: cleanTo });
  const player = { ...createPlayer(room), y: playerY };
  const raccoon = createRaccoon(routes, { tricks, sillyPlaces }, always(0.4));
  startVisit(raccoon, visit, { player, floor, mop: { x: 6, y: playerY - 1.4, on: false } });
  return { player, floor, room, raccoon };
}

// Plays frames until this is true, and says how many it took.
function playUntil(night, isDone, wishes = still) {
  let frames = 0;
  for (; !isDone(night); frames += 1) {
    assert.ok(frames < 3000, `still ${night.raccoon.doing} after a minute`);
    playNight(night, frame, wishes);
  }
  return frames;
}

const isDoing = (doing) => ({ raccoon }) => raccoon.doing === doing;

// He stares at you over his cup, 4.4 metres from the back wall.
function beginStare(playerY) {
  const night = begin(visits.spill, playerY);
  playUntil(night, isDoing('staring'));
  assert.equal(night.raccoon.shoos, 0);
  return night;
}

test('a click shoos him and leaves the mop alone', () => {
  for (const on of [true, false]) {
    const night = beginStare(6.4);
    night.player.clickedOn = on;
    const mop = playNight(night, frame, { ...still, click: true });
    assert.equal(night.raccoon.doing, 'leaving');
    assert.equal(night.raccoon.shoos, 1);
    assert.equal(mop.on, on);
    assert.equal(night.player.clickedOn, on);
  }
});

test('otherwise a click switches the mop', () => {
  const night = beginStare(7);
  for (const on of [true, false]) {
    const mop = playNight(night, frame, { ...still, click: true });
    assert.equal(mop.on, on);
    assert.equal(night.raccoon.doing, 'staring');
    assert.equal(night.raccoon.shoos, 0);
  }
});

test('the click is judged before you move', () => {
  const facing = beginStare(6.4);
  assert.equal(playNight(facing, frame, { ...still, click: true, turn: 0.5 }).on, false);
  assert.equal(facing.raccoon.doing, 'leaving');
  assert.equal(facing.raccoon.shoos, 1);

  const turned = beginStare(6.4);
  turned.player.heading = 0.5;
  assert.equal(playNight(turned, frame, { ...still, click: true, turn: -0.5 }).on, true);
  assert.equal(turned.raccoon.doing, 'staring');
  assert.equal(turned.raccoon.shoos, 0);
});

test('the space bar never shoos him', () => {
  const night = beginStare(6.4);
  assert.ok(canShoo(night.raccoon, night.player));
  const mop = playNight(night, frame, { ...still, holdMop: true });
  assert.equal(mop.on, true);
  assert.equal(night.raccoon.doing, 'staring');
  assert.equal(night.raccoon.shoos, 0);
});

test('extra clicks never switch the mop', () => {
  for (const on of [true, false]) {
    const night = beginStare(6.4);
    night.player.clickedOn = on;
    for (let click = 0; click < 3; click += 1) {
      assert.ok(canShoo(night.raccoon, night.player), `out of reach at click ${click + 1}`);
      assert.equal(playNight(night, frame, { ...still, click: true }).on, on);
      assert.equal(night.raccoon.doing, 'leaving');
    }
    assert.equal(night.raccoon.shoos, 1);
  }
});

test('his mess lands on the floor', () => {
  for (const visit of [visits.trot, visits.spill]) {
    // The front of the room stays grimy, so there is some Old Grime to count.
    const night = begin(visit, 8.2, 6);
    const grime = grimeLeft(night.floor);
    assert.ok(grime > 0);
    playUntil(night, isDoing('leaving'));
    assert.equal(messCount(night.floor), 1);
    assert.equal(grimeLeft(night.floor), grime);
    assert.equal(night.raccoon.shoos, 0);
  }
});

test('a pause freezes him', () => {
  const hasSpilled = ({ floor }) => messCount(floor) === 1;
  const unpaused = begin(visits.spill, 8.2);
  const expected = playUntil(unpaused, hasSpilled);

  const night = begin(visits.spill, 8.2);
  const before = playUntil(night, isDoing('pushing')) + 5;
  for (let i = 0; i < 5; i += 1) playNight(night, frame, still);
  const { x, y, timeLeft } = night.raccoon;
  assert.ok(timeLeft > 0 && timeLeft < tuning.pushTime);
  for (let i = 0; i < 100; i += 1) playNight(night, 0, still);
  assert.equal(night.raccoon.doing, 'pushing');
  assert.deepEqual([night.raccoon.x, night.raccoon.y, night.raccoon.timeLeft], [x, y, timeLeft]);
  assert.equal(messCount(night.floor), 0);
  assert.equal(before + playUntil(night, hasSpilled), expected);
});

test('the last Old Grime can always be cleaned', () => {
  const night = begin(visits.sit, 6.4);
  const { floor, raccoon } = night;
  // Four rows of five squares, all within the 0.3 metres he covers at 6, 5.
  for (let row = 48; row < 52; row += 1) {
    floor.passes.fill(1, row * floor.columns + 57, row * floor.columns + 62);
  }
  playUntil(night, isDoing('sitting'));
  assert.equal(grimeLeft(floor), 20);

  const mopping = { ...still, holdMop: true };
  let frames = 0;
  for (; raccoon.doing === 'sitting'; frames += 1) {
    assert.ok(frames < 11 / frame, 'he never got up');
    playNight(night, frame, mopping);
    assert.equal(grimeLeft(floor), 20);
  }
  frames += playUntil(night, () => grimeLeft(floor) === 0, mopping);
  assert.ok(frames * frame <= 11, `it took ${frames * frame} seconds`);
  assert.equal(raccoon.shoos, 0);
});
