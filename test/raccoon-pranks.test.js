import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { createFloor } from '../src/rules/floor.js';
import { createRaccoon, sittingOn, startVisit, stepRaccoon } from '../src/rules/raccoon.js';
import { findPlace } from '../src/rules/places.js';
import { canStand, createRoutes, pathLength } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
import { wayIn, wayOut } from '../src/rules/ways.js';
import { always, cleanAll, near, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);
const floor = createFloor(room);
cleanAll(floor, room);

const [trot, spill, sit] = tricks;
const visits = {
  // 3 metres to the right along the middle of an aisle, so his left is the back wall.
  trot: { trick: trot, place: { x: 4.5, y: 4.8, to: { x: 7.5, y: 4.8 } } },
  spill: { trick: spill, place: { x: 6, y: 4.4, cup: { x: 6, y: 4.8 } } },
  sit: { trick: sit, place: { x: 6, y: 6.8 } },
};

function begin(visit, chance = always(0.4)) {
  const world = { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop: { x: 6, y: 6.8, on: true } };
  const raccoon = createRaccoon(routes, { tricks, sillyPlaces }, chance);
  startVisit(raccoon, visit, world);
  return { raccoon, world };
}

test('he squeezes out, then goes', () => {
  const { raccoon, world } = begin(visits.trot);
  assert.deepEqual(stepRaccoon(raccoon, world, 0.4), []);
  assert.equal(raccoon.doing, 'squeezing out');
  near(raccoon.timeLeft, 0.1);
  assert.ok(routes.gaps.includes(raccoon.gap));
  assert.deepEqual([raccoon.x, raccoon.y, raccoon.height], [raccoon.gap.x, raccoon.gap.y, 0]);
  stepRaccoon(raccoon, world, 0.2);
  assert.equal(raccoon.doing, 'going');
  // The 0.1 seconds left over were spent trotting.
  near(Math.hypot(raccoon.x - raccoon.gap.x, raccoon.y - raccoon.gap.y), 0.25);
});

// Without a limit, a raccoon who never got there would freeze the tests.
function checkNotStuck(raccoon, seconds, doing) {
  assert.ok(seconds < 60, `still ${raccoon.doing} after a minute, never ${doing}`);
}

// Small steps up to the moment he starts doing this, and everything announced so far.
function runUntil({ raccoon, world }, doing) {
  const events = [];
  for (let i = 0; raccoon.doing !== doing; i += 1) {
    checkNotStuck(raccoon, i * 0.01, doing);
    events.push(...stepRaccoon(raccoon, world, 0.01));
  }
  return events;
}

test('he stares for two seconds first', () => {
  const visit = begin(visits.trot);
  const { raccoon, world } = visit;
  assert.deepEqual(runUntil(visit, 'staring'), []);
  assert.deepEqual([raccoon.x, raccoon.y], [4.5, 4.8]);
  assert.ok(raccoon.timeLeft > 1.98 && raccoon.timeLeft <= 2);
  assert.deepEqual(stepRaccoon(raccoon, world, raccoon.timeLeft - 0.01), []);
  assert.equal(raccoon.doing, 'staring');
  assert.deepEqual([raccoon.x, raccoon.y], [4.5, 4.8]);
  // The first print is 0.2 seconds along the line.
  assert.deepEqual(stepRaccoon(raccoon, world, 0.02), []);
  assert.equal(raccoon.doing, 'crossing');
});

test('a trail has a print every 0.3 metres', () => {
  const visit = begin(visits.trot);
  runUntil(visit, 'crossing');
  const events = runUntil(visit, 'leaving');
  assert.equal(events.length, 10);
  events.forEach(({ id, kind, x, y }, i) => {
    assert.equal(id, 1);
    assert.equal(kind, 'print');
    near(x, 4.5 + 0.3 * (i + 1));
    near(y, i % 2 === 0 ? 4.7 : 4.9);
  });
});

test('a spill comes after the push', () => {
  const visit = begin(visits.spill);
  const { raccoon, world } = visit;
  assert.deepEqual(runUntil(visit, 'staring'), []);
  const cup = { kind: 'drink', x: 6, y: 4.8, heading: Math.PI };
  assert.deepEqual([raccoon.cup, raccoon.carrying, raccoon.litter], [cup, null, []]);
  assert.deepEqual(runUntil(visit, 'pushing'), []);
  assert.deepEqual(stepRaccoon(raccoon, world, raccoon.timeLeft - 0.01), []);
  assert.deepEqual([raccoon.doing, raccoon.cup, raccoon.litter], ['pushing', cup, []]);
  assert.deepEqual(stepRaccoon(raccoon, world, 0.02), [{ id: 1, kind: 'drink', x: 6, y: 4.8 }]);
  assert.deepEqual([raccoon.cup, raccoon.litter], [null, [{ id: 1, ...cup }]]);
  assert.equal(raccoon.doing, 'leaving');
});

test('he brings a drink or popcorn', () => {
  for (const [number, kind] of [[0.4, 'drink'], [0.6, 'popcorn']]) {
    const visit = begin(visits.spill, always(number));
    runUntil(visit, 'going');
    assert.equal(visit.raccoon.carrying, kind);
    runUntil(visit, 'staring');
    assert.equal(visit.raccoon.cup.kind, kind);
    assert.deepEqual(runUntil(visit, 'leaving').map((event) => event.kind), [kind]);
    assert.deepEqual(visit.raccoon.litter.map((item) => item.kind), [kind]);
  }
});

test('chance picks the gap he comes out of', () => {
  const gaps = [0, 0.99].map((number) => begin(visits.trot, always(number)).raccoon.gap);
  assert.notEqual(gaps[0], gaps[1]);
});

test("he sits on the mop's spot", () => {
  const visit = begin(visits.sit);
  const { raccoon, world } = visit;
  assert.equal(sittingOn(raccoon), null);
  runUntil(visit, 'following');
  assert.equal(sittingOn(raccoon), null);
  runUntil(visit, 'sitting');
  assert.deepEqual(sittingOn(raccoon), { x: 6, y: 6.8 });
  assert.ok(raccoon.timeLeft > 9.98 && raccoon.timeLeft <= 10);
  assert.deepEqual(stepRaccoon(raccoon, world, raccoon.timeLeft - 0.01), []);
  assert.deepEqual(sittingOn(raccoon), { x: 6, y: 6.8 });
  assert.deepEqual(stepRaccoon(raccoon, world, 0.02), []);
  assert.equal(raccoon.doing, 'leaving');
  assert.equal(sittingOn(raccoon), null);
});

test('a swinging mop does not lead him round for ever', () => {
  const visit = begin(visits.sit);
  const { raccoon, world } = visit;
  const { mop } = world;
  runUntil(visit, 'following');
  mop.y = 7;
  while (Math.hypot(mop.x - raccoon.x, mop.y - raccoon.y) > 1.5) stepRaccoon(raccoon, world, 0.01);
  // A tenth of a second, so he has surely looked since coming that near.
  stepRaccoon(raccoon, world, 0.1);
  mop.x = 9;
  runUntil(visit, 'sitting');
  assert.deepEqual(sittingOn(raccoon), { x: 6, y: 7 });
});

test('he sits down after eight seconds of chasing', () => {
  const visit = begin(visits.sit);
  const { raccoon, world } = visit;
  runUntil(visit, 'following');
  Object.assign(world.mop, { x: raccoon.x < 6 ? 11 : 1, y: 4.8 });
  // The mop jumps to the other end of the room long before he is near.
  const chase = (seconds) => {
    for (let i = 0; i < Math.round(seconds / 0.01); i += 1) {
      if (raccoon.x < 4.5) world.mop.x = 11;
      if (raccoon.x > 7.5) world.mop.x = 1;
      stepRaccoon(raccoon, world, 0.01);
    }
  };
  near(raccoon.timeLeft, 8);
  chase(7.98);
  assert.equal(raccoon.doing, 'following');
  chase(0.03);
  assert.equal(raccoon.doing, 'sitting');
  assert.ok(Math.hypot(world.mop.x - raccoon.x, world.mop.y - raccoon.y) > 1.5);
});

test('he sits beside a machine, not in it', () => {
  const visit = begin(visits.sit);
  runUntil(visit, 'following');
  Object.assign(visit.world.mop, { x: 3.5, y: 3.8 });
  runUntil(visit, 'sitting');
  const { x, y } = sittingOn(visit.raccoon);
  near(x, 3.5);
  near(y, 4);
});

test('he leaves, looks back and squeezes under', () => {
  for (const each of Object.values(visits)) {
    const visit = begin(each);
    const { raccoon, world } = visit;
    runUntil(visit, 'leaving');
    const { x, y } = raccoon;
    const { gap, points } = wayOut(raccoon, world.player, routes);
    assert.equal(raccoon.gap, gap);
    const seconds = pathLength({ x, y }, points) / 2.5;
    assert.deepEqual(stepRaccoon(raccoon, world, seconds - 0.01), []);
    assert.equal(raccoon.doing, 'leaving');
    stepRaccoon(raccoon, world, 0.02);
    assert.equal(raccoon.doing, 'looking back');
    near(raccoon.timeLeft, 0.99);
    assert.deepEqual([raccoon.x, raccoon.y], [gap.x, gap.y]);
    stepRaccoon(raccoon, world, 1);
    assert.equal(raccoon.doing, 'squeezing in');
    near(raccoon.timeLeft, 0.49);
    near(raccoon.heading, headingTo(gap, { x: gap.x - gap.outX, y: gap.y - gap.outY }));
    stepRaccoon(raccoon, world, 0.48);
    assert.equal(raccoon.doing, 'squeezing in');
    assert.deepEqual(stepRaccoon(raccoon, world, 0.02), []);
    assert.equal(raccoon.doing, 'hidden');
  }
});

function lookAt({ x, y, height, heading, doing, timeLeft, gap, place, carrying, cup, litter }) {
  const all = { x, y, height, heading, doing, timeLeft, gap, place, carrying, cup, litter };
  // A copy, as he may change his own lists later.
  return JSON.parse(JSON.stringify(all));
}

// The same names and the same numbers, give or take rounding.
function sameWithin(actual, expected) {
  if (typeof expected === 'number') return near(actual, expected);
  if (expected === null || typeof expected !== 'object') return assert.equal(actual, expected);
  assert.deepEqual(Object.keys(actual), Object.keys(expected));
  for (const key of Object.keys(expected)) sameWithin(actual[key], expected[key]);
}

test('a slow frame changes nothing', () => {
  for (const visit of Object.values(visits)) {
    // Everything he did in a minute, with a look at him every 0.6 seconds.
    const nights = [0.001, 1 / 60, 0.1, 0.6].map((seconds) => {
      const { raccoon, world } = begin(visit);
      const events = [];
      const looks = [];
      for (let look = 0; look < 100; look += 1) {
        for (let i = 0; i < Math.round(0.6 / seconds); i += 1) events.push(...stepRaccoon(raccoon, world, seconds));
        looks.push(lookAt(raccoon));
      }
      return { events, looks };
    });
    for (const night of nights.slice(1)) sameWithin(night, nights[0]);
    const { raccoon, world } = begin(visit);
    const events = stepRaccoon(raccoon, world, 60);
    sameWithin({ events, end: lookAt(raccoon) }, { events: nights[0].events, end: nights[0].looks.at(-1) });
    // One long step to just after the visit ends finds him hidden too.
    const small = begin(visit);
    let steps = 0;
    for (; small.raccoon.doing !== 'hidden'; steps += 1) {
      checkNotStuck(small.raccoon, steps * 0.01, 'hidden');
      stepRaccoon(small.raccoon, small.world, 0.01);
    }
    const whole = begin(visit);
    stepRaccoon(whole.raccoon, whole.world, steps * 0.01 + 0.1);
    assert.equal(whole.raccoon.doing, 'hidden');
  }
});

test('a slow frame does not change how he follows a swinging mop', () => {
  const nights = [0.001, 1 / 60, 0.1].map((seconds) => {
    const { raccoon, world } = begin(visits.sit);
    // An odd moment, so the mop never moves just as he looks for it.
    stepRaccoon(raccoon, world, 0.505);
    const looks = [];
    for (let swing = 0; swing < 60; swing += 1) {
      world.mop.x = 6 + Math.sin(swing);
      for (let i = 0; i < Math.round(0.1 / seconds); i += 1) stepRaccoon(raccoon, world, seconds);
      looks.push(lookAt(raccoon));
    }
    assert.equal(raccoon.doing, 'sitting');
    return looks;
  });
  sameWithin(nights[1], nights[0]);
  sameWithin(nights[2], nights[0]);
});

test('he does not twitch round as he arrives', () => {
  // Frames that end just as he arrives, where rounding can leave him a hair short.
  for (let frames = 1; frames <= 200; frames += 1) {
    const { raccoon, world } = begin(visits.trot);
    stepRaccoon(raccoon, world, 0.5);
    const { points } = wayIn(visits.trot.place, world.player, routes, always(0.4));
    const seconds = pathLength(raccoon, points) / 2.5 / frames;
    const lastTurn = headingTo(points.at(-2) ?? raccoon, points.at(-1));
    while (raccoon.doing !== 'staring') stepRaccoon(raccoon, world, seconds);
    near(raccoon.heading, lastTurn);
  }
});

test('no time means no change', () => {
  const seen = new Set();
  const stayStill = (raccoon, world) => {
    const before = lookAt(raccoon);
    assert.deepEqual(stepRaccoon(raccoon, world, 0), []);
    assert.deepEqual(lookAt(raccoon), before);
    seen.add(raccoon.doing);
  };
  for (const visit of Object.values(visits)) {
    const { raccoon, world } = begin(visit);
    for (let i = 0; raccoon.doing !== 'hidden'; i += 1) {
      checkNotStuck(raccoon, i * 0.01, 'hidden');
      stayStill(raccoon, world);
      stepRaccoon(raccoon, world, 0.01);
    }
    stayStill(raccoon, world);
  }
  assert.deepEqual([...seen].sort(), ['crossing', 'following', 'going', 'hidden', 'leaving', 'looking back',
    'pushing', 'sitting', 'squeezing in', 'squeezing out', 'staring']);
});

test('he waits until a visit starts', () => {
  const raccoon = createRaccoon(routes, { tricks, sillyPlaces }, always(0));
  // Nothing has been cleaned, so he has no reason to come out by himself.
  const world = { ...begin(visits.trot).world, floor: createFloor(room) };
  assert.deepEqual(stepRaccoon(raccoon, world, 10), []);
  assert.equal(raccoon.doing, 'waiting');
});

test('he never touches a machine', () => {
  const done = new Set();
  for (let seed = 0; seed < 100; seed += 1) {
    const chance = numbersFrom(seed);
    const visit = begin(visits.trot, chance);
    const { raccoon, world } = visit;
    const { player, mop } = world;
    // A visit may only start while he is hidden.
    runUntil(visit, 'hidden');
    do {
      Object.assign(player, { x: chance() * room.width, y: chance() * room.depth, heading: chance() * 7 });
    } while (!canStand(routes, player));
    const moveMop = () => Object.assign(mop, { x: chance() * room.width, y: chance() * room.depth });
    moveMop();
    const trick = tricks[seed % 3];
    const place = findPlace(trick.place, world, routes, chance);
    if (!place) continue;
    startVisit(raccoon, { trick, place }, world);
    for (let i = 0; raccoon.doing !== 'hidden'; i += 1) {
      checkNotStuck(raccoon, i / 60, 'hidden');
      stepRaccoon(raccoon, world, 1 / 60);
      if (i % 90 === 0) moveMop();
      assert.ok(canStand(routes, raccoon), `seed ${seed}: ${raccoon.doing} at ${raccoon.x}, ${raccoon.y}`);
    }
    done.add(`${trick.name} ${seed}`);
  }
  // Without this the test could pass by never finding a place.
  assert.ok(done.size > 60, `only ${done.size} visits`);
});

test('an unknown step is an error', () => {
  const climb = { name: 'climb up', makesMess: true, place: 'clean spot', steps: [{ do: 'go there' }, { do: 'climb' }] };
  assert.throws(() => createRaccoon(routes, { tricks: [...tricks, climb], sillyPlaces }, always(0)),
    { message: 'The trick "climb up" has an unknown step: "climb"' });
});

test('each messy visit has its own number', () => {
  const night = begin(visits.sit);
  runUntil(night, 'hidden');
  const ids = [visits.trot, visits.sit, visits.spill].map((visit) => {
    startVisit(night.raccoon, visit, night.world);
    return [...new Set(runUntil(night, 'hidden').map((event) => event.id))];
  });
  assert.deepEqual(ids, [[1], [], [2]]);
});
