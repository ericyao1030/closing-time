import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { createFloor } from '../src/rules/floor.js';
import { sillySpots } from '../src/rules/places.js';
import { canShoo, createRaccoon, shooRaccoon, sittingOn, startVisit, stepRaccoon } from '../src/rules/raccoon.js';
import { canStand, createRoutes, pathLength } from '../src/rules/routes.js';
import { headingTo, nothingBetween } from '../src/rules/sight.js';
import { wayOut } from '../src/rules/ways.js';
import { always, cleanAll, near } from './raccoon-help.js';

const routes = createRoutes(room);
const floor = createFloor(room);
cleanAll(floor, room);

const [trot, spill, sit] = tricks;
const pranks = {
  trot: { trick: trot, place: { x: 4.5, y: 4.8, to: { x: 7.5, y: 4.8 } } },
  spill: { trick: spill, place: { x: 6, y: 4.4, cup: { x: 6, y: 4.8 } } },
  sit: { trick: sit, place: { x: 6, y: 6.8 } },
};
const prankSteps = {
  trot: ['going', 'staring', 'crossing'],
  spill: ['going', 'staring', 'pushing'],
  sit: ['following', 'sitting'],
};

function newWorld() {
  return { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop: { x: 6, y: 6.8, on: true } };
}

function newNight() {
  return { raccoon: createRaccoon(routes, { tricks, sillyPlaces }, always(0.4)), world: newWorld() };
}

function begin(visit) {
  const night = newNight();
  startVisit(night.raccoon, visit, night.world);
  return night;
}

const machineName = 'front left aisle machines';
const sillyPlayers = {
  machine: { x: 3.2, y: 8, heading: Math.PI, tilt: 0 },
  corner: { x: 6, y: 4.8, heading: 0, tilt: 0 },
  door: { x: 6, y: 4.8, heading: 0, tilt: 0 },
  behind: { x: 6, y: 4.8, heading: 0, tilt: 0 },
};

function beginSilly(name) {
  const night = newNight();
  night.world.player = { ...sillyPlayers[name] };
  const silly = sillyPlaces.find((each) => each.name === name);
  const [place] = sillySpots(silly.place, night.world, routes)
    .filter(({ gap }) => !gap || gap.machine.name === machineName);
  startVisit(night.raccoon, { silly, place }, night.world);
  return night;
}

function runUntil({ raccoon, world }, doing) {
  const events = [];
  for (let i = 0; raccoon.doing !== doing; i += 1) {
    assert.ok(i < 6000, `still ${raccoon.doing} after a minute, never ${doing}`);
    events.push(...stepRaccoon(raccoon, world, 0.01));
  }
  return events;
}

// Somewhere you can stand with him straight ahead and no machine between, apart from one he is on.
function playerAt(raccoon, metres) {
  const machines = room.machines.filter(({ name }) => !(raccoon.height > 0 && name === machineName));
  for (let turn = 0; turn < 72; turn += 1) {
    const angle = turn * Math.PI / 36;
    const spot = { x: raccoon.x + Math.sin(angle) * metres, y: raccoon.y + Math.cos(angle) * metres };
    if (canStand(routes, spot) && nothingBetween(spot, raccoon, machines)) {
      return { ...spot, heading: headingTo(spot, raccoon), tilt: 0 };
    }
  }
  return assert.fail(`nowhere to stand near ${raccoon.x}, ${raccoon.y}`);
}

function shoo({ raccoon, world }) {
  world.player = playerAt(raccoon, 2);
  assert.ok(canShoo(raccoon, world.player), `out of reach while ${raccoon.doing}`);
  shooRaccoon(raccoon, world.player);
}

const sharesIn = ({ memory }) => Object.fromEntries(memory.shares);

test('you can shoo him only when he is out', () => {
  const under = ['waiting', 'hidden', 'squeezing out', 'squeezing in'];
  const seen = new Set();
  const check = (raccoon) => {
    assert.equal(canShoo(raccoon, playerAt(raccoon, 2)), !under.includes(raccoon.doing), raccoon.doing);
    assert.equal(canShoo(raccoon, playerAt(raccoon, 2.6)), false, raccoon.doing);
    seen.add(raccoon.doing);
  };
  check(newNight().raccoon);
  const nights = [...Object.values(pranks).map(begin), ...Object.keys(sillyPlayers).map(beginSilly)];
  for (const { raccoon, world } of nights) {
    for (let i = 0; raccoon.doing !== 'hidden'; i += 1) {
      assert.ok(i < 600, `still ${raccoon.doing} after a minute`);
      check(raccoon);
      stepRaccoon(raccoon, world, 0.1);
    }
    check(raccoon);
  }
  assert.deepEqual([...seen].sort(), ['crossing', 'following', 'going', 'hidden', 'hopping down', 'leaving',
    'looking back', 'pushing', 'silly', 'sitting', 'squeezing in', 'squeezing out', 'staring', 'waiting']);
});

test('you can shoo him off a machine', () => {
  const { raccoon, world } = beginSilly('machine');
  assert.ok(raccoon.height > 0);
  assert.ok(canShoo(raccoon, playerAt(raccoon, 2)));
  const behindIt = { x: raccoon.x, y: 5.5, heading: Math.PI, tilt: 0 };
  assert.ok(canShoo(raccoon, behindIt));
  // Once he is down beside it, the same machine hides him.
  runUntil({ raccoon, world }, 'hopping down');
  assert.ok(canShoo(raccoon, behindIt));
  stepRaccoon(raccoon, world, raccoon.timeLeft);
  assert.deepEqual([raccoon.doing, raccoon.height], ['leaving', 0]);
  assert.equal(canShoo(raccoon, behindIt), false);
});

test('a shoo during the stare leaves no mess', () => {
  for (const visit of [pranks.trot, pranks.spill]) {
    const night = begin(visit);
    const { raccoon } = night;
    const events = runUntil(night, 'staring');
    assert.equal(raccoon.cup !== null, visit === pranks.spill);
    shoo(night);
    assert.equal(raccoon.doing, 'leaving');
    assert.deepEqual([raccoon.cup, raccoon.carrying], [null, null]);
    events.push(...runUntil(night, 'hidden'));
    assert.deepEqual([events, raccoon.litter], [[], []]);
  }
  // On his way in he still has the drink with him.
  const night = begin(pranks.spill);
  runUntil(night, 'going');
  assert.equal(night.raccoon.carrying, 'drink');
  shoo(night);
  assert.equal(night.raccoon.carrying, null);
});

test('a shoo before it tips leaves no mess', () => {
  const night = begin(pranks.spill);
  const { raccoon, world } = night;
  runUntil(night, 'pushing');
  const events = stepRaccoon(raccoon, world, raccoon.timeLeft - 0.1);
  assert.equal(raccoon.doing, 'pushing');
  shoo(night);
  events.push(...runUntil(night, 'hidden'));
  assert.deepEqual([events, raccoon.litter, raccoon.cup], [[], [], null]);
});

test('a shoo halfway keeps the prints so far', () => {
  const night = begin(pranks.trot);
  const { raccoon, world } = night;
  runUntil(night, 'crossing');
  const events = [];
  for (let i = 0; raccoon.x < 6.1; i += 1) {
    assert.ok(i < 200, 'he never gets halfway');
    events.push(...stepRaccoon(raccoon, world, 0.01));
  }
  assert.equal(events.length, 5);
  shoo(night);
  assert.deepEqual(runUntil(night, 'hidden'), []);
});

test('a shoo frees the floor', () => {
  const night = begin(pranks.sit);
  runUntil(night, 'sitting');
  assert.deepEqual(sittingOn(night.raccoon), { x: 6, y: 6.8 });
  shoo(night);
  assert.equal(sittingOn(night.raccoon), null);
});

test('he runs', () => {
  const night = beginSilly('door');
  const { raccoon, world } = night;
  const start = { x: raccoon.x, y: raccoon.y };
  shoo(night);
  const { gap, points } = wayOut(start, world.player, routes);
  const whole = pathLength(start, points);
  assert.ok(whole > 1.8, `only ${whole} metres to go`);
  assert.equal(raccoon.gap, gap);
  stepRaccoon(raccoon, world, 0.5);
  assert.equal(raccoon.doing, 'leaving');
  near(whole - pathLength(raccoon, raccoon.points), 1.75);
});

test('he looks back longer each time', () => {
  const night = newNight();
  const { raccoon, world } = night;
  for (const seconds of [1, 1.5, 2, 2.5, 3, 3, 3]) {
    startVisit(raccoon, pranks.sit, world);
    runUntil(night, 'sitting');
    shoo(night);
    runUntil(night, 'looking back');
    assert.ok(raccoon.timeLeft > seconds - 0.011 && raccoon.timeLeft <= seconds, `${raccoon.timeLeft} of ${seconds}`);
    runUntil(night, 'hidden');
    world.player = newWorld().player;
  }
});

test('leaving by himself he looks back for a second', () => {
  const night = newNight();
  const { raccoon, world } = night;
  for (let shoos = 0; shoos < 4; shoos += 1) {
    startVisit(raccoon, pranks.sit, world);
    runUntil(night, 'sitting');
    shoo(night);
    runUntil(night, 'hidden');
  }
  assert.equal(raccoon.shoos, 4);
  world.player = newWorld().player;
  startVisit(raccoon, pranks.sit, world);
  runUntil(night, 'looking back');
  assert.ok(raccoon.timeLeft > 0.989 && raccoon.timeLeft <= 1, `${raccoon.timeLeft} seconds`);
});

test('each prank remembers its own shoos', () => {
  for (const [name, steps] of Object.entries(prankSteps)) {
    for (const doing of steps) {
      const night = begin(pranks[name]);
      runUntil(night, doing);
      shoo(night);
      assert.deepEqual(sharesIn(night.raccoon), { [name]: 2 }, `${name}, ${doing}`);
    }
  }
  const night = newNight();
  for (const name of ['trot', 'spill', 'trot']) {
    night.world.player = newWorld().player;
    startVisit(night.raccoon, pranks[name], night.world);
    runUntil(night, 'staring');
    shoo(night);
    runUntil(night, 'hidden');
  }
  assert.deepEqual(sharesIn(night.raccoon), { trot: 3, spill: 2 });
});

test('silly places add no grudge', () => {
  for (const name of Object.keys(sillyPlayers)) {
    const night = beginSilly(name);
    const { raccoon, world } = night;
    shoo(night);
    assert.deepEqual([sharesIn(raccoon), raccoon.shoos], [{}, 1], name);
    // Nor do they add to the prank he did before.
    world.player = newWorld().player;
    startVisit(raccoon, pranks.sit, world);
    runUntil(night, 'sitting');
    const place = { x: 6, y: 8.6, height: 0 };
    startVisit(raccoon, { silly: sillyPlaces[2], place }, world);
    shoo(night);
    assert.deepEqual([sharesIn(raccoon), raccoon.shoos], [{}, 2], name);
  }
});

test('excited clicks do nothing more', () => {
  const clicked = begin(pranks.sit);
  const once = begin(pranks.sit);
  for (const night of [clicked, once]) {
    runUntil(night, 'sitting');
    shoo(night);
  }
  const clickAgain = (doing) => {
    for (const { raccoon, world } of [clicked, once]) stepRaccoon(raccoon, world, 0.1);
    assert.equal(clicked.raccoon.doing, doing);
    shoo(clicked);
    assert.ok(canShoo(clicked.raccoon, clicked.world.player));
    // Everything but his chance function, which is never the same one twice.
    assert.deepEqual({ ...clicked.raccoon, chance: null }, { ...once.raccoon, chance: null });
  };
  clickAgain('leaving');
  clickAgain('leaving');
  runUntil(clicked, 'looking back');
  runUntil(once, 'looking back');
  clickAgain('looking back');
  assert.deepEqual([sharesIn(clicked.raccoon), clicked.raccoon.shoos], [{ sit: 2 }, 1]);
});

test('a shoo makes a strolling raccoon run', () => {
  const night = begin(pranks.sit);
  const { raccoon, world } = night;
  runUntil(night, 'leaving');
  const { gap } = raccoon;
  const before = pathLength(raccoon, raccoon.points);
  stepRaccoon(raccoon, world, 0.1);
  const middle = pathLength(raccoon, raccoon.points);
  near(before - middle, 0.25);
  shoo(night);
  stepRaccoon(raccoon, world, 0.1);
  near(middle - pathLength(raccoon, raccoon.points), 0.35);
  assert.equal(raccoon.gap, gap);
  assert.deepEqual([sharesIn(raccoon), raccoon.shoos], [{}, 0]);
  runUntil(night, 'looking back');
  assert.ok(raccoon.timeLeft > 0.989 && raccoon.timeLeft <= 1, `${raccoon.timeLeft} seconds`);
  // Next time he strolls again.
  runUntil(night, 'hidden');
  world.player = newWorld().player;
  startVisit(raccoon, pranks.sit, world);
  runUntil(night, 'leaving');
  const again = pathLength(raccoon, raccoon.points);
  stepRaccoon(raccoon, world, 0.1);
  near(again - pathLength(raccoon, raccoon.points), 0.25);
});

test('shooed off a machine he hops down first', () => {
  const night = beginSilly('machine');
  const { raccoon, world } = night;
  const { gap, x, y, height } = raccoon;
  shoo(night);
  assert.equal(raccoon.doing, 'hopping down');
  assert.deepEqual([raccoon.x, raccoon.y, raccoon.height], [x, y, height]);
  near(raccoon.timeLeft, 0.5);
  shoo(night);
  near(raccoon.timeLeft, 0.5);
  stepRaccoon(raccoon, world, 0.49);
  assert.deepEqual([raccoon.doing, raccoon.height], ['hopping down', height]);
  stepRaccoon(raccoon, world, raccoon.timeLeft);
  assert.deepEqual([raccoon.doing, raccoon.x, raccoon.y, raccoon.height], ['leaving', gap.x, gap.y, 0]);
  assert.equal(raccoon.isRunning, true);
  runUntil(night, 'hidden');
  assert.equal(raccoon.shoos, 1);
});

test('walking into him shoos him', () => {
  for (const [name, doing] of [['trot', 'going'], ['spill', 'staring'], ['sit', 'sitting']]) {
    // A twin shows where he will be after the next step.
    const twin = begin(pranks[name]);
    runUntil(twin, doing);
    stepRaccoon(twin.raccoon, twin.world, 0.01);
    for (const [away, isShooed] of [[0.51, false], [0.49, true]]) {
      const night = begin(pranks[name]);
      const { raccoon, world } = night;
      runUntil(night, doing);
      const { x, y, heading } = twin.raccoon;
      world.player = { x: x + Math.sin(heading) * away, y: y - Math.cos(heading) * away, heading, tilt: 0 };
      stepRaccoon(raccoon, world, 0.01);
      assert.equal(raccoon.doing, isShooed ? 'leaving' : doing, `${name}, ${away}`);
      assert.deepEqual([sharesIn(raccoon), raccoon.shoos], isShooed ? [{ [name]: 2 }, 1] : [{}, 0]);
    }
  }
  // Until he is out from under the machine there is nobody to walk into.
  const { raccoon, world } = begin(pranks.trot);
  world.player = { ...world.player, x: raccoon.x, y: raccoon.y };
  stepRaccoon(raccoon, world, 0.1);
  assert.deepEqual([raccoon.doing, raccoon.shoos], ['squeezing out', 0]);
});

test('you cannot walk into him on a machine', () => {
  const night = beginSilly('machine');
  const { raccoon, world } = night;
  const beside = { x: raccoon.x, y: raccoon.y + 0.3, heading: Math.PI, tilt: 0 };
  world.player = beside;
  stepRaccoon(raccoon, world, 0.1);
  assert.deepEqual([raccoon.doing, raccoon.shoos, raccoon.isRunning], ['silly', 0, false]);
  runUntil(night, 'hopping down');
  stepRaccoon(raccoon, world, 0.1);
  assert.deepEqual([raccoon.doing, raccoon.shoos, raccoon.isRunning], ['hopping down', 0, false]);
});

test('he passes through you when leaving', () => {
  const night = begin(pranks.sit);
  const twin = begin(pranks.sit);
  const { raccoon, world } = night;
  runUntil(night, 'leaving');
  runUntil(twin, 'leaving');
  const [next] = raccoon.points;
  world.player = { x: (raccoon.x + next.x) / 2, y: (raccoon.y + next.y) / 2, heading: 0, tilt: 0 };
  for (let i = 0; raccoon.doing !== 'hidden'; i += 1) {
    assert.ok(i < 1000, `still ${raccoon.doing}`);
    if (raccoon.doing === 'looking back') Object.assign(world.player, { x: raccoon.x, y: raccoon.y });
    stepRaccoon(raccoon, world, 0.01);
    stepRaccoon(twin.raccoon, twin.world, 0.01);
    assert.deepEqual([raccoon.x, raccoon.y, raccoon.doing], [twin.raccoon.x, twin.raccoon.y, twin.raccoon.doing]);
    assert.deepEqual([sharesIn(raccoon), raccoon.shoos, raccoon.isRunning], [{}, 0, false]);
  }
});

test('the next visit starts clean', () => {
  // The visit number differs between nights, and the hiding time is by chance.
  const play = (night, visit) => {
    night.world.player = newWorld().player;
    startVisit(night.raccoon, visit, night.world);
    const looks = [];
    for (let i = 0; night.raccoon.doing !== 'hidden'; i += 1) {
      assert.ok(i < 1200, `still ${night.raccoon.doing}`);
      const events = stepRaccoon(night.raccoon, night.world, 0.05).map(({ kind, x, y }) => ({ kind, x, y }));
      const { x, y, height, heading, doing, timeLeft, carrying, cup } = night.raccoon;
      looks.push({ events, x, y, height, heading, doing, timeLeft, carrying, cup });
    }
    return looks;
  };
  for (const [name, steps] of Object.entries(prankSteps)) {
    for (const doing of steps) {
      for (const visit of Object.values(pranks)) {
        const night = begin(pranks[name]);
        runUntil(night, doing);
        stepRaccoon(night.raccoon, night.world, 0.23);
        shoo(night);
        runUntil(night, 'hidden');
        assert.deepEqual(play(night, visit), play(newNight(), visit), `${name}, ${doing}`);
      }
    }
  }
});

test('a slow frame changes nothing after a shoo', () => {
  const ends = [0.001, 0.1, 5].map((seconds) => {
    const night = begin(pranks.trot);
    const { raccoon, world } = night;
    runUntil(night, 'crossing');
    stepRaccoon(raccoon, world, 0.7);
    shoo(night);
    const events = [];
    for (let i = 0; i < Math.round(5 / seconds); i += 1) events.push(...stepRaccoon(raccoon, world, seconds));
    assert.deepEqual(events, []);
    return raccoon;
  });
  for (const { x, y, doing, timeLeft } of ends.slice(1)) {
    assert.equal(doing, ends[0].doing);
    near(x, ends[0].x);
    near(y, ends[0].y);
    near(timeLeft, ends[0].timeLeft);
  }
});
