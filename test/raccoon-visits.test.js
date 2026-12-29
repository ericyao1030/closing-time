import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { addMess, blockFloor, createFloor, mopFloor } from '../src/rules/floor.js';
import { sillySpots } from '../src/rules/places.js';
import { createRaccoon, sittingOn, startVisit, stepRaccoon } from '../src/rules/raccoon.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { isOutOfSight } from '../src/rules/sight.js';
import { always, cleanAll, near, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);
const cleanFloor = createFloor(room);
cleanAll(cleanFloor, room);

const newRaccoon = (chance) => createRaccoon(routes, { tricks, sillyPlaces }, chance);

// All grime but for one mopful, so only sitting by a running mop can fit.
function grimyWorld(on) {
  const floor = createFloor(room);
  const mop = { x: 6, y: 6.8, on };
  mopFloor(floor, { ...mop, on: true });
  return { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop };
}

// Steps of a tenth of a second. Whole numbers of them, as sums of 0.1 are not exact.
function pass(raccoon, world, seconds) {
  for (let i = 0; i < Math.round(seconds * 10); i += 1) stepRaccoon(raccoon, world, 0.1);
}

// The limit makes a raccoon who never gets there fail by name, not freeze the tests.
function runUntil(raccoon, world, doing, limit = 60) {
  for (let i = 0; raccoon.doing !== doing; i += 1) {
    assert.ok(i * 0.01 < limit, `still ${raccoon.doing} after ${limit} seconds, never ${doing}`);
    stepRaccoon(raccoon, world, 0.01);
  }
}

test('he waits for the first clean', () => {
  const raccoon = newRaccoon(always(0.4));
  const world = { ...grimyWorld(true), floor: createFloor(room) };
  for (let i = 0; i < 6000; i += 1) {
    stepRaccoon(raccoon, world, 0.1);
    assert.equal(raccoon.doing, 'waiting');
  }
  mopFloor(world.floor, world.mop);
  stepRaccoon(raccoon, world, 0.1);
  assert.equal(raccoon.doing, 'hidden');
});

test('his first visit is 20 seconds after it', () => {
  // A chance of 0 would mean a silly place, if this were not his first visit.
  const raccoon = newRaccoon(always(0));
  const world = grimyWorld(true);
  stepRaccoon(raccoon, world, 19.9);
  assert.equal(raccoon.doing, 'hidden');
  stepRaccoon(raccoon, world, 0.2);
  assert.equal(raccoon.doing, 'squeezing out');
  near(raccoon.timeLeft, 0.4);
  assert.deepEqual(raccoon.place, { x: 6, y: 6.8 });
});

test('he keeps trying until something fits', () => {
  const raccoon = newRaccoon(always(0.4));
  const world = grimyWorld(false);
  pass(raccoon, world, 25.5);
  assert.equal(raccoon.doing, 'hidden');
  world.mop.on = true;
  pass(raccoon, world, 0.4);
  assert.equal(raccoon.doing, 'hidden');
  pass(raccoon, world, 0.2);
  assert.equal(raccoon.doing, 'squeezing out');
  near(raccoon.timeLeft, 0.4);
});

test('he hides for 8 to 15 seconds', () => {
  for (const [number, seconds] of [[0, 8], [0.5, 11.5]]) {
    const raccoon = newRaccoon(always(number));
    const world = grimyWorld(true);
    startVisit(raccoon, { trick: tricks[2], place: { x: 6, y: 6.8 } }, world);
    runUntil(raccoon, world, 'squeezing in');
    // The half second of squeezing in comes first.
    stepRaccoon(raccoon, world, raccoon.timeLeft + seconds - 0.01);
    assert.equal(raccoon.doing, 'hidden');
    near(raccoon.timeLeft, 0.01);
    stepRaccoon(raccoon, world, 0.02);
    assert.equal(raccoon.doing, 'squeezing out');
  }
});

test('a silly visit starts out of view', () => {
  const chance = numbersFrom(3);
  const raccoon = newRaccoon(chance);
  const world = grimyWorld(true);
  const { player, mop } = world;
  // One prank first. With the mop off after that, only silly places fit.
  runUntil(raccoon, world, 'sitting');
  mop.on = false;
  let visits = 0;
  const heights = new Set();
  for (let i = 0; visits < 100; i += 1) {
    assert.ok(i < 100_000, `only ${visits} silly visits`);
    if (raccoon.doing === 'hidden') {
      do {
        Object.assign(player, {
          x: chance() * room.width, y: chance() * room.depth, heading: chance() * 7, tilt: chance() * 2.3 - 1.3,
        });
      } while (!canStand(routes, player));
    }
    const before = raccoon.doing;
    stepRaccoon(raccoon, world, 0.1);
    assert.notEqual(raccoon.doing, 'squeezing out');
    if (raccoon.doing !== 'silly' || before === 'silly') continue;
    assert.equal(before, 'hidden');
    assert.ok(isOutOfSight(player, raccoon, room.machines), `visit ${visits} at ${raccoon.x}, ${raccoon.y}`);
    visits += 1;
    heights.add(raccoon.height);
  }
  assert.deepEqual([...heights].sort(), [0, 1.9]);
});

// He is at a silly place of this kind, and the player has not seen him yet.
function beginSilly(name, player) {
  const world = { ...grimyWorld(false), player: { tilt: 0, ...player } };
  const silly = sillyPlaces.find((each) => each.name === name);
  const [place] = sillySpots(silly.place, world, routes)
    // Of the six machines, the one in front of a player at the front wall.
    .filter(({ gap }) => !gap || gap.machine.name === 'front left aisle machines');
  const raccoon = newRaccoon(always(0.4));
  startVisit(raccoon, { silly, place }, world);
  return { raccoon, world, place };
}
const awayFromDoor = { x: 6, y: 4.8, heading: 0 };
// A little to one side, so facing you and facing straight out are different.
const besideMachine = { x: 3.2, y: 8, heading: Math.PI };

test('he leaves once you have seen him', () => {
  const { raccoon, world } = beginSilly('door', awayFromDoor);
  assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y, raccoon.height], ['silly', 6, 8.6, 0]);
  near(Math.abs(raccoon.heading), 0);
  const look = (heading, seconds) => {
    world.player.heading = heading;
    pass(raccoon, world, seconds);
  };
  look(Math.PI, 2);
  look(0, 1);
  look(Math.PI, 0.9);
  assert.equal(raccoon.doing, 'silly');
  look(Math.PI, 0.2);
  assert.equal(raccoon.doing, 'leaving');
});

test('a slow frame does not change how long you have seen him', () => {
  const ends = [0.001, 1 / 60, 0.1].map((seconds) => {
    const { raccoon, world } = beginSilly('door', awayFromDoor);
    // An odd moment, so you never turn just as he checks.
    stepRaccoon(raccoon, world, 0.105);
    let turns = 0;
    for (; raccoon.doing === 'silly'; turns += 1) {
      assert.ok(turns < 200, 'he never leaves');
      world.player.heading = turns % 7 < 4 ? Math.PI : 0;
      for (let i = 0; i < Math.round(0.1 / seconds); i += 1) stepRaccoon(raccoon, world, seconds);
    }
    return { turns, x: raccoon.x, y: raccoon.y };
  });
  // Seven looks of 0.4 seconds with gaps of 0.3, then 0.2 more. So he leaves in
  // the middle of a look, where a hair of rounding cannot cost a whole extra look.
  assert.ok(ends[0].turns >= 50 && ends[0].turns <= 53, `${ends[0].turns} turns`);
  sameWithin(ends[1], ends[0]);
  sameWithin(ends[2], ends[0]);
});

test('three seconds of looking is enough in frames of any length', () => {
  const stayed = [1 / 144, 1 / 120, 1 / 60, 1 / 50, 1 / 30, 0.01, 0.1, 3].filter((seconds) => {
    const { raccoon, world } = beginSilly('door', awayFromDoor);
    world.player.heading = Math.PI;
    for (let i = 0; i < Math.round(3 / seconds); i += 1) stepRaccoon(raccoon, world, seconds);
    // Now you look away for good, so a crumb of time left over would never be used up.
    world.player.heading = 0;
    stepRaccoon(raccoon, world, 0.01);
    return raccoon.doing !== 'leaving';
  });
  assert.deepEqual(stayed, []);
});

test('he gives up if you never look', () => {
  const { raccoon, world } = beginSilly('door', awayFromDoor);
  pass(raccoon, world, 14.9);
  assert.equal(raccoon.doing, 'silly');
  pass(raccoon, world, 0.2);
  assert.equal(raccoon.doing, 'leaving');
});

test('he hops down from a machine', () => {
  const { raccoon, world, place } = beginSilly('machine', besideMachine);
  const { gap } = place;
  near(raccoon.y, 6.6);
  world.player.heading = 0;
  // His own machine lies between them on the floor plan, but does not hide him.
  stepRaccoon(raccoon, world, 2.99);
  assert.equal(raccoon.doing, 'silly');
  stepRaccoon(raccoon, world, 0.02);
  assert.equal(raccoon.doing, 'hopping down');
  near(raccoon.timeLeft, 0.49);
  assert.equal(raccoon.gap, gap);
  near(Math.abs(raccoon.heading), Math.PI);
  stepRaccoon(raccoon, world, 0.48);
  assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y, raccoon.height], ['hopping down', place.x, place.y, 1.9]);
  // To the very moment he lands, as he may walk on or slip under at once.
  stepRaccoon(raccoon, world, raccoon.timeLeft);
  assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y, raccoon.height], ['leaving', gap.x, gap.y, 0]);
  // In one go: 3 seconds of being seen, half a second in the air, and half looking
  // back from where he landed.
  const slow = beginSilly('machine', besideMachine);
  slow.world.player.heading = 0;
  stepRaccoon(slow.raccoon, slow.world, 4);
  assert.equal(slow.raccoon.doing, 'looking back');
  near(slow.raccoon.timeLeft, 0.5);
});

test('he never comes nearer while silly', () => {
  for (const [name, player] of [
    ['machine', besideMachine], ['corner', awayFromDoor], ['door', awayFromDoor], ['behind', awayFromDoor],
  ]) {
    const { raccoon, world, place } = beginSilly(name, player);
    if (place.heading !== undefined) assert.equal(raccoon.heading, place.heading);
    for (let i = 0; raccoon.doing === 'silly'; i += 1) {
      assert.ok(i < 1000, `${name}: he never leaves`);
      assert.deepEqual([raccoon.x, raccoon.y, raccoon.height], [place.x, place.y, place.height], name);
      stepRaccoon(raccoon, world, 0.1);
    }
    assert.equal(raccoon.doing, name === 'machine' ? 'hopping down' : 'leaving');
  }
});

// Ten minutes from a clean floor, with the mop on and nobody moving.
function playNight(seed, seconds) {
  const floor = createFloor(room);
  cleanAll(floor, room);
  const world = { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop: { x: 6, y: 6.8, on: true } };
  const raccoon = newRaccoon(numbersFrom(seed));
  const events = [];
  const visits = [];
  let place = null;
  let kinds = 0;
  for (let i = 0; i < Math.round(600 / seconds); i += 1) {
    blockFloor(floor, sittingOn(raccoon));
    mopFloor(floor, world.mop);
    for (const event of stepRaccoon(raccoon, world, seconds)) {
      events.push(event);
      addMess(floor, event);
    }
    if (raccoon.place === place) continue;
    place = raccoon.place;
    if (raccoon.doing === 'silly') kinds += 1;
    visits.push({ first: raccoon.doing, place, gap: raccoon.gap });
  }
  // Otherwise two empty nights would count as the same.
  assert.ok(events.length > 5 && visits.length > 15 && kinds > 0, `${events.length} events, ${visits.length} visits`);
  return { events, visits };
}

test('the same chance gives the same night', () => {
  const night = playNight(5, 1 / 60);
  assert.deepEqual(playNight(5, 1 / 60), night);
  assert.notDeepEqual(playNight(6, 1 / 60), night);
});

// The same names and the same numbers, give or take rounding.
function sameWithin(actual, expected) {
  if (typeof expected === 'number') return near(actual, expected);
  if (expected === null || typeof expected !== 'object') return assert.equal(actual, expected);
  assert.deepEqual(Object.keys(actual), Object.keys(expected));
  for (const key of Object.keys(expected)) sameWithin(actual[key], expected[key]);
}

test('slow and fast frames give the same night', () => {
  for (const seed of [5, 6, 7]) sameWithin(playNight(seed, 0.1), playNight(seed, 1 / 60));
});

test('one very long step is the same as many short ones', () => {
  const ends = [600, 1 / 60].map((seconds) => {
    let taken = 0;
    // On this night he never comes within a metre of the player. Nearer, he could be
    // walked into, and one long step has only one moment to notice that.
    const numbers = numbersFrom(6);
    // Choosing for ever without passing any time would freeze here, so it fails instead.
    const chance = () => {
      taken += 1;
      assert.ok(taken < 100_000, 'he never stops choosing');
      return numbers();
    };
    const raccoon = newRaccoon(chance);
    const world = { ...grimyWorld(true), floor: cleanFloor };
    const events = [];
    for (let i = 0; i < Math.round(600 / seconds); i += 1) events.push(...stepRaccoon(raccoon, world, seconds));
    const { x, y, height, heading, doing, timeLeft, place, gap } = raccoon;
    return { taken, events, x, y, height, heading, doing, timeLeft, place, gap };
  });
  assert.ok(ends[0].events.length > 5);
  sameWithin(ends[0], ends[1]);
});
