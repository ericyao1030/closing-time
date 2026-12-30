import test from 'node:test';
import assert from 'node:assert/strict';
import {
  captionNow, clearTalk, createTalk, interrupt, isSaying, say, speechNow, stepTalk, tune,
} from '../src/rules/talk.js';
import { lines } from '../src/content/lines.js';
import { near } from './raccoon-help.js';

const noOffers = { reaction: null, comments: [], bit: null };
const tuningCaption = '[Radio: bleepy game music]';
const reaction = { when: 'cup', says: 'You brought that from home?' };
const comment = { when: 'grumble', says: 'I have an essay due. On time management.' };
const bit = { when: 'host', says: ['Hello, night owls!'] };
const longBit = lineSaying("Tonight's sponsor is Bev's Video Rental!");
const answered = lineSaying('Is anybody out there?');

function lineSaying(words) {
  return lines.find(({ says }) => says[0] === words);
}

function offering(offers) {
  return { ...noOffers, ...offers };
}

// Steps a frame at a time and lists each caption that starts, with when it did. The time is the end of
// its frame. `offersAt` is given the seconds so far.
function listen(talk, seconds, offersAt = () => noOffers, frame = 1 / 16) {
  const heard = [];
  let { turn } = talk;
  for (let step = 1; step <= Math.round(seconds / frame); step += 1) {
    stepTalk(talk, offersAt((step - 1) * frame), frame);
    if (talk.turn !== turn) heard.push({ at: step * frame, words: captionNow(talk) });
    turn = talk.turn;
  }
  return heard;
}

test('a caption shows for four seconds', () => {
  const talk = createTalk();
  assert.equal(captionNow(talk), null);
  say(talk, 'one');
  stepTalk(talk, noOffers, 3.9);
  assert.equal(captionNow(talk), 'one');
  stepTalk(talk, noOffers, 0.1);
  assert.equal(captionNow(talk), null);
});

test('a second one waits its turn', () => {
  const talk = createTalk();
  say(talk, 'one');
  stepTalk(talk, noOffers, 1);
  say(talk, 'two');
  assert.equal(captionNow(talk), 'one');
  assert.equal(isSaying(talk, 'one'), true);
  assert.equal(isSaying(talk, 'two'), true);
  assert.equal(isSaying(talk, 'three'), false);
  stepTalk(talk, noOffers, 3);
  assert.equal(captionNow(talk), 'two');
  assert.equal(isSaying(talk, 'one'), false);
  stepTalk(talk, noOffers, 3.9);
  assert.equal(captionNow(talk), 'two');
  stepTalk(talk, noOffers, 0.1);
  assert.equal(captionNow(talk), null);
});

test('the crash never waits', () => {
  const talk = createTalk();
  say(talk, 'one');
  say(talk, 'two');
  stepTalk(talk, noOffers, 3);
  interrupt(talk, 'crash');
  assert.equal(captionNow(talk), 'crash');
  assert.equal(isSaying(talk, 'one'), false);
  stepTalk(talk, noOffers, 3.9);
  assert.equal(captionNow(talk), 'crash');
  stepTalk(talk, noOffers, 0.1);
  assert.equal(captionNow(talk), 'two');

  const quiet = createTalk();
  interrupt(quiet, 'crash');
  assert.equal(captionNow(quiet), 'crash');
});

test('leftover time goes to the next one', () => {
  const talk = createTalk();
  say(talk, 'one');
  say(talk, 'two');
  stepTalk(talk, noOffers, 5);
  assert.equal(captionNow(talk), 'two');
  stepTalk(talk, noOffers, 2.9);
  assert.equal(captionNow(talk), 'two');
  stepTalk(talk, noOffers, 0.1);
  assert.equal(captionNow(talk), null);
});

test('clearing removes them all', () => {
  const talk = createTalk();
  say(talk, 'one');
  say(talk, 'two');
  stepTalk(talk, noOffers, 3);
  clearTalk(talk);
  assert.equal(captionNow(talk), null);
  assert.equal(isSaying(talk, 'two'), false);
  say(talk, 'three');
  stepTalk(talk, noOffers, 3.9);
  assert.equal(captionNow(talk), 'three');
});

// How each kind of line comes, and the caption it shows.
const comers = {
  crash: { words: '[CRASH]', come: (talk) => interrupt(talk, '[CRASH]') },
  story: { words: 'Done.', come: (talk) => say(talk, 'Done.') },
  reaction: { words: reaction.says, offers: offering({ reaction }) },
  bit: { words: 'Radio: Hello, night owls!', offers: offering({ bit }) },
  comment: { words: comment.says, offers: offering({ comments: [comment] }) },
};

const showings = {
  crash: (talk) => interrupt(talk, '[CRASH, up ahead]'),
  story: (talk) => say(talk, 'Right.'),
  reaction: (talk) => stepTalk(talk, offering({ reaction: { says: 'Go on.' } }), 0),
  bit: (talk) => stepTalk(talk, offering({ bit: { says: ['Line one!'] } }), 0),
  comment: (talk) => stepTalk(talk, offering({ comments: [{ says: 'Four hours.' }] }), 0),
  tuning: (talk) => tune(talk, tuningCaption),
};

const order = {
  crash: { crash: 'takes over', story: 'takes over', reaction: 'takes over', bit: 'takes over', comment: 'takes over', tuning: 'takes over' },
  story: { crash: 'waits', story: 'waits', reaction: 'waits', bit: 'takes over', comment: 'takes over', tuning: 'takes over' },
  reaction: { crash: 'waits', story: 'waits', reaction: 'waits', bit: 'takes over', comment: 'takes over', tuning: 'takes over' },
  bit: { crash: 'waits', story: 'waits', reaction: 'waits', bit: 'waits', comment: 'waits', tuning: 'waits' },
  comment: { crash: 'waits', story: 'waits', reaction: 'waits', bit: 'waits', comment: 'waits', tuning: 'waits' },
};

test('each speaker gives way as the order says', async (t) => {
  for (const [comes, row] of Object.entries(order)) {
    for (const [showing, what] of Object.entries(row)) {
      await t.test(`${comes} over ${showing}`, () => {
        const talk = createTalk();
        showings[showing](talk);
        const first = captionNow(talk);
        assert.ok(first);
        stepTalk(talk, noOffers, 3);
        const { words, come = () => {}, offers = noOffers } = comers[comes];
        come(talk);
        stepTalk(talk, offers, 0);
        if (what === 'takes over') {
          assert.equal(captionNow(talk), words);
          stepTalk(talk, noOffers, 3.9);
          assert.equal(captionNow(talk), words);
          stepTalk(talk, noOffers, 0.1);
          // Cut off, not saved up. Only a bit comes back, and not before two quiet seconds.
          assert.equal(captionNow(talk), null);
          return;
        }
        assert.equal(captionNow(talk), first);
        // Only comments and bits are offered again. A raccoon line is remembered.
        const again = comes === 'reaction' ? noOffers : offers;
        stepTalk(talk, again, 0.9);
        assert.equal(captionNow(talk), first);
        stepTalk(talk, again, 0.1);
        if (comes === 'bit') {
          const rest = showing === 'bit' ? 6 : 2;
          assert.equal(captionNow(talk), null);
          stepTalk(talk, again, rest - 0.1);
          assert.equal(captionNow(talk), null);
          stepTalk(talk, again, 0.1);
        }
        assert.equal(captionNow(talk), words);
      });
    }
  }
});

test('a raccoon line waits two seconds and no longer', () => {
  for (const frame of [2, 1 / 60]) {
    const inTime = createTalk();
    say(inTime, 'Done.');
    stepTalk(inTime, noOffers, 2);
    const started = stepTalk(inTime, offering({ reaction }), 0);
    for (let step = 0; step < 2 / frame; step += 1) started.push(...stepTalk(inTime, noOffers, frame));
    assert.deepEqual(started, [reaction]);
    assert.equal(captionNow(inTime), reaction.says);
  }
  for (const frame of [0.05, 10]) {
    const late = createTalk();
    say(late, 'Done.');
    stepTalk(late, noOffers, 1.9);
    const started = stepTalk(late, offering({ reaction }), frame);
    for (let step = 0; step < 10 / frame; step += 1) started.push(...stepTalk(late, noOffers, frame));
    assert.deepEqual(started, []);
    assert.equal(late.turn, 1);
  }
});

test('the first raccoon line keeps its place while it waits', () => {
  const talk = createTalk();
  say(talk, 'Done.');
  stepTalk(talk, noOffers, 2.5);
  stepTalk(talk, offering({ reaction }), 0.5);
  stepTalk(talk, offering({ reaction: { says: 'Go on.' } }), 1);
  assert.equal(captionNow(talk), reaction.says);
  stepTalk(talk, noOffers, 4);
  assert.equal(captionNow(talk), null);
});

test('a story line is never dropped', () => {
  const talk = createTalk();
  const offers = offering({ reaction, bit: longBit });
  stepTalk(talk, offers, 1);
  assert.equal(captionNow(talk), reaction.says);
  const story = ['one', 'two', 'three', 'four', 'five'];
  for (const words of story) say(talk, words);
  const heard = listen(talk, 22, () => offers);
  assert.deepEqual(heard, story.map((words, i) => ({ at: 3 + 4 * i, words })));
});

test('the host picks up at the caption he lost', () => {
  const [first, second] = longBit.says;
  const talk = createTalk();
  const heard = listen(talk, 30, (at) => offering({
    bit: at === 0 ? longBit : null, reaction: at === 5 ? reaction : null,
  }));
  assert.deepEqual(heard.map(({ words }) => words), [
    `Radio: ${first}`, `Radio: ${second}`, reaction.says, `Radio: ${second}`,
  ]);
  // He is cut off at 5 and the raccoon line ends at 9, so he goes on at 11.
  near(heard[3].at, 11);

  const again = createTalk();
  stepTalk(again, offering({ bit: longBit }), 5);
  stepTalk(again, offering({ reaction }), 6);
  assert.equal(captionNow(again), `Radio: ${second}`);
  stepTalk(again, noOffers, 3.9);
  assert.equal(captionNow(again), `Radio: ${second}`);
  stepTalk(again, noOffers, 0.1);
  assert.equal(captionNow(again), null);
});

test('the crash and the story leave him his caption too', () => {
  for (const cutOff of [interrupt, say]) {
    const talk = createTalk();
    stepTalk(talk, offering({ bit: longBit }), 5);
    cutOff(talk, 'Cut off.');
    stepTalk(talk, noOffers, 5.9);
    assert.equal(captionNow(talk), null);
    stepTalk(talk, noOffers, 0.1);
    assert.equal(captionNow(talk), `Radio: ${longBit.says[1]}`);
  }
});

test("the janitor's answer in a bit can be cut off too", () => {
  const talk = createTalk();
  stepTalk(talk, offering({ bit: answered }), 5);
  assert.equal(captionNow(talk), 'No.');
  stepTalk(talk, offering({ reaction }), 5.9);
  assert.equal(captionNow(talk), null);
  stepTalk(talk, noOffers, 0.1);
  assert.equal(captionNow(talk), 'No.');
  stepTalk(talk, noOffers, 4);
  assert.equal(captionNow(talk), null);
});

test('the host rests between bits', () => {
  // How long after his last bit a comment comes, if one does, and when his next bit starts.
  for (const [commentAt, nextAt] of [[null, 6], [0, 6], [3, 9]]) {
    const talk = createTalk();
    stepTalk(talk, offering({ bit: longBit }), 8);
    assert.equal(captionNow(talk), null);
    const heard = listen(talk, 12, (at) => offering({
      bit, comments: at === commentAt ? [comment] : [],
    }));
    near(heard.find(({ words }) => words === 'Radio: Hello, night owls!').at, nextAt);
    assert.equal(heard.length, commentAt === null ? 1 : 2);
  }
});

test('a comment waits for the whole bit', () => {
  const offers = offering({ comments: [comment] });
  const whole = createTalk();
  stepTalk(whole, offering({ bit: longBit }), 0);
  assert.deepEqual(stepTalk(whole, offers, 7.9), []);
  assert.equal(captionNow(whole), `Radio: ${longBit.says[1]}`);
  assert.deepEqual(stepTalk(whole, offers, 0.1), [comment]);
  assert.equal(captionNow(whole), comment.says);

  const cutOff = createTalk();
  stepTalk(cutOff, offering({ bit: longBit }), 5);
  stepTalk(cutOff, offering({ reaction }), 4);
  assert.deepEqual(stepTalk(cutOff, offers, 1.9), []);
  assert.equal(captionNow(cutOff), null);
  assert.deepEqual(stepTalk(cutOff, offers, 4), []);
  assert.deepEqual(stepTalk(cutOff, offers, 0.2), [comment]);
});

test('the first comment offered goes first', () => {
  const comments = [{ says: "That's not mine." }, { says: 'Great. More beeping.' }, comment];
  const talk = createTalk();
  assert.deepEqual(stepTalk(talk, offering({ comments }), 1), [comments[0]]);
  assert.equal(captionNow(talk), "That's not mine.");
  // What was offered is the caller's own list.
  assert.equal(comments.length, 3);
});

test('a comment taken back is not said', () => {
  const talk = createTalk();
  stepTalk(talk, offering({ bit }), 1);
  stepTalk(talk, offering({ comments: [comment] }), 1);
  assert.deepEqual(stepTalk(talk, noOffers, 10), []);
  assert.equal(talk.turn, 1);
});

test('nothing starts twice in one long step', () => {
  const talk = createTalk();
  assert.deepEqual(stepTalk(talk, offering({ reaction, comments: [comment], bit: longBit }), 60), [
    reaction, comment, longBit,
  ]);
  assert.equal(talk.turn, 4);
  // The reaction and the comment take 8 seconds, then 2 of quiet, then 8 of the bit.
  near(talk.quietFor, 42);
});

test('turning the radio off ends his bit for good', () => {
  const showing = createTalk();
  stepTalk(showing, offering({ bit: longBit }), 5);
  tune(showing, null);
  assert.equal(captionNow(showing), null);
  near(showing.quietFor, 0);

  const cutOff = createTalk();
  stepTalk(cutOff, offering({ bit: longBit }), 5);
  stepTalk(cutOff, offering({ reaction }), 1);
  tune(cutOff, null);
  assert.equal(captionNow(cutOff), reaction.says);

  for (const [talk, turn] of [[showing, 2], [cutOff, 3]]) {
    stepTalk(talk, noOffers, 60);
    assert.equal(captionNow(talk), null);
    assert.equal(talk.turn, turn);
  }
});

test("lights out ends the host's bit and a waiting raccoon line", () => {
  const host = createTalk();
  stepTalk(host, offering({ bit: longBit }), 1);
  const raccoon = createTalk();
  say(raccoon, 'Done.');
  stepTalk(raccoon, offering({ reaction }), 0);
  for (const talk of [host, raccoon]) {
    clearTalk(talk);
    stepTalk(talk, noOffers, 60);
    assert.equal(captionNow(talk), null);
    assert.equal(talk.turn, 1);
  }
});

test("a tuning caption takes the radio's place", () => {
  const over = {
    'a bit': (talk) => stepTalk(talk, offering({ bit: longBit }), 1),
    'an answer': (talk) => stepTalk(talk, offering({ bit: answered }), 5),
    'another tuning caption': (talk) => tune(talk, '[Radio: slow, swaying music]'),
  };
  for (const [what, start] of Object.entries(over)) {
    const talk = createTalk();
    start(talk);
    tune(talk, tuningCaption);
    assert.equal(captionNow(talk), tuningCaption, what);
    const { turn } = talk;
    stepTalk(talk, noOffers, 3.9);
    assert.equal(captionNow(talk), tuningCaption, what);
    stepTalk(talk, noOffers, 60);
    assert.equal(captionNow(talk), null, what);
    assert.equal(talk.turn, turn, what);
  }
});

test('a tuning caption never talks over the janitor', () => {
  for (const speaker of ['story', 'reaction', 'comment', 'crash']) {
    const talk = createTalk();
    showings[speaker](talk);
    const before = captionNow(talk);
    tune(talk, tuningCaption);
    assert.equal(captionNow(talk), before, speaker);
    stepTalk(talk, noOffers, 60);
    assert.equal(talk.turn, 1, speaker);
  }
});

test('his first bit comes two seconds after the tuning caption', () => {
  const tuned = createTalk();
  stepTalk(tuned, offering({ bit }), 4);
  tune(tuned, tuningCaption);
  near(listen(tuned, 10, () => offering({ bit: longBit }))[0].at, 6);

  // With no caption to wait for, only the two quiet seconds are left of the six.
  const noCaption = createTalk();
  stepTalk(noCaption, offering({ bit }), 4);
  tune(noCaption, null);
  near(listen(noCaption, 10, () => offering({ bit: longBit }))[0].at, 2);

  const skipped = createTalk();
  stepTalk(skipped, offering({ bit }), 4);
  stepTalk(skipped, offering({ comments: [comment] }), 1);
  tune(skipped, tuningCaption);
  near(listen(skipped, 10, () => offering({ bit: longBit }))[0].at, 5);
});

test('you can tell the radio from the janitor', () => {
  const talk = createTalk();
  assert.equal(speechNow(talk), null);
  stepTalk(talk, offering({ bit: answered }), 0);
  assert.equal(captionNow(talk), 'Radio: Is anybody out there?');
  assert.deepEqual(speechNow(talk), { turn: 1, who: 'host', words: 'Is anybody out there?' });
  stepTalk(talk, noOffers, 4);
  assert.equal(captionNow(talk), 'No.');
  assert.deepEqual(speechNow(talk), { turn: 2, who: 'janitor', words: 'No.' });
  for (const speaker of ['story', 'reaction', 'comment']) {
    const janitor = createTalk();
    showings[speaker](janitor);
    assert.deepEqual(speechNow(janitor), { turn: 1, who: 'janitor', words: captionNow(janitor) });
  }
  for (const [speaker, words] of [['crash', '[CRASH, up ahead]'], ['tuning', tuningCaption]]) {
    const sound = createTalk();
    showings[speaker](sound);
    assert.equal(captionNow(sound), words);
    assert.equal(speechNow(sound), null);
  }
});

test('each start has its own number', () => {
  const talk = createTalk();
  stepTalk(talk, offering({ bit }), 1);
  assert.equal(speechNow(talk).turn, 1);
  say(talk, 'Done.');
  assert.equal(speechNow(talk).turn, 2);
  stepTalk(talk, noOffers, 6);
  assert.deepEqual(speechNow(talk), { turn: 3, who: 'host', words: 'Hello, night owls!' });
});

test('it knows how long everyone, and the janitor, has been quiet', () => {
  const talk = createTalk();
  assert.equal(talk.quietFor, Infinity);
  assert.equal(talk.janitorQuietFor, null);
  stepTalk(talk, offering({ bit: answered }), 3);
  assert.equal(talk.quietFor, 0);
  assert.equal(talk.janitorQuietFor, null);
  stepTalk(talk, noOffers, 3);
  assert.equal(talk.janitorQuietFor, 0);
  stepTalk(talk, noOffers, 3);
  near(talk.quietFor, 1);
  near(talk.janitorQuietFor, 1);
  tune(talk, tuningCaption);
  stepTalk(talk, noOffers, 5);
  near(talk.quietFor, 1);
  near(talk.janitorQuietFor, 6);
  say(talk, 'Done.');
  assert.equal(talk.janitorQuietFor, 0);
  stepTalk(talk, noOffers, 1);
  interrupt(talk, '[CRASH]');
  stepTalk(talk, noOffers, 2);
  assert.equal(talk.quietFor, 0);
  near(talk.janitorQuietFor, 2);
});

test('large and small steps say the same at the same times', () => {
  const small = twoMinutes(1 / 32);
  const large = twoMinutes(1 / 16);
  assert.ok(small.length > 20);
  assert.deepEqual(large.map(({ words }) => words), small.map(({ words }) => words));
  large.forEach(({ at }, i) => assert.ok(Math.abs(at - small[i].at) <= 0.1, `${at} and ${small[i].at}`));
});

// Everything Talk can be asked, at the first frame after each time.
function twoMinutes(frame) {
  const talk = createTalk();
  const events = [
    [5.03, () => tune(talk, tuningCaption)],
    [17.4, 'reaction'], [31.7, 'comment'], [40.21, 'reaction'], [41.9, () => say(talk, 'Done.')],
    [44.77, 'reaction'], [52.3, 'comment'], [63.33, () => interrupt(talk, '[CRASH]')],
    [66.1, 'reaction'], [80.6, () => say(talk, "...You're blue.")], [81.3, () => say(talk, 'Right.')],
    [95.45, () => tune(talk, null)], [96.2, () => tune(talk, tuningCaption)], [111.9, 'comment'],
  ];
  const bits = lines.filter(({ when }) => when === 'host');
  let comments = [];
  let { turn } = talk;
  const heard = [];
  for (let step = 1; step <= 120 / frame; step += 1) {
    let said = null;
    while (events[0]?.[0] <= (step - 1) * frame) {
      const [, what] = events.shift();
      if (what === 'reaction') said = reaction;
      else if (what === 'comment') comments = [comment];
      else what();
    }
    if (talk.turn !== turn) heard.push({ at: (step - 1) * frame, words: captionNow(talk) });
    turn = talk.turn;
    const started = stepTalk(talk, { reaction: said, comments, bit: bits[0] }, frame);
    if (started.includes(comment)) comments = [];
    if (started.includes(bits[0])) bits.shift();
    if (talk.turn !== turn) heard.push({ at: step * frame, words: captionNow(talk) });
    turn = talk.turn;
  }
  return heard;
}

test('a pause changes nothing', () => {
  const [paused, twin] = [createTalk(), createTalk()];
  for (const talk of [paused, twin]) {
    stepTalk(talk, offering({ bit: longBit }), 5);
    say(talk, 'Done.');
    stepTalk(talk, offering({ reaction }), 1);
  }
  for (let step = 0; step < 100; step += 1) {
    assert.deepEqual(stepTalk(paused, offering({ comments: [comment], bit }), 0), []);
  }
  assert.deepEqual(paused, twin);
});
