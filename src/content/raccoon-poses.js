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
const front = (upper) => ({ frontLeftUpper: [upper, 0, 0], frontRightUpper: [upper, 0, 0] });
const back = (upper, lower = 0, outwards = 0) => ({
  backLeftUpper: [upper, 0, outwards],
  backRightUpper: [upper, 0, -outwards],
  backLeftLower: [lower, 0, 0],
  backRightLower: [lower, 0, 0],
});
const tail = (first, second = 0, third = 0) => ({ tail1: first, tail2: second, tail3: third });

// The legs' swing, the bob and the sway of his tail are added as he moves.
const trotting = tail([35, 0, 0], [12, 0, 0], [0, 0, 0]);

export const poses = freeze({
  trot: pose(trotting),
  run: pose(trotting, { hipsAt: [0, 1.55, -1] }),
  sit: pose({
    hips: [-50, 0, 0],
    chest: [-8, 0, 0],
    ...front(56),
    frontLeftLower: [2, 0, 0],
    frontRightLower: [2, 0, 0],
    ...back(-28, 76, 12),
    // Turning about y curls it round to one side of him.
    ...tail([95, 50, 0], [5, 28, 0], [0, 28, 0]),
  }, { hipsAt: [0, 0.95, -0.6] }),
  stand: pose({}),
  flat: pose({ ...front(-35), ...back(35), ...tail([70, 0, 0], [0, 0, 0], [0, 0, 0]) }, { squash: [1, 0.33, 0.6] }),
  hop: pose({ ...front(-50), ...back(50), ...trotting }),
});

// One paw pushes: his left, about 85 degrees further forward than it sits.
const push = { angles: inRadians({ frontLeftUpper: [-85, 0, 0] }) };
export const reach = freeze({ drink: push, popcorn: push });

// How far his head nods when he looks ahead.
export const nose = freeze({ usual: radians(5), up: radians(-25) });
