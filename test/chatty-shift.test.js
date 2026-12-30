// A whole shift with every voice in it, played without a browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lines } from '../src/content/lines.js';
import { places, radioSpot, room, things } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { words } from '../src/content/words.js';
import { createShift, playShift } from '../src/game/shift.js';
import { startVisit } from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
import { captionNow } from '../src/rules/talk.js';
import { always, cleanAll, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);
const lists = { tricks, sillyPlaces };
const step = 1 / 32; // seconds; it adds up exactly, so a test can ask about one moment
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const click = { ...still, click: true };
// Close enough to the radio, and looking straight at it.
const atRadio = { x: 6.4, y: radioSpot.y, heading: -Math.PI / 2, tilt: Math.atan2(radioSpot.height - tuning.eyeHeight, 1.4) };

function newShift({ pose = atRadio, chance = always(0.4), talkChance = always(0), ...rest } = {}) {
  const shift = createShift({ room, places, routes, lists, chance, talkChance, lessonsDone: true, ...rest });
  Object.assign(shift.player, pose);
  return shift;
}

function play(shift, seconds, wishes = still) {
  for (let i = 0; i < seconds / step; i += 1) playShift(shift, step, wishes);
}

// Every caption and every quiet, in order, each with its length to the nearest second.
function listen(shift, seconds, wishes = still) {
  const heard = [];
  for (let i = 0; i < seconds / step; i += 1) {
    playShift(shift, step, wishes);
    const caption = captionNow(shift.talk);
    if (heard.length === 0 || heard.at(-1).caption !== caption) heard.push({ caption, frames: 0 });
    heard.at(-1).frames += 1;
  }
  return heard.map(({ caption, frames }) => [caption, Math.round(frames * step)]);
}

function tuneTo(shift, station) {
  Object.assign(shift.player, atRadio);
  for (let i = 0; i < station; i += 1) playShift(shift, step, click);
  assert.equal(shift.radio.station, station);
}

test('a quiet shift has no chatter', () => {
  for (const station of [1, 2, 3]) {
    const shift = createShift({ room, places, routes, lists, chance: always(0.4), lessonsDone: true });
    tuneTo(shift, station);
    assert.deepEqual(listen(shift, 600), [[words.radio.tuning[station], 4], [null, 596]]);
  }
});

test('a new line is one new entry', () => {
  const shift = newShift({ lines: [{ when: 'grumble', says: 'Made up.' }] });
  play(shift, 10 - step);
  assert.equal(captionNow(shift.talk), null);
  playShift(shift, step, still);
  assert.equal(captionNow(shift.talk), 'Made up.');
});

test('his jokes never change what the raccoon does', () => {
  const pose = { x: 6, y: 4.8, heading: 0 };
  const quiet = newShift({ pose, chance: numbersFrom(7) });
  const chatty = newShift({ pose, chance: numbersFrom(7), lines, talkChance: numbersFrom(1) });
  const seen = new Set();
  const said = new Set();
  for (let i = 0; i < 300 / step; i += 1) {
    // Round and round the middle of the room, mopping.
    const wishes = { ...still, forward: 1, turn: 0.02, holdMop: true };
    playShift(quiet, step, wishes);
    playShift(chatty, step, wishes);
    const [him, twin] = [quiet, chatty].map(({ raccoon: { x, y, height, heading, doing } }) => ({ x, y, height, heading, doing }));
    assert.deepEqual(twin, him, `frame ${i}`);
    seen.add(him.doing);
    said.add(captionNow(chatty.talk));
  }
  assert.ok(seen.has('leaving') && said.size > 5, `${[...seen]} and ${said.size} captions`);
});

const says = (line) => [line.says].flat()[0];
const only = (...wanted) => lines.filter((line) => wanted.includes(line.when) || wanted.includes(says(line)));
const bev = "Tonight's sponsor is Bev's Video Rental!";
const [, spill] = tricks;
const beforeYou = { x: 6, y: 4.4, cup: { x: 6, y: 4.8 } };

function playUntil(shift, isDone, wishes = still) {
  for (let i = 0; !isDone(shift); i += 1) {
    assert.ok(i < 60 / step, `still ${shift.night.moment}, and ${captionNow(shift.talk)}, after a minute`);
    playShift(shift, step, wishes);
  }
}

const isShowing = (caption) => ({ talk }) => captionNow(talk) === caption;
const lookAhead = (shift) => Object.assign(shift.player, { heading: 0, tilt: 0 });

// Brings him out with a cup, which goes over in front of you.
function startSpill(shift) {
  lookAhead(shift);
  startVisit(shift.raccoon, { trick: spill, place: beforeYou }, shift);
}

test('the raccoon cuts off the host, who picks up again', () => {
  const [, answer] = only(bev)[0].says;
  const shift = newShift({ lines: only(bev, 'cup') });
  tuneTo(shift, 3);
  playUntil(shift, isShowing(`Radio: ${bev}`));
  play(shift, 1);
  startSpill(shift);
  // His second caption is on by the time the cup goes over.
  playUntil(shift, ({ raccoon }) => raccoon.doing === 'pushing');
  playUntil(shift, isShowing(`Radio: ${answer}`));
  playUntil(shift, ({ raccoon }) => raccoon.litter.length > 0);
  assert.equal(captionNow(shift.talk), 'You brought that from home?');
  assert.deepEqual(listen(shift, 11), [
    ['You brought that from home?', 4], [null, 2], [`Radio: ${answer}`, 4], [null, 1],
  ]);
});

// The left end of the middle aisle, facing the back wall.
const farLeft = { x: 1, y: 4.8, heading: 0, tilt: 0 };
const mopping = { ...still, holdMop: true };

// Everything is clean, but for one square where the mop will be from farLeft.
function leaveOneSquare({ floor }) {
  cleanAll(floor, room);
  floor.passes[34 * floor.columns + 10] = 1;
}

function mopLastSquare(shift) {
  Object.assign(shift.player, farLeft);
  playShift(shift, step, mopping);
  assert.equal(shift.night.moment, 'done');
}

test('the story cuts off the host', () => {
  const shift = newShift({ lines: only(bev) });
  leaveOneSquare(shift);
  tuneTo(shift, 3);
  playUntil(shift, isShowing(`Radio: ${bev}`));
  play(shift, 1);
  assert.equal(captionNow(shift.talk), `Radio: ${bev}`);
  mopLastSquare(shift);
  assert.equal(captionNow(shift.talk), words.captions.done);
});

test('the crash waits for the last caption, even after a raccoon line', () => {
  const shift = newShift({ lines: only('cup') });
  leaveOneSquare(shift);
  startSpill(shift);
  playUntil(shift, isShowing('You brought that from home?'));
  play(shift, 1 - 2 * step);
  mopLastSquare(shift);
  assert.equal(shift.talk.showing.shownFor, 1);
  assert.equal(captionNow(shift.talk), 'You brought that from home?');
  const heard = [];
  for (let i = 0; shift.night.moment === 'done'; i += 1) {
    assert.ok(i < 60 / step, 'the crash never came');
    playShift(shift, step, still);
    heard.push(captionNow(shift.talk));
  }
  const { done } = words.captions;
  // Three seconds of the raccoon line, four of the last caption, and then the frame with the crash.
  assert.equal(heard.indexOf(done), 3 / step - 1);
  assert.equal(heard.filter((caption) => caption === done).length, 4 / step);
  assert.ok(Object.values(words.crash).includes(heard.at(-1)));
  assert.equal(heard.length, 7 / step);
});

test('he asks if anyone heard that', () => {
  const afterTheCrash = (station) => {
    const shift = newShift({ lines: only('host after crash') });
    leaveOneSquare(shift);
    mopLastSquare(shift);
    tuneTo(shift, station);
    playUntil(shift, ({ night }) => night.moment === 'crash');
    return listen(shift, 13).slice(1);
  };
  assert.deepEqual(afterTheCrash(3), [
    [null, 2], ['Radio: ...Did anybody else hear that?', 4], ['Radio: No? Great! On with the show!', 3],
  ]);
  assert.deepEqual(afterTheCrash(1), [[null, 9]]);
});

test('he mentions a note once', () => {
  const [note] = only('notice feeding note');
  const shift = newShift({ pose: { x: 6, y: 7.6, heading: -Math.PI / 2, tilt: 0 }, lines });
  const said = [];
  const go = (seconds, wishes) => {
    said.push(...listen(shift, seconds, wishes).map(([caption]) => caption).filter((caption) => caption === note.says));
  };
  go(1.25, { ...still, forward: 1 });
  assert.deepEqual(said, []);
  go(step, { ...still, turn: Math.PI / 2 });
  go(5);
  assert.deepEqual(said, [note.says]);
  // Away up the aisle and back.
  go(step, { ...still, turn: Math.PI / 2 });
  go(1.5, { ...still, forward: 1 });
  go(1.5, { ...still, forward: -1 });
  go(step, { ...still, turn: -Math.PI / 2 });
  go(60);
  assert.deepEqual(said, [note.says]);
});

// Close enough to the switch, and looking straight at it.
const atSwitch = { x: 5.4, y: 6.3, heading: Math.PI / 2, tilt: Math.atan2(0.1, 1.6) };

function useSwitch(shift) {
  Object.assign(shift.player, atSwitch);
  playShift(shift, step, click);
  assert.equal(shift.night.moment, 'dark');
}

const isKind = (kind, who) => ({ talk }) => talk.showing?.kind === kind && talk.showing.who === who;
const notHost = lines.filter((line) => line.when !== 'host');
const [asksUs] = only('Is anybody out there?');

test('lights out ends every voice', () => {
  const voices = {
    bit: isKind('bit', 'host'),
    answer: isKind('bit', 'janitor'),
    comment: isKind('comment', 'janitor'),
    'raccoon line': isKind('reaction', 'janitor'),
  };
  for (const [name, isSpeaking] of Object.entries(voices)) {
    const shift = newShift({ lines: [...notHost, asksUs] });
    tuneTo(shift, 3);
    if (name === 'raccoon line') startSpill(shift);
    playUntil(shift, isSpeaking);
    play(shift, 1);
    assert.ok(isSpeaking(shift), name);
    // Set by hand, as a raccoon line can never last until the real moment.
    shift.night.moment = 'lights';
    useSwitch(shift);
    assert.equal(captionNow(shift.talk), null, name);
    assert.deepEqual(listen(shift, 60), [[null, 60]], name);
    assert.equal(shift.night.moment, 'ended');
  }
});

// Plays on to the Lights moment, taking the Slush away by hand once it has landed.
function playToLights(shift) {
  playUntil(shift, ({ night, floor: { slush, blocked } }) => {
    if (['slush', 'last patch'].includes(night.moment)) {
      slush.marks.forEach((mark, square) => {
        if (!blocked.has(square)) slush.marks[square] = 0;
      });
    }
    return night.moment === 'lights';
  });
}

test('play again and everything is back', () => {
  const start = () => newShift({ lines, talkChance: numbersFrom(3) });
  const tuesday = "I asked for Tuesday off. It's Tuesday.";
  const evening = 'Radio: Goooood evening, night owls! All... some of you!';
  const captions = (shift, seconds) => listen(shift, seconds).map(([caption]) => caption).filter(Boolean);

  const last = start();
  // In the back left corner, looking at the dish.
  const { x, y } = things.find(({ name }) => name === 'dish');
  const from = { x: 1, y: 1.4 };
  Object.assign(last.player, { ...from, heading: headingTo(from, { x, y }), tilt: Math.atan2(-tuning.eyeHeight, Math.hypot(0.8, 1.2)) });
  assert.deepEqual(captions(last, 14), ["That's not mine.", tuesday]);
  leaveOneSquare(last);
  tuneTo(last, 3);
  assert.ok(captions(last, 30).includes(evening));
  assert.equal(last.noticing.crackers, 6);
  mopLastSquare(last);
  playToLights(last);
  Object.assign(last.player, { x: 6, y: 4.8, heading: Math.PI });
  const goodnight = captions(last, 120);
  const signOff = goodnight.indexOf("Radio: That's all from me, night owls! Drive safe!");
  assert.ok(signOff >= 0);
  assert.deepEqual(goodnight.slice(signOff).filter((caption) => caption.startsWith('Radio: ')), [
    "Radio: That's all from me, night owls! Drive safe!", "Radio: And mind that floor. It's wet.",
  ]);
  useSwitch(last);
  playUntil(last, ({ night }) => night.moment === 'ended');

  const next = start();
  assert.deepEqual([next.radio.station, next.noticing.crackers], [0, 7]);
  assert.deepEqual(captions(next, 14), [tuesday]);
  tuneTo(next, 3);
  assert.ok(captions(next, 30).includes(evening));
});

// Everything the voices keep. The source of chance cannot be copied.
function voicesNow({ talk, radio, noticing, chatter }) {
  return globalThis.structuredClone({
    talk, radio, noticing, chatter: { ...chatter, book: { ...chatter.book, chance: null } },
  });
}

test('a pause freezes every voice', () => {
  const halfway = {
    'a bit': isKind('bit', 'host'),
    'a comment': isKind('comment', 'janitor'),
    'a wait': ({ talk, radio }) => !talk.showing && radio.onFor > 4,
  };
  for (const [name, isTime] of Object.entries(halfway)) {
    const begin = () => {
      const shift = newShift({ lines, chance: numbersFrom(5), talkChance: numbersFrom(6) });
      tuneTo(shift, 3);
      playUntil(shift, isTime);
      play(shift, 0.5);
      assert.ok(isTime(shift), name);
      return shift;
    };
    const paused = begin();
    const twin = begin();
    const before = voicesNow(paused);
    for (let i = 0; i < 100; i += 1) playShift(paused, 0, still);
    assert.deepEqual(voicesNow(paused), before, name);
    const heard = listen(paused, 60);
    assert.ok(heard.length > 5, name);
    assert.deepEqual(heard, listen(twin, 60), name);
    assert.deepEqual(voicesNow(paused), voicesNow(twin), name);
  }
});
