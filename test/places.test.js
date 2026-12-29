import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { addMess, createFloor, mopFloor } from '../src/rules/floor.js';
import { findPlace, isPlaceName, isSillyPlaceName, sillySpots } from '../src/rules/places.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { headingTo, isOutOfSight, nothingBetween } from '../src/rules/sight.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { always, cleanAll, near, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);
const me = { x: 6, y: 8.2, heading: 0, tilt: 0 };

function cleanFloor() {
  const floor = createFloor(room);
  cleanAll(floor, room);
  return floor;
}

// The floor is cleaned only when a test brings none, as that is slow.
const world = ({ floor = cleanFloor(), ...changes } = {}) =>
  ({ player: me, floor, mop: { x: 6, y: 6.8, on: true }, ...changes });

function nearSpot(actual, [x, y]) {
  near(actual.x, x);
  near(actual.y, y);
}

test('a spill goes on clean floor with room behind it', () => {
  const place = findPlace('clean spot', world(), routes, always(0.5));
  nearSpot(place.cup, [6, 4.2]);
  nearSpot(place, [6, 3.8]);
});

test('a trail runs along open floor', () => {
  const place = findPlace('clean line', world(), routes, always(0.5, 0.5, 0.25, 0.5));
  nearSpot(place, [4.5, 4.2]);
  nearSpot(place.to, [7.5, 4.2]);
});

test('a trail needs three quarters clean', () => {
  const cleanUpTo = (end) => {
    const floor = createFloor(room);
    // The mop cleans 0.3 metres past its middle.
    for (let x = 4.6; x < end - 0.25; x += 0.1) mopFloor(floor, { x, y: 4.2, on: true });
    return world({ floor });
  };
  const chance = () => always(0.5, 0.5, 0.25, 0.5);
  nearSpot(findPlace('clean line', cleanUpTo(4.5 + 0.8 * 3), routes, chance()), [4.5, 4.2]);
  assert.equal(findPlace('clean line', cleanUpTo(4.5 + 0.7 * 3), routes, chance()), null);
});

test('a trail never crosses a machine', () => {
  assert.equal(findPlace('clean line', world(), routes, always(0.5, 0.5, 0.125, 0.99)), null);
});

test('a spill needs its whole circle clean', () => {
  const floor = cleanFloor();
  addMess(floor, { id: 1, kind: 'print', x: 6.2, y: 4.2 });
  assert.equal(findPlace('clean spot', world({ floor }), routes, always(0.5)), null);
});

test('the freshest spot wins', () => {
  const close = { x: 6, y: 5.2 };
  const far = { x: 6, y: 3.2 };
  for (const [older, fresher] of [[close, far], [far, close]]) {
    const floor = cleanFloor();
    [older, fresher].forEach((spot, id) => {
      addMess(floor, { id: id + 1, kind: 'drink', ...spot });
      mopFloor(floor, { ...spot, on: true });
    });
    // The second number is the distance: 3 metres is the near one, 5 the far one.
    for (const chance of [always(0.5, 0.25, 0.5, 0.75), always(0.5, 0.75, 0.5, 0.25)]) {
      nearSpot(findPlace('clean spot', world({ floor }), routes, chance).cup, [fresher.x, fresher.y]);
    }
  }
});

test('grimy floor gives no place', () => {
  const grimy = world({ floor: createFloor(room) });
  assert.equal(findPlace('clean line', grimy, routes, numbersFrom(1)), null);
  assert.equal(findPlace('clean spot', grimy, routes, numbersFrom(1)), null);
});

test('every try takes all its chance numbers', () => {
  for (const floor of [createFloor(room), cleanFloor()]) {
    for (const [name, each] of [['clean line', 4], ['clean spot', 2]]) {
      let taken = 0;
      const chance = numbersFrom(1);
      findPlace(name, world({ floor }), routes, () => {
        taken += 1;
        return chance();
      });
      assert.equal(taken, 40 * each);
    }
  }
});

test('every place he finds is in view', () => {
  const floor = cleanFloor();
  const degrees = Math.PI / 180;
  let found = 0;
  for (let seed = 1; seed <= 200; seed += 1) {
    const chance = numbersFrom(seed);
    const player = { x: 0.3 + chance() * 11.4, y: 0.3 + chance() * 8.4, heading: chance() * 2 * Math.PI, tilt: 0 };
    if (!canStand(routes, player)) continue;
    const line = findPlace('clean line', world({ player, floor }), routes, chance);
    const spill = findPlace('clean spot', world({ player, floor }), routes, chance);
    const middles = [];
    if (line) middles.push({ x: (line.x + line.to.x) / 2, y: (line.y + line.to.y) / 2 });
    if (spill) middles.push(spill.cup);
    for (const middle of middles) {
      const turn = headingTo(player, middle) - player.heading;
      assert.ok(Math.cos(turn) >= Math.cos(35 * degrees) - 1e-9);
      const away = Math.hypot(middle.x - player.x, middle.y - player.y);
      assert.ok(away >= 2 - 1e-9 && away <= 6 + 1e-9);
      assert.ok(nothingBetween(player, middle, room.machines), `seed ${seed}`);
      found += 1;
    }
  }
  assert.ok(found > 100, `only ${found} places found`);
});

test('he sits where the mop is', () => {
  const place = findPlace('mop spot', world({ mop: { x: 6, y: 6.8, on: true } }), routes, always(0.5));
  assert.deepEqual(place, { x: 6, y: 6.8 });
});

test('he sits beside a machine, not in it', () => {
  const place = findPlace('mop spot', world({ mop: { x: 3.5, y: 3.8, on: true } }), routes, always(0.5));
  nearSpot(place, [3.5, 4]);
});

test('sitting needs the mop on and away from you', () => {
  const off = world({ mop: { x: 6, y: 6.8, on: false } });
  const tooNear = world({ mop: { x: 6, y: 7.5, on: true } });
  assert.equal(findPlace('mop spot', off, routes, always(0.5)), null);
  assert.equal(findPlace('mop spot', tooNear, routes, always(0.5)), null);
});

test('at the limit he sits even if the mop is off', () => {
  const floor = cleanFloor();
  for (let id = 1; id <= 5; id += 1) addMess(floor, { id, kind: 'drink', x: 6, y: id });
  assert.deepEqual(
    findPlace('mop spot', world({ floor, mop: { x: 6, y: 6.8, on: false } }), routes, always(0.5)),
    { x: 6, y: 6.8 },
  );
  const tooNear = world({ floor, mop: { x: 6, y: 7.5, on: false } });
  assert.equal(findPlace('mop spot', tooNear, routes, always(0.5)), null);
});

test('silly places are where the spec says', () => {
  const corners = sillySpots('corner', world({ player: { ...me, heading: -Math.PI / 2 } }), routes);
  const expected = [[0.5, 0.5, -45], [11.5, 0.5, 45], [11.5, 8.5, 135]];
  assert.equal(corners.length, 3);
  for (const [x, y, degrees] of expected) {
    const corner = corners.find((each) => each.x === x && each.y === y);
    near(corner.heading, degrees * Math.PI / 180);
    assert.equal(corner.height, 0);
  }
});

test('he can be at the door', () => {
  const [door, ...others] = sillySpots('door', world({ player: { ...me, y: 4.8 } }), routes);
  nearSpot(door, [6, 8.6]);
  assert.equal(door.height, 0);
  assert.equal(others.length, 0);
});

test('he never appears on top of you', () => {
  assert.deepEqual(sillySpots('door', world(), routes), []);
});

test('he sits on the edge nearest you', () => {
  const player = { x: 3.5, y: 8, heading: Math.PI, tilt: 0 };
  const place = sillySpots('machine top', world({ player }), routes)
    .find(({ gap }) => gap.machine.name === 'front left aisle machines');
  nearSpot(place, [3.5, 6.6]);
  assert.equal(place.height, 1.9);
  nearSpot(place.gap, [3.5, 7]);
});

test('the nearest edge is measured to its whole length, then to its middle', () => {
  const gapFor = (x) => sillySpots('machine top', world({ player: { x, y: 8, heading: Math.PI, tilt: 0 } }), routes)
    .find(({ gap }) => gap.machine.name === 'front left aisle machines').gap;
  // The left side has the nearer middle, but the front side comes nearer.
  nearSpot(gapFor(2.2), [3.5, 7]);
  // Past the corner both sides are equally near.
  nearSpot(gapFor(1.2), [1.8, 6.3]);
});

test('behind you needs open floor', () => {
  const [place, ...others] = sillySpots('behind you', world({ player: { ...me, y: 4.8 } }), routes);
  nearSpot(place, [6, 6]);
  assert.equal(place.height, 0);
  assert.equal(others.length, 0);
  // A machine starts 1 metre behind.
  assert.deepEqual(sillySpots('behind you', world({ player: { ...me, x: 3.5, y: 4.8 } }), routes), []);
  // Here he would fit past the machine, but it is in between.
  const thin = { ...room, machines: [{ left: 5, top: 5.2, width: 2, depth: 0.3 }] };
  assert.deepEqual(sillySpots('behind you', world({ player: { ...me, y: 4.8 } }), createRoutes(thin)), []);
});

test('he never appears in view', () => {
  const degrees = Math.PI / 180;
  for (const { place: name } of sillyPlaces) {
    let found = 0;
    for (let x = 0.5; x < room.width; x += 1) {
      for (let y = 0.5; y < room.depth; y += 1) {
        if (!canStand(routes, { x, y })) continue;
        for (let turn = 0; turn < 16; turn += 1) {
          for (let tilt = -75; tilt <= 60; tilt += 15) {
            const player = { x, y, heading: turn * Math.PI / 8, tilt: tilt * degrees };
            const places = sillySpots(name, { player }, routes);
            found += places.length;
            assert.ok(places.every((place) => isOutOfSight(player, place, room.machines)), name);
          }
        }
      }
    }
    assert.ok(found > 0, `${name} was never found`);
  }
});

test('each kind of place belongs to one of the two lists', () => {
  for (const { place } of tricks) assert.deepEqual([isPlaceName(place), isSillyPlaceName(place)], [true, false]);
  for (const { place } of sillyPlaces) assert.deepEqual([isPlaceName(place), isSillyPlaceName(place)], [false, true]);
  assert.deepEqual([isPlaceName('toString'), isSillyPlaceName('toString')], [false, false]);
});
