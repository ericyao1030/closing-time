import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { raccoonLook } from '../src/game/raccoon-look.js';
import { addMess, createFloor, messLeft } from '../src/rules/floor.js';
import { comeOutBlue, createRaccoon, sendHome, startVisit, stepRaccoon, strollToPerch } from '../src/rules/raccoon.js';
import { sillySpots } from '../src/rules/places.js';
import { createRoutes } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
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

function newNight() {
  const world = { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop: { x: 6, y: 6.8, on: true } };
  return { raccoon: createRaccoon(routes, { tricks, sillyPlaces }, always(0.4)), world };
}

function begin(visit) {
  const night = newNight();
  startVisit(night.raccoon, visit, night.world);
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

const sillyPlayers = {
  machine: { x: 3.2, y: 8, heading: Math.PI, tilt: 0 },
  corner: { x: 6, y: 4.8, heading: 0, tilt: 0 },
  door: { x: 6, y: 4.8, heading: 0, tilt: 0 },
};

function beginSilly(name) {
  const night = newNight();
  night.world.player = { ...sillyPlayers[name] };
  const silly = sillyPlaces.find((each) => each.name === name);
  const [place] = sillySpots(silly.place, night.world, routes)
    .filter(({ gap }) => !gap || gap.machine.name === 'front left aisle machines');
  startVisit(night.raccoon, { silly, place }, night.world);
  return night;
}

// Every look in these tests also checks that looking changed nothing.
function lookAt({ raccoon, world }) {
  const snapshot = () => JSON.stringify([
    { ...raccoon, routes: null }, world.player, [...world.floor.passes], [...world.floor.messIds],
  ]);
  const before = snapshot();
  const look = raccoonLook(raccoon, world.player, world.floor);
  assert.equal(snapshot(), before);
  return look;
}

test('hidden means not drawn', () => {
  const waiting = newNight();
  assert.equal(waiting.raccoon.doing, 'waiting');
  assert.deepEqual(lookAt(waiting), { raccoon: null, items: [] });
  const hidden = begin(pranks.sit);
  runUntil(hidden, 'hidden');
  assert.deepEqual(lookAt(hidden), { raccoon: null, items: [] });
});

test('he goes low and faces his way', () => {
  for (const [name, doing] of [['trot', 'going'], ['trot', 'crossing'], ['sit', 'following'], ['sit', 'leaving']]) {
    const night = begin(pranks[name]);
    runUntil(night, doing);
    stepRaccoon(night.raccoon, night.world, 0.1);
    const { x, y, heading } = night.raccoon;
    const { raccoon } = lookAt(night);
    assert.deepEqual(
      [raccoon.pose, raccoon.x, raccoon.y, raccoon.height, raccoon.heading], ['going', x, y, 0, heading], doing,
    );
  }
});

test('he stares at you', () => {
  const cases = [
    [begin(pranks.trot), 'staring'], [begin(pranks.spill), 'pushing'], [begin(pranks.sit), 'sitting'],
    [begin(pranks.sit), 'looking back'], [beginSilly('door'), 'silly'], [beginSilly('machine'), 'silly'],
  ];
  for (const [night, doing] of cases) {
    runUntil(night, doing);
    // You have moved since he arrived, and he turns his head after you.
    night.world.player = { x: 1, y: 8.5, heading: 0, tilt: 0 };
    const { x, y, height } = night.raccoon;
    const { raccoon } = lookAt(night);
    assert.deepEqual([raccoon.pose, raccoon.x, raccoon.y, raccoon.height], ['upright', x, y, height], doing);
    near(raccoon.heading, headingTo(night.raccoon, night.world.player));
  }
});

test('in the corner he faces the wall', () => {
  const night = beginSilly('corner');
  assert.equal(night.raccoon.doing, 'silly');
  assert.equal(typeof night.raccoon.place.heading, 'number');
  const { raccoon } = lookAt(night);
  assert.deepEqual([raccoon.pose, raccoon.heading], ['upright', night.raccoon.place.heading]);
});

// Looks at him at the start, halfway and the very end of squeezing. `deep` is
// how far in under the machine he should be each time.
function checkSqueeze(night, deep, facingOut) {
  const { raccoon, world } = night;
  const { x, y, outX, outY } = raccoon.gap;
  const turned = facingOut ? 1 : -1;
  [() => {}, () => stepRaccoon(raccoon, world, 0.25), () => stepRaccoon(raccoon, world, raccoon.timeLeft - 1e-10)]
    .forEach((pass, i) => {
      pass();
      const look = lookAt(night).raccoon;
      assert.deepEqual([look.pose, look.height], ['flat', 0]);
      near(look.x, x - outX * deep[i]);
      near(look.y, y - outY * deep[i]);
      near(Math.sin(look.heading), outX * turned);
      near(-Math.cos(look.heading), outY * turned);
    });
}

test('he slides out from under', () => {
  const night = begin(pranks.sit);
  assert.equal(night.raccoon.doing, 'squeezing out');
  checkSqueeze(night, [0.5, 0.25, 0], true);
});

test('he slides back under', () => {
  const night = begin(pranks.sit);
  runUntil(night, 'looking back');
  stepRaccoon(night.raccoon, night.world, night.raccoon.timeLeft);
  assert.equal(night.raccoon.doing, 'squeezing in');
  checkSqueeze(night, [0, 0.25, 0.5], false);
});

test('he hops down smoothly', () => {
  const night = beginSilly('machine');
  runUntil(night, 'hopping down');
  const { raccoon, world } = night;
  stepRaccoon(raccoon, world, raccoon.timeLeft - 0.25);
  const { x, y, height, heading, gap } = raccoon;
  assert.ok(height > 0 && Math.hypot(x - gap.x, y - gap.y) > 0.1);
  const look = lookAt(night).raccoon;
  near(look.x, (x + gap.x) / 2);
  near(look.y, (y + gap.y) / 2);
  near(look.height, height / 2);
  assert.deepEqual([look.pose, look.heading], ['going', heading]);
});

test('he carries his drink in front', () => {
  const night = begin(pranks.spill);
  runUntil(night, 'going');
  stepRaccoon(night.raccoon, night.world, 0.1);
  const { x, y, heading } = night.raccoon;
  const { items } = lookAt(night);
  assert.equal(items.length, 1);
  const [item] = items;
  assert.deepEqual([item.kind, item.height, item.tip, item.heading], ['drink', 0.2, 0, heading]);
  near(item.x, x + Math.sin(heading) * 0.3);
  near(item.y, y - Math.cos(heading) * 0.3);
});

test('the cup tips as he pushes', () => {
  const night = begin(pranks.spill);
  runUntil(night, 'staring');
  const { x, y, heading } = night.raccoon.cup;
  const standing = { kind: 'drink', x, y, height: 0, tip: 0, heading };
  assert.deepEqual(lookAt(night).items, [standing]);
  runUntil(night, 'pushing');
  stepRaccoon(night.raccoon, night.world, night.raccoon.timeLeft - 0.25);
  const [item] = lookAt(night).items;
  near(item.tip, 0.5);
  assert.deepEqual({ ...item, tip: 0 }, standing);
});

test('a fallen cup lies there until its mess is gone', () => {
  const night = begin(pranks.spill);
  const { raccoon, world } = night;
  // Its own floor, as this one gets spilt on and mopped.
  world.floor = createFloor(room);
  cleanAll(world.floor, room);
  for (const event of runUntil(night, 'leaving')) addMess(world.floor, event);
  runUntil(night, 'hidden');
  const [{ id, ...cup }] = raccoon.litter;
  assert.ok(messLeft(world.floor, id) > 0);
  assert.deepEqual(lookAt(night).items, [{ ...cup, height: 0, tip: 1 }]);
  cleanAll(world.floor, room);
  assert.equal(messLeft(world.floor, id), 0);
  assert.deepEqual(lookAt(night).items, []);
});

// Sent home and hidden, as he is when the Slush crashes.
function crash() {
  const night = newNight();
  sendHome(night.raccoon, night.world.player);
  comeOutBlue(night.raccoon, places.slushFoot, places.slushSeat);
  return night;
}

test('he turns blue in the Slush', () => {
  const before = begin(pranks.sit);
  runUntil(before, 'sitting');
  assert.equal(lookAt(before).raccoon.blue, false);
  const night = crash();
  assert.equal(lookAt(night).raccoon.blue, true);
  runUntil(night, 'sitting');
  assert.equal(lookAt(night).raccoon.blue, true);
  strollToPerch(night.raccoon, places.perch);
  assert.equal(lookAt(night).raccoon.blue, true);
  runUntil(night, 'perched');
  assert.equal(lookAt(night).raccoon.blue, true);
});

function strolling() {
  const night = crash();
  runUntil(night, 'sitting');
  strollToPerch(night.raccoon, places.perch);
  return night;
}

test('he strolls low, then stares from his cabinet', () => {
  const night = strolling();
  stepRaccoon(night.raccoon, night.world, 0.1);
  const { x, y, heading } = night.raccoon;
  const low = lookAt(night).raccoon;
  assert.deepEqual([low?.pose, low?.x, low?.y, low?.height, low?.heading], ['going', x, y, 0, heading]);
  runUntil(night, 'perched');
  night.world.player = { x: 1, y: 8.5, heading: 0, tilt: 0 };
  const up = lookAt(night).raccoon;
  assert.deepEqual([up?.pose, up?.x, up?.y, up?.height], ['upright', places.perch.x, places.perch.y, 1.9]);
  near(up.heading, headingTo(places.perch, night.world.player));
});

test('he hops up smoothly', () => {
  const night = strolling();
  runUntil(night, 'hopping up');
  const { raccoon, world } = night;
  stepRaccoon(raccoon, world, raccoon.timeLeft - 0.25);
  const { gap, heading } = raccoon;
  assert.ok(Math.hypot(places.perch.x - gap.x, places.perch.y - gap.y) > 0.1);
  const look = lookAt(night).raccoon;
  assert.deepEqual([look?.pose, look?.heading], ['going', heading]);
  near(look.x, (gap.x + places.perch.x) / 2);
  near(look.y, (gap.y + places.perch.y) / 2);
  near(look.height, places.perch.height / 2);
});

test('his eyes close as he is told', () => {
  const { raccoon, world } = strolling();
  assert.equal(raccoonLook(raccoon, world.player, world.floor).raccoon.eyes, 1);
  assert.equal(raccoonLook(raccoon, world.player, world.floor, 0.5).raccoon.eyes, 0.5);
});
