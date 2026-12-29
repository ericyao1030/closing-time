// Sums about squares and patches. A grid is { columns, rows, marks }, row by row
// from the back, and a square is marked while its number is above 0.
import { tuning } from '../content/tuning.js';

// Measurements become whole squares; decimals such as 2.8 / 0.1 are not exact.
export const toSquares = (metres) => Math.round(metres / tuning.squareSize);

export const squareAt = ({ columns }, { x, y }) =>
  Math.floor(y / tuning.squareSize) * columns + Math.floor(x / tuning.squareSize);

export const squareMiddle = ({ columns }, square) => ({
  x: ((square % columns) + 0.5) * tuning.squareSize,
  y: (Math.floor(square / columns) + 0.5) * tuning.squareSize,
});

// The grid indexes of the squares whose middles are inside or on the circle.
export function squaresInCircle({ columns, rows }, x, y, across) {
  const size = tuning.squareSize;
  // The tiny extra makes "on the edge" reliable.
  const radius = across / 2 + 1e-9;
  const found = [];
  const lastRow = Math.min(rows - 1, Math.floor((y + radius) / size));
  const lastColumn = Math.min(columns - 1, Math.floor((x + radius) / size));
  for (let row = Math.max(0, Math.floor((y - radius) / size)); row <= lastRow; row += 1) {
    for (let column = Math.max(0, Math.floor((x - radius) / size)); column <= lastColumn; column += 1) {
      if (Math.hypot((column + 0.5) * size - x, (row + 0.5) * size - y) <= radius) {
        found.push(row * columns + column);
      }
    }
  }
  return found;
}

// Calls visit for each marked square touching this one along a side. It makes no
// list, because the whole-floor search asks this about thousands of squares.
export function visitMarkedNeighbours({ columns, marks }, square, visit) {
  const column = square % columns;
  if (column > 0 && marks[square - 1] > 0) visit(square - 1);
  if (column < columns - 1 && marks[square + 1] > 0) visit(square + 1);
  // Outside the grid there is no square, so these two find nothing.
  if (marks[square - columns] > 0) visit(square - columns);
  if (marks[square + columns] > 0) visit(square + columns);
}

// Every group of marked squares that touch along their sides, as grid indexes.
export function patches(grid) {
  const found = [];
  const seen = new Uint8Array(grid.marks.length);
  let patch;
  const add = (square) => {
    if (seen[square]) return;
    seen[square] = 1;
    patch.push(square);
  };
  for (let first = 0; first < seen.length; first += 1) {
    if (seen[first] || !(grid.marks[first] > 0)) continue;
    patch = [];
    add(first);
    // The patch grows while we walk along it, until no neighbour is left.
    for (const square of patch) visitMarkedNeighbours(grid, square, add);
    found.push(patch);
  }
  return found;
}

// The whole patch around a marked square, or nothing if it should stay.
// `tried` remembers which patch each square was reached from in this search.
function tinyPatchAround(grid, first, tried, canClear) {
  const patch = [first];
  tried.set(first, patch);
  let stays = false;
  const add = (square) => {
    const reachedFrom = tried.get(square);
    if (reachedFrom === patch) return;
    // An earlier try gave up on this same patch, so it stays.
    if (reachedFrom) stays = true;
    tried.set(square, patch);
    patch.push(square);
  };
  for (const square of patch) {
    visitMarkedNeighbours(grid, square, add);
    if (stays || patch.length > tuning.tinyPatchSquares || !canClear(patch)) return [];
  }
  return patch;
}

// For each start, the tiny patch around it, or nothing. canClear is also asked
// about a patch still growing, so a "no" must stay "no" as squares are added.
export function tinyPatchesFrom(grid, starts, canClear) {
  const tried = new Map();
  return starts.map((first) => (tried.has(first) ? [] : tinyPatchAround(grid, first, tried, canClear)));
}

// Every patch has a marked square with none above it or to its left: its first,
// reading row by row. Big patches have few of these, so there is little to try.
export function patchCorners({ columns, marks }) {
  const corners = [];
  for (let square = 0; square < marks.length; square += 1) {
    if (!(marks[square] > 0) || marks[square - columns] > 0) continue;
    if (square % columns === 0 || !(marks[square - 1] > 0)) corners.push(square);
  }
  return corners;
}

// The patch's square nearest its middle, so it is always a marked one.
export function squareToPointAt(columns, patch) {
  const columnOf = (square) => square % columns;
  const rowOf = (square) => Math.floor(square / columns);
  let columnSum = 0;
  let rowSum = 0;
  for (const square of patch) {
    columnSum += columnOf(square);
    rowSum += rowOf(square);
  }
  // Distances are scaled by the patch size to stay whole numbers, so ties are exact.
  const distance = (square) =>
    (columnOf(square) * patch.length - columnSum) ** 2 + (rowOf(square) * patch.length - rowSum) ** 2;
  // Of equally near squares take the lowest index: back row first, then leftmost.
  const best = patch.reduce((nearest, square) => {
    const closer = distance(square) - distance(nearest);
    return closer < 0 || (closer === 0 && square < nearest) ? square : nearest;
  });
  return { column: columnOf(best), row: rowOf(best) };
}
