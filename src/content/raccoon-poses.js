// His joints and poses. Places are in his file's own units (0.145 metres each),
// where he faces plus z and plus x is his left. Angles are written in degrees for
// easy reading and exported in radians, as turns about x, y and z, applied in
// 'YXZ' order. Plus about x is nose down.

// So that no caller can bend a pose for everyone else.
function freeze(value) {
  if (typeof value === 'object' && value !== null) Object.values(value).forEach(freeze);
  return Object.freeze(value);
}

const radians = (degrees) => degrees * Math.PI / 180;

const joint = (name, from, at) => ({ name, from, at });

// A left joint and its right one, which mirrors it. '*' stands for the side.
const pair = (name, from, [x, y, z]) => [['Left', x], ['Right', -x]].map(
  ([side, across]) => joint(name.replace('*', side), from.replace('*', side), [across, y, z]),
);

// The neck has no skin. It only lets his head point somewhere while his body leans.
export const joints = freeze([
  joint('hips', null, [0, 1.9, -1]),
  joint('chest', 'hips', [0, 2, 0.3]),
  joint('neck', 'chest', [0, 2.5, 1.15]),
  joint('head', 'neck', [0, 2.5, 1.15]),
  ...pair('front*Upper', 'chest', [0.5, 1.5, 0.75]),
  ...pair('front*Lower', 'front*Upper', [0.5, 0.6, 0.72]),
  ...pair('back*Upper', 'hips', [0.5, 1.5, -1]),
  ...pair('back*Lower', 'back*Upper', [0.5, 0.55, -1.15]),
  joint('tail1', 'hips', [0, 2.2, -1.75]),
  joint('tail2', 'tail1', [0, 1.5, -2.05]),
  joint('tail3', 'tail2', [0, 0.9, -2.25]),
]);

export const eyePlaces = freeze([[0.27, 2.63, 2.02], [-0.27, 2.63, 2.02]]);
export const pawPlaces = freeze({ left: [0.5, 0.15, 1], right: [-0.5, 0.15, 1] });
// Where each kind of paw begins and ends, along z.
export const soles = freeze({ front: [0.57, 1.13], back: [-1.2, -0.6] });

// In metres, unlike the rest.
export const cups = freeze({
  drink: { rim: 0.05, base: 0.036, height: 0.17 },
  popcorn: { rim: 0.11, base: 0.08, height: 0.14 },
});

// Joints not named stay straight.
function inRadians(degrees) {
  return Object.fromEntries(Object.entries(degrees).map(([name, turns]) => [name, turns.map(radians)]));
}

function pose(degrees, { hipsAt = [0, 1.9, -1], squash = [1, 1, 1] } = {}) {
  const all = Object.fromEntries(joints.map(({ name }) => [name, degrees[name] ?? [0, 0, 0]]));
  // The neck undoes the lean of the hips and chest, so that his head stays level.
  all.neck = [-(all.hips[0] + all.chest[0]), 0, 0];
  return { hipsAt, squash, angles: inRadians(all) };
}

// Both sides alike. Outwards is about z, so it is mirrored on his right.
const both = (end) => (upper, lower = 0, outwards = 0, lowerOutwards = 0) => ({
  [`${end}LeftUpper`]: [upper, 0, outwards],
  [`${end}RightUpper`]: [upper, 0, -outwards],
  [`${end}LeftLower`]: [lower, 0, lowerOutwards],
  [`${end}RightLower`]: [lower, 0, -lowerOutwards],
});
const front = both('front');
const back = both('back');
const tail = (first, second = 0, third = 0) => ({ tail1: first, tail2: second, tail3: third });

// The legs' swing, the bob and the sway of his tail are added as he moves.
const trotting = tail([35, 0, 0], [12, 0, 0], [0, 0, 0]);

export const poses = freeze({
  trot: pose(trotting),
  // Low, with his legs apart and bent, and his tail streaming behind.
  run: pose({
    ...front(20, -20, 45, -45), ...back(-20, 20, 45, -45), ...tail([65, 0, 0], [8, 0, 0], [0, 0, 0]),
  }, { hipsAt: [0, 1.6, -1] }),
  sit: pose({
    hips: [-36, 0, 0],
    chest: [1, 0, 0],
    ...front(23, 19),
    ...back(-65, 102, 16),
    // It curls round his right side, along the floor.
    ...tail([21, 34, -48], [-21, 0, -11], [-30, 0, 0]),
  }, { hipsAt: [0, 0.87, -0.8] }),
  stand: pose({}),
  // His legs spread out to the sides, as if he had been rolled flat.
  flat: pose({
    ...front(-55, -6, 28), ...back(63, 5, 40), ...tail([35, 0, 0], [-12, 0, 0], [0, 0, 0]),
  }, { hipsAt: [0, 1.21, -0.75], squash: [1, 0.3, 0.64] }),
  hop: pose({ ...front(-50), ...back(50), ...trotting }),
});

// Added to sitting as his left paw goes to the cup, and `over` as the cup then tips
// away from it. The cup is out of reach of his arm alone, so he shuffles and leans
// forward, and the other legs bend to keep their paws where they were.
function reaching({ hipsBy, hips, chest, arm, forearm, otherArm, otherForearm, backs }) {
  return {
    hipsBy,
    angles: inRadians({
      hips: [hips, 0, 0],
      chest: [chest, 0, 0],
      frontLeftUpper: arm,
      frontLeftLower: [forearm, 0, 0],
      frontRightUpper: [otherArm, 0, 0],
      frontRightLower: [otherForearm, 0, 0],
      ...back(...backs),
    }),
  };
}

export const reach = freeze({
  drink: {
    ...reaching({
      hipsBy: [0, 0.26, 0.4], hips: 12, chest: -4, arm: [-46, -5.5, -17.5], forearm: -2.5,
      otherArm: 14.5, otherForearm: -13, backs: [-3, 8],
    }),
    over: reaching({
      hipsBy: [0, 0.15, 0.34], hips: 13.5, chest: -20, arm: [3.5, -1.5, 0], forearm: 14.5,
      otherArm: 36.5, otherForearm: -6, backs: [-4, 0],
    }),
  },
  popcorn: {
    ...reaching({
      hipsBy: [0, 0.14, 0.09], hips: 5, chest: 4, arm: [-44, -6, -16.5], forearm: -8,
      otherArm: -2.5, otherForearm: -11, backs: [0.5, -0.5],
    }),
    over: reaching({
      hipsBy: [0, 0.17, 0.45], hips: 11, chest: -13.5, arm: [-2, 1.5, -0.5], forearm: 15.5,
      otherArm: 30, otherForearm: -14.5, backs: [-4, 9],
    }),
  },
});

// Added in the middle of a hop. He goes nearly straight up or down, front paws first, and
// leaps over the edge on the way down, so that less of him passes through the machine.
// Moving him outwards instead would bring him through the face of anyone standing close.
const tilt = (hips, hipsBy) => ({ hipsBy, angles: inRadians({ hips: [hips, 0, 0] }) });
export const lean = freeze({ up: tilt(-84, [0, -2.45, -0.47]), down: tilt(75, [0, 3.8, 0.4]) });

// How far his head nods when he looks at nothing in particular.
export const nose = freeze({
  usual: radians(5), up: radians(-25), down: radians(20), carry: radians(-15), wall: radians(-5),
});
