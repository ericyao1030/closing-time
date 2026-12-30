import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { headingTo, isLookingAt } from '../src/rules/sight.js';

const degrees = (angle) => angle * Math.PI / 180;
const me = { x: 6, y: 4.8, heading: 0, tilt: 0 };

// Straight ahead at eye height, so that only the distance and your own turning count.
const ahead = (distance) => ({ x: me.x, y: me.y - distance, height: 1.6 });
const sees = (player, spot, machines = []) => isLookingAt(player, spot, machines, 2, degrees(12));

test('reach and aim are both limits', () => {
  assert.equal(sees(me, ahead(1.99)), true);
  assert.equal(sees(me, ahead(2.01)), false);
  for (const side of [-1, 1]) {
    for (const [angle, seen] of [[11.9, true], [12.1, false]]) {
      assert.equal(sees({ ...me, heading: degrees(side * angle) }, ahead(1.5)), seen);
      assert.equal(sees({ ...me, tilt: degrees(side * angle) }, ahead(1.5)), seen);
    }
  }
});

// Stands you there, turned and tilted straight at the spot
const facing = (stand, spot) => ({
  ...stand,
  heading: headingTo(stand, spot),
  tilt: Math.atan2(spot.height - 1.6, Math.hypot(spot.x - stand.x, spot.y - stand.y)),
});

test('its own machine hides it only from behind', () => {
  // On the front of the front right aisle machines
  const spot = { x: 9.2, y: 6.8, height: 1.3 };
  assert.equal(sees(facing({ x: 9.2, y: 7.8 }, spot), spot, room.machines), true);
  const behind = facing({ x: 9.2, y: 5.3 }, spot);
  assert.equal(sees(behind, spot, room.machines), false);
  assert.equal(sees(behind, spot), true);
});

test('it finds something at your feet', () => {
  // The dish of crackers, on the floor in the back left corner
  const dish = { x: 0.2, y: 0.2, height: 0 };
  assert.equal(sees(facing({ x: 0.2, y: 0.9 }, dish), dish, room.machines), true);
});
