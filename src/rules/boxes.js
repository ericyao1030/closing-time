// The space a box covers along x and along y, widened by margin on every side.
export function grown({ left, top, width, depth }, margin) {
  return {
    x: [left - margin, left + width + margin],
    y: [top - margin, top + depth + margin],
  };
}

// Being on the edge counts as outside, or a walker would stick to it.
export function isInside(spot, box) {
  return spot.x > box.x[0] && spot.x < box.x[1] && spot.y > box.y[0] && spot.y < box.y[1];
}

// How far along a line you go into a box, and how far until you are out again.
export function crossing(x, y, stepX, stepY, box) {
  const across = span(x, stepX, box.x);
  const down = span(y, stepY, box.y);
  return { enter: Math.max(across[0], down[0]), leave: Math.min(across[1], down[1]) };
}

// The same for one direction only.
function span(from, step, [low, high]) {
  // A line that never moves this way is between the two ends always or never.
  // Dividing by zero would not say which when it starts exactly on one.
  if (step === 0) {
    return from >= low && from <= high ? [-Infinity, Infinity] : [Infinity, -Infinity];
  }
  const ends = [(low - from) / step, (high - from) / step];
  return step > 0 ? ends : ends.reverse();
}

// Looks at the middle of the stretch between the two ends of the line that is in
// the box. Only a line that goes strictly inside has that middle strictly inside,
// so running along an edge or clipping a corner does not count.
export function lineHits(from, to, box) {
  const stepX = to.x - from.x;
  const stepY = to.y - from.y;
  const { enter, leave } = crossing(from.x, from.y, stepX, stepY, box);
  const middle = (Math.max(enter, 0) + Math.min(leave, 1)) / 2;
  return isInside({ x: from.x + stepX * middle, y: from.y + stepY * middle }, box);
}
