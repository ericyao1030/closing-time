import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { playNight } from '../src/game/frame.js';
import { createFloor, grimeLeft, messCount } from '../src/rules/floor.js';
import { createPlayer } from '../src/rules/player.js';
import { canShoo, createRaccoon } from '../src/rules/raccoon.js';
import { canStand, createRoutes, routesTo } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
import { numbersFrom } from './raccoon-help.js';

const seconds = 1 / 30;
const framesInNight = 10 * 60 * 30;
const messyStopsMopping = 4 * 60; // seconds into the night
const middle = { x: 6, y: 4.8 };
const aisles = [1.8, 4.8, 7.9]; // how far each one is from the back wall
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const routes = createRoutes(room);

const distance = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);

// The shorter way round, no faster than a hand would turn.
function turnTowards(player, heading) {
  const angle = heading - player.heading;
  return Math.max(-0.1, Math.min(0.1, Math.atan2(Math.sin(angle), Math.cos(angle))));
}

function walkTowards(player, spot, swing) {
  const turn = turnTowards(player, headingTo(player, spot) + swing);
  // A big turn is made on the spot, or you would circle round where you are going.
  return { turn, forward: Math.abs(turn) < 0.1 ? 1 : 0 };
}

// Walks from place to place for ever, asked for one frame at a time.
function createWalk(player, pickGoal) {
  let points = [];
  let giveUpAt = 0;
  return (time) => {
    if (points.length > 0 && distance(player, points[0]) < 0.3) points.shift();
    // You are wider than the raccoon these routes are for, so a corner can stop you.
    if (points.length === 0 || time >= giveUpAt) {
      points = [...routesTo(routes, pickGoal())(player).points];
      giveUpAt = time + 8;
    }
    return walkTowards(player, points[0], 0.4 * Math.sin(3 * time));
  };
}

function isAbout({ doing }) {
  return !['waiting', 'hidden', 'squeezing out', 'squeezing in'].includes(doing);
}

// Each player gives their wishes for this frame, looking only at the night so far.
const players = {
  tidy({ player, raccoon }, walk) {
    return (time) => {
      if (!isAbout(raccoon) || distance(player, raccoon) > 5) return walk(time);
      return { ...walkTowards(player, raccoon, 0), click: canShoo(raccoon, player) };
    };
  },
  bystander(night, walk) {
    return walk;
  },
  messy({ player }, walk) {
    const walkToMiddle = createWalk(player, () => middle);
    let hasArrived = false;
    return (time) => {
      if (time < messyStopsMopping) return walk(time);
      hasArrived ||= distance(player, middle) < 0.3;
      return { ...(hasArrived ? { turn: 0.01 } : walkToMiddle(time)), click: player.clickedOn };
    };
  },
};

// The moment each trick or silly place can be said to have happened.
function whatHappens({ doing, trick, memory }) {
  if (doing === 'silly') return memory.lastSilly.name;
  return ['crossing', 'pushing', 'sitting'].includes(doing) ? trick.name : null;
}

function watchNight(kind, seed) {
  const chance = numbersFrom(seed);
  const playerChance = numbersFrom(1000 + seed);
  const player = createPlayer(room);
  const night = {
    room, player, floor: createFloor(room), raccoon: createRaccoon(routes, { tricks, sillyPlaces }, chance),
  };
  const { floor, raccoon } = night;
  const walk = createWalk(player, () => ({
    x: 1 + 10 * playerChance(), y: aisles[Math.floor(playerChance() * aisles.length)],
  }));
  const wishesAt = players[kind](night, walk);
  const seen = {
    name: `${kind} night ${seed}`, mostMesses: 0, shoos: 0, longestWait: 0, longestWaitFrom: null,
    happened: new Set(), touches: [], grimeRises: [],
  };
  const passes = floor.passes.slice();
  let grime = grimeLeft(floor);
  let shooedAt = null;

  for (let frame = 0; frame < framesInNight; frame += 1) {
    const time = frame * seconds;
    const wishes = { ...still, ...wishesAt(time) };
    playNight(night, seconds, frame === 0 ? { ...wishes, click: true } : wishes);

    seen.mostMesses = Math.max(seen.mostMesses, messCount(floor));

    if (raccoon.shoos > seen.shoos) shooedAt = time;
    seen.shoos = raccoon.shoos;
    // Counted while it lasts, so a wait cut short still shows if it was too long.
    if (shooedAt !== null && time - shooedAt > seen.longestWait) {
      Object.assign(seen, { longestWait: time - shooedAt, longestWaitFrom: shooedAt });
    }
    if (['staring', 'sitting', 'silly'].includes(raccoon.doing)) shooedAt = null;

    const happening = whatHappens(raccoon);
    if (happening) seen.happened.add(happening);

    // While hidden he is nowhere. Up on a machine is the one place he may touch it.
    const isOut = !['waiting', 'hidden'].includes(raccoon.doing) && raccoon.height === 0;
    if (isOut && !canStand(routes, raccoon)) {
      seen.touches.push({ time, doing: raccoon.doing, x: raccoon.x, y: raccoon.y });
    }

    // Counting the whole floor is slow, so only when some square has changed.
    if (Buffer.compare(floor.passes, passes) !== 0) {
      passes.set(floor.passes);
      const grimeNow = grimeLeft(floor);
      if (grimeNow > grime) seen.grimeRises.push({ time, from: grime, to: grimeNow });
      grime = grimeNow;
    }
  }
  return seen;
}

// Played once, because every test asks about the same nights.
const nights = Object.keys(players).flatMap((kind, group) =>
  Array.from({ length: 7 }, (_, i) => watchNight(kind, group * 7 + i + 1)));

test('there are never more than five messes', () => {
  const tooMany = nights.filter(({ mostMesses }) => mostMesses > 5);
  assert.deepEqual(tooMany.map(({ name, mostMesses }) => ({ name, mostMesses })), []);
  assert.ok(nights.some(({ mostMesses }) => mostMesses === 5), 'no night reached five messes');
});

test('he is up to something within 30 seconds of a shoo', () => {
  const shoos = nights.reduce((sum, night) => sum + night.shoos, 0);
  assert.ok(shoos > 100, `only ${shoos} shoos`);
  const tooLong = nights.filter(({ longestWait }) => longestWait > 30);
  assert.deepEqual(tooLong.map(({ name, longestWait, longestWaitFrom }) => ({ name, longestWait, longestWaitFrom })), []);
});

test('everything he can do happens', () => {
  const happened = new Set(nights.flatMap((night) => [...night.happened]));
  assert.deepEqual([...happened].sort(), [...tricks, ...sillyPlaces].map(({ name }) => name).sort());
});

test('he never touches a machine', () => {
  const touched = nights.filter(({ touches }) => touches.length > 0);
  assert.deepEqual(touched.map(({ name, touches }) => ({ name, first: touches[0] })), []);
});

test('Old Grime never comes back', () => {
  const risen = nights.filter(({ grimeRises }) => grimeRises.length > 0);
  assert.deepEqual(risen.map(({ name, grimeRises }) => ({ name, first: grimeRises[0] })), []);
});
