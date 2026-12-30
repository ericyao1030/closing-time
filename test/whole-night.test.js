// Whole nights in the real arcade, from the first click to the ending, played by
// pretend players who can only walk, look, click and hold the space bar.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { createShift, playShift, report } from '../src/game/shift.js';
import { currentLesson, hasLearntMop } from '../src/rules/lessons.js';
import { createRoutes } from '../src/rules/routes.js';
import { isInView } from '../src/rules/sight.js';
import { createNightPlayer, createPlayerRoutes, kinds } from './night-player.js';
import { numbersFrom } from './raccoon-help.js';

const seconds = 1 / 30;
const longestNight = 25 * 60; // seconds
const nightsEach = 6;
const story = ['mopping', 'done', 'crash', 'slush', 'last patch', 'lights', 'dark', 'ended'];
const hintMoments = ['mopping', 'crash', 'slush', 'last patch', 'lights'];
const routes = createRoutes(room);
const playerRoutes = createPlayerRoutes(room);

const countAbove0 = (marks) => marks.reduce((sum, mark) => sum + (mark > 0 ? 1 : 0), 0);

function canSeeHim({ player, raccoon }) {
  if (['waiting', 'hidden'].includes(raccoon.doing)) return false;
  // The machine he sits on does not hide him.
  return isInView(player, raccoon, room.machines.filter((each) => raccoon.height === 0 || each !== raccoon.gap.machine));
}

// Counts shoos and messes from what changes, without asking the game's own counters.
function createCounts({ floor, raccoon }) {
  const goingHome = ['hopping down', 'leaving', 'looking back'];
  const made = new Set();
  const cleaned = new Set();
  let shooed = 0;
  let before = { doing: raccoon.doing, isRunning: false, isTried: false };
  let messes = new Map();
  return {
    note() {
      const { doing, isRunning, isTried } = raccoon;
      // He runs once shooed, but hurrying him when he was leaving anyway is no shoo.
      if (isRunning && !before.isRunning && !goingHome.includes(before.doing)) shooed += 1;
      if (isTried && !before.isTried) shooed += 1;
      before = { doing, isRunning, isTried };

      for (const [id, squares] of messes) {
        const isUnderSlush = squares.some((square) => floor.slush.marks[square] > 0);
        if (!floor.messes.has(id) && !isUnderSlush) cleaned.add(id);
      }
      messes = new Map([...floor.messes].map(([id, mess]) => [id, [...mess.squares]]));
      for (const id of messes.keys()) {
        made.add(id);
        // A trail can go on after its first prints were mopped.
        cleaned.delete(id);
      }
    },
    total: () => ({ made: made.size, cleaned: cleaned.size, shooed, worked: 0 }),
  };
}

// Says how long it is since the player last got anywhere, from the floor itself.
function createProgress({ floor, night, lessons, player }) {
  const toSwitch = () => Math.hypot(places.lightSwitch.x - player.x, places.lightSwitch.y - player.y);
  const passes = floor.passes.slice();
  const slush = floor.slush.marks.slice();
  let { moment } = night;
  let mark = Infinity;
  let frames = 0;

  const hasWiped = (then, now) => {
    if (Buffer.compare(then, now) === 0) return false;
    const isWiped = then.some((was, square) => now[square] < was);
    then.set(now);
    return isWiped;
  };
  return () => {
    const wipedGrime = hasWiped(passes, floor.passes);
    const wipedSlush = hasWiped(slush, floor.slush.marks);
    const metresNearer = moment === 'lights' ? Math.floor((mark - toSwitch()) / tuning.switchProgress) : 0;
    const gotSomewhere = wipedGrime || wipedSlush || metresNearer > 0 || night.moment !== moment;
    // Progress came as you crossed the whole metre, a little before this frame ended.
    if (metresNearer > 0) mark -= metresNearer * tuning.switchProgress;
    if (night.moment !== moment) mark = toSwitch();
    moment = night.moment;
    frames = gotSomewhere || !hasLearntMop(lessons) ? 0 : frames + 1;
    return frames;
  };
}

function watchNight(kind, seed, lessonsDone = false) {
  const shift = createShift({
    room, places, routes, lists: { tricks, sillyPlaces }, chance: numbersFrom(seed), lessonsDone,
  });
  const { night, floor, raccoon, lessons } = shift;
  const wishesAt = createNightPlayer(kind, shift, playerRoutes, numbersFrom(1000 + seed));
  const counts = createCounts(shift);
  const framesStuck = createProgress(shift);
  const framesToHint = tuning.hintAfter / seconds;
  const seen = {
    name: `${kind} night ${seed}`, kind, moments: [{ moment: night.moment, time: 0 }], length: null,
    firstReport: report(shift), seenAt: null, hintsShown: 0, wrongHints: [], lessonsShown: new Set(),
    mostSlush: 0, slushAtLights: null,
  };
  let framesInView = 0;

  for (let frame = 1; night.moment !== 'ended' && frame * seconds <= longestNight; frame += 1) {
    playShift(shift, seconds, wishesAt((frame - 1) * seconds));
    const time = frame * seconds;
    counts.note();

    if (canSeeHim(shift)) framesInView += 1;
    if (seen.seenAt === null && framesInView * seconds >= 1) seen.seenAt = time;

    const stuck = framesStuck();
    // Rounding may put the hint one frame either side, so that frame is not judged.
    if (hintMoments.includes(night.moment) && Math.abs(stuck - framesToHint) > 1) {
      const isDue = stuck > framesToHint;
      if (isDue) seen.hintsShown += 1;
      if (isDue !== (shift.hint !== null)) {
        seen.wrongHints.push({ time, moment: night.moment, stuckFor: stuck * seconds, hint: shift.hint });
      }
    }

    const lesson = currentLesson(lessons);
    if (lesson) seen.lessonsShown.add(lesson);

    if (night.moment !== seen.moments.at(-1).moment) {
      seen.moments.push({ moment: night.moment, time });
      if (night.moment === 'lights') seen.slushAtLights = countAbove0(floor.slush.marks);
    }
    if (night.moment === 'crash') seen.mostSlush = Math.max(seen.mostSlush, countAbove0(floor.slush.marks));
    if (night.moment === 'ended') seen.length = time;
  }
  // Where a night that never ended got to, so that the failure says what to look at.
  const { x, y } = shift.player;
  seen.last = { moment: night.moment, doing: raccoon.doing, player: { x, y } };
  return Object.assign(seen, { report: report(shift), counted: counts.total() });
}

// Played once, because every test asks about the same nights.
const nights = Object.keys(kinds).flatMap((kind, group) =>
  Array.from({ length: nightsEach }, (_, i) => watchNight(kind, group * nightsEach + i + 1)));
const secondNights = Object.keys(kinds).map((kind, group) => watchNight(kind, 101 + group, true));

const momentNames = ({ moments }) => moments.map(({ moment }) => moment);

test('every night reaches the ending', () => {
  const stuck = nights.filter(({ length }) => length === null);
  assert.deepEqual(stuck.map(({ name, last }) => ({ name, last })), []);
});

test('the moments come in order', () => {
  for (const night of nights) assert.deepEqual(momentNames(night), story, night.name);
});

test('his first prank is in view within two minutes', () => {
  const missed = nights.filter(({ seenAt }) => seenAt === null || seenAt > 2 * 60);
  assert.deepEqual(missed.map(({ name, seenAt }) => ({ name, seenAt })), []);
});

test('a player who stops gets a hint', () => {
  const dawdlers = nights.filter(({ kind }) => kind === 'dawdler');
  for (const { name, hintsShown, wrongHints } of dawdlers) {
    assert.deepEqual(wrongHints.slice(0, 1), [], name);
    assert.ok(hintsShown > 0, `${name} never waited long enough for a hint`);
  }
});

test('the Slush is all gone before the lights', () => {
  for (const { name, mostSlush, slushAtLights } of nights) {
    assert.ok(mostSlush > 0, `${name} had no Slush`);
    assert.equal(slushAtLights, 0, name);
  }
});

test('the report matches what was seen', () => {
  for (const night of nights) assert.deepEqual(night.report, night.counted, night.name);
  for (const count of ['made', 'cleaned', 'shooed']) {
    assert.ok(nights.some(({ counted }) => counted[count] > 0), `no night had any ${count}`);
  }
});

test('you can play again straight away', () => {
  for (const { name, moments, lessonsShown, firstReport, ...night } of secondNights) {
    assert.deepEqual(moments.map(({ moment }) => moment), story, `${name}: ${JSON.stringify(night.last)}`);
    assert.deepEqual([...lessonsShown], [], name);
    assert.deepEqual(firstReport, { made: 0, cleaned: 0, shooed: 0, worked: 0 }, name);
    assert.deepEqual(night.report, night.counted, name);
  }
});
