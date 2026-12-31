import test from 'node:test';
import assert from 'node:assert/strict';
import { cups, eyePlaces, joints, nose, pawPlaces, poses, reach } from '../src/content/raccoon-poses.js';

const names = joints.map((joint) => joint.name);
const mirrored = ([x, y, z]) => [-x, y, z];

test('every joint hangs from an earlier one', () => {
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(joints.filter((joint) => joint.from === null).map((joint) => joint.name), ['hips']);
  joints.forEach((joint, index) => {
    if (joint.from !== null) assert.ok(names.slice(0, index).includes(joint.from), joint.name);
  });
});

test('his two sides match', () => {
  const lefts = joints.filter((joint) => joint.name.includes('Left'));
  assert.equal(lefts.length, 4);
  for (const left of lefts) {
    const right = joints.find((joint) => joint.name === left.name.replace('Left', 'Right'));
    assert.deepEqual(right.at, mirrored(left.at), left.name);
    assert.equal(right.from, left.from.replace('Left', 'Right'), left.name);
  }
});

test('every pose names only real joints', () => {
  assert.deepEqual(Object.keys(poses), ['trot', 'run', 'sit', 'stand', 'flat', 'hop']);
  assert.deepEqual(Object.keys(reach), ['drink', 'popcorn']);
  for (const [name, { angles }] of Object.entries({ ...poses, ...reach })) {
    assert.ok(Object.keys(angles).length > 0, name);
    for (const joint of Object.keys(angles)) assert.ok(names.includes(joint), `${name}: ${joint}`);
  }
});

test('nothing can change the poses by accident', () => {
  const check = (value, where) => {
    if (typeof value !== 'object' || value === null) return;
    assert.ok(Object.isFrozen(value), where);
    for (const [key, inner] of Object.entries(value)) check(inner, `${where}.${key}`);
  };
  const everything = { joints, eyePlaces, pawPlaces, cups, poses, reach, nose };
  for (const [name, value] of Object.entries(everything)) check(value, name);
});
