import { test } from 'node:test';
import assert from 'node:assert/strict';
import { grown, isInside, lineHits } from '../src/rules/boxes.js';

const box = { left: 2, top: 2, width: 2, depth: 1 };

test('a margin widens a box on every side', () => {
  assert.deepEqual(grown(box, 0.5), { x: [1.5, 4.5], y: [1.5, 3.5] });
});

test('the edge of a box is outside', () => {
  assert.equal(isInside({ x: 3, y: 2.5 }, grown(box, 0)), true);
  assert.equal(isInside({ x: 2, y: 2.5 }, grown(box, 0)), false);
});

const hits = (x1, y1, x2, y2) => lineHits({ x: x1, y: y1 }, { x: x2, y: y2 }, grown(box, 0));

test('a line through a box hits it', () => {
  assert.equal(hits(1, 2.5, 5, 2.5), true);
  assert.equal(hits(1, 1, 5, 4), true);
});

test('a line that stops short misses', () => {
  assert.equal(hits(1, 2.5, 1.9, 2.5), false);
  assert.equal(hits(5, 2.5, 6, 2.5), false);
});

test('sliding along an edge misses', () => {
  assert.equal(hits(1, 2, 5, 2), false);
  assert.equal(hits(2, 1, 2, 5), false);
});

test('touching a corner misses', () => {
  assert.equal(hits(1, 3, 3, 1), false);
});

test('a line that goes nowhere is judged where it stands', () => {
  assert.equal(hits(3, 2.5, 3, 2.5), true);
  assert.equal(hits(1, 1, 1, 1), false);
});
