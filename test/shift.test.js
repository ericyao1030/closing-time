// A whole shift, from grime to lights out, played without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, radioSpot, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { words } from '../src/content/words.js';
import { clickLabel, clickTarget } from '../src/game/clicks.js';
import { createShift, playShift, report, songBroke } from '../src/game/shift.js';
import { addMess, grimeLeft, messCount, slushLeft } from '../src/rules/floor.js';
import { songNow } from '../src/rules/radio.js';
import { captionNow, clearTalk, isSaying } from '../src/rules/talk.js';
import { currentLesson } from '../src/rules/lessons.js';
import { isHidden, isPerched, startVisit } from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
import { eyesOpen } from '../src/rules/night.js';
import { always, cleanAll, near } from './raccoon-help.js';

const routes = createRoutes(room);
const lists = { tricks, sillyPlaces };
const [trot, , sit] = tricks;
const step = 1 / 32; // seconds; it adds up exactly, so a test can ask about one moment
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
// The left end of the middle aisle, facing the back wall.
const farLeft = { x: 1, y: 4.8, heading: 0 };
// Close enough to the switch, and looking straight at it.
const atSwitch = { x: 6.8, y: 7.4, heading: Math.PI, tilt: Math.atan2(-0.3, 1.6) };
const click = { ...still, click: true };

function newShift(pose = {}, lessonsDone = true) {
  const shift = createShift({ room, places, routes, lists, chance: always(0.4), lessonsDone });
  Object.assign(shift.player, pose);
  return shift;
}

function play(shift, seconds, wishes = still) {
  for (let i = 0; i < seconds / step; i += 1) playShift(shift, step, wishes);
}

function playUntil(shift, isDone, wishes = still) {
  for (let i = 0; !isDone(shift); i += 1) {
    assert.ok(i < 60 / step, `still ${shift.night.moment} and ${shift.raccoon.doing} after a minute`);
    playShift(shift, step, wishes);
  }
}

const isAt = (moment) => ({ night }) => night.moment === moment;
const isDoing = (doing) => ({ raccoon }) => raccoon.doing === doing;

// Everything is clean, but for one square where the mop will be from farLeft.
function leaveOneSquare({ floor }) {
  cleanAll(floor, room);
  floor.passes[34 * floor.columns + 10] = 1;
}

test('a new night starts fresh', () => {
  const shift = newShift();
  const { x, y, heading, tilt } = shift.player;
  assert.deepEqual({ x, y, heading, tilt }, room.start);
  near(shift.mop.x, 6);
  near(shift.mop.y, 6.8);
  assert.equal(shift.mop.on, false);
  assert.equal(grimeLeft(shift.floor), 9000);
  assert.equal(shift.night.moment, 'mopping');
  assert.ok(isHidden(shift.raccoon));
  assert.deepEqual(report(shift), { made: 0, cleaned: 0, shooed: 0, worked: 0 });
  assert.deepEqual([shift.hint, shift.hintAhead, shift.arrow], [null, false, null]);
  assert.equal(currentLesson(shift.lessons), null);
  assert.equal(currentLesson(newShift({}, false).lessons), 'look');
});

test('the last grime sends him home', () => {
  const shift = newShift();
  const { raccoon, player, floor } = shift;
  leaveOneSquare(shift);
  startVisit(raccoon, { trick: sit, place: { x: 6, y: 6.8 } }, shift);
  playUntil(shift, isDoing('sitting'));
  Object.assign(player, farLeft);
  playShift(shift, step, still);
  assert.deepEqual([shift.night.moment, raccoon.doing], ['mopping', 'sitting']);

  playShift(shift, step, { ...still, holdMop: true });
  assert.equal(grimeLeft(floor), 0);
  assert.equal(shift.night.moment, 'done');
  assert.equal(raccoon.doing, 'leaving');
  assert.equal(captionNow(shift.talk), words.captions.done);
  assert.equal(raccoon.shoos, 0);
});

// The last grime has just gone.
function justDone(pose = farLeft) {
  const shift = newShift(farLeft);
  leaveOneSquare(shift);
  playShift(shift, step, { ...still, holdMop: true });
  assert.equal(shift.night.moment, 'done');
  Object.assign(shift.player, pose);
  return shift;
}

test('the crash comes four seconds later', () => {
  const shift = justDone();
  const { floor, raccoon, talk, night } = shift;
  play(shift, 3.875);
  playShift(shift, 0.025, still);
  assert.ok(isHidden(raccoon));
  assert.deepEqual([night.moment, slushLeft(floor), raccoon.isBlue], ['done', 0, false]);
  assert.equal(captionNow(talk), words.captions.done);

  playShift(shift, 0.1, still);
  assert.deepEqual([night.moment, raccoon.isBlue, raccoon.doing], ['crash', true, 'squeezing out']);
  assert.ok(Object.values(words.crash).includes(captionNow(talk)));
  playShift(shift, step, still);
  assert.ok(slushLeft(floor) > 0);
  play(shift, 6);
  assert.equal(slushLeft(floor), 1800);
  assert.equal(night.moment, 'slush');
});

test('the crash waits for him to go', () => {
  const shift = newShift(farLeft);
  const { raccoon, night, talk } = shift;
  leaveOneSquare(shift);
  startVisit(raccoon, { trick: trot, place: { x: 4.5, y: 4.8, to: { x: 7.5, y: 4.8 } } }, shift);
  playUntil(shift, () => raccoon.doing === 'crossing' && raccoon.x > 6);
  playShift(shift, step, { ...still, holdMop: true });
  assert.deepEqual([night.moment, raccoon.doing], ['done', 'leaving']);
  // Without its caption, only he can hold up the crash.
  clearTalk(talk);
  let wait = 0;
  for (; !raccoon.isBlue; wait += step) {
    assert.equal(night.moment, 'done');
    assert.ok(wait < 60, `still ${raccoon.doing} after a minute`);
    playShift(shift, step, still);
  }
  assert.ok(wait > 1.5, `the crash came after ${wait} seconds`);
  assert.equal(night.moment, 'crash');
  assert.equal(raccoon.shoos, 0);
});

test('the crash says where it was', () => {
  const foot = places.slushFoot;
  const beside = { x: foot.x, y: 2.3 };
  const behindAMachine = { x: 8.5, y: 4.8 };
  const poses = {
    here: { ...beside, heading: 0 },
    ahead: { ...behindAMachine, heading: headingTo(behindAMachine, foot) },
    left: { ...beside, heading: Math.PI / 2 },
    right: { ...beside, heading: -Math.PI / 2 },
    behind: { ...beside, heading: Math.PI },
  };
  for (const [where, pose] of Object.entries(poses)) {
    const shift = justDone(pose);
    playUntil(shift, isAt('crash'));
    assert.equal(captionNow(shift.talk), words.crash[where]);
  }
});

// All the Slush the mop could reach. Taking it by hand saves walking about.
function clearSlush({ slush, blocked }) {
  slush.marks.forEach((mark, square) => {
    if (!blocked.has(square)) slush.marks[square] = 0;
  });
}

// Plays on until this moment, taking the Slush away once it has all landed.
function playTo(shift, moment) {
  playUntil(shift, () => {
    if (shift.night.moment === moment) return true;
    if (['slush', 'last patch'].includes(shift.night.moment)) clearSlush(shift.floor);
    return false;
  });
}

test('Raccoon Messes do not hold anything up', () => {
  const shift = newShift(farLeft);
  const { floor, raccoon, talk } = shift;
  leaveOneSquare(shift);
  [1, 3, 5, 7, 9].forEach((x, i) => addMess(floor, { id: i + 1, kind: 'drink', x, y: 7.9 }));
  playShift(shift, step, { ...still, holdMop: true });
  playTo(shift, 'crash');
  assert.equal(messCount(floor), 5);
  playTo(shift, 'lights');
  assert.deepEqual([messCount(floor), slushLeft(floor), isPerched(raccoon)], [5, 0, true]);
  assert.ok(isSaying(talk, words.captions.lightsOffMessy));
});

test('with no mess left he is only going home', () => {
  const shift = justDone();
  playTo(shift, 'lights');
  assert.ok(isSaying(shift.talk, words.captions.lightsOff));
  assert.ok(!isSaying(shift.talk, words.captions.lightsOffMessy));
});

test('he is blue once you see him sitting there', () => {
  const beside = { x: places.slushSeat.x - 1.5, y: places.slushSeat.y };
  const shift = justDone({ ...beside, heading: -Math.PI / 2 });
  const { talk, player } = shift;
  playTo(shift, 'slush');
  assert.ok(!isSaying(talk, words.captions.blue));
  player.heading = Math.PI / 2;
  playShift(shift, step, still);
  assert.ok(isSaying(talk, words.captions.blue));
});

test('the switch too early', () => {
  const { tooEarly } = words.captions;
  for (const moment of ['mopping', 'done', 'crash', 'slush', 'last patch']) {
    for (const on of [true, false]) {
      const shift = moment === 'mopping' ? newShift() : justDone();
      playTo(shift, moment);
      Object.assign(shift.player, { ...atSwitch, clickedOn: on });
      for (let clicks = 0; clicks < 3; clicks += 1) {
        playShift(shift, step, click);
        assert.equal(shift.night.moment, moment);
        assert.equal(shift.mop.on, on, `${moment}, mop ${on ? 'on' : 'off'}`);
        const said = [shift.talk.showing?.words, ...shift.talk.waiting].filter((line) => line === tooEarly);
        assert.equal(said.length, 1);
      }
    }
  }
});

// Everything is mopped, and you are looking at the switch.
function readyForLightsOut() {
  const shift = justDone(atSwitch);
  playTo(shift, 'lights');
  return shift;
}

test('the switch in time', () => {
  const shift = readyForLightsOut();
  shift.player.clickedOn = true;
  assert.ok(captionNow(shift.talk));
  playShift(shift, step, { ...click, holdMop: true });
  assert.equal(shift.night.moment, 'dark');
  assert.deepEqual([shift.mop.on, shift.player.clickedOn], [false, false]);
  assert.equal(captionNow(shift.talk), null);
});

test('the space bar never uses the switch', () => {
  const shift = readyForLightsOut();
  play(shift, 1, { ...still, holdMop: true });
  assert.deepEqual([shift.night.moment, shift.mop.on], ['lights', true]);
  assert.ok(!isSaying(shift.talk, words.captions.tooEarly));
});

// The lights have just gone out, and you are still looking at the switch.
function inTheDark() {
  const shift = readyForLightsOut();
  playShift(shift, step, click);
  assert.equal(shift.night.moment, 'dark');
  return shift;
}

function turnToHisEyes({ player }) {
  const { perch } = places;
  const away = Math.hypot(perch.x - player.x, perch.y - player.y);
  player.heading = headingTo(player, perch);
  player.tilt = Math.atan2(perch.height + tuning.raccoonEyeHeight - tuning.eyeHeight, away);
}

test('an excited second click does nothing', () => {
  const patient = inTheDark();
  const excited = inTheDark();
  const playBoth = () => {
    playShift(patient, step, still);
    playShift(excited, step, click);
    assert.equal(excited.night.moment, patient.night.moment);
    assert.equal(excited.mop.on, false);
    assert.equal(captionNow(excited.talk), null);
  };
  for (let clicks = 0; clicks < 5; clicks += 1) {
    assert.equal(clickTarget(excited), 'switch');
    playBoth();
  }
  assert.equal(patient.night.moment, 'dark');
  for (const shift of [patient, excited]) turnToHisEyes(shift);
  let frames = 0;
  for (; patient.night.moment === 'dark'; frames += 1) {
    assert.ok(frames < 60 / step, 'the dark never ended');
    playBoth();
  }
  // He is in view, so two blinks are enough.
  assert.ok(Math.abs(frames * step - tuning.darkBlinksTake) < 0.1, `${frames * step} seconds`);
  Object.assign(excited.player, atSwitch);
  assert.equal(clickTarget(excited), 'switch');
  playShift(excited, step, click);
  assert.deepEqual([excited.night.moment, excited.mop.on], ['ended', false]);
  assert.equal(captionNow(excited.talk), null);
});

const everything = { forward: 1, sideways: 1, turn: 0.1, tilt: 0.05, click: true, holdMop: true };

test('in the dark you can only look', () => {
  const shift = inTheDark();
  const { x, y, heading, tilt } = shift.player;
  assert.equal(clickTarget(shift), 'switch');
  playShift(shift, step, everything);
  assert.equal(shift.night.moment, 'dark');
  near(shift.player.heading, heading + 0.1);
  near(shift.player.tilt, tilt + 0.05);
  assert.deepEqual([shift.player.x, shift.player.y, shift.mop.on], [x, y, false]);
});

test('at the ending you cannot even look', () => {
  const shift = inTheDark();
  playUntil(shift, isAt('ended'));
  const player = { ...shift.player };
  assert.equal(clickTarget(shift), 'switch');
  playShift(shift, step, everything);
  assert.deepEqual(shift.player, player);
  assert.equal(shift.mop.on, false);
  assert.ok(shift.night.endedFor >= step);
});

test('lessons count how far you really moved', () => {
  const shift = newShift({ x: 0.25, y: 4.8, heading: -Math.PI / 2 }, false);
  const { lessons } = shift;
  play(shift, 0.5, { ...still, turn: Math.PI / 32 });
  assert.equal(currentLesson(lessons), 'walk');
  shift.player.heading = -Math.PI / 2;
  play(shift, 3, { ...still, forward: 1 });
  assert.equal(currentLesson(lessons), 'walk', 'pushing at the wall is not walking');
  play(shift, 1.25, { ...still, forward: -1 });
  assert.equal(currentLesson(lessons), 'mop');
  playShift(shift, step, click);
  assert.equal(currentLesson(lessons), 'stop');
  playShift(shift, step, click);
  assert.equal(currentLesson(lessons), null);
});

test('the space bar needs no lesson in stopping', () => {
  const shift = newShift({ x: 1, y: 4.8 }, false);
  shift.lessons.turned = tuning.lookLesson;
  shift.lessons.walked = tuning.walkLesson;
  play(shift, 0.5, { ...still, holdMop: true });
  assert.equal(currentLesson(shift.lessons), null);
});

test('a stain is a lesson until one is scrubbed', () => {
  const stain = { x: 6, y: 4.8 };
  const shift = newShift({ ...stain, y: stain.y + tuning.mopReach, heading: 0 }, false);
  Object.assign(shift.lessons, { turned: tuning.lookLesson, walked: tuning.walkLesson });
  const pass = () => {
    shift.player.heading = 0;
    playShift(shift, step, { ...still, holdMop: true });
    shift.player.heading = Math.PI;
    playShift(shift, step, still);
  };
  pass();
  assert.equal(currentLesson(shift.lessons), 'stain');
  pass();
  assert.equal(currentLesson(shift.lessons), 'stain');
  pass();
  assert.equal(currentLesson(shift.lessons), null);
});

const pointers = ({ hint, hintAhead, arrow }) => ({ hint, hintAhead, arrow });
const mopping = { ...still, holdMop: true };

test('the last grime gets an arrow at once, and a hint after 20 seconds', () => {
  const shift = newShift(farLeft);
  const { floor, player } = shift;
  floor.passes.fill(0);
  floor.passes[48 * floor.columns + 50] = 1; // well to the right, along the aisle
  playShift(shift, step, mopping);
  assert.deepEqual(pointers(shift), { hint: null, hintAhead: false, arrow: 'right' });
  play(shift, 20 - 2 * step, mopping);
  assert.equal(shift.hint, null);
  playShift(shift, step, mopping);
  assert.deepEqual(pointers(shift), { hint: 'grime', hintAhead: false, arrow: 'right' });
  playShift(shift, step, still);
  assert.deepEqual(pointers(shift), { hint: 'mop', hintAhead: false, arrow: 'right' });
  player.heading = Math.PI / 2;
  playShift(shift, step, mopping);
  assert.deepEqual(pointers(shift), { hint: 'grime', hintAhead: true, arrow: null });
});

test('the hint in the Lights moment is about the switch', () => {
  const shift = readyForLightsOut();
  play(shift, 20);
  assert.deepEqual(pointers(shift), { hint: 'switch', hintAhead: true, arrow: null });
  playShift(shift, step, { ...still, turn: 2 });
  assert.deepEqual(pointers(shift), { hint: 'switch', hintAhead: false, arrow: 'left' });
});

test('in the dark the arrow finds his eyes', () => {
  const shift = readyForLightsOut();
  playShift(shift, step, { ...click, turn: -2 });
  play(shift, 2.5);
  assert.deepEqual(pointers(shift), { hint: null, hintAhead: false, arrow: null });
  play(shift, 0.5);
  assert.equal(shift.arrow, 'left');
  playShift(shift, step, { ...still, turn: -0.8, tilt: -1 });
  assert.equal(shift.arrow, 'up');
  playShift(shift, step, { ...still, tilt: 1.5 });
  assert.equal(shift.arrow, null);
});

test('the arrow and the hint can point at different things', () => {
  // The Slush machine is behind you, and the last of the Slush is just ahead.
  const shift = justDone({ x: 11, y: 4, heading: Math.PI });
  const { floor, player, night } = shift;
  playTo(shift, 'slush');
  clearSlush(floor);
  for (const row of [45, 46]) floor.slush.marks.fill(1, row * floor.columns + 106, row * floor.columns + 108);
  play(shift, 20, mopping);
  assert.equal(night.hasSeenCrash, false);
  assert.deepEqual(pointers(shift), { hint: 'slush', hintAhead: true, arrow: 'right' });

  // Once you have seen where it was, the arrow helps with the Slush.
  player.heading = 0;
  playShift(shift, step, mopping);
  assert.deepEqual(pointers(shift), { hint: 'slush', hintAhead: false, arrow: 'left' });
});

test('a hint with nothing left to reach points nowhere', () => {
  const shift = justDone();
  playTo(shift, 'last patch');
  playShift(shift, step, still);
  clearSlush(shift.floor);
  Object.assign(shift.night, { stuckFor: tuning.hintAfter, hasSeenCrash: true });
  playShift(shift, step, mopping);
  assert.equal(shift.night.moment, 'last patch');
  assert.deepEqual(pointers(shift), { hint: 'slush', hintAhead: false, arrow: null });
});

test('the last patch is cleaned at once if the mop is on it', () => {
  const { x, y } = places.slushSeat;
  const shift = justDone({ x: x + 0.1 - tuning.mopReach, y, heading: Math.PI / 2 });
  const { floor, night } = shift;
  playTo(shift, 'slush');
  clearSlush(floor);
  playShift(shift, step, mopping);
  assert.equal(night.moment, 'last patch');
  assert.ok(slushLeft(floor) > 0);
  playShift(shift, step, mopping);
  assert.equal(slushLeft(floor), 0);
});

// Everything that can change. What he was given at the start, and his next act, cannot be copied.
function snapshot({ player, floor, raccoon, night, lessons, talk, pointer, mop, hint, hintAhead, arrow }) {
  const him = Object.fromEntries(Object.entries(raccoon)
    .filter(([name, value]) => !['routes', 'lists'].includes(name) && typeof value !== 'function'));
  return globalThis.structuredClone({
    player, floor, him, night, lessons, talk, pointer, mop, hint, hintAhead, arrow,
  });
}

test('a pause freezes everything', () => {
  const halfway = {
    'the Slush': () => {
      const shift = justDone();
      playTo(shift, 'crash');
      play(shift, 3);
      assert.ok(slushLeft(shift.floor) > 0 && slushLeft(shift.floor) < 1800);
      return shift;
    },
    'a caption': () => {
      const shift = justDone();
      play(shift, 2);
      assert.equal(captionNow(shift.talk), words.captions.done);
      return shift;
    },
    'his stroll': () => {
      const shift = justDone();
      playTo(shift, 'last patch');
      play(shift, 1);
      assert.equal(shift.raccoon.doing, 'strolling');
      return shift;
    },
    'a blink': () => {
      const shift = inTheDark();
      turnToHisEyes(shift);
      play(shift, 1);
      assert.ok(eyesOpen(shift.night) < 1);
      return shift;
    },
  };
  for (const [name, begin] of Object.entries(halfway)) {
    const paused = begin();
    const twin = begin();
    const before = snapshot(paused);
    for (let i = 0; i < 100; i += 1) playShift(paused, 0, still);
    assert.deepEqual(snapshot(paused), before, name);
    play(paused, 2);
    play(twin, 2);
    assert.deepEqual(snapshot(paused), snapshot(twin), name);
    assert.notDeepEqual(snapshot(paused), before, name);
  }
});

test('the report counts what happened', () => {
  const shift = newShift(farLeft);
  const { floor, raccoon, player } = shift;
  const clickOnHim = () => {
    Object.assign(player, { x: raccoon.x - 1.5, y: raccoon.y, heading: Math.PI / 2 });
    playShift(shift, step, click);
  };
  const visit = (from, to, isTime) => {
    Object.assign(player, farLeft);
    startVisit(raccoon, { trick: trot, place: { ...from, to } }, shift);
    playUntil(shift, isTime);
    clickOnHim();
    assert.equal(raccoon.doing, 'leaving');
  };
  const isCrossingPast = (x) => () => raccoon.doing === 'crossing' && raccoon.x > x;

  leaveOneSquare(shift);
  visit({ x: 4.5, y: 4.8 }, { x: 7.5, y: 4.8 }, isCrossingPast(6));
  clickOnHim(); // he is leaving already
  playUntil(shift, isDoing('hidden'));
  leaveOneSquare(shift); // mops up the first trail
  visit({ x: 8, y: 1.9 }, { x: 11, y: 1.9 }, isCrossingPast(9.5));
  playUntil(shift, isDoing('hidden'));
  visit({ x: 4.5, y: 4.8 }, { x: 7.5, y: 4.8 }, isDoing('staring'));
  playUntil(shift, isDoing('hidden'));
  assert.equal(messCount(floor), 1);
  assert.deepEqual(report(shift), { made: 2, cleaned: 1, shooed: 3, worked: 0 });

  Object.assign(player, farLeft);
  playShift(shift, step, mopping);
  playTo(shift, 'slush');
  assert.equal(messCount(floor), 0);
  clickOnHim();
  clickOnHim();
  assert.deepEqual(report(shift), { made: 2, cleaned: 1, shooed: 4, worked: 0 });
});

test('large and small steps tell the same story', () => {
  const tellStory = (perSecond) => {
    const shift = newShift(atSwitch);
    const { floor, night } = shift;
    cleanAll(floor, room);
    floor.passes[87 * floor.columns + 67] = 1; // under the mop
    const story = [];
    for (let frame = 0; night.moment !== 'ended'; frame += 1) {
      const time = frame / perSecond;
      assert.ok(time < 120, `still ${night.moment} after two minutes`);
      if (time === 20 || time === 25) clearSlush(floor);
      playShift(shift, 1 / perSecond, { ...still, holdMop: time >= 1 && time < 2, click: time === 35 });
      if (night.moment !== (story.at(-1)?.moment ?? 'mopping')) story.push({ moment: night.moment, time });
    }
    return story;
  };
  const [small, large] = [tellStory(120), tellStory(30)];
  const order = ['done', 'crash', 'slush', 'last patch', 'lights', 'dark', 'ended'];
  assert.deepEqual(small.map(({ moment }) => moment), order);
  assert.deepEqual(large.map(({ moment }) => moment), order);
  small.forEach(({ moment, time }, i) => {
    assert.ok(Math.abs(time - large[i].time) <= 0.1, `${moment}: ${time} and ${large[i].time}`);
  });
});

// Close enough to the radio, and looking straight at it.
const atRadio = { x: 6.4, y: radioSpot.y, heading: -Math.PI / 2, tilt: Math.atan2(radioSpot.height - tuning.eyeHeight, 1.4) };

function clickRadioFrom(shift) {
  Object.assign(shift.player, atRadio);
  playShift(shift, step, click);
}

test('it works in every moment until lights out', () => {
  for (const moment of ['mopping', 'done', 'crash', 'slush', 'last patch', 'lights']) {
    const shift = moment === 'mopping' ? newShift() : justDone();
    playTo(shift, moment);
    Object.assign(shift.player, atRadio);
    assert.equal(clickLabel(shift), 'radioOn', moment);
    playShift(shift, step, click);
    assert.deepEqual([shift.radio.station, clickLabel(shift)], [1, 'radioNext'], moment);
  }
  const shift = inTheDark();
  for (const moment of ['dark', 'ended']) {
    playUntil(shift, isAt(moment));
    Object.assign(shift.player, atRadio);
    assert.equal(clickLabel(shift), null, moment);
    playShift(shift, step, click);
    assert.equal(shift.radio.station, 0, moment);
  }
});

test('quick clicks leave one caption', () => {
  const shift = newShift(atRadio);
  for (let i = 0; i < 9; i += 1) playShift(shift, step, click);
  assert.equal(shift.radio.station, 1);
  assert.equal(captionNow(shift.talk), words.radio.tuning[1]);
  assert.deepEqual([shift.talk.waiting, shift.talk.reaction], [[], null]);
  play(shift, tuning.captionTime);
  assert.equal(captionNow(shift.talk), null);
});

test('lights out turns it off', () => {
  const shift = readyForLightsOut();
  clickRadioFrom(shift);
  assert.equal(shift.radio.station, 1);
  Object.assign(shift.player, atSwitch);
  playShift(shift, step, click);
  assert.deepEqual([shift.night.moment, shift.radio.station], ['dark', 0]);
  play(shift, 1);
  assert.equal(captionNow(shift.talk), null);
});

test('a broken song brings static', () => {
  const shift = newShift(atRadio);
  playShift(shift, step, click);
  songBroke(shift, songNow(shift.radio).file);
  playShift(shift, step, still);
  assert.equal(captionNow(shift.talk), words.radio.static);
  // Coming back to the station, the click says so itself.
  for (let i = 0; i < 4; i += 1) playShift(shift, step, click);
  assert.equal(captionNow(shift.talk), words.radio.static);

  leaveOneSquare(shift);
  Object.assign(shift.player, farLeft);
  playShift(shift, step, { ...still, holdMop: true });
  playTo(shift, 'lights');
  Object.assign(shift.player, atSwitch);
  playShift(shift, step, click);
  playUntil(shift, isAt('ended'));
});

test('a new night starts with the radio off', () => {
  const last = newShift(atRadio);
  playShift(last, step, click);
  assert.equal(last.radio.station, 1);
  assert.equal(newShift().radio.station, 0);
});
