import test from 'node:test';
import assert from 'node:assert/strict';
import { lines } from '../src/content/lines.js';

// A plain line is one caption. A host bit is a list, where the janitor's answers are marked.
const captions = ({ says }) =>
  [says].flat().map((caption) => (typeof caption === 'string' ? caption : caption.janitor));

test('every kind has its lines', () => {
  const counts = {};
  for (const { when } of lines) counts[when] = (counts[when] ?? 0) + 1;
  assert.deepEqual(counts, {
    grumble: 15,
    'sees him': 1,
    shooed: 4,
    cup: 4,
    crosses: 4,
    sits: 4,
    silly: 3,
    'station 1': 1,
    'station 2': 1,
    'station 3': 1,
    'notice dish': 1,
    'notice feeding note': 1,
    'notice slush note': 1,
    'notice mop note': 1,
    'notice leaning machine': 1,
    'notice coin machine': 1,
    'notice claw machine': 1,
    'notice high scores': 1,
    'notice clock': 1,
    host: 18,
    'host after crash': 1,
    'host lights': 1,
  });
});

test('every line can be read in four seconds', () => {
  for (const caption of lines.flatMap(captions)) {
    assert.ok(caption.length > 0 && caption.length <= 70, `"${caption}" is ${caption.length} letters`);
  }
});

test('host bits are one to three captions long', () => {
  for (const { when, says } of lines) {
    assert.equal(Array.isArray(says), when.startsWith('host'), `${when}: ${JSON.stringify(says)}`);
    if (Array.isArray(says)) assert.ok(says.length >= 1 && says.length <= 3, JSON.stringify(says));
  }
});

test('one line leads the grumbles and one leads the host', () => {
  assert.deepEqual(
    lines.filter((line) => line.first).map(({ when, says }) => ({ when, says })),
    [
      { when: 'grumble', says: "I asked for Tuesday off. It's Tuesday." },
      { when: 'host', says: ['Goooood evening, night owls! All... some of you!'] },
    ],
  );
});

test('nothing is written twice', () => {
  const said = lines.map(({ says }) => JSON.stringify(says));
  assert.deepEqual(
    said.filter((words, index) => said.indexOf(words) !== index),
    [],
  );
});
