import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room, things } from '../src/content/room.js';
import { createNoticing, hasSaid, stepNoticing, toSay } from '../src/rules/noticing.js';
import { tuning } from '../src/content/tuning.js';
import { grown, isInside } from '../src/rules/boxes.js';
import { headingTo } from '../src/rules/sight.js';

const EYES = 1.6;
const thing = (name) => things.find((each) => each.name === name);

// Stands you here, turned and tilted straight at the spot
function facing(from, spot, turn = 0) {
  const level = Math.hypot(spot.x - from.x, spot.y - from.y);
  return { ...from, heading: headingTo(from, spot) + turn, tilt: Math.atan2(spot.height - EYES, level) };
}

const inOpen = { x: 6, y: 4.8 };
const poster = { name: 'poster', x: 6, y: 3.3, height: 1.6 };
const atPoster = facing(inOpen, poster);
const away = facing(inOpen, poster, Math.PI);

const look = (noticing, player, seconds, { moment = 'mopping', machines = [] } = {}) =>
  stepNoticing(noticing, { player, machines, moment }, seconds);

test('you notice what you look at for half a second', () => {
  const noticing = createNoticing([poster]);
  look(noticing, atPoster, 0.4);
  assert.deepEqual(toSay(noticing), []);
  look(noticing, away, 0.1);
  look(noticing, atPoster, 0.4);
  assert.deepEqual(toSay(noticing), []);
  look(noticing, atPoster, 0.1);
  assert.deepEqual(toSay(noticing), ['poster']);
});

// Every place your middle can be, 0.1 metres apart
function standingSpots() {
  const half = tuning.bodyWidth / 2;
  const boxes = room.machines.map((machine) => grown(machine, half));
  const spots = [];
  for (let column = 3; column <= room.width * 10 - 3; column += 1) {
    for (let row = 3; row <= room.depth * 10 - 3; row += 1) {
      const spot = { x: column / 10, y: row / 10 };
      if (!boxes.some((box) => isInside(spot, box))) spots.push(spot);
    }
  }
  return spots;
}

function noticedFrom(spot, target) {
  const noticing = createNoticing([target]);
  look(noticing, facing(spot, target), 0.5, { machines: room.machines });
  return toSay(noticing).length === 1;
}

test('every thing can be noticed in the real room', () => {
  const spots = standingSpots();
  assert.equal(things.length, 9);
  for (const each of things) {
    assert.ok(spots.some((spot) => noticedFrom(spot, each)), each.name);
  }
});

// Which side of its machine each one is stuck to. Level with that face counts: you
// see it edge-on from there, past the machine and not through it.
const ownSide = {
  'feeding note': (spot) => spot.y >= 6.8,
  'slush note': (spot) => spot.x <= 9.5,
  'mop note': (spot) => spot.y >= 3.8,
  'leaning machine': (spot) => spot.y >= 0.8,
  'coin machine': (spot) => spot.y <= 2.8,
  'claw machine': (spot) => spot.y >= 6.8,
  'high scores': (spot) => spot.y <= 2.8,
};

test('nothing can be noticed through its machine', () => {
  const spots = standingSpots();
  for (const [name, isOwnSide] of Object.entries(ownSide)) {
    const wrong = spots.filter((spot) => !isOwnSide(spot) && noticedFrom(spot, thing(name)));
    assert.deepEqual(wrong, [], name);
  }
});

const notice = (noticing, target) =>
  look(noticing, facing({ x: target.x, y: target.y + 1.5 }, target), 0.5);
const standingOff = (target, distance) =>
  facing({ x: target.x, y: target.y + distance }, target, Math.PI);

test('walking away forgets it', () => {
  const noticing = createNoticing([poster]);
  notice(noticing, poster);
  look(noticing, standingOff(poster, 2.9), 0.1);
  assert.deepEqual(toSay(noticing), ['poster']);
  look(noticing, standingOff(poster, 3.1), 0.1);
  assert.deepEqual(toSay(noticing), []);
  notice(noticing, poster);
  assert.deepEqual(toSay(noticing), ['poster']);
});

test('each is said once a night', () => {
  const noticing = createNoticing([poster]);
  notice(noticing, poster);
  hasSaid(noticing, 'poster');
  assert.deepEqual(toSay(noticing), []);
  notice(noticing, poster);
  assert.deepEqual(toSay(noticing), []);
});

test('two can wait at once', () => {
  const noticing = createNoticing(things);
  look(noticing, facing({ x: 1.0, y: 1.0 }, thing('dish')), 0.5);
  look(noticing, facing({ x: 1.8, y: 1.8 }, thing('leaning machine')), 0.5);
  assert.deepEqual(toSay(noticing), ['dish', 'leaning machine']);
});

test('nothing is noticed when it would spoil the story', () => {
  for (const moment of ['mopping', 'slush', 'last patch', 'lights']) {
    const noticing = createNoticing([poster]);
    look(noticing, atPoster, 0.5, { moment });
    assert.deepEqual(toSay(noticing), ['poster'], moment);
  }
  for (const moment of ['done', 'crash', 'dark', 'ended']) {
    const noticing = createNoticing([poster]);
    look(noticing, atPoster, 0.5);
    look(noticing, atPoster, 0.5, { moment });
    assert.deepEqual(toSay(noticing), [], moment);
    look(noticing, atPoster, 0.4);
    assert.deepEqual(toSay(noticing), [], `half a look kept after ${moment}`);
    look(noticing, atPoster, 0.1);
    assert.deepEqual(toSay(noticing), ['poster'], moment);
  }
});

const behindDish = facing({ x: 1.5, y: 1.5 }, thing('dish'), Math.PI);
const atDish = facing({ x: 1.0, y: 1.0 }, thing('dish'));

function spokenOfDish() {
  const noticing = createNoticing(things);
  look(noticing, atDish, 0.5);
  hasSaid(noticing, 'dish');
  return noticing;
}

test('one cracker goes, once', () => {
  const noticing = spokenOfDish();
  assert.equal(noticing.crackers, 7);
  look(noticing, behindDish, 19.9);
  assert.equal(noticing.crackers, 7);
  look(noticing, behindDish, 0.1);
  assert.equal(noticing.crackers, 6);
  look(noticing, behindDish, 600);
  assert.equal(noticing.crackers, 6);

  const glanced = spokenOfDish();
  look(glanced, behindDish, 15);
  look(glanced, atDish, 0.1);
  look(glanced, behindDish, 19.9);
  assert.equal(glanced.crackers, 7);
  // The story's moments do not stop the count.
  look(glanced, behindDish, 0.1, { moment: 'dark' });
  assert.equal(glanced.crackers, 6);
});

test('no cracker goes before he has spoken of them', () => {
  const noticing = createNoticing(things);
  look(noticing, behindDish, 600);
  assert.equal(noticing.crackers, 7);
  look(noticing, atDish, 0.5);
  look(noticing, behindDish, 600);
  assert.equal(noticing.crackers, 7);
});
