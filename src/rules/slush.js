import { tuning } from '../content/tuning.js';
import { squareAt } from './grid.js';

const sideSteps = [[0, -1], [-1, 0], [1, 0], [0, 1]];
const cornerSteps = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

// The squares in the order Slush reaches them, nearest by walking distance
// first. This is Dijkstra's method: always settle the nearest square next, as no
// way through a further one could make it nearer.
export function slushOrder(floor, foot, howMany) {
  const order = [];
  const settled = new Set();
  const waiting = new Map([[squareAt(floor, foot), wayOf(0, 0)]]);
  while (order.length < howMany && waiting.size > 0) {
    const square = nearestOf(waiting);
    const { sides, corners } = waiting.get(square);
    waiting.delete(square);
    settled.add(square);
    order.push(square);
    const reach = (next, way) => {
      if (settled.has(next)) return;
      if (way.length < (waiting.get(next)?.length ?? Infinity)) waiting.set(next, way);
    };
    for (const next of openSides(floor, square)) reach(next, wayOf(sides + 1, corners));
    for (const next of openCorners(floor, square)) reach(next, wayOf(sides, corners + 1));
  }
  return order;
}

// Counting the steps, rather than adding up decimals, keeps equal ways exactly
// equal, so that ties are always broken the same way.
function wayOf(sides, corners) {
  return { sides, corners, length: tuning.squareSize * (sides + corners * Math.SQRT2) };
}

// Only the edge of the Slush is waiting, so looking through it all is quick.
function nearestOf(waiting) {
  let nearest;
  let shortest = Infinity;
  for (const [square, { length }] of waiting) {
    if (length < shortest || (length === shortest && square < nearest)) {
      nearest = square;
      shortest = length;
    }
  }
  return nearest;
}

function openSides(floor, square) {
  return sideSteps.filter((step) => isOpen(floor, square, step)).map((step) => after(floor, square, step));
}

// Both squares beside the step must be open, or it would cut a machine's corner.
function openCorners(floor, square) {
  return cornerSteps
    .filter(([across, down]) => isOpen(floor, square, [across, 0]) && isOpen(floor, square, [0, down])
      && isOpen(floor, square, [across, down]))
    .map((step) => after(floor, square, step));
}

function isOpen(floor, square, step) {
  const column = (square % floor.columns) + step[0];
  const row = Math.floor(square / floor.columns) + step[1];
  return column >= 0 && column < floor.columns && row >= 0 && row < floor.rows
    && floor.underMachine[after(floor, square, step)] === 0;
}

function after({ columns }, square, [across, down]) {
  return square + down * columns + across;
}
