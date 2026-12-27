import assert from 'node:assert/strict';
import { test } from 'node:test';
import { room } from '../src/content/room.js';
import { frameSeconds, playFrame } from '../src/game/frame.js';
import { createFloor, grimeLeft, passesLeft } from '../src/rules/floor.js';
import { createPlayer, stepPlayer } from '../src/rules/player.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test('the first frame takes no time', () => {
  assert.equal(frameSeconds(null, 900000), 0);
});

test('an ordinary frame takes its real time', () => {
  near(frameSeconds(1000, 1016), 0.016);
});

test('a long hitch is cut short', () => {
  near(frameSeconds(0, 1000), 0.1);
});

const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };

const startNight = () => ({ player: createPlayer(room), floor: createFloor(room), room });

test('after a one-second hitch you move only a tenth', () => {
  const night = startNight();
  near(night.player.y, 8.2);
  playFrame(night, frameSeconds(0, 1000), { ...still, forward: 1 });
  near(night.player.y, 8.0);
});

test('a frame walks and mops', () => {
  const night = startNight();
  const mop = playFrame(night, frameSeconds(0, 1000), { ...still, forward: 1, click: true });
  near(night.player.y, 8.0);
  assert.equal(mop.on, true);
  near(mop.x, 6);
  near(mop.y, 6.6);
  assert.equal(grimeLeft(night.floor), 8962);
});

test('a fast swing mops all the way along', () => {
  const night = startNight();
  const wishes = { ...still, turn: 0.5, holdMop: true };
  const path = stepPlayer(createPlayer(room), room, 0, wishes);
  playFrame(night, 0, wishes);

  let covered = 0;
  for (const mop of path) {
    for (let row = 0; row < night.floor.rows; row += 1) {
      for (let column = 0; column < night.floor.columns; column += 1) {
        if (Math.hypot((column + 0.5) * 0.1 - mop.x, (row + 0.5) * 0.1 - mop.y) > 0.3 + 1e-9) continue;
        covered += 1;
        assert.equal(passesLeft(night.floor, column, row), 0, `square ${column}, ${row} is still dirty`);
      }
    }
  }
  assert.ok(covered > 0);
});
