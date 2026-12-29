import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { headingTo, isInReach, isInView, isOutOfSight } from '../src/rules/sight.js';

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
