// Turns the angles of a pose into a posed raccoon. Three.js is used only for its
// sums, so the game and the tests place him exactly alike.

import { Bone, Object3D } from 'three';
import { eyePlaces, joints } from '../content/raccoon-poses.js';
import { tuning } from '../content/tuning.js';

const headAt = joints.find(({ name }) => name === 'head').at;

// The file gives every place from the floor under him, but Three.js wants each
// one from the joint it hangs from.
function hang(part, at, parent, parentAt = [0, 0, 0]) {
  part.position.set(at[0] - parentAt[0], at[1] - parentAt[1], at[2] - parentAt[2]);
  parent.add(part);
}

// Left where the file has him, so that his skin can be tied to the bones.
export function createSkeleton() {
  const root = new Object3D();
  const bones = {};
  const places = {};
  // Parents come first in the list, so each one is there before it is needed.
  const list = joints.map(({ name, from, at }) => {
    const bone = new Bone();
    bone.name = name;
    bone.rotation.order = 'YXZ';
    hang(bone, at, from ? bones[from] : root, places[from]);
    bones[name] = bone;
    places[name] = at;
    return bone;
  });
  const eyes = eyePlaces.map((at) => {
    const eye = new Object3D();
    hang(eye, at, bones.head, headAt);
    return eye;
  });
  return { root, bones, list, eyes };
}

export function poseSkeleton({ root, bones, list }, { x, y, height, heading, hipsAt, squash, angles }) {
  root.position.set(x, height, y); // the room's y runs along z
  // He faces plus z in his file, and heading 0 is towards minus z.
  root.rotation.y = Math.PI - heading;
  root.scale.set(...squash).multiplyScalar(tuning.raccoonScale);
  bones.hips.position.set(...hipsAt);
  for (const bone of list) bone.rotation.set(...angles[bone.name]);
}
