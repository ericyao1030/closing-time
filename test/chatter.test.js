import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lines } from '../src/content/lines.js';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { chatterSaid, createChatter, stepChatter } from '../src/rules/chatter.js';
import { createFloor } from '../src/rules/floor.js';
import {
  comeOutBlue, createRaccoon, seesRaccoon, shooRaccoon, startVisit, stepRaccoon,
} from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
import { always, cleanAll } from './raccoon-help.js';

const routes = createRoutes(room);
const floor = createFloor(room);
cleanAll(floor, room);

const [trot, spill, sit] = tricks;
const visits = {
  trot: { trick: trot, place: { x: 5.5, y: 4.8, to: { x: 7.5, y: 4.8 } } },
  spill: { trick: spill, place: { x: 6, y: 4.4, cup: { x: 6, y: 4.8 } } },
  sit: { trick: sit, place: { x: 6, y: 6.8 } },
  silly: { silly: sillyPlaces[0], place: { x: 6, y: 4.8, height: 0 } },
};

const moments = ['mopping', 'done', 'crash', 'slush', 'last patch', 'lights', 'dark', 'ended'];

function begin(list = lines, chance = always(0)) {
  return {
    chatter: createChatter(list, chance),
    raccoon: createRaccoon(routes, { tricks, sillyPlaces }, always(0.4)),
    player: { x: 6, y: 8.2, heading: 0, tilt: 0 },
  };
}

// What shift.js would hand over, with nothing going on unless a test says so.
function ask({ chatter, raccoon, player }, facts = {}, seconds = 0) {
  return stepChatter(chatter, {
    moment: 'mopping', player, raccoon, station: 0, onFor: 0, noticed: [], janitorQuietFor: null, ...facts,
  }, seconds);
}

const says = (offers) => offers.comments.map((line) => line.says);
const only = (when) => lines.find((line) => line.when === when);

function look(night, away = false) {
  night.player.heading = headingTo(night.player, night.raccoon) + (away ? Math.PI : 0);
}

// Frames until he is hidden again. Returns the kind of every reaction offered, one entry a frame.
function watch(night, { moment = 'mopping', step = 0.1, away = false, each = () => {} } = {}) {
  const { raccoon, player } = night;
  const world = { player, floor, mop: { x: 6, y: 6.8, on: true } };
  const offered = [];
  for (let i = 0; raccoon.doing !== 'hidden'; i += 1) {
    assert.ok(i * step < 60, `still ${raccoon.doing} after a minute`);
    stepRaccoon(raccoon, world, step);
    each(night);
    look(night, away);
    const { reaction } = ask(night, { moment }, step);
    if (reaction) offered.push(reaction.when);
  }
  return offered;
}

function visit(night, name, options) {
  startVisit(night.raccoon, visits[name], { player: night.player, floor, mop: { x: 6, y: 6.8, on: true } });
  return watch(night, options);
}

// Shoos him the first time he is out and going.
function shooOnce() {
  let done = false;
  return ({ raccoon, player }) => {
    if (done || raccoon.doing !== 'going') return;
    shooRaccoon(raccoon, player);
    done = true;
  };
}

// He stands in the middle aisle, in front of you.
function standInView(night) {
  Object.assign(night.raccoon, { x: 6, y: 4.8, height: 0, doing: 'staring' });
  look(night);
}

test('the first grumble comes at ten seconds', () => {
  const night = begin();
  assert.deepEqual(says(ask(night, {}, 9.9)), []);
  assert.deepEqual(says(ask(night, {}, 0.1)), ["I asked for Tuesday off. It's Tuesday."]);
});

test('then one 25 seconds after his last words', () => {
  const night = begin();
  const [first] = ask(night, {}, 10).comments;
  chatterSaid(night.chatter, first);
  assert.deepEqual(says(ask(night, { janitorQuietFor: 24.9 }, 30)), []);
  const [next] = ask(night, { janitorQuietFor: 25 }).comments;
  assert.equal(next.when, 'grumble');
  assert.notEqual(next, first);
});

test('words of another kind do not put off the first grumble', () => {
  const night = begin();
  chatterSaid(night.chatter, only('sees him'));
  assert.equal(ask(night, { janitorQuietFor: 1 }, 10).comments.length, 1);
});

test('he grumbles only while there is mopping to do', () => {
  const grumbling = moments.filter((moment) => ask(begin(), { moment }, 10).comments.length > 0);
  assert.deepEqual(grumbling, ['mopping', 'slush', 'last patch']);
});

test('a grumble stays on offer until it is said', () => {
  const night = begin(lines, always(0.9, 0.1, 0.5));
  chatterSaid(night.chatter, ask(night, {}, 10).comments[0]);
  const facts = { janitorQuietFor: 25 };
  const [line] = ask(night, facts).comments;
  for (let i = 0; i < 100; i += 1) assert.equal(ask(night, facts, 1 / 30).comments[0], line);
});

test('each thing the raccoon does has its line', () => {
  for (const step of [1 / 30, 0.1]) {
    const night = begin();
    assert.deepEqual(visit(night, 'trot', { step }), ['sees him', 'crosses']);
    assert.deepEqual(visit(night, 'spill', { step }), ['cup']);
    assert.deepEqual(visit(night, 'sit', { step }), ['sits']);
    assert.deepEqual(visit(night, 'silly', { step }), ['silly']);
    assert.deepEqual(visit(night, 'trot', { step, each: shooOnce() }), ['shooed']);
  }
});

test('he does not mention what he cannot see', () => {
  const night = begin();
  for (const name of ['trot', 'spill', 'sit', 'silly']) assert.deepEqual(visit(night, name, { away: true }), []);
  assert.deepEqual(visit(night, 'trot', { away: true, each: shooOnce() }), ['shooed']);
});

test('first sight goes before anything else in the same frame', () => {
  const night = begin();
  standInView(night);
  night.raccoon.shoos = 1;
  assert.equal(ask(night).reaction.when, 'sees him');
  assert.equal(ask(night).reaction, null);
});

test('he is seen only when out from under the machines and in view', () => {
  const night = begin();
  const { raccoon, player } = night;
  standInView(night);
  assert.ok(seesRaccoon(raccoon, player));
  for (const doing of ['waiting', 'hidden', 'squeezing out', 'squeezing in']) {
    raccoon.doing = doing;
    assert.ok(!seesRaccoon(raccoon, player), doing);
  }
  // Behind the front left machines.
  Object.assign(raccoon, { doing: 'staring', x: 3.5, y: 4.8 });
  Object.assign(player, { x: 3.5, y: 8.2, heading: 0 });
  assert.ok(!seesRaccoon(raccoon, player));
  // On top of them, their own box does not hide him.
  const gap = { machine: routes.room.machines[4] };
  Object.assign(raccoon, { y: 6.3, height: 1.9, gap });
  assert.ok(seesRaccoon(raccoon, player));
});

test('he greets him once', () => {
  const night = begin();
  const offered = [...visit(night, 'sit'), ...visit(night, 'sit')];
  assert.equal(offered.filter((when) => when === 'sees him').length, 1);
});

test('one joke for three quick shoos', () => {
  const night = begin();
  standInView(night);
  chatterSaid(night.chatter, ask(night).reaction);
  const shooed = (seconds) => {
    night.raccoon.shoos += 1;
    return ask(night, {}, seconds).reaction;
  };
  assert.equal(shooed(3), null);
  assert.equal(shooed(6.9), null);
  // Ignored, not saved up.
  assert.equal(ask(night, {}, 0.1).reaction, null);
  assert.equal(shooed(0).when, 'shooed');
});

test('a line that was dropped does not hold up the next', () => {
  const night = begin();
  standInView(night);
  assert.equal(ask(night).reaction.when, 'sees him');
  night.raccoon.shoos = 1;
  assert.equal(ask(night, {}, 0.1).reaction.when, 'shooed');
});

test('a silly place is found once each visit', () => {
  const night = begin();
  visit(night, 'silly');
  const { raccoon, player } = night;
  const world = { player, floor, mop: { x: 6, y: 6.8, on: true } };
  for (let found = 0; found < 2; found += 1) {
    startVisit(raccoon, visits.silly, world);
    const glance = (away) => {
      look(night, away);
      stepRaccoon(raccoon, world, 1 / 30);
      return ask(night, {}, 1 / 30).reaction?.when;
    };
    assert.equal(glance(true), undefined);
    assert.equal(glance(false), 'silly');
    assert.equal(glance(true), undefined);
    assert.equal(glance(false), undefined);
    watch(night, { away: true });
  }
});

test('after the crash only the story is about him', () => {
  const done = begin();
  assert.deepEqual(visit(done, 'trot', { moment: 'done' }), ['sees him', 'crosses']);
  for (const moment of moments.slice(2)) {
    const night = begin();
    for (const name of ['trot', 'spill', 'sit', 'silly']) assert.deepEqual(visit(night, name, { moment }), [], moment);
    assert.deepEqual(visit(night, 'trot', { moment, each: shooOnce() }), [], moment);
  }
  const night = begin();
  const { raccoon, player } = night;
  comeOutBlue(raccoon, places.slushFoot, places.slushSeat);
  for (let i = 0; raccoon.doing !== 'sitting'; i += 1) {
    assert.ok(i < 600, 'he never sat');
    stepRaccoon(raccoon, { player, floor }, 0.1);
    look(night);
    assert.equal(ask(night, { moment: 'slush' }, 0.1).reaction, null);
  }
  shooRaccoon(raccoon, player);
  assert.equal(ask(night, { moment: 'slush' }, 0.1).reaction, null);
});

// Nothing is left to grumble about, so only remarks and things show.
const remarks = lines.filter((line) => line.when.startsWith('station'));

test('he remarks on each station once', () => {
  const night = begin(remarks);
  for (const station of [1, 2, 3]) {
    assert.deepEqual(says(ask(night, { station, onFor: 4.9 })), []);
    const [line] = ask(night, { station, onFor: 5 }).comments;
    assert.equal(line.when, `station ${station}`);
    // Tuned away before it was said.
    assert.deepEqual(says(ask(night, { station: 0, onFor: 9 })), []);
    chatterSaid(night.chatter, line);
    assert.deepEqual(says(ask(night, { station, onFor: 60 })), []);
  }
  const remarking = moments.filter((moment) =>
    ask(begin(remarks), { moment, station: 1, onFor: 5 }).comments.length > 0);
  assert.deepEqual(remarking, ['mopping', 'slush', 'last patch', 'lights']);
});

test('what he noticed goes first, then the station, then a grumble', () => {
  const night = begin();
  const { comments } = ask(night, { noticed: ['clock', 'dish'], station: 2, onFor: 5 }, 10);
  assert.deepEqual(comments.map((line) => line.when), ['notice clock', 'notice dish', 'station 2', 'grumble']);
});

test('with no lines he says nothing', () => {
  const night = begin([], () => assert.fail('chance was asked'));
  const nothing = { reaction: null, comments: [] };
  for (const moment of moments) {
    assert.deepEqual(ask(night, { moment, station: 1, onFor: 5, noticed: ['dish'], janitorQuietFor: 25 }, 10), nothing);
  }
  for (const name of ['trot', 'spill', 'sit', 'silly']) assert.deepEqual(visit(night, name), []);
  assert.deepEqual(visit(night, 'trot', { each: shooOnce() }), []);
  standInView(night);
  night.raccoon.shoos += 1;
  assert.deepEqual(ask(night), nothing);
});

test('a pause changes nothing', () => {
  const night = begin();
  chatterSaid(night.chatter, only('sees him'));
  assert.deepEqual(says(ask(night, {}, 9.9)), []);
  for (let i = 0; i < 100; i += 1) assert.deepEqual(ask(night), { reaction: null, comments: [] });
  assert.equal(says(ask(night, {}, 0.1)).length, 1);
});
