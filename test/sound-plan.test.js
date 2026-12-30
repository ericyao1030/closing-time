import assert from 'node:assert/strict';
import { test } from 'node:test';
import { places, radioSpot } from '../src/content/room.js';
import { songs } from '../src/content/songs.js';
import { tuning } from '../src/content/tuning.js';
import { createSoundPlan, planSound } from '../src/game/sound-plan.js';
import { breakSong, clickRadio, createRadio, turnOffRadio } from '../src/rules/radio.js';
import { createTalk, say, stepTalk, tune } from '../src/rules/talk.js';
import { always, near } from './raccoon-help.js';

const loud = tuning.loudness;

// Only what the plan reads, so that no other part of the game can upset these tests.
function smallShift() {
  return {
    places,
    player: { x: 6, y: 4, heading: 0, tilt: 0 },
    mop: { x: 6, y: 3, on: false },
    raccoon: { x: 1, y: 1, doing: 'waiting', litter: [] },
    night: { moment: 'mopping', darkFor: 0 },
    talk: createTalk(),
    radio: createRadio(songs),
  };
}

const listen = (shift, seconds = 0.1, plan = createSoundPlan(always(0.5))) => planSound(plan, shift, seconds);

test('the machines always hum', () => {
  for (const moment of ['mopping', 'done', 'crash', 'slush', 'last patch', 'lights']) {
    const shift = smallShift();
    shift.night.moment = moment;
    assert.equal(listen(shift).hum, loud.hum, moment);
  }
});

test('a bleep now and then', () => {
  for (const [chance, wait] of [[0, 10], [0.999999999999, 30]]) {
    const shift = smallShift();
    const plan = createSoundPlan(always(chance));
    const heardAt = [];
    for (let step = 1; step <= 700; step += 1) {
      const { shorts } = planSound(plan, shift, 0.1);
      for (const short of shorts) {
        assert.deepEqual(short, { name: 'bleep', volume: loud.bleep, side: 0 });
        heardAt.push(step / 10);
      }
    }
    const expected = wait === 10 ? [10, 20, 30, 40, 50, 60, 70] : [30, 60];
    assert.equal(heardAt.length, expected.length, `${heardAt}`);
    heardAt.forEach((at, i) => near(at, expected[i]));
  }
});

test('the swish follows the mop', () => {
  const shift = smallShift();
  const plan = createSoundPlan(always(0.5));
  const moved = (metres, seconds = 0.1) => {
    shift.mop = { ...shift.mop, x: shift.mop.x + metres };
    return planSound(plan, shift, seconds).swish;
  };
  assert.equal(moved(0), 0);
  assert.equal(moved(0.2), 0, 'off, however it moves');
  shift.mop.on = true;
  assert.equal(moved(0), 0, 'down but not moving');
  near(moved(0.1), 0.35 / 2); // 1 metre a second
  near(moved(0.2), 0.35); // 2 metres a second
  near(moved(1), 0.35);
  assert.equal(moved(0.5, 0), 0);
});

// A mouse does not report in every frame, most of all on a fast screen.
test('a mop moved in tiny jerks does not stutter', () => {
  const shift = smallShift();
  shift.mop.on = true;
  const plan = createSoundPlan(always(0.5));
  const step = 1 / 120;
  const heard = [];
  for (let frame = 0; frame < 60; frame += 1) {
    if (frame % 2 === 0) shift.mop.x += 2 * step; // 1 metre a second, in every other frame
    heard.push(planSound(plan, shift, step).swish);
  }
  for (const swish of heard.slice(6)) near(swish, 0.35 / 2);
});

test('the swish stops soon after the mop does', () => {
  for (const step of [1 / 30, 1 / 60, 1 / 120]) {
    const shift = smallShift();
    shift.mop.on = true;
    const plan = createSoundPlan(always(0.5));
    for (let frame = 0; frame < 20; frame += 1) {
      shift.mop.x += 2 * step;
      planSound(plan, shift, step);
    }
    let stoppedFor = step;
    while (planSound(plan, shift, step).swish > 0 && stoppedFor < 1) stoppedFor += step;
    assert.ok(stoppedFor < 0.07, `${stoppedFor} seconds in steps of ${step}`);
    assert.equal(planSound(plan, shift, step).swish, 0);
  }
});

// The crash is the plainest sound that comes from a place.
function crashFrom(player) {
  const shift = smallShift();
  Object.assign(shift.player, player);
  const plan = createSoundPlan(always(0.5));
  planSound(plan, shift, 0.1);
  shift.night.moment = 'crash';
  return planSound(plan, shift, 0.1).shorts.find((short) => short.name === 'crash');
}

const facingFoot = (away, heading) => ({ x: places.slushFoot.x, y: places.slushFoot.y + away, heading });

test('sound comes from where it is', () => {
  const quarter = Math.PI / 2;
  near(crashFrom(facingFoot(2, 0)).side, 0);
  near(crashFrom(facingFoot(2, quarter)).side, -1);
  near(crashFrom(facingFoot(2, -quarter)).side, 1);
  near(crashFrom(facingFoot(2, quarter + 4 * Math.PI)).side, -1);
});

test('further off is quieter', () => {
  near(crashFrom(facingFoot(1, 0)).volume, loud.crash);
  near(crashFrom(facingFoot(3, 0)).volume, loud.crash);
  near(crashFrom(facingFoot(6, 0)).volume, loud.crash / 2);
});

function tunedTo(station, shift = smallShift()) {
  while (shift.radio.station !== station) clickRadio(shift.radio);
  return shift;
}

test('the radio never drops below half', () => {
  const shift = tunedTo(1);
  Object.assign(shift.player, { x: 12, y: 0 });
  near(listen(shift).song.volume, loud.song * 0.5);
  Object.assign(shift.player, { x: radioSpot.x, y: radioSpot.y + 1 });
  const { song } = listen(shift);
  assert.equal(song.file, 'songs/bossabossa.mp3');
  assert.equal(song.at, 0);
  near(song.volume, loud.song);
  near(song.side, 0);
});

const nothingToSay = { reaction: null, comments: [], bit: null };

function besideRadio(station) {
  const shift = tunedTo(station);
  Object.assign(shift.player, { x: radioSpot.x, y: radioSpot.y + 1 });
  return shift;
}

function hostStarts(shift) {
  const bit = { when: 'host', says: ['Is anybody out there?'] };
  stepTalk(shift.talk, { ...nothingToSay, bit }, 2);
}

test('songs drop while anyone speaks', () => {
  const full = loud.song;
  const host = besideRadio(1);
  hostStarts(host);
  near(listen(host).song.volume, full * 0.4);
  assert.equal(listen(host).speech.who, 'host');
  near(listen(host).speech.volume, loud.host);

  const janitor = besideRadio(1);
  say(janitor.talk, 'Sticky.');
  near(listen(janitor).song.volume, full * 0.4);

  const crash = besideRadio(1);
  crash.talk.showing = { kind: 'crash', who: 'sound', words: '[CRASH]', shownFor: 0 };
  near(listen(crash).song.volume, full);
  assert.equal(listen(crash).speech, null);

  const dial = besideRadio(1);
  tune(dial.talk, '[Radio: music]');
  near(listen(dial).song.volume, full);
});

test('each station sounds right', () => {
  for (const [station, file] of [[1, 'songs/bossabossa.mp3'], [2, 'songs/galaxy-guppy.mp3']]) {
    const heard = listen(besideRadio(station));
    assert.equal(heard.song.file, file);
    assert.equal(heard.static, null);
  }
  const talkStation = besideRadio(3);
  assert.equal(listen(talkStation).song, null);
  near(listen(talkStation).static.volume, loud.crackle);
  say(talkStation.talk, 'Sticky.');
  near(listen(talkStation).static.volume, loud.crackle);

  const host = besideRadio(3);
  hostStarts(host);
  assert.equal(listen(host).static, null);

  const broken = besideRadio(2);
  breakSong(broken.radio, 'songs/galaxy-guppy.mp3');
  assert.equal(listen(broken).song, null);
  near(listen(broken).static.volume, loud.static);
  near(listen(broken).static.side, 0);

  const off = listen(besideRadio(0));
  assert.equal(off.song, null);
  assert.equal(off.static, null);
});

test('the janitor is always in the middle', () => {
  for (const heading of [0, 1.5, 3, -1.5]) {
    const shift = tunedTo(1);
    Object.assign(shift.player, { x: 12, y: 0, heading });
    say(shift.talk, 'Sticky.');
    assert.deepEqual(listen(shift).speech, {
      turn: 1, who: 'janitor', words: 'Sticky.', volume: loud.janitor, side: 0,
    });
  }
});

test('a line said again is a new mumble', () => {
  const shift = smallShift();
  say(shift.talk, 'Sticky.');
  const first = listen(shift).speech;
  stepTalk(shift.talk, nothingToSay, tuning.captionTime);
  say(shift.talk, 'Sticky.');
  const second = listen(shift).speech;
  assert.equal(second.words, first.words);
  assert.notEqual(second.turn, first.turn);
});

test('each short sound comes once', () => {
  const shift = smallShift();
  Object.assign(shift.player, { x: radioSpot.x, y: radioSpot.y + 1 });
  shift.raccoon.doing = 'pushing';
  const plan = createSoundPlan(always(0));
  planSound(plan, shift, 0.1);
  const names = (seconds = 0.1) => planSound(plan, shift, seconds).shorts.map(({ name }) => name);
  const once = (name, change) => {
    change();
    assert.deepEqual(names(), [name]);
    assert.deepEqual(names(), [], `${name} again`);
  };
  once('crash', () => { shift.night.moment = 'crash'; });
  once('dial', () => clickRadio(shift.radio));
  once('cup', () => shift.raccoon.litter.push({ x: 2, y: 2 }));
  once('squeak', () => { shift.raccoon.doing = 'squeezing in'; });
  once('paw', () => {
    shift.raccoon.doing = 'going';
    names();
    shift.raccoon.x += tuning.pawGap;
  });
  assert.deepEqual(names(10), ['bleep']);
  once('clunk', () => { shift.night.moment = 'dark'; });
});

test('each short sound has its loudness and place', () => {
  const shift = smallShift();
  Object.assign(shift.player, { x: 2, y: 8, heading: 0 });
  shift.raccoon.doing = 'going';
  Object.assign(shift.raccoon, { x: 8, y: 8 });
  const plan = createSoundPlan(always(0.5));
  planSound(plan, shift, 0.1);
  const heard = () => Object.fromEntries(planSound(plan, shift, 0.1).shorts.map((short) => [short.name, short]));

  shift.raccoon.x -= tuning.pawGap;
  const { paw } = heard();
  near(paw.volume, loud.paw * 3 / 5.7);
  near(paw.side, 1);

  clickRadio(shift.radio);
  shift.raccoon.litter.push({ x: 2, y: 2 });
  Object.assign(shift.raccoon, { x: 8, doing: 'squeezing in' });
  const { dial, cup, squeak } = heard();
  near(dial.volume, loud.dial * 3 / Math.hypot(radioSpot.x - 2, radioSpot.y - 8));
  near(cup.volume, loud.cup / 2);
  near(cup.side, 0);
  near(squeak.volume, loud.squeak / 2);
  near(squeak.side, 1);

  shift.night.moment = 'dark';
  assert.deepEqual(heard().clunk, { name: 'clunk', volume: loud.clunk, side: 0 });
});

test('his paws keep time with his steps', () => {
  for (const [doing, step] of [['going', 1 / 120], ['crossing', 1 / 30], ['following', 1 / 120],
    ['leaving', 1 / 30], ['strolling', 1 / 120]]) {
    const shift = smallShift();
    shift.raccoon.doing = doing;
    const plan = createSoundPlan(always(0.5));
    planSound(plan, shift, step);
    let pats = 0;
    for (let frame = 1; frame * step <= 1.5 + 1e-9; frame += 1) {
      shift.raccoon.x = 1 + 2 * frame * step; // 3 metres at 2 a second
      pats += planSound(plan, shift, step).shorts.filter(({ name }) => name === 'paw').length;
    }
    assert.equal(pats, 10, `${doing} in steps of ${step}`);
  }

  const shift = smallShift();
  shift.raccoon.doing = 'hidden';
  const plan = createSoundPlan(always(0.5));
  planSound(plan, shift, 0.1);
  // Turning up, then hopping down and setting off: each is a jump, not a walk.
  for (const [doing, x] of [['silly', 5], ['hopping down', 6], ['leaving', 8]]) {
    Object.assign(shift.raccoon, { doing, x });
    assert.deepEqual(planSound(plan, shift, 0.1).shorts, [], doing);
  }
});

test('the dial is quiet when the lights go out', () => {
  for (const moment of ['dark', 'ended']) {
    const shift = tunedTo(1);
    shift.night.moment = 'lights';
    const plan = createSoundPlan(always(0.5));
    planSound(plan, shift, 0.1);
    shift.night.moment = moment;
    shift.radio.station = 0;
    const names = planSound(plan, shift, 0.1).shorts.map(({ name }) => name);
    assert.deepEqual(names, moment === 'dark' ? ['clunk'] : []);
  }
});

test('everything dies within half a second', () => {
  const shift = besideRadio(1);
  hostStarts(shift); // so the song was last played turned down
  Object.assign(shift.mop, { on: true });
  shift.night.moment = 'lights';
  const plan = createSoundPlan(always(0));
  const lit = planSound(plan, shift, 0.1);

  // As the shift does at lights out.
  shift.night.moment = 'dark';
  turnOffRadio(shift.radio);
  shift.mop.on = false;
  const dying = planSound(plan, shift, 0);
  near(dying.hum, lit.hum);
  shift.night.darkFor = 0.25;
  const half = planSound(plan, shift, 0.25);
  near(half.hum, loud.hum / 2);
  near(half.song.volume, lit.song.volume / 2);
  near(half.song.at, lit.song.at + 0.25);
  assert.equal(half.song.file, lit.song.file);
  assert.equal(half.speech, null);
  assert.equal(half.static, null);
  assert.equal(half.swish, 0);

  const silent = { hum: 0, swish: 0, song: null, static: null, speech: null, shorts: [] };
  shift.night.darkFor = 0.5;
  assert.deepEqual(planSound(plan, shift, 0.25), silent);
  shift.night.darkFor = 12;
  assert.deepEqual(planSound(plan, shift, 20), silent, 'no late bleep');
  shift.night.moment = 'ended';
  shift.night.darkFor = 0.2;
  assert.deepEqual(planSound(plan, shift, 0.1), silent);
});

test('a crackle dies with the lights too', () => {
  const shift = besideRadio(3);
  const plan = createSoundPlan(always(0.5));
  planSound(plan, shift, 0.1);
  shift.night.moment = 'dark';
  turnOffRadio(shift.radio);
  shift.night.darkFor = 0.25;
  const half = planSound(plan, shift, 0.25);
  near(half.static.volume, loud.crackle / 2);
  assert.equal(half.song, null);
});
