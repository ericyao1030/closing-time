// His part in the story: home when the grime is gone, then the Slush, then his cabinet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { raccoonLook } from '../src/game/raccoon-look.js';
import { createFloor } from '../src/rules/floor.js';
import { sillySpots } from '../src/rules/places.js';
import {
  canShoo, comeOutBlue, createRaccoon, isHidden, isPerched, isSeated, sendHome, shooRaccoon, sittingOn, solidSpot,
  startVisit, stepRaccoon, strollToPerch, wouldShoo,
} from '../src/rules/raccoon.js';
import { canStand, createRoutes, pathLength } from '../src/rules/routes.js';
import { headingTo, nothingBetween } from '../src/rules/sight.js';
import { always, cleanAll, near, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);
const floor = createFloor(room);
cleanAll(floor, room);

const [trot, spill, sit] = tricks;
const pranks = {
  trot: { trick: trot, place: { x: 4.5, y: 4.8, to: { x: 7.5, y: 4.8 } } },
  spill: { trick: spill, place: { x: 6, y: 4.4, cup: { x: 6, y: 4.8 } } },
  sit: { trick: sit, place: { x: 6, y: 6.8 } },
};
const sillyPlayers = {
  machine: { x: 3.2, y: 8, heading: Math.PI, tilt: 0 },
  corner: { x: 6, y: 4.8, heading: 0, tilt: 0 },
  door: { x: 6, y: 4.8, heading: 0, tilt: 0 },
  behind: { x: 6, y: 4.8, heading: 0, tilt: 0 },
};

function newNight() {
  return {
    raccoon: createRaccoon(routes, { tricks, sillyPlaces }, always(0.4)),
    world: { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop: { x: 6, y: 6.8, on: true } },
  };
}

// Each name is a prank or a silly place.
function begin(name) {
  const night = newNight();
  const { raccoon, world } = night;
  if (pranks[name]) {
    startVisit(raccoon, pranks[name], world);
    return night;
  }
  world.player = { ...sillyPlayers[name] };
  const silly = sillyPlaces.find((each) => each.name === name);
  startVisit(raccoon, { silly, place: sillySpots(silly.place, world, routes)[0] }, world);
  return night;
}

function runUntil({ raccoon, world }, isThere) {
  const events = [];
  for (let i = 0; !isThere(raccoon); i += 1) {
    assert.ok(i < 6000, `still ${raccoon.doing} after a minute`);
    events.push(...stepRaccoon(raccoon, world, 0.01));
  }
  return events;
}

const isDoing = (doing) => (raccoon) => raccoon.doing === doing;
const sharesIn = ({ memory }) => Object.fromEntries(memory.shares);

test('he goes home from anything he is doing', () => {
  const seen = new Set();
  for (const name of [...Object.keys(pranks), ...Object.keys(sillyPlayers)]) {
    const steps = [];
    const whole = begin(name);
    runUntil(whole, (raccoon) => {
      if (!steps.includes(raccoon.doing)) steps.push(raccoon.doing);
      return raccoon.doing === 'hidden';
    });
    for (const doing of steps) {
      const night = begin(name);
      const { raccoon, world } = night;
      raccoon.shoos = 2;
      raccoon.memory.shares.set('trot', 3);
      runUntil(night, isDoing(doing));
      // A little way in, so that he is not just starting.
      stepRaccoon(raccoon, world, 0.1);
      assert.equal(raccoon.doing, doing, name);
      seen.add(doing);
      const what = `${name}, ${doing}`;
      const { messes } = raccoon;
      const litter = [...raccoon.litter];
      const before = raccoonLook(raccoon, world.player, floor).raccoon;
      sendHome(raccoon, world.player);
      assert.deepEqual([raccoon.cup, raccoon.carrying], [null, null], what);
      const after = raccoonLook(raccoon, world.player, floor).raccoon;
      if (before) {
        for (const key of ['x', 'y', 'height']) near(after[key], before[key]);
      }
      const events = runUntil(night, isHidden);
      events.push(...stepRaccoon(raccoon, world, 60));
      assert.ok(isHidden(raccoon), what);
      assert.deepEqual([events, raccoon.messes, raccoon.litter], [[], messes, litter], what);
      assert.deepEqual([raccoon.height, raccoon.shoos, sharesIn(raccoon)], [0, 2, { trot: 3 }], what);
    }
  }
  assert.deepEqual([...seen].sort(), ['crossing', 'following', 'going', 'hidden', 'hopping down', 'leaving',
    'looking back', 'pushing', 'silly', 'sitting', 'squeezing in', 'squeezing out', 'staring']);
});

test('sent home, he strolls off as if by himself', () => {
  const night = begin('sit');
  const { raccoon, world } = night;
  raccoon.shoos = 4;
  runUntil(night, isDoing('sitting'));
  sendHome(raccoon, world.player);
  assert.deepEqual([raccoon.doing, raccoon.isRunning], ['leaving', false]);
  runUntil(night, isDoing('looking back'));
  assert.ok(raccoon.timeLeft > 0.989 && raccoon.timeLeft <= 1, `${raccoon.timeLeft} seconds`);
  runUntil(night, isDoing('squeezing in'));
  assert.equal(isHidden(raccoon), false);
});

test('already leaving, he carries on', () => {
  for (const isShooed of [false, true]) {
    for (const doing of ['leaving', 'looking back', 'squeezing in']) {
      const [sent, twin] = [0, 1].map(() => {
        const night = begin('sit');
        if (isShooed) {
          runUntil(night, isDoing('sitting'));
          shooRaccoon(night.raccoon, night.world.player);
        }
        runUntil(night, isDoing(doing));
        stepRaccoon(night.raccoon, night.world, 0.05);
        return night;
      });
      sendHome(sent.raccoon, sent.world.player);
      for (let i = 0; twin.raccoon.doing !== 'hidden'; i += 1) {
        assert.ok(i < 1000, `still ${twin.raccoon.doing}`);
        const looks = [sent, twin].map(({ raccoon, world }) => {
          const { x, y, gap, timeLeft, isRunning } = raccoon;
          const look = { x, y, gap, doing: raccoon.doing, timeLeft, isRunning };
          stepRaccoon(raccoon, world, 0.01);
          return look;
        });
        assert.deepEqual(looks[0], looks[1]);
      }
      assert.ok(isHidden(sent.raccoon));
    }
  }
});

test('a half-finished trail keeps its prints', () => {
  const night = begin('trot');
  const { raccoon, world } = night;
  const events = runUntil(night, ({ x, doing }) => doing === 'crossing' && x >= 6.1);
  assert.deepEqual(events.map(({ id, kind }) => [id, kind]), Array(5).fill([1, 'print']));
  sendHome(raccoon, world.player);
  assert.deepEqual(runUntil(night, isHidden), []);
});

// You look along the middle aisle, where he can find a streak for his first prank.
function newFirstPrank() {
  const { world } = newNight();
  world.player = { x: 4, y: 4.8, heading: Math.PI / 2, tilt: 0 };
  return { raccoon: createRaccoon(routes, { tricks, sillyPlaces }, numbersFrom(2)), world };
}

test('he does no more pranks', () => {
  const starts = {
    'never out': newFirstPrank,
    'first prank on its way': () => {
      const night = newFirstPrank();
      runUntil(night, isDoing('going'));
      assert.ok(night.raccoon.plan);
      return night;
    },
    'first prank, staring': () => {
      const night = newFirstPrank();
      runUntil(night, isDoing('staring'));
      assert.ok(night.raccoon.plan);
      return night;
    },
    'hiding between pranks': () => {
      const night = begin('sit');
      runUntil(night, isDoing('hidden'));
      return night;
    },
  };
  for (const [name, start] of Object.entries(starts)) {
    const night = start();
    const { raccoon, world } = night;
    sendHome(raccoon, world.player);
    runUntil(night, isHidden);
    for (let i = 0; i < 6000; i += 1) {
      assert.deepEqual(stepRaccoon(raccoon, world, 0.1), [], name);
      assert.ok(isHidden(raccoon), `${name}: ${raccoon.doing}`);
    }
  }
});

// He is home for the night when the crash comes.
function newCrash() {
  const night = newNight();
  const { raccoon, world } = night;
  sendHome(raccoon, world.player);
  comeOutBlue(raccoon, places.slushFoot, places.slushSeat);
  return night;
}

function newSeat() {
  const night = newCrash();
  runUntil(night, isSeated);
  return night;
}

function newStroll() {
  const night = newSeat();
  strollToPerch(night.raccoon, places.perch);
  return night;
}

// Somewhere you can stand with him straight ahead, and nothing in the way but the machine he is on.
function playerAt(raccoon, metres) {
  const machines = room.machines.filter((machine) => !(raccoon.height > 0 && machine === raccoon.gap.machine));
  for (let turn = 0; turn < 72; turn += 1) {
    const angle = turn * Math.PI / 36;
    const spot = { x: raccoon.x + Math.sin(angle) * metres, y: raccoon.y + Math.cos(angle) * metres };
    if (canStand(routes, spot) && nothingBetween(spot, raccoon, machines)) {
      return { ...spot, heading: headingTo(spot, raccoon), tilt: 0 };
    }
  }
  return assert.fail(`nowhere to stand near ${raccoon.x}, ${raccoon.y}`);
}

test('he comes out by the slush machine, blue', () => {
  // Wherever he went home, and even if he never came out.
  const wentHome = begin('sit');
  runUntil(wentHome, isHidden);
  for (const { raccoon, world } of [newNight(), wentHome]) {
    sendHome(raccoon, world.player);
    assert.deepEqual([raccoon.isBlue, isSeated(raccoon)], [false, false]);
    comeOutBlue(raccoon, places.slushFoot, places.slushSeat);
    assert.deepEqual([raccoon.isBlue, raccoon.doing, isHidden(raccoon)], [true, 'squeezing out', false]);
    assert.deepEqual([raccoon.x, raccoon.gap.outX, raccoon.gap.outY], [10.25, 0, 1]);
    near(raccoon.y, 1);
    const events = stepRaccoon(raccoon, world, 0.6);
    assert.deepEqual([raccoon.doing, isSeated(raccoon)], ['going', false]);
    events.push(...stepRaccoon(raccoon, world, 1.4));
    for (let i = 0; i <= 3600; i += 1) {
      assert.deepEqual([isSeated(raccoon), raccoon.doing, raccoon.x, raccoon.y], [true, 'sitting', 9.9, 1.9]);
      events.push(...stepRaccoon(raccoon, world, 1));
    }
    assert.deepEqual([events, raccoon.isBlue], [[], true]);
  }
});

test('you can try to shoo him once', () => {
  const { raccoon, world } = newSeat();
  raccoon.memory.shares.set('sit', 2);
  raccoon.shoos = 3;
  assert.equal(canShoo(raccoon, playerAt(raccoon, 2.6)), false);
  const player = playerAt(raccoon, 2);
  assert.deepEqual([wouldShoo(raccoon, player), canShoo(raccoon, player)], [true, true]);
  shooRaccoon(raccoon, player);
  assert.deepEqual([wouldShoo(raccoon, player), canShoo(raccoon, player)], [false, false]);
  stepRaccoon(raccoon, { ...world, player }, 60);
  assert.deepEqual([isSeated(raccoon), raccoon.x, raccoon.y, raccoon.shoos], [true, 9.9, 1.9, 4]);
  assert.deepEqual(sharesIn(raccoon), { sit: 2 });
});

test('the label shows only when a click would shoo him', () => {
  const night = begin('sit');
  const { raccoon } = night;
  const labels = {};
  for (; raccoon.doing !== 'hidden'; stepRaccoon(raccoon, night.world, 0.01)) {
    labels[raccoon.doing] ??= wouldShoo(raccoon, playerAt(raccoon, 2));
  }
  assert.deepEqual(labels, {
    'squeezing out': false, following: true, sitting: true, leaving: false, 'looking back': false, 'squeezing in': false,
  });
});

test('on his way he cannot be shooed', () => {
  const twin = newCrash();
  const { raccoon, world } = newCrash();
  const seen = new Set();
  for (let i = 0; i < 700; i += 1) {
    if (i === 200) {
      strollToPerch(raccoon, places.perch);
      strollToPerch(twin.raccoon, places.perch);
    }
    seen.add(raccoon.doing);
    if (!isSeated(raccoon)) {
      const player = playerAt(raccoon, 2);
      assert.deepEqual([canShoo(raccoon, player), wouldShoo(raccoon, player)], [false, false], raccoon.doing);
    }
    // You stand right where he is, whatever he does.
    world.player = { x: raccoon.x, y: raccoon.y, heading: 0, tilt: 0 };
    assert.deepEqual(stepRaccoon(raccoon, world, 0.01), stepRaccoon(twin.raccoon, twin.world, 0.01));
    assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y], [twin.raccoon.doing, twin.raccoon.x, twin.raccoon.y]);
  }
  assert.equal(raccoon.shoos, 0);
  assert.deepEqual([...seen], ['squeezing out', 'going', 'sitting', 'strolling', 'hopping up', 'perched']);
});

test('he is solid only while he sits in the Slush', () => {
  const ordinary = begin('sit');
  runUntil(ordinary, isDoing('sitting'));
  assert.deepEqual([solidSpot(ordinary.raccoon), isSeated(ordinary.raccoon)], [null, false]);
  assert.deepEqual(sittingOn(ordinary.raccoon), { x: 6, y: 6.8 });
  const night = newCrash();
  const { raccoon } = night;
  assert.equal(solidSpot(raccoon), null);
  runUntil(night, isDoing('going'));
  assert.equal(solidSpot(raccoon), null);
  runUntil(night, isSeated);
  assert.deepEqual([solidSpot(raccoon), sittingOn(raccoon)], [{ x: 9.9, y: 1.9 }, { x: 9.9, y: 1.9 }]);
  strollToPerch(raccoon, places.perch);
  assert.deepEqual([solidSpot(raccoon), sittingOn(raccoon), isSeated(raccoon)], [null, null, false]);
  runUntil(night, isPerched);
  assert.deepEqual([solidSpot(raccoon), sittingOn(raccoon)], [null, null]);
});

// Where he is, and which way he faces, after this many metres of his route.
function alongRoute(from, points, metres) {
  let left = metres;
  let last = from;
  for (const point of points) {
    const length = pathLength(last, [point]);
    if (left <= length) {
      const heading = headingTo(last, point);
      return { x: last.x + Math.sin(heading) * left, y: last.y - Math.cos(heading) * left, heading };
    }
    left -= length;
    last = point;
  }
  return assert.fail(`his route is shorter than ${metres} metres`);
}

test('he strolls off leaving eight prints', () => {
  // From the second seat he turns a corner while his paws are still blue.
  for (const seat of [places.slushSeat, { x: 9.9, y: 2.5 }]) {
    const night = newCrash();
    const { raccoon, world } = night;
    comeOutBlue(raccoon, places.slushFoot, seat);
    runUntil(night, isSeated);
    strollToPerch(raccoon, places.perch);
    assert.equal(raccoon.doing, 'strolling');
    const points = [...raccoon.points];
    if (seat !== places.slushSeat) assert.ok(pathLength(seat, points.slice(0, 1)) < 2.1, 'no corner');
    // He trots 2.5 metres a second, so this is 1 metre.
    const events = stepRaccoon(raccoon, world, 0.4);
    near(pathLength(raccoon, raccoon.points), pathLength(seat, points) - 1);
    assert.equal(events.length, 3);
    events.push(...runUntil(night, isPerched), ...stepRaccoon(raccoon, world, 60));
    assert.equal(events.length, 8);
    events.forEach(({ id, kind, x, y }, i) => {
      assert.deepEqual([id, kind], [null, 'blue print']);
      const { heading, ...middle } = alongRoute(seat, points, 0.3 * (i + 1));
      const side = i % 2 === 0 ? -0.1 : 0.1;
      near(x, middle.x + Math.cos(heading) * side);
      near(y, middle.y + Math.sin(heading) * side);
    });
    assert.equal(raccoon.messes, 0);
  }
});

test('he ends on his cabinet', () => {
  const night = newStroll();
  const { raccoon, world } = night;
  runUntil(night, isDoing('hopping up'));
  assert.equal(raccoon.gap.machine.name, 'front right aisle machines');
  near(raccoon.x, 6.8);
  near(raccoon.y, 6.3);
  stepRaccoon(raccoon, world, 0.48);
  assert.deepEqual([raccoon.doing, raccoon.height, isPerched(raccoon)], ['hopping up', 0, false]);
  near(raccoon.x, 6.8);
  stepRaccoon(raccoon, world, 0.03);
  for (let i = 0; i <= 3600; i += 1) {
    assert.deepEqual([isPerched(raccoon), raccoon.doing, raccoon.isBlue], [true, 'perched', true]);
    assert.deepEqual([raccoon.x, raccoon.y, raccoon.height], [7.2, 6.3, 1.9]);
    assert.deepEqual(stepRaccoon(raccoon, world, 1), []);
  }
});

test('large and small steps give the same story', () => {
  // Each stretch ends in the middle of something, and one step can take it whole.
  const stretches = [[0.6, 'going'], [1.4, 'sitting'], [1.5, 'strolling'], [1.4, 'hopping up'], [2, 'perched']];
  const stories = [0.001, 1 / 60, 0.1, Infinity].map((seconds) => {
    const { raccoon, world } = newCrash();
    return stretches.map(([length, doing]) => {
      if (doing === 'strolling') strollToPerch(raccoon, places.perch);
      const steps = Math.max(Math.round(length / seconds), 1);
      const events = [];
      for (let i = 0; i < steps; i += 1) events.push(...stepRaccoon(raccoon, world, length / steps));
      assert.equal(raccoon.doing, doing);
      return { events, x: raccoon.x, y: raccoon.y, height: raccoon.height, heading: raccoon.heading };
    });
  });
  assert.equal(stories[0].flatMap(({ events }) => events).length, 8);
  for (const story of stories.slice(1)) {
    story.forEach(({ events, ...end }, i) => {
      const { events: firstEvents, ...first } = stories[0][i];
      for (const key of Object.keys(first)) near(end[key], first[key]);
      assert.equal(events.length, firstEvents.length);
      events.forEach((event, j) => {
        assert.deepEqual([event.id, event.kind], [firstEvents[j].id, firstEvents[j].kind]);
        near(event.x, firstEvents[j].x);
        near(event.y, firstEvents[j].y);
      });
    });
  }
});
