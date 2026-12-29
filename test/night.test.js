import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  arrowWants, createNight, eyesOpen, hintNow, stepNight, turnOffLights,
} from '../src/rules/night.js';
import { near, numbersFrom } from './raccoon-help.js';

const moments = ['mopping', 'done', 'crash', 'slush', 'last patch', 'lights', 'dark', 'ended'];

// Nothing has happened yet, and plenty is left to do.
const start = {
  mopOn: true, hasLearntMop: true,
  grimeLeft: 9000, grimeWiped: 0,
  slushLeft: 1800, slushInReach: 1800, slushWiped: 0, hasSpread: false,
  captionOver: false,
  isHidden: false, isSeated: false, isPerched: false,
  seesHim: false, seesCrash: false, seesEyes: false,
  toSwitch: 9,
};

// Every cue in the story at once.
const allCues = {
  ...start,
  grimeLeft: 0, slushLeft: 0, slushInReach: 0, hasSpread: true, captionOver: true,
  isHidden: true, isSeated: true, isPerched: true,
  seesHim: true, seesCrash: true, seesEyes: true, toSwitch: 0,
};

// The facts that end each moment, and what the night says then.
const cues = {
  mopping: { facts: { grimeLeft: 0 }, says: ['all clean'] },
  done: { facts: { captionOver: true, isHidden: true }, says: ['crash'] },
  crash: { facts: { hasSpread: true }, says: [] },
  slush: { facts: { isSeated: true, slushInReach: 0 }, says: ['only his patch'] },
  'last patch': { facts: { slushLeft: 0, isPerched: true }, says: ['lights'] },
};

function step(night, facts = {}, seconds = 0) {
  return stepNight(night, { ...start, ...facts }, seconds);
}

// A night that has only just reached this moment. It takes no time.
function nightAt(moment, facts = {}) {
  const night = createNight();
  for (const passed of moments.slice(0, moments.indexOf(moment))) {
    if (passed === 'lights') turnOffLights(night);
    else if (passed === 'dark') step(night, facts, 15);
    else step(night, { ...facts, ...cues[passed].facts });
  }
  assert.equal(night.moment, moment);
  return night;
}

test('each moment ends only on its own cue', () => {
  for (const [moment, { facts, says }] of Object.entries(cues)) {
    for (const cue of Object.keys(facts)) {
      const early = nightAt(moment);
      stepNight(early, { ...allCues, [cue]: start[cue] }, 1);
      assert.equal(early.moment, moment, `${moment} without ${cue}`);
    }
    const night = nightAt(moment);
    assert.deepEqual(step(night, facts), says);
    assert.equal(night.moment, moments[moments.indexOf(moment) + 1]);
  }

  const lights = nightAt('lights');
  stepNight(lights, allCues, 3600);
  assert.equal(lights.moment, 'lights');
  assert.equal(turnOffLights(lights), true);
  assert.equal(lights.moment, 'dark');

  const dark = nightAt('dark');
  stepNight(dark, { ...allCues, seesEyes: false }, 14.9);
  assert.equal(dark.moment, 'dark');
});

test('the night never goes back', () => {
  const chance = numbersFrom(14);
  const night = createNight();
  let place = 0;
  for (let round = 0; round < 1000; round += 1) {
    const facts = Object.fromEntries(Object.keys(start).map((name) => {
      if (typeof start[name] === 'boolean') return [name, chance() < 0.5];
      return [name, Math.floor(chance() * 4)];
    }));
    stepNight(night, facts, chance());
    if (chance() < 0.1) turnOffLights(night);
    const now = moments.indexOf(night.moment);
    assert.ok(now >= place, `${night.moment} came after ${moments[place]}`);
    place = now;
  }
  assert.equal(night.moment, 'ended');
});

test('the crash waits for the caption and for him', () => {
  const night = nightAt('done');
  assert.deepEqual(step(night, { captionOver: true }, 60), []);
  assert.deepEqual(step(night, { isHidden: true }, 60), []);
  assert.equal(night.moment, 'done');
  assert.deepEqual(step(night, { captionOver: true, isHidden: true }), ['crash']);
});

test('he gets up only when it has stopped spreading', () => {
  const night = nightAt('crash');
  const mopped = { isSeated: true, slushInReach: 0 };
  assert.deepEqual(step(night, mopped, 5), []);
  assert.equal(night.moment, 'crash');
  assert.deepEqual(step(night, { ...mopped, hasSpread: true }), []);
  assert.deepEqual(step(night, { ...mopped, hasSpread: true }), ['only his patch']);
});

test('the last patch needs both', () => {
  const strolling = nightAt('last patch');
  assert.deepEqual(step(strolling, { slushLeft: 0, slushInReach: 0 }), []);
  assert.equal(strolling.moment, 'last patch');
  assert.deepEqual(step(strolling, { slushLeft: 0, isPerched: true }), ['lights']);

  const perched = nightAt('last patch');
  assert.deepEqual(step(perched, { slushLeft: 1, isPerched: true }), []);
  assert.equal(perched.moment, 'last patch');
});

test('he is announced as blue once', () => {
  const night = nightAt('slush');
  assert.deepEqual(step(night, { isSeated: true }), []);
  assert.deepEqual(step(night, { seesHim: true }), []);
  assert.deepEqual(step(night, { isSeated: true, seesHim: true }), ['he is blue']);
  assert.deepEqual(step(night, { isSeated: true, seesHim: true }), []);
  step(night);
  assert.deepEqual(step(night, { isSeated: true, seesHim: true }), []);

  // You see him as the last of the Slush goes, so it is said before he gets up.
  const late = nightAt('slush');
  assert.deepEqual(
    step(late, { isSeated: true, seesHim: true, slushInReach: 0 }), ['he is blue', 'only his patch'],
  );
});

const hints = { mopping: 'grime', crash: 'slush', slush: 'slush', 'last patch': 'slush', lights: 'switch' };

// Takes one step and gives the hint that shows after it.
function hintAfter(night, seconds, facts = {}) {
  step(night, facts, seconds);
  return hintNow(night, { ...start, ...facts });
}

test('a hint comes after 20 seconds', () => {
  for (const [moment, hint] of Object.entries(hints)) {
    const night = nightAt(moment);
    assert.equal(hintAfter(night, 19.9), null, moment);
    assert.equal(hintAfter(night, 0.1), hint, moment);
  }
});

test('progress takes the hint away', () => {
  const progress = {
    mopping: { grimeWiped: 1 },
    crash: { slushWiped: 1 },
    slush: { slushWiped: 1 },
    'last patch': { slushWiped: 1 },
    lights: { toSwitch: 8 },
  };
  for (const [moment, facts] of Object.entries(progress)) {
    const night = nightAt(moment);
    assert.equal(hintAfter(night, 60), hints[moment], moment);
    assert.equal(hintAfter(night, 0.1, facts), null, moment);
    assert.equal(hintAfter(night, 19.9, facts), null, moment);
    assert.equal(hintAfter(night, 0.1, facts), hints[moment], moment);
  }
});

test('nearer the switch means a metre nearer', () => {
  const night = nightAt('lights', { toSwitch: 6 });
  assert.equal(hintAfter(night, 20, { toSwitch: 6 }), 'switch');
  assert.equal(hintAfter(night, 0, { toSwitch: 5.1 }), 'switch');
  // Walking away and back does not count.
  assert.equal(hintAfter(night, 0, { toSwitch: 9 }), 'switch');
  assert.equal(hintAfter(night, 0, { toSwitch: 5.1 }), 'switch');
  assert.equal(hintAfter(night, 0, { toSwitch: 5 }), null);
  // The next metre is counted from there.
  assert.equal(hintAfter(night, 20, { toSwitch: 4.1 }), 'switch');
  assert.equal(hintAfter(night, 0, { toSwitch: 4 }), null);
});

test('one long walk to the switch counts the same metres as many short ones', () => {
  const quick = nightAt('lights', { toSwitch: 6 });
  for (const toSwitch of [5.5, 5, 4.5, 4, 3.5]) step(quick, { toSwitch });
  const slow = nightAt('lights', { toSwitch: 6 });
  step(slow, { toSwitch: 3.5 });
  for (const night of [quick, slow]) {
    assert.equal(hintAfter(night, 20, { toSwitch: 3.1 }), 'switch');
    assert.equal(hintAfter(night, 0, { toSwitch: 3 }), null);
  }
});

test('other things are not progress', () => {
  const others = {
    mopping: { slushWiped: 9, toSwitch: 0, isSeated: true, seesHim: true },
    crash: { grimeWiped: 9, toSwitch: 0, isSeated: true, seesHim: true, seesCrash: true },
    slush: { grimeWiped: 9, toSwitch: 0, isSeated: true, seesHim: true, seesCrash: true },
    'last patch': { grimeWiped: 9, toSwitch: 0, isPerched: true, seesHim: true },
    lights: { grimeWiped: 9, slushWiped: 9, isPerched: true, seesHim: true },
  };
  for (const [moment, facts] of Object.entries(others)) {
    const night = nightAt(moment);
    step(night, {}, 19.9);
    assert.equal(hintAfter(night, 0.1, facts), hints[moment], moment);
  }
});

test('no hint before "Click to start mopping" is done', () => {
  const night = createNight();
  assert.equal(hintAfter(night, 60, { hasLearntMop: false, mopOn: false }), null);
  assert.equal(hintAfter(night, 19.9), null);
  assert.equal(hintAfter(night, 0.1), 'grime');
});

test('each moment starts its own 20 seconds', () => {
  for (const [moment, next] of [['crash', 'slush'], ['slush', 'last patch'], ['last patch', 'lights']]) {
    const night = nightAt(moment);
    assert.equal(hintAfter(night, 60), hints[moment]);
    assert.equal(hintAfter(night, 0.1, cues[moment].facts), null);
    assert.equal(night.moment, next);
    assert.equal(hintAfter(night, 19.9), null);
    assert.equal(hintAfter(night, 0.1), hints[next]);
  }
});

test('with the mop off the hint is to start it', () => {
  for (const [moment, hint] of Object.entries(hints)) {
    const night = nightAt(moment);
    const expected = hint === 'switch' ? 'switch' : 'mop';
    assert.equal(hintAfter(night, 20, { mopOn: false }), expected, moment);
  }
});

test('no hints in the other moments', () => {
  const done = nightAt('done');
  assert.equal(hintAfter(done, 3600), null);
  const dark = nightAt('dark');
  assert.equal(hintAfter(dark, 14.9), null);
  const ended = nightAt('ended');
  assert.equal(hintAfter(ended, 3600), null);
});

// Takes one step and gives what the arrow wants after it.
function arrowAfter(night, seconds, facts = {}) {
  step(night, facts, seconds);
  return arrowWants(night, { ...start, ...facts });
}

test('the arrow helps with the last 270', () => {
  for (const mopOn of [true, false]) {
    const mopping = nightAt('mopping');
    assert.equal(arrowAfter(mopping, 1, { mopOn, grimeLeft: 271 }), null);
    assert.equal(arrowAfter(mopping, 1, { mopOn, grimeLeft: 270 }), 'patch');

    const slush = (squares) => ({ mopOn, slushLeft: squares, slushInReach: squares });
    const crash = nightAt('crash', { seesCrash: true });
    assert.equal(arrowAfter(crash, 1, slush(270)), null, 'still spreading');
    assert.equal(arrowAfter(crash, 1, { ...slush(270), hasSpread: true }), 'patch');
    assert.equal(arrowAfter(crash, 1, slush(271)), null);

    const last = nightAt('last patch', { seesCrash: true });
    assert.equal(arrowAfter(last, 1, slush(16)), 'patch');
  }
});

test('the arrow wants no patch when there is none to reach', () => {
  // He has not sat down yet, or is still strolling, and there is nothing to mop.
  const slush = nightAt('slush', { seesCrash: true });
  assert.equal(arrowAfter(slush, 60, { slushLeft: 16, slushInReach: 0 }), null);
  const last = nightAt('last patch', { seesCrash: true });
  assert.equal(arrowAfter(last, 60, { slushLeft: 0, slushInReach: 0 }), null);
});

test('a hint brings the arrow', () => {
  const mopping = nightAt('mopping');
  assert.equal(arrowAfter(mopping, 19.9), null);
  assert.equal(arrowAfter(mopping, 0.1), 'patch');
  assert.equal(arrowAfter(mopping, 1, { mopOn: false, grimeLeft: 271 }), null);

  const slush = nightAt('slush', { seesCrash: true });
  assert.equal(arrowAfter(slush, 19.9), null);
  assert.equal(arrowAfter(slush, 0.1), 'patch');
  assert.equal(arrowAfter(slush, 1, { mopOn: false, slushLeft: 271, slushInReach: 271 }), null);

  const lights = nightAt('lights');
  assert.equal(arrowAfter(lights, 19.9), null);
  assert.equal(arrowAfter(lights, 0.1), 'switch');
});

test('the arrow points at the crash until you see it', () => {
  // Seeing the machine before the crash does not count.
  const night = createNight();
  step(night, { grimeLeft: 0, seesCrash: true });
  step(night, { captionOver: true, seesCrash: true });
  assert.equal(arrowAfter(night, 0.1, { captionOver: true, isHidden: true }), 'crash');
  const nearlyDone = { hasSpread: true, slushLeft: 270, slushInReach: 270 };
  assert.equal(arrowAfter(night, 60, nearlyDone), 'crash');
  assert.equal(arrowAfter(night, 0.1, { ...nearlyDone, seesCrash: true }), 'patch');
  assert.equal(arrowAfter(night, 0.1, nearlyDone), 'patch');

  // Looking straight at it as it happens.
  const looking = nightAt('done');
  assert.equal(arrowAfter(looking, 0.1, { captionOver: true, isHidden: true, seesCrash: true }), null);
  assert.equal(arrowAfter(looking, 0.1), null);
});

test('the arrow finds his eyes after three seconds', () => {
  const night = nightAt('dark');
  assert.equal(arrowAfter(night, 2.9), null);
  assert.equal(arrowAfter(night, 0.1), 'eyes');
  assert.equal(arrowAfter(night, 0.1, { seesEyes: true }), null);
  assert.equal(arrowAfter(night, 1), null);
});

// His eyes at each of these times, in seconds from now. The night moves on to the last.
function eyesAt(night, times) {
  let now = 0;
  return times.map((time) => {
    step(night, {}, time - now);
    now = time;
    return eyesOpen(night);
  });
}

test('looking at him ends it after two slow blinks', () => {
  const night = nightAt('dark');
  assert.deepEqual(step(night, { seesEyes: true }, 1), []);
  const eyes = eyesAt(night, [0.7, 1, 1.3, 1.75, 2.1, 3.6, 4.3, 4.9]);
  [1, 0.5, 0, 0.5, 1, 0, 1, 1].forEach((open, index) => near(eyes[index], open));
  assert.equal(night.moment, 'dark');
  assert.deepEqual(step(night, {}, 0.1), ['ended']);
  assert.equal(night.moment, 'ended');
});

test('looking late still gets both blinks', () => {
  const night = nightAt('dark');
  step(night, { seesEyes: true }, 14);
  assert.deepEqual(eyesAt(night, [1.25, 3.5]), [0, 0]);
  assert.deepEqual(step(night, {}, 1.375), []);
  assert.deepEqual(step(night, {}, 0.125), ['ended']);
});

test('never looking ends it at 15 seconds', () => {
  const night = nightAt('dark');
  // Eighths of a second add up exactly, and tenths do not.
  for (let eighths = 1; eighths < 120; eighths += 1) {
    assert.deepEqual(step(night, {}, 0.125), []);
    assert.equal(eyesOpen(night), 1);
  }
  assert.deepEqual(step(night, {}, 0.125), ['ended']);
  assert.equal(eyesOpen(night), 1);
});

test('he goes on blinking at the ending', () => {
  const night = createNight();
  for (const moment of moments.slice(0, 6)) {
    assert.equal(night.moment, moment);
    step(night, { seesEyes: true }, 60);
    assert.equal(eyesOpen(night), 1, moment);
    if (moment !== 'lights') step(night, cues[moment].facts);
  }
  turnOffLights(night);
  step(night, { seesEyes: true });
  step(night, {}, 5);
  assert.equal(night.moment, 'ended');

  // Counted from one shutting of his eyes to the next, for 40 seconds.
  const shutAt = [];
  let wasShut = false;
  for (let hundredths = 1; hundredths <= 4000; hundredths += 1) {
    step(night, {}, 0.01);
    const isShut = eyesOpen(night) === 0;
    if (isShut && !wasShut) shutAt.push(hundredths / 100);
    wasShut = isShut;
  }
  assert.equal(shutAt.length, 10);
  for (let blink = 1; blink < 10; blink += 1) {
    assert.ok(Math.abs(shutAt[blink] - shutAt[blink - 1] - 4) < 0.02, `${shutAt}`);
  }
});

test('a slow frame leaves its extra time to the ending', () => {
  const slow = nightAt('dark');
  step(slow, { seesEyes: true });
  assert.deepEqual(step(slow, {}, 7.25), ['ended']);
  const quick = nightAt('dark');
  step(quick, { seesEyes: true });
  for (let part = 0; part < 29; part += 1) step(quick, {}, 0.25);
  assert.ok(eyesOpen(quick) < 1);
  assert.equal(eyesOpen(slow), eyesOpen(quick));

  const unseen = nightAt('dark');
  step(unseen, {}, 17.25);
  assert.equal(eyesOpen(unseen), eyesOpen(quick));
});

test('the lights go out only in time', () => {
  for (const moment of moments) {
    const night = nightAt(moment);
    const isTime = moment === 'lights';
    assert.equal(turnOffLights(night), isTime, moment);
    assert.equal(night.moment, isTime ? 'dark' : moment);
  }
});
