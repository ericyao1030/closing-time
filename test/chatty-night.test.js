// Whole nights with every voice in them, on each station and with the radio off, listened
// to only through the captions. No sound is made.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lines } from '../src/content/lines.js';
import { places, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { words } from '../src/content/words.js';
import { createShift, playShift } from '../src/game/shift.js';
import { createRoutes } from '../src/rules/routes.js';
import { captionNow, speechNow } from '../src/rules/talk.js';
import { createPlayerRoutes, kinds } from './night-player.js';
import { createRadioPlayer } from './radio-player.js';
import { numbersFrom } from './raccoon-help.js';

const seconds = 1 / 30;
const longestNight = 25 * 60; // seconds
const captionFrames = tuning.captionTime / seconds;
const settings = [0, 1, 2, 3]; // clicks on the radio, which is also the station it ends on
const nightsEach = 2;
const story = ['mopping', 'done', 'crash', 'slush', 'last patch', 'lights', 'dark', 'ended'];
const routes = createRoutes(room);
const playerRoutes = createPlayerRoutes(room);

// What each caption is, worked out from the words alone, without asking Talk.
const reactions = ['sees him', 'shooed', 'cup', 'crosses', 'sits', 'silly'];
const known = new Map();
const learn = (caption, about) => {
  assert.ok(!known.has(caption), `two lines say ${caption}`);
  known.set(caption, about);
};
for (const caption of Object.values(words.crash)) learn(caption, { kind: 'crash', who: 'sound' });
for (const caption of Object.values(words.captions)) learn(caption, { kind: 'story', who: 'janitor' });
for (const caption of [...Object.values(words.radio.tuning), words.radio.static]) learn(caption, { kind: 'tuning', who: 'sound' });
for (const line of lines) {
  if (line.when.startsWith('host')) {
    line.says.forEach((says, part) => {
      if (says.janitor) learn(says.janitor, { kind: 'bit', who: 'janitor', line, part });
      else learn(words.radio.prefix + says, { kind: 'bit', who: 'host', line, part });
    });
  } else learn(line.says, { kind: reactions.includes(line.when) ? 'reaction' : 'comment', who: 'janitor', line });
}

// From the spec's table of who wins. A click on the radio ends only what is on the radio.
const mayCutOff = {
  crash: ['lights out'],
  story: ['crash', 'lights out'],
  reaction: ['crash', 'lights out'],
  comment: ['crash', 'story', 'reaction', 'lights out'],
  bit: ['crash', 'story', 'reaction', 'lights out', 'radio clicked'],
  tuning: ['crash', 'story', 'reaction', 'lights out', 'radio clicked'],
};

function startNight(kind, station, seed, withLines) {
  const shift = createShift({
    room, places, routes, lists: { tricks, sillyPlaces }, chance: numbersFrom(seed), lessonsDone: false,
    lines: withLines ? lines : [], talkChance: numbersFrom(2000 + seed),
  });
  const wishesAt = createRadioPlayer(kind, station, shift, playerRoutes, numbersFrom(1000 + seed));
  return { shift, step: (frame) => playShift(shift, seconds, wishesAt((frame - 1) * seconds)) };
}

// Writes down every caption: when it came, how long it stayed and what ended it.
function createListener({ talk, night, radio }) {
  const heard = [];
  const mismatches = [];
  let now = null;
  let before = { moment: night.moment, station: radio.station };
  return {
    heard, mismatches,
    listen(frame) {
      const caption = captionNow(talk);
      const speech = speechNow(talk);
      if (caption !== now?.caption || (now && talk.turn !== now.turn)) {
        const next = caption === null ? null : { caption, turn: talk.turn, from: frame, ...known.get(caption) };
        if (now) {
          now.frames = frame - now.from;
          now.endedBy = [
            night.moment === 'dark' && before.moment !== 'dark' && 'lights out',
            night.moment !== 'dark' && radio.station !== before.station && 'radio clicked',
            next?.kind,
          ].filter(Boolean);
        }
        if (next) heard.push(next);
        now = next;
      }
      // Whoever mumbles is the one the caption belongs to, and nobody mumbles without one.
      const speaker = now && now.who !== 'sound' ? now.who : null;
      if ((speech?.who ?? null) !== speaker || (speech && speech.turn !== now.turn)) mismatches.push({ frame, caption, speech });
      before = { moment: night.moment, station: radio.station };
    },
  };
}

const whereHeIs = ({ raccoon: { x, y, height, heading, doing } }) => JSON.stringify([doing, x, y, height, heading]);

function watchNight(kind, station, seed) {
  const { shift, step } = startNight(kind, station, seed, true);
  const { night, talk } = shift;
  const { heard, mismatches, listen } = createListener(shift);
  const seen = {
    name: `${kind} on station ${station}, chance ${seed}`, kind, station, seed, heard, mismatches,
    moments: [night.moment], length: null, moppingFrames: 0, quietFrames: 0, darkFrames: 0, saidInDark: [], raccoon: [],
  };
  for (let frame = 1; night.moment !== 'ended' && frame * seconds <= longestNight; frame += 1) {
    const isMopping = night.moment === 'mopping';
    step(frame);
    listen(frame);
    if (isMopping) {
      seen.raccoon.push(whereHeIs(shift));
      seen.moppingFrames += 1;
      if (speechNow(talk) === null) seen.quietFrames += 1;
    }
    if (['dark', 'ended'].includes(night.moment)) {
      seen.darkFrames += 1;
      if (captionNow(talk) !== null) seen.saidInDark.push(captionNow(talk));
    }
    if (night.moment !== seen.moments.at(-1)) seen.moments.push(night.moment);
    if (night.moment === 'ended') seen.length = frame * seconds;
  }
  const { x, y } = shift.player;
  seen.last = { moment: night.moment, doing: shift.raccoon.doing, player: { x, y } };
  return seen;
}

// Played once, because every test asks about the same nights.
const nights = Object.keys(kinds).flatMap((kind, group) => settings.flatMap((station) =>
  Array.from({ length: nightsEach }, (_, i) =>
    watchNight(kind, station, (group * settings.length + station) * nightsEach + i + 1))));
const radioOff = nights.filter(({ station }) => station === 0);

// The frames a caption starts and ends in may both be only partly its own.
const isCutShort = ({ frames }) => frames < captionFrames - 1;

test('every chatty night reaches the ending', () => {
  assert.equal(nights.length, 32);
  const stuck = nights.filter(({ length }) => length === null);
  assert.deepEqual(stuck.map(({ name, last }) => ({ name, last })), []);
  for (const { name, moments } of nights) assert.deepEqual(moments, story, name);
});

test('only one person ever speaks', () => {
  for (const { name, station, heard, mismatches } of nights) {
    assert.deepEqual(mismatches.slice(0, 1), [], name);
    heard.forEach((each, i) => {
      const about = `${name}: ${JSON.stringify(each)}`;
      assert.ok(each.kind, `${about} is in no list of words`);
      if (i > 0) assert.ok(each.turn > heard[i - 1].turn, `${about} took an old turn`);
      assert.ok(each.frames <= captionFrames + 1, `${about} stayed too long`);
      if (isCutShort(each)) {
        assert.ok(each.endedBy.some((cause) => mayCutOff[each.kind].includes(cause)), `${about} was cut off`);
      }
    });
    // Or a silent night would pass.
    assert.equal(heard.some(({ who }) => who === 'host'), station === 3, `${name}: the host`);
  }
  const cutOff = nights.flatMap(({ heard }) => heard).filter(isCutShort);
  assert.ok(cutOff.some(({ kind }) => kind === 'bit'), 'nobody ever cut off the host');
});

test('the story is always told', () => {
  const { done, lightsOff, lightsOffMessy } = words.captions;
  const parts = {
    Done: [[done], ['crash']],
    'the crash': [Object.values(words.crash), []],
    Right: [[lightsOff, lightsOffMessy], ['lights out']],
  };
  for (const { name, heard } of nights) {
    for (const [part, [captions, mayEnd]] of Object.entries(parts)) {
      const told = heard.filter(({ caption }) => captions.includes(caption));
      assert.equal(told.length, 1, `${name}: ${part} came ${told.length} times`);
      const isWhole = !isCutShort(told[0]) || told[0].endedBy.some((cause) => mayEnd.includes(cause));
      assert.ok(isWhole, `${name}: ${JSON.stringify(told[0])}`);
    }
  }
});

test('he has spoken by thirty seconds', () => {
  const late = nights.map(({ name, heard }) => ({ name, at: heard.find(({ who }) => who === 'janitor')?.from * seconds }))
    .filter(({ at }) => !(at <= 30));
  assert.deepEqual(late, []);
});

// Every line in the order it was begun. The host says a caption again when he was cut off in it,
// even in its last frame, so this asks what ended it and not how long it stayed.
function linesBegun(heard) {
  let lastBit = null;
  return heard.filter((each) => {
    if (each.kind !== 'bit') return Boolean(each.line);
    const isAgain = lastBit?.caption === each.caption && lastBit.endedBy.some((cause) => mayCutOff.bit.includes(cause));
    lastBit = each;
    return each.part === 0 && !isAgain;
  }).map(({ line }) => line);
}

test('nothing repeats before its kind runs out', () => {
  const ranOut = new Set();
  for (const { name, heard } of nights) {
    const begun = linesBegun(heard);
    for (const when of new Set(lines.map((line) => line.when))) {
      const size = lines.filter((line) => line.when === when).length;
      const said = begun.filter((line) => line.when === when);
      for (let from = 0; from < said.length; from += size) {
        const round = said.slice(from, from + size).map(({ says }) => says);
        assert.equal(new Set(round).size, round.length, `${name}, ${when}: ${JSON.stringify(round)}`);
      }
      if (size > 1 && said.length > size) ranOut.add(when);
    }
  }
  // Or it would prove nothing about what comes after the last new line.
  assert.ok(ranOut.size > 0, 'no kind ever ran out');
});

test('he leaves some quiet', () => {
  const shares = radioOff.map(({ name, quietFrames, moppingFrames }) => ({ name, quiet: quietFrames / moppingFrames }));
  assert.equal(shares.length, 8);
  assert.deepEqual(shares.filter(({ quiet }) => !(quiet >= 0.5)), []);
});

test('nobody speaks in the dark', () => {
  for (const { name, darkFrames, saidInDark } of nights) {
    assert.ok(darkFrames > 0, `${name} never got dark`);
    assert.deepEqual(saidInDark, [], name);
  }
});

test('the raccoon does not care who is talking', () => {
  for (const { name, kind, station, seed, raccoon } of radioOff) {
    const { shift, step } = startNight(kind, station, seed, false);
    const moved = new Set();
    for (let frame = 1; frame <= raccoon.length; frame += 1) {
      assert.equal(shift.night.moment, 'mopping', `${name}, frame ${frame}`);
      step(frame);
      assert.equal(whereHeIs(shift), raccoon[frame - 1], `${name}, frame ${frame}`);
      moved.add(shift.raccoon.doing);
    }
    assert.equal(shift.night.moment, 'done', name);
    assert.ok(moved.size > 5, `${name}: he only did ${[...moved]}`);
  }
});
