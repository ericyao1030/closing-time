// Which joints each point of his skin follows, in his file's own units.

// Each joint pulls from its own place to the next joint, or to the end of him.
// The neck is not here: it only turns his head, so it pulls on nothing.
const ends = {
  hips: 'chest',
  chest: 'head',
  head: [0, 2.35, 2.5],
  frontLeftUpper: 'frontLeftLower',
  frontLeftLower: [0.5, 0.1, 0.8],
  frontRightUpper: 'frontRightLower',
  frontRightLower: [-0.5, 0.1, 0.8],
  backLeftUpper: 'backLeftLower',
  backLeftLower: [0.5, 0.1, -0.9],
  backRightUpper: 'backRightLower',
  backRightLower: [-0.5, 0.1, -0.9],
  tail1: 'tail2',
  tail2: 'tail3',
  tail3: [0, 0.17, -2.45],
};

// 0 at one value, 1 at the other, and even steps between.
const fade = (value, none, full) => Math.min(1, Math.max(0, (value - none) / (full - none)));

// How strongly each kind of joint may pull at a place. The fades have no sudden
// edge, because his skin would tear there.
const tail = ([, , z]) => fade(z, -1.6, -2);
const notTail = (point) => 1 - tail(point);
// Not on his face or ears, which would twist when he turns his head.
const body = (point) => notTail(point) * (1 - fade(point[2], 1, 1.4) * fade(point[1], 1.6, 2));
// Not on his breast, which would be dragged along when he turns his head.
const head = (point) => notTail(point) * fade(point[1], 1.4, 2);
// Not on his other side, nor on his back, which would swing with each step.
const lowerLeg = (side) => (point) => fade(point[0] * side, 0, 0.2) * fade(point[1], 2.3, 1.7) * notTail(point);
// Not on his paw, which would bend out of shape.
const upperLeg = (side) => (point) => lowerLeg(side)(point) * fade(point[1], 0.25, 0.6);

function limitFor(name) {
  if (name === 'head') return head;
  if (name.startsWith('tail')) return tail;
  if (!/Left|Right/.test(name)) return body;
  const side = name.includes('Left') ? 1 : -1;
  return name.endsWith('Upper') ? upperLeg(side) : lowerLeg(side);
}

function findStretches(joints) {
  const places = Object.fromEntries(joints.map(({ name, at }) => [name, at]));
  return joints.flatMap(({ name, at }, index) => {
    const end = ends[name];
    return end ? [{ index, from: at, to: places[end] ?? end, limit: limitFor(name) }] : [];
  });
}

function distanceTo({ from, to }, point) {
  const along = to.map((value, axis) => value - from[axis]);
  const out = point.map((value, axis) => value - from[axis]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const part = fade(dot(out, along), 0, dot(along, along));
  return Math.hypot(...out.map((value, axis) => value - along[axis] * part));
}

// Falls off steeply, so that a point mostly follows what it is next to.
function pullOf(stretch, point) {
  // A point exactly on a stretch would otherwise divide by nothing.
  const distance = Math.max(distanceTo(stretch, point), 0.01);
  return stretch.limit(point) / distance ** 4;
}

// Gives four joints and four shares for each point, as Three.js wants them.
export function skinShares(points, joints) {
  const stretches = findStretches(joints);
  const indexes = [];
  const shares = [];
  for (let i = 0; i < points.length; i += 3) {
    const point = [points[i], points[i + 1], points[i + 2]];
    const strongest = stretches
      .map((stretch) => ({ index: stretch.index, pull: pullOf(stretch, point) }))
      .sort((one, other) => other.pull - one.pull)
      .slice(0, 4);
    const total = strongest.reduce((sum, { pull }) => sum + pull, 0);
    for (const { index, pull } of strongest) {
      indexes.push(index);
      shares.push(pull / total);
    }
  }
  return { indexes, shares };
}
