import { tuning } from '../content/tuning.js';
import {
  patchCorners, patches, squareAt, squaresInCircle, squareToPointAt, tinyPatchesFrom, toSquares,
  visitMarkedNeighbours,
} from './grid.js';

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

// The grime as the grid sums see it. Built afresh each time, so it always reads
// the passes the floor holds now.
const grime = ({ columns, passes }) => ({ columns, marks: passes });

// A stain that still needs scrubbing keeps its patch, however small.
function clearsItself(floor, patch) {
  return patch.every((square) => floor.passes[square] === 1);
}

function dirtyNear(floor, cleaned) {
  const starts = cleaned.filter((square) => floor.passes[square] > 0);
  for (const square of cleaned) visitMarkedNeighbours(grime(floor), square, (next) => starts.push(next));
  return starts;
}

// Searching the whole floor in every frame is slow. A room may begin with tiny
// patches, so the first search looks everywhere. After that a new one can only
// appear where a square was just cleaned, so we start from there.
function clearTinyPatches(floor, cleaned) {
  const starts = floor.searchedOnce ? dirtyNear(floor, cleaned) : patchCorners(grime(floor));
  floor.searchedOnce = true;
  const tiny = tinyPatchesFrom(grime(floor), starts, (patch) => clearsItself(floor, patch));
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

export function missedPatches(floor) {
  return patches(grime(floor)).map((patch) => ({
    squares: patch.length,
    pointAt: squareToPointAt(floor.columns, patch),
  }));
}
