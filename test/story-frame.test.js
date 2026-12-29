// A whole frame while the story is on: he is in the Slush, and you are playing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { playNight } from '../src/game/frame.js';
import { createFloor } from '../src/rules/floor.js';
import { createPlayer } from '../src/rules/player.js';
import { comeOutBlue, createRaccoon, isSeated } from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { always, near } from './raccoon-help.js';

const routes = createRoutes(room);
const frame = 0.02; // seconds
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const seat = places.slushSeat;

// He is sitting in the Slush, and you stand this far to his left, facing him. A cabinet is too
// close in front of him to stand there.
function newNight(metres) {
  const player = { ...createPlayer(room), x: seat.x - metres, y: seat.y, heading: Math.PI / 2 };
  const raccoon = createRaccoon(routes, { tricks, sillyPlaces }, always(0.4));
  comeOutBlue(raccoon, places.slushFoot, seat);
  const night = { player, floor: createFloor(room), room, raccoon };
  for (let frames = 0; !isSeated(raccoon); frames += 1) {
    assert.ok(frames < 3000, `still ${raccoon.doing} after a minute`);
    playNight(night, frame, still);
  }
  return night;
}

test('you cannot walk through him in the Slush', () => {
  const night = newNight(1.5);
  const { player, raccoon } = night;
  for (let i = 0; i < 100; i += 1) playNight(night, frame, { ...still, forward: 1 });
  near(player.x, seat.x - (tuning.raccoonWidth + tuning.bodyWidth) / 2);
  near(player.y, seat.y);
  assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y, raccoon.shoos], ['sitting', seat.x, seat.y, 0]);
});

test('a try to shoo him leaves the mop alone, and the next click works it', () => {
  for (const on of [true, false]) {
    const night = newNight(1.5);
    night.player.clickedOn = on;
    const click = { ...still, click: true };
    assert.equal(playNight(night, frame, click).on, on);
    assert.equal(night.raccoon.shoos, 1);
    assert.equal(playNight(night, frame, click).on, !on);
    assert.equal(night.raccoon.shoos, 1);
    assert.ok(isSeated(night.raccoon));
  }
});
