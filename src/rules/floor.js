import { tuning } from '../content/tuning.js';

// Measurements become whole squares; decimals such as 2.8 / 0.1 are not exact.
const toSquares = (metres) => Math.round(metres / tuning.squareSize);

// The grid indexes of the squares whose middles are inside or on the circle.
function squaresInCircle({ columns, rows }, x, y, across) {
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

export function createFloor(room) {
  const columns = toSquares(room.width);
  const rows = toSquares(room.depth);
  // Passes each square still needs, row by row from the back.
  const passes = new Uint8Array(columns * rows).fill(tuning.ordinaryPasses);
  // Squares already cleaned during the mop's current visit.
  const visited = new Set();
  const floor = {
    columns, rows, passes, visited, searchedOnce: false,
    // Raccoon Mess has its own record, so it can never count as Old Grime:
    // each mess by its number, and the number on each square, 0 for none.
    messes: new Map(),
    messIds: new Uint32Array(columns * rows),
    // How many cleanings there have been, and which was each square's last.
    cleanings: 0,
    cleanedOrder: new Uint32Array(columns * rows),
    // Squares under the sitting raccoon, which the mop cannot reach.
    blocked: new Set(),
  };
  for (const { x, y } of room.stains) {
    for (const square of squaresInCircle(floor, x, y, room.stainWidth)) {
      passes[square] = tuning.stainPasses;
    }
  }
  // Machines go last: there is no floor under them, so no grime either.
  for (const { left, top, width, depth } of room.machines) {
    for (let row = toSquares(top); row < toSquares(top + depth); row += 1) {
      const start = row * columns;
      passes.fill(0, start + toSquares(left), start + toSquares(left + width));
    }
  }
  return floor;
}

export function passesLeft(floor, column, row) {
  return floor.passes[row * floor.columns + column];
}

export function grimeLeft(floor) {
  return floor.passes.reduce((dirty, needed) => dirty + (needed > 0 ? 1 : 0), 0);
}

// Calls visit for each dirty square touching this one along a side. It makes no
// list, because the whole-floor search asks this about thousands of squares.
function visitDirtyNeighbours({ columns, passes }, square, visit) {
  const column = square % columns;
  if (column > 0 && passes[square - 1] > 0) visit(square - 1);
  if (column < columns - 1 && passes[square + 1] > 0) visit(square + 1);
  // Outside the grid there is no square, so these two find nothing.
  if (passes[square - columns] > 0) visit(square - columns);
  if (passes[square + columns] > 0) visit(square + columns);
}

// Every group of dirty squares that touch along their sides, as grid indexes.
function patches(floor) {
  const found = [];
  const seen = new Uint8Array(floor.passes.length);
  let patch;
  const add = (square) => {
    if (seen[square]) return;
    seen[square] = 1;
    patch.push(square);
  };
  for (let first = 0; first < seen.length; first += 1) {
    if (seen[first] || floor.passes[first] === 0) continue;
    patch = [];
    add(first);
    // The patch grows while we walk along it, until no neighbour is left.
    for (const square of patch) visitDirtyNeighbours(floor, square, add);
    found.push(patch);
  }
  return found;
}

// A stain that still needs scrubbing keeps its patch, however small.
function clearsItself(floor, patch) {
  return patch.length <= tuning.tinyPatchSquares && patch.every((square) => floor.passes[square] === 1);
}

// The whole patch around a dirty square, or nothing if it should stay.
// `tried` remembers which patch each square was reached from in this search.
function tinyPatchAround(floor, first, tried) {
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
    visitDirtyNeighbours(floor, square, add);
    if (stays || !clearsItself(floor, patch)) return [];
  }
  return patch;
}

// Every patch has a dirty square with none above it or to its left: its first,
// reading row by row. Big patches have few of these, so there is little to try.
function patchCorners({ columns, passes }) {
  const corners = [];
  for (let square = 0; square < passes.length; square += 1) {
    if (passes[square] === 0 || passes[square - columns] > 0) continue;
    if (square % columns === 0 || passes[square - 1] === 0) corners.push(square);
  }
  return corners;
}

function dirtyNear(floor, cleaned) {
  const starts = cleaned.filter((square) => floor.passes[square] > 0);
  for (const square of cleaned) visitDirtyNeighbours(floor, square, (next) => starts.push(next));
  return starts;
}

function tinyPatchesFrom(floor, starts) {
  const tried = new Map();
  return starts.map((first) => (tried.has(first) ? [] : tinyPatchAround(floor, first, tried)));
}

// Searching the whole floor in every frame is slow. A room may begin with tiny
// patches, so the first search looks everywhere. After that a new one can only
// appear where a square was just cleaned, so we start from there.
function clearTinyPatches(floor, cleaned) {
  const starts = floor.searchedOnce ? dirtyNear(floor, cleaned) : patchCorners(floor);
  floor.searchedOnce = true;
  const tiny = tinyPatchesFrom(floor, starts);
  for (const square of tiny.flat()) {
    floor.passes[square] = 0;
    noteCleaned(floor, square);
  }
}

function noteCleaned(floor, square) {
  floor.cleanings += 1;
  floor.cleanedOrder[square] = floor.cleanings;
}

function wipeMess(floor, square) {
  const id = floor.messIds[square];
  const { squares } = floor.messes.get(id);
  squares.delete(square);
  if (squares.size === 0) floor.messes.delete(id);
  floor.messIds[square] = 0;
  noteCleaned(floor, square);
}

// Only for a mess the mop has just touched: a small new one stays until then.
function clearLeftovers(floor, id) {
  if (messLeft(floor, id) > tuning.leftoverSquares) return;
  const left = floor.messes.get(id)?.squares ?? [];
  for (const square of left) wipeMess(floor, square);
}

export function mopFloor(floor, mop) {
  const covered = squaresInCircle(floor, mop.x, mop.y, tuning.mopWidth);
  // A square the mop has left, even while off, can be cleaned again.
  const stillCovered = new Set(covered);
  for (const square of floor.visited) {
    if (!stillCovered.has(square)) floor.visited.delete(square);
  }
  if (!mop.on) return;
  const cleaned = [];
  const wiped = new Set();
  for (const square of covered) {
    if (floor.visited.has(square) || floor.blocked.has(square)) continue;
    floor.visited.add(square);
    if (floor.passes[square] > 0) {
      floor.passes[square] -= 1;
      noteCleaned(floor, square);
      cleaned.push(square);
    } else if (floor.messIds[square] > 0) {
      wiped.add(floor.messIds[square]);
      wipeMess(floor, square);
    }
  }
  for (const id of wiped) clearLeftovers(floor, id);
  if (cleaned.length > 0) clearTinyPatches(floor, cleaned);
}

// While he sits, the mop cannot reach the floor round this spot. Null when he goes.
export function blockFloor(floor, spot) {
  floor.blocked = new Set(spot ? squaresInCircle(floor, spot.x, spot.y, tuning.sitWidth) : []);
}

// A square under a machine needs no passes either, but was never cleaned.
function isSquareClean({ passes, cleanedOrder, messIds }, square) {
  return passes[square] === 0 && cleanedOrder[square] > 0 && messIds[square] === 0;
}

const squareAt = ({ columns }, { x, y }) =>
  Math.floor(y / tuning.squareSize) * columns + Math.floor(x / tuning.squareSize);

export function isClean(floor, spot) {
  return isSquareClean(floor, squareAt(floor, spot));
}

export function cleanedAt(floor, spot) {
  return floor.cleanedOrder[squareAt(floor, spot)];
}

// Squares under a machine are no floor, so they cannot spoil the circle.
export function isCircleClean(floor, { x, y }, across) {
  return squaresInCircle(floor, x, y, across)
    .every((square) => floor.passes[square] === 0 && floor.messIds[square] === 0);
}

export function anythingCleaned(floor) {
  return floor.cleanings > 0;
}

// The two by two block round the nearest grid corner: its four squares are the
// only ones whose middles are within one square of that corner.
function printSquares(floor, { x, y }) {
  const size = tuning.squareSize;
  return squaresInCircle(floor, toSquares(x) * size, toSquares(y) * size, 2 * size);
}

export function addMess(floor, event) {
  const { id, kind, x, y } = event;
  const squares = kind === 'print'
    ? printSquares(floor, event)
    : squaresInCircle(floor, x, y, tuning.spillWidth);
  const landed = squares.filter((square) => isSquareClean(floor, square));
  if (landed.length === 0) return;
  if (!floor.messes.has(id)) floor.messes.set(id, { kind, squares: new Set() });
  for (const square of landed) {
    // A mop resting here has not wiped the new mess yet.
    floor.visited.delete(square);
    floor.messIds[square] = id;
    floor.messes.get(id).squares.add(square);
  }
}

export function messCount(floor) {
  return floor.messes.size;
}

export function messLeft(floor, id) {
  return floor.messes.get(id)?.squares.size ?? 0;
}

export function messKind(floor, column, row) {
  return floor.messes.get(floor.messIds[row * floor.columns + column])?.kind ?? null;
}

// The patch's square nearest its middle, so it is always a dirty one.
function squareToPointAt(columns, patch) {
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

export function missedPatches(floor) {
  return patches(floor).map((patch) => ({
    squares: patch.length,
    pointAt: squareToPointAt(floor.columns, patch),
  }));
}
