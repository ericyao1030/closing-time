import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { chooseVisit, createMemory, holdGrudge, pickTrick } from '../src/rules/choosing.js';
import { addMess, createFloor, mopFloor } from '../src/rules/floor.js';
import { sillySpots } from '../src/rules/places.js';
import { createRoutes } from '../src/rules/routes.js';
import { always, cleanAll, numbersFrom } from './raccoon-help.js';

const [, spill, sit] = tricks;
const lists = { tricks, sillyPlaces };
const routes = createRoutes(room);
const cleanFloor = createFloor(room);
cleanAll(cleanFloor, room);
const player = { x: 6, y: 4.8, heading: 0, tilt: 0 };
const mopOn = { x: 6, y: 3.4, on: true };
// From here every prank and every silly place fits.
const allFits = { player, floor: cleanFloor, mop: mopOn };
// Here no prank fits, but silly places still do.
const noPrankFits = { player, floor: createFloor(room), mop: { ...mopOn, on: false } };
const allFit = tricks.map((trick) => ({ trick, place: { x: 1, y: 1 } }));

function memoryWith(lastTrick, shooedFromSit = 0) {
  const memory = createMemory();
  memory.lastTrick = lastTrick;
  for (let i = 0; i < shooedFromSit; i += 1) holdGrudge(memory, sit);
  return memory;
}

test('the grudge changes his choice', () => {
  const memory = memoryWith(spill, 3);
  assert.equal(pickTrick(allFit, memory, always(0.19)), allFit[0]);
  assert.equal(pickTrick(allFit, memory, always(0.21)), allFit[2]);
});

test('a grudge stops at four shares', () => {
  const threeTimes = memoryWith(spill, 3);
  const tenTimes = memoryWith(spill, 10);
  assert.deepEqual(tenTimes, threeTimes);
  // With more than four shares, sitting would win this one.
  assert.equal(pickTrick(allFit, tenTimes, always(0.19)), allFit[0]);
});

test('he never repeats a prank', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    assert.notEqual(pickTrick(allFit, memoryWith(sit), numbersFrom(seed)).trick, sit);
  }
});

test('he repeats the only one that fits', () => {
  const onlySit = [allFit[2]];
  assert.equal(pickTrick(onlySit, memoryWith(sit), always(0.5)), allFit[2]);
});

test('his first visit is a prank', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const visit = chooseVisit(createMemory(), lists, allFits, routes, numbersFrom(seed));
    assert.ok(tricks.includes(visit.trick), `seed ${seed}`);
    assert.ok(visit.place);
  }
});

test('no prank fits at first', () => {
  const memory = createMemory();
  assert.equal(chooseVisit(memory, lists, noPrankFits, routes, always(0)), null);
  // After a prank, a chance of 0 would mean a silly place.
  assert.ok(chooseVisit(memory, lists, allFits, routes, always(0)).trick);
});

// One long night in which everything always fits.
function manyVisits() {
  const memory = createMemory();
  const chance = numbersFrom(1);
  return Array.from({ length: 2000 }, () => chooseVisit(memory, lists, allFits, routes, chance));
}

test('one visit in five is silly', () => {
  const share = manyVisits().filter(({ silly }) => silly).length / 2000;
  assert.ok(share >= 0.17 && share <= 0.23, `${share} were silly`);
});

test('a prank follows a silly place', () => {
  const visits = manyVisits();
  assert.ok(visits.every(({ silly }, i) => !silly || !visits[i - 1].silly));
});

test('silly places are the backup', () => {
  const memory = createMemory();
  const chance = numbersFrom(1);
  let last = chooseVisit(memory, lists, allFits, routes, chance);
  for (let i = 0; i < 50; i += 1) {
    const visit = chooseVisit(memory, lists, noPrankFits, routes, chance);
    assert.ok(sillyPlaces.includes(visit?.silly), `visit ${i}`);
    assert.notEqual(visit.silly, last.silly);
    last = visit;
  }
});

test('nothing fits at all', () => {
  const memory = memoryWith(spill);
  assert.equal(chooseVisit(memory, { tricks, sillyPlaces: [] }, noPrankFits, routes, always(0)), null);
  assert.deepEqual(memory, memoryWith(spill));
});

test('if no silly place fits he does a prank', () => {
  const visit = chooseVisit(memoryWith(spill), { tricks, sillyPlaces: [] }, allFits, routes, always(0));
  assert.ok(tricks.includes(visit?.trick));
});

test('never the same silly place twice running', () => {
  const places = manyVisits().filter(({ silly }) => silly).map(({ silly }) => silly);
  assert.equal(new Set(places).size, sillyPlaces.length);
  assert.ok(places.every((silly, i) => silly !== places[i - 1]));
});

test('at the limit he only sits', () => {
  const floor = createFloor(room);
  cleanAll(floor, room);
  for (let id = 1; id <= 5; id += 1) addMess(floor, { id, kind: 'drink', x: id * 2, y: 4.2 });
  const world = { ...allFits, floor };
  const names = () => {
    const found = new Set();
    for (let seed = 1; seed <= 200; seed += 1) {
      found.add(chooseVisit(createMemory(), lists, world, routes, numbersFrom(seed)).trick.name);
    }
    return [...found].sort();
  };
  assert.deepEqual(names(), ['sit']);
  mopFloor(floor, { x: 2, y: 4.2, on: true });
  assert.deepEqual(names(), ['sit', 'spill', 'trot']);
});

test('a silly place takes two chance numbers after the first', () => {
  const visitWith = (...numbers) => {
    const left = [...numbers];
    const visit = chooseVisit(memoryWith(spill), lists, allFits, routes, () => left.shift() ?? 0.5);
    return { ...visit, left: left.length };
  };
  const spots = sillySpots('corner', allFits, routes);
  assert.equal(spots.length, 4);
  // Second of the four kinds, then the third of its four spots. The 9 is not taken.
  const { silly, place, left } = visitWith(0.24, 0.3, 0.6, 9);
  assert.equal(silly.name, 'corner');
  assert.deepEqual(place, spots[2]);
  assert.equal(left, 1);
  assert.equal(visitWith(0.25).silly, undefined);
});
