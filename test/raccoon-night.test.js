// Watches him through whole nights, as the browser draws him: his look, then his moves,
// once for every picture.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { raccoonLook } from '../src/game/raccoon-look.js';
import { createMoves, stepMoves } from '../src/game/raccoon-moves.js';
import { createSkeleton, poseSkeleton } from '../src/game/raccoon-skeleton.js';
import { createShift, playShift } from '../src/game/shift.js';
import { eyesOpen } from '../src/rules/night.js';
import { isHidden } from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { createNightPlayer, createPlayerRoutes, kinds } from './night-player.js';
import { posed } from './raccoon-body.js';
import { numbersFrom } from './raccoon-help.js';

const longestNight = 25 * 60; // seconds
const endingWatched = 15; // seconds, long enough for four blinks
const settlesIn = tuning.moveBlend - 1e-9; // seconds, less a hair for rounding
const closeEnough = 3; // degrees
const jointLimit = 1500; // degrees a second
const headLimit = 3500; // degrees a second, as it makes up for his body turning under it
const speedLimit = tuning.runSpeed + 1; // metres a second
const stares = ['staring', 'looking back'];
const routes = createRoutes(room);
const playerRoutes = createPlayerRoutes(room);

const degrees = (angle) => angle * 180 / Math.PI;

const newShift = (seed) => createShift({
  room, places, routes, lists: { tricks, sillyPlaces }, chance: numbersFrom(seed), lessonsDone: false,
});

// Everything about this moment that watching him might disturb.
function momentNow({ night, raccoon, player, floor }) {
  const messes = [...floor.messes].map(([id, { squares }]) => `${id}: ${squares.size}`);
  return [
    night.moment, raccoon.doing, raccoon.x, raccoon.y, raccoon.height, raccoon.heading, raccoon.timeLeft,
    player.x, player.y, player.heading, player.tilt, ...messes,
  ].join(', ');
}

const floorNow = ({ floor }) => [floor.passes, floor.slush.marks, floor.messIds]
  .map((marks) => Buffer.from(marks.slice().buffer));

// The furthest either pupil is from pointing at a spot, from between his eyes. In degrees.
function missesBy(body, { x, y, height }) {
  const { eyes } = posed(body);
  const between = eyes[0].at.clone().add(eyes[1].at).multiplyScalar(0.5);
  const line = new Vector3(x, height, y).sub(between);
  return Math.max(...eyes.map(({ points }) => degrees(points.angleTo(line))));
}

const yourEyes = ({ x, y }) => ({ x, y, height: tuning.eyeHeight });
const yourFeet = ({ x, y }) => ({ x, y, height: 0 });

const numbersIn = (value) => (typeof value === 'object' && value !== null
  ? Object.values(value).flatMap(numbersIn) : [value].filter((each) => typeof each === 'number'));

// Notes how fast each joint and all of him went since the last picture.
function createSpeeds(seen, step) {
  const skeleton = createSkeleton();
  let last = null;
  return (body, time) => {
    if (!body) {
      last = null;
      return;
    }
    poseSkeleton(skeleton, body);
    const now = { ...body, turns: skeleton.list.map((bone) => bone.quaternion.clone()) };
    if (last) {
      now.turns.forEach((turn, i) => {
        const joint = skeleton.list[i].name;
        const speed = degrees(turn.angleTo(last.turns[i])) / step;
        if (!(speed <= (joint === 'head' ? headLimit : jointLimit))) seen.jumps.push({ time, joint, speed });
      });
      const speed = Math.hypot(now.x - last.x, now.y - last.y, now.height - last.height) / step;
      if (!(speed <= speedLimit)) seen.jumps.push({ time, metresASecond: speed });
    }
    last = now;
  };
}

function createStareWatch(seen, step) {
  let doing = null;
  let since = 0;
  return ({ raccoon, player }, body, time) => {
    since = raccoon.doing === doing ? since + step : step;
    if (raccoon.doing !== doing && stares.includes(raccoon.doing)) seen.stares[raccoon.doing] += 1;
    doing = raccoon.doing;
    if (!stares.includes(doing) || since < settlesIn) return;
    const miss = missesBy(body, yourEyes(player));
    if (!(miss <= closeEnough)) seen.lookedAway.push({ time, doing, since, miss });
  };
}

// Draws him as main.js does, and notes what is wrong with each picture.
function createWatch(shift, seen, step) {
  const moves = createMoves();
  const noteSpeeds = createSpeeds(seen, step);
  const noteStare = createStareWatch(seen, step);
  return (seconds, time) => {
    const { raccoon, player, floor, night } = shift;
    const look = raccoonLook(raccoon, player, floor, eyesOpen(night), night);
    const body = stepMoves(moves, look.raccoon, seconds);
    if ((body === null) !== isHidden(raccoon)) seen.wronglyShown.push({ time, doing: raccoon.doing });
    if (body && !numbersIn(body).every(Number.isFinite)) seen.notNumbers.push({ time, doing: raccoon.doing });
    noteSpeeds(body, time);
    noteStare(shift, body, time);
    const isDark = ['dark', 'ended'].includes(night.moment);
    if (isDark) {
      const { moment, hasSeenEyes, endedFor } = night;
      seen.inTheDark.push({ moment, hasSeenEyes, endedFor, time, body, player: { ...player } });
    }
    else if (body && body.eyes !== 1) seen.earlyBlinks.push({ time, eyes: body.eyes });
  };
}

function watchNight(kind, seed, step) {
  const shift = newShift(seed);
  const wishesAt = createNightPlayer(kind, shift, playerRoutes, numbersFrom(1000 + seed));
  const seen = {
    name: `${kind} night ${seed}, in steps of 1/${Math.round(1 / step)}`, kind, seed, step,
    wishes: [], moments: [], stares: { staring: 0, 'looking back': 0 },
    lookedAway: [], jumps: [], notNumbers: [], wronglyShown: [], earlyBlinks: [], inTheDark: [],
  };
  const watch = createWatch(shift, seen, step);
  watch(0, 0); // the room is drawn once before the first click
  for (let frame = 1; shift.night.endedFor < endingWatched && frame * step <= longestNight; frame += 1) {
    const wishes = wishesAt((frame - 1) * step);
    playShift(shift, step, wishes);
    watch(step, frame * step);
    seen.wishes.push(wishes);
    seen.moments.push(momentNow(shift));
  }
  return Object.assign(seen, { floor: floorNow(shift) });
}

// The first chance numbers of each kind of player in test/whole-night.test.js.
const seeds = { tidy: [1, 2], bystander: [7, 8], dawdler: [13, 14], 'space bar': [19, 20] };
const played = Object.keys(kinds).flatMap((kind) => seeds[kind].map((seed) => [kind, seed, 1 / 30]));
// Played once, because every test asks about the same nights.
const nights = [...played, ['tidy', 1, 1 / 120]].map((night) => watchNight(...night));

function checkNone(what) {
  for (const night of nights) {
    const found = night[what];
    assert.deepEqual(found.slice(0, 5), [], `${night.name}: ${found.length} in all`);
  }
}

test('watching him changes nothing', () => {
  // Only the first night of each kind of player, as playing one again takes seconds.
  const firsts = Object.keys(kinds).map((kind) => nights.find((night) => night.kind === kind));
  for (const { name, seed, step, wishes, moments, floor } of firsts) {
    // The same wishes again, with nobody drawing him.
    const shift = newShift(seed);
    wishes.forEach((asked, i) => {
      playShift(shift, step, asked);
      const now = momentNow(shift);
      if (now !== moments[i]) assert.equal(moments[i], now, `${name}, at ${(i + 1) * step}`);
    });
    assert.ok(floorNow(shift).every((marks, i) => marks.equals(floor[i])), `${name}: the floor is different`);
  }
});

test('he looks at you for every whole warning stare', () => {
  checkNone('lookedAway');
  for (const doing of stares) assert.ok(nights.some((night) => night.stares[doing] > 0), `he was never ${doing}`);
});

test('nothing jumps', () => checkNone('jumps'));

test('every number is a real one', () => checkNone('notNumbers'));

test('he is hidden when the rules say so', () => checkNone('wronglyShown'));

// When each blink begins, in seconds since `from`.
function blinksIn(pictures, from) {
  return pictures.filter(({ body }, i) => body.eyes < 1 && (i === 0 || pictures[i - 1].body.eyes === 1))
    .map(({ time }) => time - from);
}

function checkTimes(times, expected, step, name) {
  assert.equal(times.length, expected.length, `${name}: blinks at ${times}`);
  // Each is first seen in the picture after it begins, and the count began up to a picture early.
  times.forEach((time, i) => assert.ok(Math.abs(time - expected[i]) <= 2 * step, `${name}: a blink at ${time}`));
}

function checkEnding({ body, player, endedFor: since }, atYou, name) {
  const where = `${name}, ${since} seconds into the ending`;
  const { glanceFrom, glanceUntil, lidsDropAt, lidsDropTake, lidsDropBy } = tuning;
  const isGlancing = since >= glanceFrom && since < glanceUntil;
  const changedAt = [glanceUntil, glanceFrom, -Infinity].find((time) => since >= time);
  if (since - changedAt >= settlesIn) {
    const target = isGlancing ? yourFeet(player) : yourEyes(player);
    assert.ok(missesBy(body, target) <= closeEnough, where);
  }
  const [nod, turn] = body.angles.head.map((angle, i) => degrees(angle - atYou.angles.head[i]));
  assert.ok(Math.hypot(nod, turn) <= closeEnough, `${where}: his head moved`);
  if (since < lidsDropAt) assert.equal(body.lids, 0, where);
  if (since > lidsDropAt + lidsDropTake) assert.equal(body.lids, lidsDropBy, where);
}

test('the ending plays out', () => {
  checkNone('earlyBlinks');
  for (const { name, kind, step, inTheDark } of nights) {
    const dark = inTheDark.filter(({ moment }) => moment === 'dark');
    const ending = inTheDark.filter(({ moment }) => moment === 'ended');
    assert.ok(ending.length > 0, `${name} never ended`);

    const seenFrom = dark.find(({ hasSeenEyes }) => hasSeenEyes);
    if (kinds[kind].looksUp) assert.ok(seenFrom, `${name} never saw his eyes`);
    // He waits to be seen before he blinks.
    checkTimes(blinksIn(dark, seenFrom?.time), seenFrom ? tuning.darkBlinks : [], step, name);

    const endedAt = ending[0].time;
    checkTimes(blinksIn(ending, endedAt), [2, 6, 10, 14], step, name);
    for (const picture of ending) checkEnding(picture, ending[0].body, name);
  }
});
