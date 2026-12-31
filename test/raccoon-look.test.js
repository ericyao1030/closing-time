import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { raccoonLook } from '../src/game/raccoon-look.js';
import { addMess, createFloor, messLeft } from '../src/rules/floor.js';
import {
  comeOutBlue, createRaccoon, sendHome, shooRaccoon, startVisit, stepRaccoon, strollToPerch,
} from '../src/rules/raccoon.js';
import { sillySpots } from '../src/rules/places.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { headingTo, turnTowards } from '../src/rules/sight.js';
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

const radians = (degrees) => degrees * Math.PI / 180;

function newNight(chance = always(0.4)) {
  const world = { player: { x: 6, y: 8.2, heading: 0, tilt: 0 }, floor, mop: { x: 6, y: 6.8, on: true } };
  return { raccoon: createRaccoon(routes, { tricks, sillyPlaces }, chance), world };
}

function begin(visit, chance) {
  const night = newNight(chance);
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
function lookAt({ raccoon, world }, eyes, story) {
  const snapshot = () => JSON.stringify([
    { ...raccoon, routes: null }, world.player, [...world.floor.passes], [...world.floor.messIds], story,
  ]);
  const before = snapshot();
  const look = raccoonLook(raccoon, world.player, world.floor, eyes, story);
  assert.equal(snapshot(), before);
  return look;
}

function yourEyes({ world: { player: { x, y } } }) {
  return { x, y, height: 1.6 };
}

// How far round from this heading you are, plus to his right.
function turnToYou({ raccoon: { x, y }, world: { player } }, heading) {
  return turnTowards({ x, y, heading }, player);
}

// Puts you this far from him, in this direction.
function standRound({ raccoon, world }, heading, metres) {
  const x = raccoon.x + Math.sin(heading) * metres;
  const y = raccoon.y - Math.cos(heading) * metres;
  Object.assign(world.player, { x, y, heading: heading + Math.PI });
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
    [begin(pranks.trot), 'staring'], [begin(pranks.sit), 'looking back'],
    [beginSilly('door'), 'silly'], [beginSilly('machine'), 'silly'],
  ];
  for (const [night, doing] of cases) {
    runUntil(night, doing);
    // You have moved since he arrived, and he turns his head after you.
    night.world.player = { x: 1, y: 8.5, heading: 0, tilt: 0 };
    const { x, y, height } = night.raccoon;
    const { raccoon } = lookAt(night);
    assert.deepEqual([raccoon.pose, raccoon.x, raccoon.y, raccoon.height], ['upright', x, y, height], doing);
    assert.deepEqual([raccoon.looking, raccoon.eyesOn, raccoon.headTo], ['you', yourEyes(night), yourEyes(night)]);
    // Looking back, his body only turns as far as it must for his head to reach you.
    if (doing === 'looking back') assert.ok(Math.abs(turnToYou(night, raccoon.heading)) <= radians(80) + 1e-9);
    else near(raccoon.heading, headingTo(night.raccoon, night.world.player));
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

// Every row of the plan's table, but for the ways he leaves, which have their own test.
const movements = [
  [() => begin(pranks.trot), 'squeezing out', 'squeeze', 'ahead'],
  [() => begin(pranks.trot), 'going', 'trot', 'ahead'],
  [() => begin(pranks.spill), 'going', 'carry', 'ahead'],
  [() => begin(pranks.sit), 'following', 'trot', 'ahead'],
  [() => begin(pranks.trot), 'staring', 'stare', 'you'],
  [() => begin(pranks.spill), 'staring', 'stare', 'you'],
  [() => begin(pranks.trot), 'crossing', 'cross', 'away left'],
  [() => begin(pranks.spill), 'pushing', 'push', 'away right'],
  [() => begin(pranks.sit), 'sitting', 'sit', 'you'],
  [() => begin(pranks.sit), 'looking back', 'look back', 'you'],
  [() => begin(pranks.sit), 'squeezing in', 'squeeze', 'ahead'],
  [() => beginSilly('machine'), 'silly', 'sit', 'you'],
  [() => beginSilly('corner'), 'silly', 'sit', 'wall'],
  [() => beginSilly('door'), 'silly', 'sit', 'you'],
  [() => beginSilly('machine'), 'hopping down', 'hop', 'ahead'],
  [crash, 'sitting', 'sit', 'you'],
  [strolling, 'strolling', 'trot', 'ahead'],
  [strolling, 'hopping up', 'hop', 'ahead'],
  [strolling, 'perched', 'sit', 'you'],
];

test('each thing he does has its movement', () => {
  for (const [start, doing, move, looking] of movements) {
    const night = start();
    const { raccoon, world } = night;
    runUntil(night, doing);
    assert.equal(lookAt(night).raccoon.move, move, doing);
    assert.equal(lookAt(night).raccoon.looking, looking, doing);
    const takesTime = { push: 0.5, squeeze: 0.5, hop: 0.5 }[move];
    if (!takesTime) {
      assert.equal(lookAt(night).raccoon.part, 0, doing);
      continue;
    }
    for (const part of [0, 0.5, 1]) {
      // He is never seen with no time left, only a hair before.
      const left = Math.max(takesTime * (1 - part), 1e-10);
      if (left < raccoon.timeLeft) stepRaccoon(raccoon, world, raccoon.timeLeft - left);
      else raccoon.timeLeft = left;
      assert.equal(raccoon.doing, doing);
      near(lookAt(night).raccoon.part, part);
    }
  }
});

test('he leaves with his nose in the air, unless shooed', () => {
  const leaving = (night) => {
    runUntil(night, 'leaving');
    return lookAt(night).raccoon.move;
  };
  for (const prank of Object.values(pranks)) {
    assert.equal(leaving(begin(prank)), 'strut');
    const shooed = begin(prank);
    runUntil(shooed, prank === pranks.sit ? 'following' : 'going');
    shooRaccoon(shooed.raccoon, shooed.world.player);
    assert.equal(leaving(shooed), 'run');
  }
  assert.equal(leaving(beginSilly('door')), 'trot');
});

test('he watches you for the whole warning stare', () => {
  const firstPrank = newNight(numbersFrom(2));
  // Looking along the middle aisle, where there is room for him to trot.
  Object.assign(firstPrank.world.player, { x: 4, y: 4.8, heading: Math.PI / 2 });
  runUntil(firstPrank, 'staring');
  assert.ok(firstPrank.raccoon.plan, 'not his first prank of the night');
  for (const night of [begin(pranks.trot), begin(pranks.spill), firstPrank]) {
    for (const doing of ['staring', 'looking back']) {
      runUntil(night, doing);
      let frames = 0;
      for (; night.raccoon.doing === doing; frames += 1) {
        // Right round him once each second, as that is how long he looks back.
        standRound(night, frames * Math.PI / 50, 1.5);
        const { eyesOn, headTo, heading, looking } = lookAt(night).raccoon;
        assert.deepEqual([looking, eyesOn, headTo], ['you', yourEyes(night), yourEyes(night)], doing);
        assert.ok(Math.abs(turnToYou(night, heading)) <= radians(80) + 1e-9, doing);
        stepRaccoon(night.raccoon, night.world, 0.01);
      }
      assert.ok(frames >= 99, `only ${frames} frames of ${doing}`);
    }
  }
});

test('he faces his cup unless you are too far round', () => {
  const night = begin(pranks.spill);
  runUntil(night, 'staring');
  const cupHeading = headingTo(night.raccoon, night.raccoon.cup);
  for (const [degrees, turned] of [[0, 0], [79, 0], [81, 1], [180, 100]]) {
    for (const side of [-1, 1]) {
      standRound(night, cupHeading + side * radians(degrees), 2);
      const { heading } = lookAt(night).raccoon;
      const turn = turnTowards({ x: 0, y: 0, heading: cupHeading }, { x: Math.sin(heading), y: -Math.cos(heading) });
      // Dead behind him, either way round is as short.
      near(degrees === 180 ? Math.abs(turn) : turn * side, radians(turned));
    }
  }
});

test('looking back, he turns no more than he must', () => {
  const night = begin(pranks.sit);
  runUntil(night, 'looking back');
  const { heading } = night.raccoon;
  standRound(night, heading + radians(79), 2);
  assert.equal(lookAt(night).raccoon.heading, heading);
  standRound(night, heading + radians(130), 2);
  near(lookAt(night).raccoon.heading, heading + radians(50));
});

test('one paw creeps to the cup', () => {
  for (const [chance, kind] of [[0.4, 'drink'], [0.6, 'popcorn']]) {
    const night = begin(pranks.spill, always(chance));
    const { raccoon, world } = night;
    const paw = () => {
      const { paw: part, reaching } = lookAt(night).raccoon;
      assert.equal(reaching, kind);
      return part;
    };
    runUntil(night, 'staring');
    const inFront = { ...world.player };
    for (const [left, part] of [[1.5, 0], [0.6, 0], [0.3, 0.5], [1e-10, 1]]) {
      stepRaccoon(raccoon, world, raccoon.timeLeft - left);
      near(paw(), part);
      standRound(night, headingTo(raccoon, raccoon.cup) + Math.PI, 2);
      assert.equal(paw(), 0, 'he cannot watch you and reach behind him');
      Object.assign(world.player, inFront);
    }
    runUntil(night, 'pushing');
    assert.equal(paw(), 1);
    stepRaccoon(raccoon, world, raccoon.timeLeft - 1e-10);
    assert.equal(paw(), 1);
  }
  const noCup = begin(pranks.trot);
  runUntil(noCup, 'staring');
  stepRaccoon(noCup.raccoon, noCup.world, noCup.raccoon.timeLeft - 0.1);
  const { paw, reaching } = lookAt(noCup).raccoon;
  assert.deepEqual([paw, reaching], [0, null]);
});

// Which way he looks, as a line one metre long. Level and straight on when he looks ahead.
function lineOfSight({ x, y, heading, eyesOn }) {
  if (!eyesOn) return [Math.sin(heading), -Math.cos(heading), 0];
  return lineTo({ x, y }, eyesOn);
}

function lineTo({ x, y }, spot) {
  const line = [spot.x - x, spot.y - y, spot.height - tuning.raccoonEyeHeight];
  return line.map((each) => each / Math.hypot(...line));
}

function angleBetween(one, other) {
  return Math.acos(one.reduce((sum, each, i) => sum + each * other[i], 0));
}

test('he looks away while he does it', () => {
  const cases = [
    [begin(pranks.trot), 'crossing', 45],
    [begin(pranks.spill), 'pushing', 45],
    [begin(pranks.spill, always(0.6)), 'pushing', 70],
  ];
  for (const [night, doing, apart] of cases) {
    runUntil(night, doing);
    const start = { ...night.world.player };
    for (; night.raccoon.doing === doing; stepRaccoon(night.raccoon, night.world, 0.05)) {
      for (let place = 0; place < 12; place += 1) {
        for (const metres of [0.6, 1.5, 6]) {
          standRound(night, place * Math.PI / 6, metres);
          const look = lookAt(night).raccoon;
          const angle = angleBetween(lineOfSight(look), lineTo(night.raccoon, yourEyes(night)));
          const where = `${doing}, you at ${place * 30} degrees and ${metres} metres: ${angle * 180 / Math.PI}`;
          assert.ok(angle >= radians(apart) - 1e-9, where);
          assert.deepEqual(look.headTo, look.eyesOn);
        }
      }
      // Back where you were, or he would bump into you.
      Object.assign(night.world.player, start);
    }
  }
});

test('he looks to the side you are not on', () => {
  const crossing = begin(pranks.trot);
  runUntil(crossing, 'crossing');
  const cases = [[0, 'away right', 70], [20, 'away left', -50], [-20, 'away right', 50], [69, 'away left', -1]];
  for (const [you, looking, turned] of cases) {
    standRound(crossing, crossing.raccoon.heading + radians(you), 3);
    const look = lookAt(crossing).raccoon;
    assert.equal(look.looking, looking);
    near(turnTowards(crossing.raccoon, look.eyesOn), radians(turned));
  }
  for (const you of [71, -71, 180]) {
    standRound(crossing, crossing.raccoon.heading + radians(you), 3);
    const { looking, headTo, eyesOn } = lookAt(crossing).raccoon;
    assert.deepEqual([looking, headTo, eyesOn], ['ahead', null, null]);
  }
});

test('what he looks away at is far off, so it is the same way from his nose', () => {
  const night = begin(pranks.trot);
  runUntil(night, 'crossing');
  const { x, y, heading } = night.raccoon;
  standRound(night, heading, 3);
  const { eyesOn } = lookAt(night).raccoon;
  // His eyes are about 0.3 ahead of his middle.
  const nose = { x: x + Math.sin(heading) * 0.3, y: y - Math.cos(heading) * 0.3, heading };
  const turn = turnTowards(nose, eyesOn);
  assert.ok(Math.abs(turn - radians(70)) < radians(2), `${turn}`);
});

test('he looks up for a drink, but not for popcorn', () => {
  const liftFor = (night, doing) => {
    runUntil(night, doing);
    standRound(night, night.raccoon.cup ? headingTo(night.raccoon, night.raccoon.cup) : night.raccoon.heading, 4);
    const [across, down, up] = lineOfSight(lookAt(night).raccoon);
    return Math.atan2(up, Math.hypot(across, down));
  };
  near(liftFor(begin(pranks.spill), 'pushing'), radians(45));
  near(liftFor(begin(pranks.spill, always(0.6)), 'pushing'), 0);
  const crossing = liftFor(begin(pranks.trot), 'crossing');
  assert.ok(crossing > radians(5) && crossing < radians(20), `${crossing}`);
});

test('on your patch his eyes keep coming back', () => {
  const night = begin(pranks.sit);
  const { raccoon } = night;
  runUntil(night, 'sitting');
  const { x, y, height } = raccoon;
  standRound(night, 1, 2);
  // Which spot his eyes are on, and which his head is turned to, as degrees round from you.
  const cases = [
    [0, 'you', 0, -40], [1.2, 'you', 0, -40], [1.4, 'round left', -40, -40], [3.2, 'round left', -40, -40],
    [3.4, 'you', 0, -40], [4.5, 'you', 0, -40], [4.7, 'round right', 40, 40], [6.5, 'round right', 40, 40],
    [6.7, 'you', 0, 40], [8, 'round left', -40, -40],
  ];
  for (const [time, looking, eyes, head] of cases) {
    raccoon.timeLeft = 10 - time;
    const look = lookAt(night).raccoon;
    assert.equal(look.looking, looking, `after ${time} seconds`);
    assert.deepEqual([look.pose, look.x, look.y, look.height], ['upright', x, y, height]);
    near(look.heading, headingTo(raccoon, night.world.player));
    near(turnTowards(look, look.eyesOn), radians(eyes));
    near(turnTowards(look, look.headTo), radians(head));
    if (looking === 'you') assert.deepEqual(look.eyesOn, yourEyes(night));
    // So near your eyes that his own can reach you while his head keeps still.
    assert.equal(look.headTo.height, 1.6);
    near(Math.hypot(look.headTo.x - x, look.headTo.y - y), 2);
  }
});

test('pushing, he sits still and faces his cup', () => {
  const night = begin(pranks.spill);
  runUntil(night, 'pushing');
  const { x, y, height, cup } = night.raccoon;
  // Even with you behind him, or he could not reach it.
  standRound(night, headingTo({ x, y }, cup) + Math.PI, 2);
  const { raccoon } = lookAt(night);
  assert.deepEqual([raccoon.pose, raccoon.x, raccoon.y, raccoon.height], ['upright', x, y, height]);
  near(raccoon.heading, headingTo({ x, y }, cup));
});

test('in the Slush and on the cabinet he only looks at you', () => {
  const night = crash();
  runUntil(night, 'sitting');
  const check = () => {
    standRound(night, 2, 1.5);
    const { looking, headTo, eyesOn } = lookAt(night).raccoon;
    assert.deepEqual([looking, headTo, eyesOn], ['you', yourEyes(night), yourEyes(night)]);
  };
  check();
  stepRaccoon(night.raccoon, night.world, 60);
  check();
  strollToPerch(night.raccoon, places.perch);
  runUntil(night, 'perched');
  check();
});

test('in a corner he only looks at the wall', () => {
  const { looking, headTo, eyesOn } = lookAt(beginSilly('corner')).raccoon;
  assert.deepEqual([looking, headTo, eyesOn], ['wall', null, null]);
});

// Everywhere you can stand, half a metre apart, looking each of four ways.
function everyPlayer() {
  const players = [];
  for (let x = 0.5; x < room.width; x += 0.5) {
    for (let y = 0.5; y < room.depth; y += 0.5) {
      if (!canStand(routes, { x, y })) continue;
      for (let turn = 0; turn < 4; turn += 1) players.push({ x, y, heading: turn * Math.PI / 2, tilt: 0 });
    }
  }
  return players;
}

test('he sits on the machine, not in front of it', () => {
  const silly = sillyPlaces.find(({ name }) => name === 'machine');
  const seen = new Set();
  for (const player of everyPlayer()) {
    for (const place of sillySpots(silly.place, { player }, routes)) {
      const { machine, outX, outY } = place.gap;
      const side = `${machine.name} ${outX} ${outY}`;
      if (seen.has(side)) continue;
      seen.add(side);
      const night = newNight();
      night.world.player = player;
      startVisit(night.raccoon, { silly, place }, night.world);
      const { x, y, setBack } = lookAt(night).raccoon;
      assert.deepEqual([x, y], [place.x, place.y], side);
      const [atX, atY] = [x + setBack.x, y + setBack.y];
      const back = machine.top + machine.depth;
      assert.ok(atX > machine.left && atX < machine.left + machine.width, `${side}: x ${atX}`);
      if (machine.name.includes('aisle')) {
        // Both long sides of an aisle row are fronts, and the flat top is between them.
        assert.ok(Math.abs(atY - (machine.top + back) / 2) <= 0.16, `${side}: y ${atY}`);
      } else {
        assert.ok(atY > machine.top && atY <= back - 0.35, `${side}: y ${atY}`);
      }
      if (outY === 0) assert.deepEqual(setBack, { x: 0, y: 0 }, side);
      else near(setBack.y, -0.3 * outY);

      runUntil(night, 'hopping down');
      stepRaccoon(night.raccoon, night.world, night.raccoon.timeLeft - 0.25);
      const halfway = lookAt(night).raccoon.setBack;
      near(halfway.x, setBack.x / 2);
      near(halfway.y, setBack.y / 2);
    }
  }
  const longSides = [...seen].filter((side) => !side.endsWith(' 0'));
  // Two for each of the four aisle rows, and one for each machine by the back wall.
  assert.equal(longSides.length, 10, [...seen].join(', '));
});

test('nowhere else is he drawn further back', () => {
  const none = { x: 0, y: 0 };
  assert.deepEqual(lookAt(beginSilly('door')).raccoon.setBack, none);
  // His own perch is by the end of a row. The other is by a long side, where a joke would be set back.
  for (const [perch, isLongSide] of [[places.perch, false], [{ x: 8.5, y: 6.5, height: 1.9 }, true]]) {
    const night = crash();
    runUntil(night, 'sitting');
    strollToPerch(night.raccoon, perch);
    assert.equal(night.raccoon.gap.outY !== 0, isLongSide);
    for (const doing of ['hopping up', 'perched']) {
      runUntil(night, doing);
      // A little way in, so that he is off the floor.
      stepRaccoon(night.raccoon, night.world, 0.1);
      assert.deepEqual(lookAt(night).raccoon.setBack, none, doing);
    }
  }
});

// Black, with him on his cabinet, this long after the report starts to show.
function endingLook(endedFor) {
  const night = strolling();
  runUntil(night, 'perched');
  return { night, look: lookAt(night, 1, { moment: 'ended', endedFor }).raccoon };
}

test('he glances at the report, then looks unimpressed', () => {
  const cases = [
    [0, 'you', 0], [0.3, 'report', 0], [2.2, 'report', 0], [2.4, 'you', 0],
    [3, 'you', 0], [3.35, 'you', 0.225], [3.7, 'you', 0.45], [60, 'you', 0.45],
  ];
  for (const [time, looking, lids] of cases) {
    const { night, look } = endingLook(time);
    const { x, y } = night.world.player;
    assert.equal(look.looking, looking, `after ${time} seconds`);
    assert.deepEqual(look.eyesOn, { x, y, height: looking === 'report' ? 0 : 1.6 });
    assert.deepEqual(look.headTo, yourEyes(night));
    near(look.lids, lids);
  }
});

test('before the ending he neither glances down nor narrows his eyes', () => {
  const night = strolling();
  runUntil(night, 'perched');
  for (const story of [undefined, { moment: 'lights', endedFor: 0 }, { moment: 'dark', endedFor: 0 }]) {
    const { looking, lids } = lookAt(night, 1, story).raccoon;
    assert.deepEqual([looking, lids], ['you', 0]);
  }
});

test('his eyes are big only in the dark', () => {
  const night = strolling();
  runUntil(night, 'perched');
  const isBig = (story) => lookAt(night, 1, story).raccoon.bigEyes;
  assert.equal(isBig(undefined), false);
  for (const moment of ['mopping', 'last patch', 'lights']) assert.equal(isBig({ moment, endedFor: 0 }), false, moment);
  for (const moment of ['dark', 'ended']) assert.equal(isBig({ moment, endedFor: 0 }), true, moment);
});
