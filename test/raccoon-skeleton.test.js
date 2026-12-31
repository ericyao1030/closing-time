import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Quaternion, Vector3 } from 'three';
import { eyePlaces, joints, pawPlaces, poses } from '../src/content/raccoon-poses.js';
import { createSkeleton, poseSkeleton } from '../src/game/raccoon-skeleton.js';
import { near } from './raccoon-help.js';

const unit = 0.145; // metres for each unit in his file
const degrees = (turn) => turn * Math.PI / 180;

// Standing, at the room's corner. At heading 180 degrees his file's directions are the room's.
function bodyWith(changes = {}, angles = {}) {
  const { hipsAt, squash, angles: standing } = poses.stand;
  return {
    x: 0, y: 0, height: 0, heading: Math.PI, hipsAt, squash, angles: { ...standing, ...angles }, ...changes,
  };
}

function posed(body) {
  const skeleton = createSkeleton();
  poseSkeleton(skeleton, body);
  return skeleton;
}

const placeOf = (object) => object.getWorldPosition(new Vector3());

function eyeMiddle({ eyes: [left, right] }) {
  return placeOf(left).add(placeOf(right)).multiplyScalar(0.5);
}

function samePlace(actual, [x, y, z]) {
  near(actual.x, x);
  near(actual.y, y);
  near(actual.z, z);
}

test('standing still, every joint is where the file has it', () => {
  const body = bodyWith({ x: 2, y: 3, height: 0.5 });
  const { root, bones, list, eyes } = posed(body);
  const inRoom = ([x, y, z]) => [2 + x * unit, 0.5 + y * unit, 3 + z * unit];

  assert.deepEqual(list, joints.map(({ name }) => bones[name]));
  for (const { name, from, at } of joints) {
    assert.equal(bones[name].parent, from ? bones[from] : root);
    samePlace(placeOf(bones[name]), inRoom(at));
  }
  eyes.forEach((eye, side) => {
    assert.equal(eye.parent, bones.head);
    samePlace(placeOf(eye), inRoom(eyePlaces[side]));
  });
});

test('squash flattens him from the floor up', () => {
  const { bones } = posed(bodyWith({ squash: [1, 0.33, 0.6] }));
  samePlace(placeOf(bones.head), [0, 2.5 * 0.33 * unit, 1.15 * 0.6 * unit]);
});

test('he faces his heading', () => {
  // Which way is ahead in the room: x, then the room's y.
  const ahead = [[0, [0, -1]], [90, [1, 0]], [180, [0, 1]], [270, [-1, 0]]];
  for (const [turn, [x, y]] of ahead) {
    const skeleton = posed(bodyWith({ heading: degrees(turn) }));
    const nose = eyeMiddle(skeleton);
    const far = eyePlaces[0][2] * unit;
    near(nose.x, x * far);
    near(nose.z, y * far);
    // His left eye is to the left of the way he faces.
    const left = placeOf(skeleton.eyes[0]).sub(nose);
    near(left.x, y * eyePlaces[0][0] * unit);
    near(left.z, -x * eyePlaces[0][0] * unit);
  }
});

test('plus is nose down', () => {
  const level = eyeMiddle(posed(bodyWith())).y;
  for (const name of ['chest', 'head']) {
    const nodding = posed(bodyWith({}, { [name]: [degrees(20), 0, 0] }));
    assert.ok(eyeMiddle(nodding).y < level - 0.01, `${name} did not dip his nose`);
  }
});

test('a joint carries what hangs from it', () => {
  // Each paw, held where the file has it by its lower leg.
  const paws = ({ bones }) => ['front', 'back'].flatMap((end) => ['Left', 'Right'].map((side) => {
    const name = `${end}${side}Lower`;
    const { at } = joints.find((joint) => joint.name === name);
    const paw = pawPlaces[side.toLowerCase()];
    return bones[name].localToWorld(new Vector3(paw[0] - at[0], paw[1] - at[1], paw[2] - at[2]));
  }));
  const still = posed(bodyWith());
  const moved = posed(bodyWith({}, { frontLeftUpper: [degrees(-60), 0, 0] }));

  const [movedPaw, ...otherPaws] = paws(moved);
  const [stillPaw, ...stillOthers] = paws(still);
  assert.ok(movedPaw.distanceTo(stillPaw) > 0.05);
  otherPaws.forEach((paw, index) => samePlace(paw, stillOthers[index].toArray()));
  for (const { name } of joints) {
    if (name === 'frontLeftLower') continue;
    samePlace(placeOf(moved.bones[name]), placeOf(still.bones[name]).toArray());
  }
});

test('the neck can undo a lean', () => {
  const { bones } = posed(bodyWith({}, {
    hips: [degrees(-50), 0, 0], chest: [degrees(-8), 0, 0], neck: [degrees(58), 0, 0],
  }));
  const turned = bones.head.getWorldQuaternion(new Quaternion());
  samePlace(new Vector3(0, 0, 1).applyQuaternion(turned), [0, 0, 1]);
  samePlace(new Vector3(0, 1, 0).applyQuaternion(turned), [0, 1, 0]);
});

test('posing twice gives the same as once', () => {
  const body = bodyWith(
    { x: 1, y: 2, height: 0.3, heading: 0.7, hipsAt: [0, 0.95, -0.6], squash: [1, 0.5, 0.8] },
    { hips: [-0.8, 0.2, 0.1], head: [0.3, -0.5, 0], tail1: [1.6, 0.9, 0] },
  );
  const places = (skeleton) => {
    skeleton.root.updateMatrixWorld(true);
    return [...skeleton.list, ...skeleton.eyes].map((part) => part.matrixWorld.toArray());
  };
  const once = posed(body);
  const twice = posed(body);
  poseSkeleton(twice, body);
  assert.deepEqual(places(twice), places(once));
});

// Turns about y then x then z are not the same as about x then y then z.
test('his angles turn about y first, then x, then z', () => {
  const { bones } = posed(bodyWith({}, { tail1: [1, 0.5, 0.25] }));
  assert.equal(bones.tail1.rotation.order, 'YXZ');
  assert.deepEqual(bones.tail1.rotation.toArray(), [1, 0.5, 0.25, 'YXZ']);
});
