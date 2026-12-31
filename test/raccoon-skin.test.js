import assert from 'node:assert/strict';
import { test } from 'node:test';
import { joints } from '../src/content/raccoon-poses.js';
import { skinShares } from '../src/game/raccoon-skin.js';
import { readModel } from './model-file.js';

const { points } = readModel('raccoon.glb');
const { indexes, shares } = skinShares(points, joints);

// Each point of his skin, with the share of every joint by name.
const skin = Array.from({ length: points.length / 3 }, (_, point) => {
  const pulls = Object.fromEntries(joints.map(({ name }) => [name, 0]));
  for (let slot = point * 4; slot < point * 4 + 4; slot += 1) {
    pulls[joints[indexes[slot]].name] += shares[slot];
  }
  const [x, y, z] = points.slice(point * 3, point * 3 + 3);
  return { x, y, z, pulls };
});

test('every point follows one to four joints', () => {
  assert.equal(indexes.length, 2392 * 4);
  assert.equal(shares.length, 2392 * 4);
  for (let point = 0; point < 2392; point += 1) {
    const mine = shares.slice(point * 4, point * 4 + 4);
    const total = mine.reduce((sum, share) => sum + share, 0);
    assert.ok(mine.every((share) => share >= 0), `point ${point} has shares ${mine}`);
    assert.ok(Math.abs(total - 1) <= 1e-6, `point ${point} adds up to ${total}`);
    // The same joint twice would hide that a point follows fewer than it seems to.
    const followed = indexes.slice(point * 4, point * 4 + 4).filter((_, i) => mine[i] > 0);
    assert.equal(new Set(followed).size, followed.length);
  }
});

test('points in the same place move together', () => {
  const byPlace = Map.groupBy(skin, ({ x, y, z }) => `${x} ${y} ${z}`);
  assert.ok(byPlace.size < skin.length / 2, 'the file no longer repeats its points');
  for (const [place, [first, ...others]] of byPlace) {
    for (const other of others) assert.deepEqual(other.pulls, first.pulls, `he splits open at ${place}`);
  }
});

const mirrored = (name) => name.replace(/Left|Right/, (side) => (side === 'Left' ? 'Right' : 'Left'));

test('his two sides match', () => {
  for (const { x, y, z, pulls } of skin) {
    const twin = skin.find((point) => Math.hypot(point.x + x, point.y - y, point.z - z) < 0.001);
    assert.ok(twin, `nothing mirrors ${x}, ${y}, ${z}`);
    for (const [name, share] of Object.entries(pulls)) {
      const other = twin.pulls[mirrored(name)];
      assert.ok(Math.abs(share - other) <= 0.01, `at ${x}, ${y}, ${z}, ${name} has ${share} and its twin ${other}`);
    }
  }
});

test('his parts follow the right joints', () => {
  const follows = (part, isIn, least, jointFor) => {
    const found = skin.filter(isIn);
    assert.ok(found.length > 0, `he has no ${part}`);
    for (const point of found) {
      const name = jointFor(point);
      assert.ok(point.pulls[name] >= least, `at ${point.x}, ${point.y}, ${point.z}, his ${part} follows ${name} by ${point.pulls[name]}`);
    }
  };
  const side = ({ x }) => (x > 0 ? 'Left' : 'Right');
  follows('front paw', ({ y, z }) => y < 0.25 && z > 0, 0.9, (point) => `front${side(point)}Lower`);
  follows('back paw', ({ y, z }) => y < 0.25 && z < 0 && z > -1.6, 0.9, (point) => `back${side(point)}Lower`);
  follows('nose', ({ z }) => z > 2.2, 0.9, () => 'head');
  follows('ears', ({ y, z }) => y > 3 && z > 1.3, 0.9, () => 'head');
  follows('tail tip', ({ y, z }) => y < 0.35 && z < -2, 0.7, () => 'tail3');
});

test('the neck pulls on nothing', () => {
  for (const { pulls } of skin) assert.equal(pulls.neck, 0);
});

test('a leg only pulls on its own side', () => {
  for (const { x, pulls } of skin) {
    for (const [name, share] of Object.entries(pulls)) {
      if (name.includes('Left')) assert.ok(share === 0 || x >= 0, `${name} pulls ${share} at ${x}`);
      if (name.includes('Right')) assert.ok(share === 0 || x <= 0, `${name} pulls ${share} at ${x}`);
    }
  }
});

// Otherwise his flank would swing with each step.
test('his legs do not pull on his back', () => {
  for (const { y, pulls } of skin.filter((point) => point.y > 2.3)) {
    for (const [name, share] of Object.entries(pulls)) {
      if (/Left|Right/.test(name)) assert.equal(share, 0, `${name} pulls ${share} at ${y} high`);
    }
  }
});

test('his tail pulls only on itself', () => {
  for (const { z, pulls } of skin) {
    const tail = pulls.tail1 + pulls.tail2 + pulls.tail3;
    if (z > -1.6) assert.equal(tail, 0, `his tail pulls ${tail} on his body at ${z}`);
    if (z < -2) assert.ok(tail > 1 - 1e-9, `only ${tail} of his tail follows it at ${z}`);
  }
});

// Otherwise it would be dragged sideways when he turns to stare at you.
test('his breast stays put when his head turns', () => {
  const breast = skin.filter(({ y, z }) => y > 1.2 && y < 1.7 && z > 1.2);
  assert.ok(breast.length > 0, 'he has no breast');
  for (const { x, y, z, pulls } of breast) {
    assert.ok(pulls.head <= 0.35, `at ${x}, ${y}, ${z}, it follows his head by ${pulls.head}`);
  }
});
