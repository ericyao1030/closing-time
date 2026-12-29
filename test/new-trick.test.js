// A new trick should be one new entry in the list: these hand the game a trick no
// rule was written for, and play it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { playNight } from '../src/game/frame.js';
import { pickTrick } from '../src/rules/choosing.js';
import { addMess, createFloor, messCount } from '../src/rules/floor.js';
import { createPlayer } from '../src/rules/player.js';
import { canShoo, createRaccoon, startVisit } from '../src/rules/raccoon.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { headingTo, nothingBetween } from '../src/rules/sight.js';
import { cleanAll, numbersFrom } from './raccoon-help.js';

const picnic = {
  name: 'picnic', makesMess: true, place: 'clean spot',
  steps: [{ do: 'carry there' }, { do: 'put down' }, { do: 'sit', seconds: 1 }, { do: 'push over', seconds: 0.5 }],
};
const allTricks = [...tricks, picnic];
const spill = tricks.find(({ name }) => name === 'spill');
const sit = tricks.find(({ name }) => name === 'sit');

const routes = createRoutes(room);
const frame = 0.05;
// You stand still with the mop off, unless a test says otherwise.
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };

function newNight(seed) {
  const floor = createFloor(room);
  cleanAll(floor, room);
  const raccoon = createRaccoon(routes, { tricks: allTricks, sillyPlaces }, numbersFrom(seed));
  return { player: createPlayer(room), floor, room, raccoon };
}

function playUntil(night, isDone) {
  for (let i = 0; !isDone(night.raccoon); i += 1) {
    assert.ok(i < 2400, `still ${night.raccoon.doing} after two minutes`);
    playNight(night, frame, still);
  }
}

// A night on which the first prank he chooses for himself is the made-up trick.
function picnicNight() {
  for (let seed = 1; seed <= 100; seed += 1) {
    const night = newNight(seed);
    // An ordinary visit takes the place of his planned first prank, and leaves no mess.
    startVisit(night.raccoon, { trick: sit, place: { x: 6, y: 6.8 } }, night);
    playUntil(night, ({ doing }) => doing === 'hidden');
    playUntil(night, ({ trick }) => trick !== sit);
    if (night.raccoon.trick === picnic) return night;
  }
  return assert.fail('he never picked the picnic');
}

// Somewhere you can stand with him straight ahead and no machine between.
function playerAt(raccoon, metres) {
  for (let turn = 0; turn < 72; turn += 1) {
    const angle = turn * Math.PI / 36;
    const spot = { x: raccoon.x + Math.sin(angle) * metres, y: raccoon.y + Math.cos(angle) * metres };
    if (canStand(routes, spot) && nothingBetween(spot, raccoon, room.machines)) {
      return { ...spot, heading: headingTo(spot, raccoon), tilt: 0 };
    }
  }
  return assert.fail(`nowhere to stand near ${raccoon.x}, ${raccoon.y}`);
}

function shooWhileSitting(night) {
  const { raccoon, player } = night;
  playUntil(night, ({ doing }) => doing === 'sitting');
  Object.assign(player, playerAt(raccoon, 2));
  assert.ok(canShoo(raccoon, player));
  playNight(night, frame, { ...still, click: true });
}

test('he does a trick he has never seen', () => {
  const night = picnicNight();
  const { raccoon, floor } = night;
  playUntil(night, ({ doing }) => doing === 'sitting');
  let frames = 0;
  while (raccoon.doing === 'sitting') {
    assert.ok(frames < 100, 'he sat for more than 5 seconds');
    assert.equal(messCount(floor), 0);
    frames += 1;
    playNight(night, frame, still);
  }
  // Within one frame of a second.
  assert.ok(Math.abs(frames * frame - 1) <= frame + 1e-9, `he sat for ${frames * frame} s`);
  assert.equal(raccoon.doing, 'pushing');
  playUntil(night, ({ doing }) => doing === 'hidden');
  assert.equal(messCount(floor), 1);
  assert.equal(raccoon.shoos, 0);
});

test('he can be shooed out of it', () => {
  const night = picnicNight();
  const { raccoon, floor, player } = night;
  shooWhileSitting(night);
  assert.deepEqual([raccoon.doing, raccoon.shoos, player.clickedOn], ['leaving', 1, false]);
  playUntil(night, ({ doing }) => doing === 'hidden');
  assert.equal(messCount(floor), 0);
  assert.deepEqual([raccoon.cup, raccoon.carrying, raccoon.litter], [null, null, []]);
});

test('he holds a grudge about it', () => {
  const night = picnicNight();
  shooWhileSitting(night);
  const memory = { ...night.raccoon.memory, lastTrick: spill };
  const fits = allTricks.map((trick) => ({ trick }));
  const chance = numbersFrom(1);
  let picnics = 0;
  for (let i = 0; i < 2000; i += 1) {
    if (pickTrick(fits, memory, chance).trick === picnic) picnics += 1;
  }
  // Two shares in four: trot 1, sit 1, picnic 2.
  assert.ok(picnics >= 900 && picnics <= 1100, `picnic came up ${picnics} times in 2000`);
});

// Out of the way of where he would set a cup down.
const corners = [{ x: 0.5, y: 0.5 }, { x: 11.5, y: 0.5 }, { x: 0.5, y: 8.5 }, { x: 11.5, y: 8.5 }, { x: 0.5, y: 4.5 }];

// Every trick he comes out with over a few nights of five minutes, with this
// many messes already on the floor.
function tricksPicked(messes) {
  const picked = new Set();
  for (let seed = 1; seed <= 10; seed += 1) {
    const night = newNight(seed);
    corners.slice(0, messes).forEach((spot, i) => addMess(night.floor, { id: 100 + i, kind: 'drink', ...spot }));
    assert.equal(messCount(night.floor), messes);
    for (let i = 0; i < 6000; i += 1) {
      playNight(night, frame, still);
      if (night.raccoon.trick) picked.add(night.raccoon.trick.name);
    }
  }
  return picked;
}

test('it stops at the limit', () => {
  // With room for one more mess he does pick it, so the limit is what stops him.
  assert.ok(tricksPicked(4).has('picnic'));
  // Only sitting makes no mess.
  assert.deepEqual([...tricksPicked(5)], ['sit']);
});
