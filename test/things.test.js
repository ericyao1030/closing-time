import { test } from 'node:test';
import assert from 'node:assert/strict';
import { radioSpot, room, things } from '../src/content/room.js';

test('the radio and the things to notice match the spec', () => {
  assert.deepEqual(radioSpot, { x: 5.0, y: 6.3, height: 1.3 });
  assert.deepEqual(things, [
    { name: 'dish', x: 0.2, y: 0.2, height: 0 },
    { name: 'feeding note', x: 3.5, y: 6.8, height: 1.5 },
    { name: 'slush note', x: 9.5, y: 0.4, height: 1.5 },
    { name: 'mop note', x: 8.5, y: 3.8, height: 1.5 },
    { name: 'leaning machine', x: 2.5, y: 0.8, height: 1.4 },
    { name: 'coin machine', x: 8.0, y: 2.8, height: 1.4 },
    { name: 'claw machine', x: 9.2, y: 6.8, height: 1.3 },
    { name: 'high scores', x: 3.5, y: 2.8, height: 1.4 },
    { name: 'clock', x: 12.0, y: 5.0, height: 2.2 },
  ]);
});

// Sums such as 5.8 + 1.0 need not come out exact.
const same = (a, b) => Math.abs(a - b) <= 1e-9;
const between = (value, from, to) => value >= from - 1e-9 && value <= to + 1e-9;

function edgesUnder({ x, y }) {
  return room.machines.flatMap(({ left, top, width, depth }) => {
    const right = left + width;
    const bottom = top + depth;
    const across = between(x, left, right);
    const down = between(y, top, bottom);
    return [
      same(x, left) && down,
      same(x, right) && down,
      same(y, top) && across,
      same(y, bottom) && across,
    ].filter(Boolean);
  });
}

function insideAMachine({ x, y }) {
  return room.machines.some(({ left, top, width, depth }) =>
    between(x, left, left + width) && between(y, top, top + depth));
}

test('each is on the edge of its machine, on a wall or in the open', () => {
  const thing = (name) => things.find((one) => one.name === name);
  const onAMachine = ['feeding note', 'slush note', 'mop note', 'leaning machine', 'coin machine',
    'claw machine', 'high scores'];
  for (const name of onAMachine) assert.equal(edgesUnder(thing(name)).length, 1, name);
  assert.equal(edgesUnder(radioSpot).length, 1, 'radio');

  assert.equal(thing('clock').x, room.width);
  assert.ok(between(thing('clock').y, 0, room.depth));

  const dish = thing('dish');
  assert.ok(dish.x > 0 && dish.x < room.width && dish.y > 0 && dish.y < room.depth);
  assert.equal(insideAMachine(dish), false);
});
