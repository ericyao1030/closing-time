import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import {
  headingTo, isInReach, isInView, isLookingAt, isLookingAtSwitch, isOutOfSight, liftTowards, seesEyes,
  turnTowards,
} from '../src/rules/sight.js';

const me = { x: 6, y: 4.8, heading: 0, tilt: 0 };
const degrees = (angle) => angle * Math.PI / 180;
// The spot this far off along a heading, where 0 faces the back wall and right is positive.
const at = (heading, distance, from = me) =>
  ({ x: from.x + Math.sin(heading) * distance, y: from.y - Math.cos(heading) * distance });

test('you see what is ahead', () => {
  for (const side of [-1, 1]) {
    assert.equal(isInView(me, at(side * degrees(34), 10), []), true);
    assert.equal(isInView(me, at(side * degrees(36), 10), []), false);
  }
});

const aisle = { x: 3.5, y: 4.5, heading: 0, tilt: 0 };
const behindTheAisle = { x: 3.5, y: 2.3 };
const withoutThatMachine = room.machines.filter(({ name }) => name !== 'back left aisle machines');

test('a machine hides him', () => {
  assert.equal(isInView(aisle, behindTheAisle, room.machines), false);
  assert.equal(isInView(aisle, behindTheAisle, withoutThatMachine), true);
});

test('turning past a full circle changes nothing', () => {
  for (const heading of [2 * Math.PI + 0.1, -2 * Math.PI + 0.1]) {
    const turned = { ...me, heading };
    assert.equal(isInView(turned, at(heading, 2), []), true);
    assert.equal(isInReach(turned, at(heading, 2), []), true);
  }
});

test('you can shoo at 2.4 metres but not at 2.6', () => {
  assert.equal(isInReach(me, at(0, 2.4), []), true);
  assert.equal(isInReach(me, at(0, 2.6), []), false);
});

test('you must roughly face him to shoo', () => {
  for (const side of [-1, 1]) {
    assert.equal(isInReach(me, at(side * degrees(24), 2), []), true);
    assert.equal(isInReach(me, at(side * degrees(26), 2), []), false);
  }
});

test('you cannot shoo through a machine', () => {
  assert.equal(isInReach(aisle, behindTheAisle, room.machines), false);
});

test('looking up or down does not change your reach', () => {
  for (const tilt of [degrees(-75), degrees(60)]) {
    assert.equal(isInReach({ ...me, tilt }, at(0, 2), []), true);
  }
});

test('he is out of sight more than 75 degrees away', () => {
  for (const side of [-1, 1]) {
    assert.equal(isOutOfSight(me, { ...at(side * degrees(74), 2), height: 1.6 }, []), false);
    assert.equal(isOutOfSight(me, { ...at(side * degrees(76), 2), height: 1.6 }, []), true);
  }
});

const heels = { x: 6, y: 6, height: 0 };

test('behind you is out of sight', () => {
  assert.equal(isOutOfSight(me, heels, []), true);
});

test('looking steeply down brings your heels into view', () => {
  assert.equal(isOutOfSight({ ...me, tilt: degrees(-75) }, heels, []), false);
});

test('a machine hides a floor place but not its top', () => {
  assert.equal(isOutOfSight(aisle, { ...behindTheAisle, height: 0 }, room.machines), true);
  assert.equal(isOutOfSight(aisle, { x: 3.5, y: 3.6, height: 1.9 }, room.machines), false);
});

test('a heading to the right is positive', () => {
  assert.ok(Math.abs(headingTo(me, { x: me.x + 1, y: me.y }) - degrees(90)) < 1e-9);
});

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} !== ${expected}`);

test('turning is counted the shorter way', () => {
  for (const spins of [0, 3]) {
    const spun = { ...me, heading: spins * 2 * Math.PI };
    close(turnTowards(spun, at(degrees(-100), 2)), degrees(-100));
    close(turnTowards(spun, at(degrees(100), 2)), degrees(100));
  }
});

test('lifting is counted from where you look', () => {
  const spot = { ...at(0, 2), height: 3.6 };
  close(liftTowards(me, spot), degrees(45));
  close(liftTowards({ ...me, tilt: degrees(60) }, spot), degrees(-15));
  close(liftTowards(me, { ...spot, height: 1.6 }), 0);
});

const { lightSwitch } = places;

// Stands you this far in front of the switch, turned and tilted straight at it
function facingSwitch(distance, turn = 0, lift = 0) {
  return {
    x: lightSwitch.x,
    y: lightSwitch.y - distance,
    heading: degrees(180 + turn),
    tilt: Math.atan2(lightSwitch.height - 1.6, distance) + degrees(lift),
  };
}

test('the switch works within 2.5 metres', () => {
  assert.equal(isLookingAtSwitch(facingSwitch(2.4), lightSwitch, []), true);
  assert.equal(isLookingAtSwitch(facingSwitch(2.6), lightSwitch, []), false);
});

test('you must look within 10 degrees of it', () => {
  for (const side of [-1, 1]) {
    for (const [angle, seen] of [[9, true], [11, false]]) {
      assert.equal(isLookingAtSwitch(facingSwitch(2, side * angle), lightSwitch, []), seen);
      assert.equal(isLookingAtSwitch(facingSwitch(2, 0, side * angle), lightSwitch, []), seen);
    }
  }
});

test('a machine in between blocks the switch', () => {
  // Every real machine in between is out of reach already, so stand one closer.
  const near = { left: lightSwitch.x - 0.5, top: lightSwitch.y - 1.5, width: 1, depth: 1 };
  const beside = { ...near, left: near.left + 2 };
  const player = facingSwitch(2);
  assert.equal(isLookingAtSwitch(player, lightSwitch, [...room.machines, beside]), true);
  assert.equal(isLookingAtSwitch(player, lightSwitch, [...room.machines, near]), false);
});

test('the switch does not work from behind the machines', () => {
  for (const spot of [{ x: 8, y: 5.45 }, { x: 10.25, y: 6.3 }]) {
    const distance = Math.hypot(lightSwitch.x - spot.x, lightSwitch.y - spot.y);
    const player = {
      ...spot, heading: headingTo(spot, lightSwitch), tilt: Math.atan2(lightSwitch.height - 1.6, distance),
    };
    assert.equal(isLookingAtSwitch(player, lightSwitch, room.machines), false);
    // Even with a longer reach, the machines would hide it.
    assert.equal(isLookingAt(player, lightSwitch, [], 5, degrees(10)), true);
    assert.equal(isLookingAt(player, lightSwitch, room.machines, 5, degrees(10)), false);
  }
});

test('its own surface never hides it', () => {
  for (let spot = 0; spot < 1000; spot += 1) {
    // The open floor in front of it, where you can really stand
    const stand = {
      x: lightSwitch.x - 1.5 + 3 * (spot % 40) / 39,
      y: 7.05 + 1.7 * Math.floor(spot / 40) / 24,
    };
    const distance = Math.hypot(lightSwitch.x - stand.x, lightSwitch.y - stand.y);
    const player = {
      ...stand,
      heading: headingTo(stand, lightSwitch),
      tilt: Math.atan2(lightSwitch.height - 1.6, distance),
    };
    assert.equal(
      isLookingAtSwitch(player, lightSwitch, room.machines), true, `from ${stand.x}, ${stand.y}`,
    );
  }
});

test('eyes count within 30 degrees, up and down too', () => {
  const high = { ...at(0, 2), height: 2.35 };
  const level = { ...high, height: 1.6 };
  const lift = Math.atan2(0.75, 2);
  for (const side of [-1, 1]) {
    for (const [angle, seen] of [[29, true], [31, false]]) {
      assert.equal(seesEyes({ ...me, heading: degrees(side * angle) }, level), seen);
      assert.equal(seesEyes({ ...me, tilt: lift + degrees(side * angle) }, high), seen);
    }
  }
});
