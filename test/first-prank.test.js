// His first prank is planned: he waits for a streak, and then for you to see him.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { raccoonLook } from '../src/game/raccoon-look.js';
import { addMess, createFloor, messCount, mopFloor } from '../src/rules/floor.js';
import {
  canShoo, createRaccoon, shooRaccoon, sittingOn, startVisit, stepRaccoon,
} from '../src/rules/raccoon.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { headingTo, nothingBetween } from '../src/rules/sight.js';
import { cleanAll, near, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);
const right = Math.PI / 2;

// You stand in the middle aisle, facing along it, with a whole clean floor to trot on.
function newNight(seed = 2) {
  const floor = createFloor(room);
  cleanAll(floor, room);
  const raccoon = createRaccoon(routes, { tricks, sillyPlaces }, numbersFrom(seed));
  return {
    raccoon, world: { player: { x: 4, y: 4.8, heading: right, tilt: 0 }, floor, mop: { x: 5.4, y: 4.8, on: false } },
  };
}

// Whole numbers of small steps, as sums of 0.01 are not exact.
function pass({ raccoon, world }, seconds) {
  const events = [];
  for (let i = 0; i < Math.round(seconds * 100); i += 1) events.push(...stepRaccoon(raccoon, world, 0.01));
  return events;
}

test('he waits for 120 squares', () => {
  const night = newNight();
  const { raccoon, world } = night;
  // The floor is clean already, so only the count is holding him back.
  world.floor.cleanings = 119;
  pass(night, 60);
  assert.equal(raccoon.doing, 'waiting');
  world.floor.cleanings = 120;
  pass(night, 0.01);
  assert.deepEqual([raccoon.doing, raccoon.trick.name], ['squeezing out', 'trot']);
});

// The only clean floor is ahead of you, to the right, until you turn round.
function newStreakNight() {
  const night = newNight();
  night.world.floor = createFloor(room);
  for (let sweep = 0; sweep < 3; sweep += 1) {
    for (let x = 6.5; x < 12; x += 0.3) {
      for (let y = 4; y < 5.8; y += 0.3) mopFloor(night.world.floor, { x, y, on: true });
    }
  }
  return night;
}

test('he waits until the streak is in view', () => {
  const night = newStreakNight();
  const { raccoon, world } = night;
  world.player.heading = -right;
  assert.ok(world.floor.cleanings >= 120);
  pass(night, 30);
  assert.equal(raccoon.doing, 'waiting');
  world.player.heading = right;
  pass(night, 1.01);
  assert.ok(['squeezing out', 'going'].includes(raccoon.doing), raccoon.doing);
  assert.equal(raccoon.trick.name, 'trot');
  assert.ok(raccoon.place.x > 5 && raccoon.place.to.x > 5);
});

function runUntil({ raccoon, world }, doing, limit = 60) {
  const events = [];
  for (let i = 0; raccoon.doing !== doing; i += 1) {
    assert.ok(i * 0.01 < limit, `still ${raccoon.doing} after ${limit} seconds, never ${doing}`);
    events.push(...stepRaccoon(raccoon, world, 0.01));
  }
  return events;
}

// A new night, up to the moment he starts to stare. You stand still, so he is not bumped into.
function newStare() {
  const night = newNight();
  runUntil(night, 'staring');
  // Otherwise looking his way would not be seeing him.
  assert.ok(nothingBetween(night.world.player, night.raccoon, room.machines));
  return night;
}

function look({ raccoon, world }, isTowards) {
  world.player.heading = headingTo(world.player, raccoon) + (isTowards ? 0 : Math.PI);
}

// Somewhere you can stand with him straight ahead and no machine between.
function standInView({ raccoon, world }, metres) {
  for (let turn = 0; turn < 72; turn += 1) {
    const angle = turn * Math.PI / 36;
    const spot = { x: raccoon.x + Math.sin(angle) * metres, y: raccoon.y + Math.cos(angle) * metres };
    if (canStand(routes, spot) && nothingBetween(spot, raccoon, room.machines)) {
      Object.assign(world.player, { ...spot, heading: headingTo(spot, raccoon) });
      return;
    }
  }
  assert.fail(`nowhere to stand near ${raccoon.x}, ${raccoon.y}`);
}

test('he stares until you have seen him', () => {
  const night = newStare();
  const { raccoon } = night;
  look(night, false);
  assert.deepEqual(pass(night, 6), []);
  assert.equal(raccoon.doing, 'staring');
  look(night, true);
  pass(night, 0.98);
  assert.equal(raccoon.doing, 'staring');
  // He checks the view 50 times a second, so he may be that much late.
  pass(night, 0.05);
  assert.equal(raccoon.doing, 'crossing');
});

test('looks at him add up', () => {
  const night = newStare();
  const { raccoon } = night;
  for (let i = 0; i < 4; i += 1) {
    look(night, true);
    pass(night, 0.2);
    look(night, false);
    pass(night, 1);
  }
  assert.equal(raccoon.doing, 'staring');
  look(night, true);
  pass(night, 0.3);
  assert.equal(raccoon.doing, 'crossing');
});

test('he always stares for two seconds', () => {
  const night = newStare();
  const { raccoon } = night;
  look(night, true);
  pass(night, 1.98);
  assert.equal(raccoon.doing, 'staring');
  pass(night, 0.03);
  assert.equal(raccoon.doing, 'crossing');
});

test('unseen, he gives up and tries again', () => {
  const night = newStare();
  const { raccoon, world } = night;
  look(night, false);
  assert.deepEqual(pass(night, 14.98), []);
  assert.equal(raccoon.doing, 'staring');
  assert.deepEqual(pass(night, 0.03), []);
  assert.equal(raccoon.doing, 'leaving');
  const first = raccoon.place;
  assert.deepEqual(runUntil(night, 'squeezing in'), []);
  // The whole floor is clean, so he finds a place at his first look, with no time under there.
  stepRaccoon(raccoon, world, raccoon.timeLeft + 0.01);
  assert.deepEqual([raccoon.doing, raccoon.trick.name], ['squeezing out', 'trot']);
  assert.notEqual(raccoon.place, first);
  // With nothing in view he stays under, still looking every second.
  runUntil(night, 'staring');
  look(night, false);
  runUntil(night, 'squeezing in');
  const cleaned = world.floor;
  world.floor = createFloor(room);
  runUntil(night, 'hidden');
  pass(night, 5);
  assert.equal(raccoon.doing, 'hidden');
  world.floor = cleaned;
  pass(night, 1.01);
  assert.notEqual(raccoon.doing, 'hidden');
  // Each try needs its own second of being seen.
  runUntil(night, 'staring');
  standInView(night, 2);
  assert.ok(runUntil(night, 'leaving').length > 5);
});

// Nothing is mopped and the mop is off, so only the backup can bring him out.
function newIdleNight(seed) {
  const night = newNight(seed);
  night.world.floor = createFloor(room);
  return night;
}

test('at 90 seconds he sits by your mop', () => {
  const night = newIdleNight();
  const { raccoon, world } = night;
  pass(night, 89.9);
  assert.equal(raccoon.doing, 'waiting');
  pass(night, 0.11);
  assert.deepEqual([raccoon.doing, raccoon.trick.name], ['squeezing out', 'sit']);
  assert.deepEqual(runUntil(night, 'sitting', 10), []);
  const { x, y } = sittingOn(raccoon);
  assert.ok(Math.hypot(x - world.mop.x, y - world.mop.y) < 1e-9);
  // One backup is enough: then he hides as after any prank.
  runUntil(night, 'hidden');
  assert.ok(raccoon.timeLeft > 7.9);
});

// Up to a hundredth of a second before the backup, with him this far into a trot you are not watching.
// The streak appears just in time for that.
function playToBackup(doing) {
  const trial = newNight();
  runUntil(trial, 'staring');
  look(trial, false);
  const { heading } = trial.world.player;
  const play = (night) => {
    let steps = 0;
    for (; night.raccoon.doing !== doing; steps += 1) {
      assert.ok(steps < 6000, `never ${doing}`);
      stepRaccoon(night.raccoon, night.world, 0.01);
      if (night.raccoon.doing === 'staring') night.world.player.heading = heading;
    }
    return steps;
  };
  // A little way into it, so that he is not just starting.
  const steps = play(newNight()) + 15;
  const night = newIdleNight();
  pass(night, 89.99 - steps * 0.01);
  assert.equal(night.raccoon.doing, 'waiting');
  night.world.floor = newNight().world.floor;
  play(night);
  pass(night, 0.15);
  assert.equal(night.raccoon.doing, doing);
  return night;
}

test('he comes straight from wherever he is', () => {
  for (const doing of ['squeezing out', 'going', 'staring', 'leaving', 'looking back', 'squeezing in']) {
    const night = playToBackup(doing);
    const { raccoon, world } = night;
    const { x, y, gap, trick } = raccoon;
    const { raccoon: before } = raccoonLook(raccoon, world.player, world.floor);
    assert.equal(trick.name, 'trot');
    stepRaccoon(raccoon, world, 0.011);
    const isSqueezing = doing.startsWith('squeezing');
    assert.deepEqual([raccoon.trick.name, raccoon.doing], ['sit', isSqueezing ? 'squeezing out' : 'following'], doing);
    assert.ok(Math.hypot(raccoon.x - x, raccoon.y - y) <= 2.5 * 0.011 + 1e-9, `${doing}: he jumped`);
    if (isSqueezing) assert.equal(raccoon.gap, gap);
    const { raccoon: after } = raccoonLook(raccoon, world.player, world.floor);
    assert.ok(Math.hypot(after.x - before.x, after.y - before.y) < 0.03, `${doing}: he seems to jump`);
    runUntil(night, 'sitting', 10);
    assert.ok(Math.hypot(raccoon.x - world.mop.x, raccoon.y - world.mop.y) < 1e-9, doing);
  }
});

test('someone he has shown himself to gets no backup', () => {
  const trial = newNight();
  let steps = 0;
  for (; trial.raccoon.doing !== 'staring'; steps += 1) stepRaccoon(trial.raccoon, trial.world, 0.01);
  const night = newIdleNight();
  const { raccoon, world } = night;
  // He starts to stare at 87.9 seconds, so you have seen enough of him by 89.
  pass(night, 87.9 - steps * 0.01);
  world.floor = newNight().world.floor;
  runUntil(night, 'staring');
  look(night, true);
  const events = pass(night, 1.05);
  assert.equal(raccoon.doing, 'staring');
  events.push(...runUntil(night, 'leaving'));
  assert.equal(raccoon.trick.name, 'trot');
  assert.ok(events.length > 5);
});

test('with the mop too close he keeps trying', () => {
  const night = newIdleNight();
  const { raccoon, world } = night;
  world.mop.x = 4.5;
  pass(night, 95);
  assert.equal(raccoon.doing, 'waiting');
  world.mop.x = 5.4;
  pass(night, 1.01);
  assert.equal(raccoon.trick.name, 'sit');
  assert.ok(['squeezing out', 'following'].includes(raccoon.doing), raccoon.doing);
});

test('late, he would still rather trot', () => {
  const night = newIdleNight();
  const { raccoon, world } = night;
  world.mop.x = 4.5;
  pass(night, 95);
  // Now both pranks fit at the same moment.
  world.mop.x = 5.4;
  world.floor = newNight().world.floor;
  runUntil(night, 'staring', 10);
  assert.equal(raccoon.trick.name, 'trot');
  // Unseen once more, he goes home and then sits, as only that fits by then.
  look(night, false);
  pass(night, 14.9);
  assert.equal(raccoon.doing, 'staring');
  world.floor = createFloor(room);
  runUntil(night, 'sitting');
});

test('after a late trot nobody saw, he sits first', () => {
  const night = newIdleNight();
  const { raccoon, world } = night;
  world.mop.x = 4.5;
  pass(night, 90.5);
  world.mop.x = 5.4;
  world.floor = newNight().world.floor;
  runUntil(night, 'staring', 10);
  assert.equal(raccoon.trick.name, 'trot');
  look(night, false);
  runUntil(night, 'leaving', 16);
  // Back in view, the streak would tempt him again, but there is no time to miss another trot.
  world.player.heading = right;
  runUntil(night, 'squeezing in');
  stepRaccoon(raccoon, world, raccoon.timeLeft + 0.01);
  assert.deepEqual([raccoon.doing, raccoon.trick.name], ['squeezing out', 'sit']);
  runUntil(night, 'sitting', 10);
});

test('out unseen with the mop too close, he sits as soon as he can', () => {
  const night = playToBackup('staring');
  const { raccoon, world } = night;
  const { x, y } = raccoon;
  world.mop.x = 4.5;
  pass(night, 5);
  assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y], ['staring', x, y]);
  world.mop.x = 5.4;
  pass(night, 1.01);
  assert.equal(raccoon.doing, 'following');
});

const sharesIn = ({ memory }) => Object.fromEntries(memory.shares);

test('a shoo ends the first prank for good', () => {
  const starts = [
    ['trot', 'going', newNight], ['trot', 'staring', newNight], ['trot', 'crossing', newNight],
    ['sit', 'following', newIdleNight], ['sit', 'sitting', newIdleNight],
  ];
  for (const [name, doing, start] of starts) {
    for (const isWalkedInto of [false, true]) {
      const night = start();
      const { raccoon, world } = night;
      const what = `${name}, ${doing}, ${isWalkedInto ? 'walked into' : 'shooed'}`;
      if (doing === 'crossing') {
        runUntil(night, 'staring');
        look(night, true);
      }
      runUntil(night, doing, 120);
      if (isWalkedInto) {
        Object.assign(world.player, { x: raccoon.x, y: raccoon.y });
        stepRaccoon(raccoon, world, 0.01);
      } else {
        standInView(night, 2);
        assert.ok(canShoo(raccoon, world.player), what);
        shooRaccoon(raccoon, world.player);
      }
      assert.deepEqual([raccoon.doing, sharesIn(raccoon), raccoon.shoos], ['leaving', { [name]: 2 }, 1], what);
      runUntil(night, 'hidden');
      assert.ok(raccoon.timeLeft > 7.98 && raccoon.timeLeft <= 15, `${what}: hidden for ${raccoon.timeLeft}`);
      // With the mop off he never chooses to sit, so only the backup would make him.
      world.floor = createFloor(room);
      for (let i = 0; i < 1000; i += 1) {
        stepRaccoon(raccoon, world, 0.1);
        assert.ok(!['following', 'sitting'].includes(raccoon.doing), `${what}: the backup came`);
      }
    }
  }
});

test('a click while he gives up is not a shoo', () => {
  const night = newStare();
  const { raccoon, world } = night;
  look(night, false);
  runUntil(night, 'leaving');
  shooRaccoon(raccoon, world.player);
  assert.deepEqual([sharesIn(raccoon), raccoon.shoos], [{}, 0]);
  runUntil(night, 'squeezing in');
  stepRaccoon(raccoon, world, raccoon.timeLeft + 0.01);
  assert.deepEqual([raccoon.doing, raccoon.trick.name, raccoon.isRunning], ['squeezing out', 'trot', false]);
});

test('his next prank is a different one', () => {
  for (const [name, start] of [['trot', newNight], ['sit', newIdleNight]]) {
    for (let seed = 1; seed <= 20; seed += 1) {
      const night = start(seed);
      const { raccoon, world } = night;
      runUntil(night, name === 'trot' ? 'staring' : 'sitting', 120);
      standInView(night, 2);
      runUntil(night, 'hidden');
      assert.equal(raccoon.trick.name, name);
      // Everything fits now.
      Object.assign(world, { floor: newNight().world.floor, player: newNight().world.player });
      world.mop.on = true;
      const { place } = raccoon;
      for (let i = 0; raccoon.place === place || !raccoon.trick; i += 1) {
        assert.ok(i < 1200, 'no next prank');
        stepRaccoon(raccoon, world, 0.1);
      }
      assert.notEqual(raccoon.trick.name, name, `seed ${seed}`);
    }
  }
});

test('a click as he leaves does not make him run after the backup', () => {
  const night = playToBackup('leaving');
  const { raccoon, world } = night;
  shooRaccoon(raccoon, world.player);
  assert.equal(raccoon.isRunning, true);
  runUntil(night, 'sitting', 10);
  runUntil(night, 'leaving');
  assert.equal(raccoon.isRunning, false);
});

test('without the plan he tries every second until a prank fits', () => {
  const night = newIdleNight();
  const { raccoon, world } = night;
  startVisit(raccoon, { trick: tricks.find(({ name }) => name === 'sit'), place: { x: 5.4, y: 4.8 } }, world);
  runUntil(night, 'hidden');
  // Longer than he ever hides, but nothing is clean and the mop is off.
  pass(night, 20);
  assert.equal(raccoon.doing, 'hidden');
  world.mop.on = true;
  pass(night, 1.01);
  // He may have had time to get out already.
  assert.ok(['squeezing out', 'following'].includes(raccoon.doing), raccoon.doing);
});

test('with five messes he does not trot', () => {
  const night = newNight();
  const { raccoon, world } = night;
  [0.5, 3, 6, 9, 11.5].forEach((x, i) => addMess(world.floor, { id: 100 + i, kind: 'drink', x, y: 8.5 }));
  assert.equal(messCount(world.floor), 5);
  pass(night, 89.9);
  assert.equal(raccoon.doing, 'waiting');
  pass(night, 0.11);
  assert.deepEqual([raccoon.doing, raccoon.trick.name], ['squeezing out', 'sit']);
});

// The same names and the same numbers, give or take rounding.
function sameWithin(actual, expected) {
  if (typeof expected === 'number') return near(actual, expected);
  if (expected === null || typeof expected !== 'object') return assert.equal(actual, expected);
  assert.deepEqual(Object.keys(actual), Object.keys(expected));
  for (const key of Object.keys(expected)) sameWithin(actual[key], expected[key]);
}

test('large and small steps give the same first prank', () => {
  const tooClose = () => {
    const night = newIdleNight();
    night.world.mop.x = 4.5;
    return night;
  };
  // From here, on this night, every spot he stares from is behind a machine.
  const unseen = () => {
    const night = newNight(41);
    Object.assign(night.world, {
      player: { x: 6, y: 2.2, heading: Math.PI, tilt: 0 }, mop: { x: 6, y: 3.6, on: false },
    });
    return night;
  };
  for (const [name, start] of [
    ['seen', () => newNight(2)], ['unseen', unseen], ['backup', newIdleNight], ['too close', tooClose],
  ]) {
    const ends = [0.001, 1 / 60, 0.1, 120].map((seconds) => {
      const { raccoon, world } = start();
      const events = [];
      const pranks = new Set();
      for (let i = 0; i < Math.round(120 / seconds); i += 1) {
        events.push(...stepRaccoon(raccoon, world, seconds));
        if (raccoon.trick) pranks.add(raccoon.trick.name);
      }
      // An odd moment, as rounding decides which side of a whole second he is on.
      stepRaccoon(raccoon, world, 0.05);
      const { x, y, heading, doing, timeLeft, place, gap } = raccoon;
      return { pranks, end: { events, x, y, heading, doing, timeLeft, place, gap } };
    });
    const [{ pranks, end }] = ends;
    if (name === 'seen') assert.ok(end.events.length > 5);
    if (name === 'unseen') assert.deepEqual([...pranks].slice(0, 2), ['trot', 'sit']);
    if (name === 'backup') assert.deepEqual([...pranks], ['sit']);
    if (name === 'too close') assert.deepEqual([...pranks], []);
    for (const other of ends.slice(1)) sameWithin(other.end, end);
  }
});
