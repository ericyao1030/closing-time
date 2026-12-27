import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clickMop, createInput, forgetInput, movePointer, pressKey, releaseKey, takeWishes,
} from '../src/game/wishes.js';

const nothing = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };

test('nothing held means no wishes', () => {
  assert.deepEqual(takeWishes(createInput(), 1), nothing);
});

// A plain press, as the browser reports it, with anything special on top.
const key = (code, extra) => ({ code, repeat: false, metaKey: false, ctrlKey: false, altKey: false, ...extra });

// A new input with these keys held down.
function holding(...codes) {
  const input = createInput();
  for (const code of codes) pressKey(input, key(code));
  return input;
}

test('each key makes its wish', () => {
  const wished = {
    KeyW: { forward: 1 }, ArrowUp: { forward: 1 },
    KeyS: { forward: -1 }, ArrowDown: { forward: -1 },
    KeyD: { sideways: 1 }, ArrowRight: { sideways: 1 },
    KeyA: { sideways: -1 }, ArrowLeft: { sideways: -1 },
    Space: { holdMop: true },
  };
  for (const [code, wish] of Object.entries(wished)) {
    assert.deepEqual(takeWishes(holding(code), 1), { ...nothing, ...wish }, code);
  }
});

test('opposite keys cancel', () => {
  for (const codes of [['KeyW', 'KeyS'], ['KeyA', 'KeyD']]) {
    assert.deepEqual(takeWishes(holding(...codes), 1), nothing, codes.join(' and '));
  }
});

test('two keys for one direction are no faster', () => {
  assert.equal(takeWishes(holding('KeyW', 'ArrowUp'), 1).forward, 1);
});

test('letting go of one still leaves the other', () => {
  const input = holding('KeyW', 'ArrowUp');
  releaseKey(input, 'KeyW');
  assert.equal(takeWishes(input, 1).forward, 1);
});

test('letting go stops you', () => {
  const input = holding('KeyW', 'Space');
  releaseKey(input, 'KeyW');
  releaseKey(input, 'Space');
  assert.deepEqual(takeWishes(input, 1), nothing);
});

test('other keys are left to the browser', () => {
  const others = [key('KeyR'), key('KeyW', { ctrlKey: true }), key('KeyW', { altKey: true })];
  for (const other of others) {
    const input = createInput();
    assert.equal(pressKey(input, other), false, other.code);
    assert.deepEqual(takeWishes(input, 1), nothing, other.code);
  }
});

test('game keys do not scroll the page', () => {
  const input = createInput();
  const codes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'Space'];
  for (const code of codes) assert.equal(pressKey(input, key(code)), true, code);
  assert.equal(pressKey(input, key('Space', { repeat: true })), true, 'Space again');
});

test('Command forgets held keys', () => {
  const input = holding('KeyW');
  assert.equal(pressKey(input, key('MetaLeft', { metaKey: true })), false);
  assert.equal(takeWishes(input, 1).forward, 0);
});

test('a repeat is not a new press', () => {
  const input = holding('KeyW');
  forgetInput(input);
  pressKey(input, key('KeyW', { repeat: true }));
  assert.equal(takeWishes(input, 1).forward, 0);
});

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
}

test('right turns right and up looks up', () => {
  const input = createInput();
  movePointer(input, 100, -50);
  const { turn, tilt } = takeWishes(input, 1);
  near(turn, 0.22);
  near(tilt, 0.11);
});

test('movement adds up within a frame', () => {
  const input = createInput();
  movePointer(input, 10, 0);
  movePointer(input, 10, 0);
  near(takeWishes(input, 1).turn, 0.044);
});

test('the slider changes look speed', () => {
  const input = createInput();
  movePointer(input, 100, 0);
  near(takeWishes(input, 0.25).turn, 0.055);
  // The first swing has been used up, so only this one counts.
  movePointer(input, 100, 0);
  near(takeWishes(input, 2).turn, 0.44);
});

test('a very fast swing is capped', () => {
  const input = createInput();
  movePointer(input, 1000, 1000);
  const { turn, tilt } = takeWishes(input, 1);
  near(turn, 0.5);
  near(tilt, -0.5);
});

test('movement over the cap is thrown away', () => {
  const input = createInput();
  movePointer(input, 1000, 1000);
  takeWishes(input, 1);
  assert.deepEqual(takeWishes(input, 1), nothing);
});

test('a click is used once', () => {
  const input = createInput();
  clickMop(input);
  assert.equal(takeWishes(input, 1).click, true);
  assert.equal(takeWishes(input, 1).click, false);
});

test('two clicks in one frame cancel', () => {
  const input = createInput();
  clickMop(input);
  clickMop(input);
  assert.equal(takeWishes(input, 1).click, false);
});

test('forgetting drops everything', () => {
  const input = holding('KeyW', 'Space');
  clickMop(input);
  movePointer(input, 100, 100);
  forgetInput(input);
  assert.deepEqual(takeWishes(input, 1), nothing);
});
