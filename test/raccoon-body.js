// His real skin and eyes as they would be drawn, all in room metres.
import { Euler, Matrix4, Vector3 } from 'three';
import { joints, pawPlaces } from '../src/content/raccoon-poses.js';
import { createSkeleton, poseSkeleton } from '../src/game/raccoon-skeleton.js';
import { skinShares } from '../src/game/raccoon-skin.js';
import { readModel } from './model-file.js';

export const model = readModel('raccoon.glb');
const { indexes, shares } = skinShares(model.points, joints);

const skeleton = createSkeleton();
skeleton.root.updateMatrixWorld(true);
// From where his file has a point to the joint it follows.
const toJoint = skeleton.list.map((bone) => bone.matrixWorld.clone().invert());

function skinPoint(moved, index) {
  const start = new Vector3().fromArray(model.points, index * 3);
  const place = new Vector3();
  for (let i = index * 4; i < index * 4 + 4; i += 1) {
    if (shares[i] > 0) place.addScaledVector(start.clone().applyMatrix4(moved[indexes[i]]), shares[i]);
  }
  return place;
}

// Which way his head points, and which way his pupil does. As in the game: turned, then nodded.
function eyeOf(eye, { turn, nod }) {
  const ahead = new Vector3(0, 0, 1).applyEuler(new Euler(nod, turn, 0, 'YXZ'));
  return { at: eye.getWorldPosition(new Vector3()), points: ahead.transformDirection(eye.matrixWorld) };
}

function pawOf(name, place) {
  const at = joints.find((joint) => joint.name === name).at;
  return skeleton.bones[name].localToWorld(new Vector3(...place).sub(new Vector3(...at)));
}

// Up is y here, and the room's y is z, as in the drawing.
export function posed(body) {
  poseSkeleton(skeleton, body);
  skeleton.root.updateMatrixWorld(true);
  const moved = skeleton.list.map((bone, i) => new Matrix4().multiplyMatrices(bone.matrixWorld, toJoint[i]));
  return {
    // Worked out only when asked for, as it is slow.
    get points() {
      return Array.from({ length: model.points.length / 3 }, (_, index) => skinPoint(moved, index));
    },
    eyes: skeleton.eyes.map((eye) => eyeOf(eye, body.pupils)),
    paws: {
      left: pawOf('frontLeftLower', pawPlaces.left),
      right: pawOf('frontRightLower', pawPlaces.right),
    },
  };
}
