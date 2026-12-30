import test from 'node:test';
import assert from 'node:assert/strict';
import { createBook, markSaid, pickLine } from '../src/rules/picking.js';
import { always, numbersFrom } from './raccoon-help.js';

const made = (when, ...says) => says.map((said) => ({ when, says: said }));
const five = made('grumble', 'a', 'b', 'c', 'd', 'e');

function sayNext(book, when) {
  const line = pickLine(book, when);
  markSaid(book, line);
  return line.says;
}

function sayMany(book, when, count) {
  return Array.from({ length: count }, () => sayNext(book, when));
}

test('a kind with no lines gives nothing', () => {
  assert.equal(pickLine(createBook([], null), 'grumble'), null);
  assert.equal(pickLine(createBook(five, null), 'shooed'), null);
});

test('the first line leads', () => {
  const lines = [...made('grumble', 'a', 'b'), { when: 'grumble', says: 'lead', first: true }];
  for (const number of [0, 0.5, 0.999]) {
    assert.equal(pickLine(createBook(lines, always(number)), 'grumble').says, 'lead');
  }
  // Only the first round: after that it takes its turn like any other line.
  const book = createBook(lines, always(0));
  assert.deepEqual(sayMany(book, 'grumble', 4), ['lead', 'a', 'b', 'a']);
});

test('it keeps its choice until that is said', () => {
  let calls = 0;
  const book = createBook(five, () => {
    calls += 1;
    return 0.5;
  });
  const asked = new Set(Array.from({ length: 100 }, () => pickLine(book, 'grumble')));
  assert.equal(asked.size, 1);
  assert.equal(calls, 1);
});

test('nothing repeats until all are said', () => {
  for (let seed = 0; seed < 1000; seed += 1) {
    const book = createBook(five, numbersFrom(seed));
    for (let round = 0; round < 2; round += 1) {
      assert.deepEqual(sayMany(book, 'grumble', 5).sort(), ['a', 'b', 'c', 'd', 'e'], `seed ${seed}`);
    }
  }
});

test('a new round never starts with the last line', () => {
  for (let seed = 0; seed < 1000; seed += 1) {
    const said = sayMany(createBook(five, numbersFrom(seed)), 'grumble', 6);
    assert.notEqual(said[5], said[4], `seed ${seed}`);
  }
});

test('a kind with one line can say it again', () => {
  const book = createBook(made('cup', 'only'), always(0));
  assert.deepEqual(sayMany(book, 'cup', 3), ['only', 'only', 'only']);
});

test('kinds do not mix', () => {
  const book = createBook([...made('grumble', 'a', 'b'), ...made('shooed', 'x', 'y')], always(0));
  const shoo = pickLine(book, 'shooed');
  assert.deepEqual(sayMany(book, 'grumble', 3), ['a', 'b', 'a']);
  assert.equal(pickLine(book, 'shooed'), shoo);
  assert.deepEqual(sayMany(book, 'shooed', 2), ['x', 'y']);
});
