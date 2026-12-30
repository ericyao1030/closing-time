import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bitStarted, breakSong, clickRadio, createRadio, cueBit, isStatic, nextBit, songNow, stepRadio, turnOffRadio,
} from '../src/rules/radio.js';
import { createBook, markSaid } from '../src/rules/picking.js';
import { always } from './raccoon-help.js';

// Made-up songs, so that the times are easy to add up.
const songs = [
  { file: 'first', station: 1, length: 10 },
  { file: 'second', station: 1, length: 20 },
  { file: 'bleeps', station: 2, length: 10 },
  { file: 'bloops', station: 2, length: 20 },
];

function on(station) {
  const radio = createRadio(songs);
  for (let click = 0; click < station; click++) clickRadio(radio);
  return radio;
}

test('it starts off and one click moves it on', () => {
  const radio = createRadio(songs);
  const seen = [radio.station];
  for (let click = 0; click < 5; click++) {
    clickRadio(radio);
    seen.push(radio.station);
  }
  assert.deepEqual(seen, [0, 1, 2, 3, 0, 1]);
});

test('songs take turns', () => {
  const radio = on(1);
  const playing = [songNow(radio)];
  for (const seconds of [9, 1, 19, 1]) {
    stepRadio(radio, seconds);
    playing.push(songNow(radio));
  }
  assert.deepEqual(playing, [
    { file: 'first', at: 0 },
    { file: 'first', at: 9 },
    { file: 'second', at: 0 },
    { file: 'second', at: 19 },
    { file: 'first', at: 0 },
  ]);

  const slow = on(1);
  stepRadio(slow, 35);
  assert.deepEqual(songNow(slow), { file: 'first', at: 5 });
});

test('a song carries on where it was', () => {
  const radio = on(1);
  stepRadio(radio, 4);
  for (let click = 0; click < 4; click++) clickRadio(radio);
  assert.deepEqual(songNow(radio), { file: 'first', at: 4 });
});

test('nothing plays when it is off or on the talk show', () => {
  for (const station of [0, 3]) {
    const radio = on(station);
    assert.equal(songNow(radio), null);
    stepRadio(radio, 4);
    assert.equal(songNow(radio), null);
    while (radio.station !== 1) clickRadio(radio);
    assert.deepEqual(songNow(radio), { file: 'first', at: 0 });
    clickRadio(radio);
    assert.deepEqual(songNow(radio), { file: 'bleeps', at: 0 });
  }
});

test('time on a station starts again at each click', () => {
  const radio = on(1);
  stepRadio(radio, 2);
  stepRadio(radio, 3);
  assert.equal(radio.onFor, 5);
  clickRadio(radio);
  assert.equal(radio.onFor, 0);
  stepRadio(radio, 1);
  assert.equal(radio.onFor, 1);
  turnOffRadio(radio);
  assert.equal(radio.station, 0);
  assert.equal(radio.onFor, 0);
});

test('static begins once', () => {
  const radio = on(1);
  assert.equal(stepRadio(radio, 1), false);
  assert.equal(isStatic(radio), false);
  breakSong(radio, 'first');
  assert.equal(stepRadio(radio, 1), true);
  breakSong(radio, 'first');
  assert.equal(stepRadio(radio, 1), false);
  assert.equal(isStatic(radio), true);
  assert.equal(songNow(radio), null);
  stepRadio(radio, 100);
  assert.equal(songNow(radio), null);
});

test('a song that fails elsewhere says nothing', () => {
  const radio = on(1);
  breakSong(radio, 'bleeps');
  assert.equal(stepRadio(radio, 1), false);
  assert.equal(stepRadio(radio, 30), false);
  clickRadio(radio);
  assert.equal(isStatic(radio), true);
  assert.equal(stepRadio(radio, 1), false);
  assert.equal(stepRadio(radio, 1), false);
});

test('a second song that fails brings static when its turn comes', () => {
  const radio = on(1);
  breakSong(radio, 'second');
  assert.equal(stepRadio(radio, 9), false);
  assert.deepEqual(songNow(radio), { file: 'first', at: 9 });
  assert.equal(stepRadio(radio, 2), true);
  assert.equal(songNow(radio), null);
  assert.equal(stepRadio(radio, 100), false);
  assert.equal(isStatic(radio), true);
});

const chat = { when: 'host', says: ['chat'] };
const crash = { when: 'host after crash', says: ['heard that?'] };
const lights = { when: 'host lights', says: ['drive safe'] };
const newBook = () => createBook([chat, crash, lights], always(0));

// The caller's side of a bit starting.
function start(radio, book) {
  const line = nextBit(radio, book);
  markSaid(book, line);
  bitStarted(radio, line);
  return line;
}

test('after the crash he asks if anyone heard that', () => {
  const radio = on(3);
  const book = newBook();
  cueBit(radio, 'host after crash');
  assert.equal(start(radio, book), crash);
  assert.equal(nextBit(radio, book), chat);

  for (const station of [0, 1, 2]) {
    const elsewhere = on(station);
    cueBit(elsewhere, 'host after crash');
    while (elsewhere.station !== 3) clickRadio(elsewhere);
    assert.equal(nextBit(elsewhere, newBook()), chat);
  }

  const retuned = on(3);
  cueBit(retuned, 'host after crash');
  for (let click = 0; click < 4; click++) clickRadio(retuned);
  assert.equal(nextBit(retuned, newBook()), chat);
});

test('he signs off and says no more', () => {
  const radio = on(3);
  const book = newBook();
  cueBit(radio, 'host lights');
  assert.equal(start(radio, book), lights);
  assert.equal(nextBit(radio, book), null);
  for (let click = 0; click < 4; click++) clickRadio(radio);
  assert.equal(radio.station, 3);
  assert.equal(nextBit(radio, book), null);
});

test('signing off replaces the crash bit', () => {
  const radio = on(3);
  const book = newBook();
  cueBit(radio, 'host after crash');
  cueBit(radio, 'host lights');
  assert.equal(start(radio, book), lights);
  assert.equal(nextBit(radio, book), null);
});

test('he has nothing to say on the other stations', () => {
  for (const station of [0, 1, 2]) assert.equal(nextBit(on(station), newBook()), null);
});
