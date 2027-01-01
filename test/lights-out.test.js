// The switch is by the door, so his eyes are behind you when the lights go out.
// Plays a real shift from the click to the moment you find him.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { createShift, playShift } from '../src/game/shift.js';
import { isPerched, strollToPerch } from '../src/rules/raccoon.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { liftTowards, seesEyes, turnTowards } from '../src/rules/sight.js';
import { createPlayerRoutes } from './night-player.js';
import { always } from './raccoon-help.js';

const routes = createRoutes(room);
const standing = createPlayerRoutes(room);
const step = 1 / 32; // seconds
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const easyTurn = 1.5 * step; // radians a frame, which is about 86 degrees a second
const eyes = { ...places.perch, height: places.perch.height + tuning.raccoonEyeHeight };

// Straight ahead and well to each side, from close up to as far back as the machines let you.
const spots = [0.6, 1.2, 1.8].flatMap((away) => [-0.7, 0, 0.7].map((angle) => ({
  x: places.lightSwitch.x + Math.sin(angle) * away,
  y: places.lightSwitch.y - Math.cos(angle) * away,
})));

// He is up on the cabinet, and you have just clicked the switch you are looking at.
function lightsJustOut(spot) {
  const shift = createShift({
    room, places, routes, lists: { tricks, sillyPlaces }, chance: always(0.4), lessonsDone: true,
  });
  const { player, raccoon, night } = shift;
  Object.assign(raccoon, { doing: 'sitting', isBlue: true, ...places.slushSeat, height: 0 });
  strollToPerch(raccoon, places.perch);
  night.moment = 'last patch';
  for (let time = 0; !isPerched(raccoon); time += step) {
    assert.ok(time < 30, `he is still ${raccoon.doing}`);
    playShift(shift, step, still);
  }
  playShift(shift, step, still);
  assert.equal(night.moment, 'lights');
  Object.assign(player, { ...spot, heading: 0, tilt: 0 });
  player.heading = turnTowards(player, places.lightSwitch);
  player.tilt = liftTowards(player, places.lightSwitch);
  playShift(shift, step, { ...still, click: true });
  assert.equal(night.moment, 'dark', `the switch did not work from ${spot.x}, ${spot.y}`);
  return shift;
}

const follow = {
  left: { turn: -easyTurn }, right: { turn: easyTurn }, up: { tilt: easyTurn }, down: { tilt: -easyTurn },
};

test('the arrow turns you round to his eyes before the dark ends', () => {
  for (const spot of spots) {
    const from = `from ${spot.x}, ${spot.y}`;
    assert.ok(canStand(standing, spot), `you cannot stand ${from}`);
    const shift = lightsJustOut(spot);
    const { player, night } = shift;
    // Even a wide screen shows less than 60 degrees to each side.
    assert.ok(Math.abs(turnTowards(player, eyes)) > Math.PI / 3, `he is on the screen already ${from}`);

    while (shift.arrow === null) {
      assert.ok(night.darkFor < tuning.darkArrowAfter + 2 * step, `no arrow ${from}`);
      playShift(shift, step, still);
    }
    assert.ok(Math.abs(night.darkFor - tuning.darkArrowAfter) < 2 * step, `the arrow came at ${night.darkFor}`);
    assert.equal(shift.arrow, turnTowards(player, eyes) < 0 ? 'left' : 'right', from);

    // You know nothing but what the arrow says.
    while (shift.arrow !== null) {
      assert.equal(night.moment, 'dark', `the night ended before you found him ${from}`);
      playShift(shift, step, { ...still, ...follow[shift.arrow] });
    }
    assert.equal(night.moment, 'dark', from);
    assert.ok(seesEyes(player, eyes) && night.hasSeenEyes, `you are not looking at him ${from}`);
    assert.ok(night.darkFor < tuning.darkEndsAfter / 2, `it took ${night.darkFor} seconds ${from}`);
  }
});
