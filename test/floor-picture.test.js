import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFloorPicture, fadeFloorPicture, refillFloorPicture } from '../src/game/floor-picture.js';
import { createFloor, mopFloor } from '../src/rules/floor.js';
import { room } from '../src/content/room.js';

const dotAt = (picture, column, row) => picture.dots[row * picture.columns + column];

test('a new picture shows the starting grime', () => {
  const picture = createFloorPicture(createFloor(room));
  assert.equal(dotAt(picture, 60, 70), 85);
  assert.equal(dotAt(picture, 60, 48), 255);
});

test('there is one dot for each square', () => {
  const picture = createFloorPicture(createFloor(room));
  assert.equal(picture.columns, 120);
  assert.equal(picture.rows, 90);
  assert.equal(picture.dots.length, 10800);
});

test('squares under machines copy their nearest floor', () => {
  const picture = createFloorPicture(createFloor(room));
  assert.ok(picture.dots.every((dot) => dot > 0));
});

function mopped(x, y) {
  const floor = createFloor(room);
  const picture = createFloorPicture(floor);
  mopFloor(floor, { x, y, on: true });
  return { floor, picture };
}

test('a machine follows the square beside it', () => {
  const { floor, picture } = mopped(5.2, 3.3);
  fadeFloorPicture(picture, floor, 1);
  assert.equal(dotAt(picture, 49, 33), 0);
});

test('a tie takes the first square', () => {
  const middle = { left: 0.1, top: 0.1, width: 0.1, depth: 0.1 };
  const floor = createFloor({ width: 0.3, depth: 0.3, machines: [middle], stainWidth: 0.1, stains: [] });
  const picture = createFloorPicture(floor);
  floor.passes[1] = 0;
  fadeFloorPicture(picture, floor, 1);
  assert.equal(dotAt(picture, 1, 1), 0);
});

test('a mopped spot fades', () => {
  const { floor, picture } = mopped(6, 7);
  fadeFloorPicture(picture, floor, 0.1);
  assert.equal(dotAt(picture, 60, 70), 43);
  fadeFloorPicture(picture, floor, 0.1);
  assert.equal(dotAt(picture, 60, 70), 0);
});

test('a stain fades one pass at a time', () => {
  const { floor, picture } = mopped(6, 4.8);
  fadeFloorPicture(picture, floor, 0.2);
  assert.equal(dotAt(picture, 60, 48), 170);
});

test('tiny steps still add up', () => {
  const { floor, picture } = mopped(6, 7);
  for (let step = 0; step < 200; step += 1) fadeFloorPicture(picture, floor, 0.001);
  fadeFloorPicture(picture, floor, 0.001);
  assert.equal(dotAt(picture, 60, 70), 0);
});

test('it says whether anything changed', () => {
  const floor = createFloor(room);
  const picture = createFloorPicture(floor);
  assert.equal(fadeFloorPicture(picture, floor, 0.1), false);
  mopFloor(floor, { x: 6, y: 7, on: true });
  assert.equal(fadeFloorPicture(picture, floor, 1), true);
  assert.equal(fadeFloorPicture(picture, floor, 0.1), false);
});

test('a refilled picture looks new', () => {
  const { floor, picture } = mopped(6, 7);
  fadeFloorPicture(picture, floor, 0.1);
  const next = createFloor(room);
  refillFloorPicture(picture, next);
  const fresh = createFloorPicture(next);
  assert.deepEqual(picture.dots, fresh.dots);
  assert.deepEqual(picture.levels, fresh.levels);
});

test('refilling keeps the same list of dots', () => {
  const { picture } = mopped(6, 7);
  const { dots } = picture;
  refillFloorPicture(picture, createFloor(room));
  assert.equal(picture.dots, dots);
});
