import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMessPicture, updateMessPicture } from '../src/game/mess-picture.js';
import {
  addMess, createFloor, mopFloor, planSlush, spreadSlush, startSlush,
} from '../src/rules/floor.js';
import { places, room } from '../src/content/room.js';
import { cleanAll } from './raccoon-help.js';

test('a new floor has no mess dots', () => {
  const picture = createMessPicture(createFloor(room));
  assert.equal(picture.columns, 120);
  assert.equal(picture.rows, 90);
  assert.equal(picture.dots.length, 10800);
  assert.ok(picture.dots.every((dot) => dot === 0));
});

const dotAt = (picture, column, row) => picture.dots[row * picture.columns + column];

// Mess only lands on floor that has been cleaned.
function cleanFloor() {
  const floor = createFloor(room);
  cleanAll(floor, room);
  return floor;
}

test('each kind has its own value', () => {
  const floor = cleanFloor();
  addMess(floor, { id: 1, kind: 'print', x: 6, y: 7 });
  addMess(floor, { id: 2, kind: 'popcorn', x: 3, y: 7 });
  addMess(floor, { id: 3, kind: 'drink', x: 9, y: 7 });
  const picture = createMessPicture(floor);
  updateMessPicture(picture, floor);
  assert.equal(dotAt(picture, 60, 70), 51);
  assert.equal(dotAt(picture, 30, 70), 102);
  assert.equal(dotAt(picture, 90, 70), 153);
  assert.equal(dotAt(picture, 60, 48), 0);
});

test('Slush and blue prints have their own values', () => {
  const floor = cleanFloor();
  planSlush(floor, places.slushFoot);
  startSlush(floor);
  spreadSlush(floor, 6);
  addMess(floor, { id: null, kind: 'blue print', x: 6, y: 7 });
  const picture = createMessPicture(floor);
  updateMessPicture(picture, floor);
  assert.equal(dotAt(picture, 102, 8), 204);
  assert.equal(dotAt(picture, 60, 70), 255);
});

test('it says whether anything changed', () => {
  const floor = cleanFloor();
  const picture = createMessPicture(floor);
  assert.equal(updateMessPicture(picture, floor), false);
  addMess(floor, { id: 1, kind: 'print', x: 6, y: 7 });
  assert.equal(updateMessPicture(picture, floor), true);
  assert.equal(updateMessPicture(picture, floor), false);
  mopFloor(floor, { x: 6, y: 7, on: true });
  assert.equal(updateMessPicture(picture, floor), true);
  assert.equal(dotAt(picture, 60, 70), 0);
});
