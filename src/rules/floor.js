import { tuning } from '../content/tuning.js';
import {
  patchCorners, patches, squareAt, squaresInCircle, squareToPointAt, tinyPatchesFrom, toSquares,
  visitMarkedNeighbours,
} from './grid.js';
import { slushOrder } from './slush.js';

export function createFloor(room) {
  const columns = toSquares(room.width);
  const rows = toSquares(room.depth);
  // Passes each square still needs, row by row from the back.
  const passes = new Uint8Array(columns * rows).fill(tuning.ordinaryPasses);
  // Squares already cleaned during the mop's current visit.
  const visited = new Set();
  // Which messes were ever made, and which of them are cleaned up now. Kept by
  // number, because a trail can go on after its first prints were mopped.
  const made = new Set();
  const cleanedUp = new Set();
  const floor = {
    columns, rows, passes, visited, searchedOnce: false,
    // How many passes the mop has made on Old Grime.
    grimeWiped: 0,
    // Squares that began as a stain, and what has happened to any of them.
    stains: new Set(),
    leftStain: false,
    scrubbedStain: false,
    // Raccoon Mess has its own record, so it can never count as Old Grime:
    // each mess by its number, and the number on each square, 0 for none.
    messes: new Map(),
    messIds: new Uint32Array(columns * rows),
    // How many cleanings there have been, and which was each square's last.
    cleanings: 0,
    cleanedOrder: new Uint32Array(columns * rows),
    // Squares under the sitting raccoon, which the mop cannot reach.
    blocked: new Set(),
    // 1 where a machine stands, because clean floor needs no passes either.
    underMachine: new Uint8Array(columns * rows),
    // Slush has its own record too, because only Slush holds up lights out.
    slush: {
      marks: new Uint8Array(columns * rows),
      order: [], landed: 0, started: false, seconds: 0, searchedOnce: false,
    },
    slushWiped: 0,
    // 1 where there is a Blue Paw Print, which never counts as a Raccoon Mess.
    bluePrints: new Uint8Array(columns * rows),
    made,
    cleanedUp,
    get messesMade() { return made.size; },
    get messesCleaned() { return cleanedUp.size; },
  };
  for (const { x, y } of room.stains) {
    for (const square of squaresInCircle(floor, x, y, room.stainWidth)) {
      passes[square] = tuning.stainPasses;
      floor.stains.add(square);
    }
  }
  // Machines go last: there is no floor under them, so no grime either.
  for (const { left, top, width, depth } of room.machines) {
    for (let row = toSquares(top); row < toSquares(top + depth); row += 1) {
      const from = row * columns + toSquares(left);
      const to = row * columns + toSquares(left + width);
      passes.fill(0, from, to);
      floor.underMachine.fill(1, from, to);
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

// The Slush the mop can reach. What is under him counts as empty, so that a thin
// rim round him is a patch of its own.
function openSlush({ columns, slush, blocked }) {
  const marks = slush.marks.slice();
  for (const square of blocked) marks[square] = 0;
  return { columns, marks };
}

// A stain that still needs scrubbing keeps its patch, however small.
function clearsItself(floor, patch) {
  return patch.every((square) => floor.passes[square] === 1);
}

function markedNear(grid, cleaned) {
  const starts = cleaned.filter((square) => grid.marks[square] > 0);
  for (const square of cleaned) visitMarkedNeighbours(grid, square, (next) => starts.push(next));
  return starts;
}

// Searching the whole floor in every frame is slow. A room may begin with tiny
// patches, so the first search looks everywhere. After that a new one can only
// appear where a square was just cleaned, so we start from there.
function clearTinyPatches(floor, cleaned) {
  const starts = floor.searchedOnce ? markedNear(grime(floor), cleaned) : patchCorners(grime(floor));
  floor.searchedOnce = true;
  const tiny = tinyPatchesFrom(grime(floor), starts, (patch) => clearsItself(floor, patch));
  for (const square of tiny.flat()) wipeGrime(floor, square);
}

// The same for Slush. Tiny bits left while it was spreading are found by the
// first search, and nothing in Slush needs scrubbing, so any tiny bit may go.
function clearTinySlush(floor, wiped) {
  const grid = openSlush(floor);
  const starts = floor.slush.searchedOnce ? markedNear(grid, wiped) : patchCorners(grid);
  floor.slush.searchedOnce = true;
  for (const square of tinyPatchesFrom(grid, starts, () => true).flat()) wipeSlush(floor, square);
}

function wipeGrime(floor, square) {
  floor.passes[square] -= 1;
  floor.grimeWiped += 1;
  if (floor.passes[square] === 0 && floor.stains.has(square)) floor.scrubbedStain = true;
  noteCleaned(floor, square);
}

function noteCleaned(floor, square) {
  floor.cleanings += 1;
  floor.cleanedOrder[square] = floor.cleanings;
}

function takeOutOfMess(floor, square) {
  const id = floor.messIds[square];
  const { squares } = floor.messes.get(id);
  squares.delete(square);
  if (squares.size === 0) floor.messes.delete(id);
  floor.messIds[square] = 0;
}

function wipeMess(floor, square) {
  const id = floor.messIds[square];
  takeOutOfMess(floor, square);
  if (!floor.messes.has(id)) floor.cleanedUp.add(id);
  noteCleaned(floor, square);
}

function wipeSlush(floor, square) {
  floor.slush.marks[square] = 0;
  floor.slushWiped += 1;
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
    if (stillCovered.has(square)) continue;
    floor.visited.delete(square);
    if (floor.stains.has(square) && floor.passes[square] > 0) floor.leftStain = true;
  }
  if (!mop.on) return;
  const cleaned = [];
  const wiped = new Set();
  const wipedSlush = [];
  for (const square of covered) {
    if (floor.visited.has(square) || floor.blocked.has(square)) continue;
    floor.visited.add(square);
    if (floor.passes[square] > 0) {
      wipeGrime(floor, square);
      cleaned.push(square);
    } else if (floor.messIds[square] > 0) {
      wiped.add(floor.messIds[square]);
      wipeMess(floor, square);
    } else if (floor.slush.marks[square] > 0) {
      wipeSlush(floor, square);
      wipedSlush.push(square);
    } else if (floor.bluePrints[square] > 0) {
      floor.bluePrints[square] = 0;
      noteCleaned(floor, square);
    }
  }
  for (const id of wiped) clearLeftovers(floor, id);
  if (cleaned.length > 0) clearTinyPatches(floor, cleaned);
  if (wipedSlush.length > 0 && hasSpread(floor)) clearTinySlush(floor, wipedSlush);
}

// While he sits, the mop cannot reach the floor round this spot. Null when he goes.
export function blockFloor(floor, spot) {
  floor.blocked = new Set(spot ? squaresInCircle(floor, spot.x, spot.y, tuning.sitWidth) : []);
}

function hasNothingOn({ passes, messIds, slush, bluePrints }, square) {
  return passes[square] === 0 && messIds[square] === 0
    && slush.marks[square] === 0 && bluePrints[square] === 0;
}

// A square under a machine has nothing on it either, but was never cleaned.
function isSquareClean(floor, square) {
  return hasNothingOn(floor, square) && floor.cleanedOrder[square] > 0;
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
    .every((square) => hasNothingOn(floor, square));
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
  const squares = kind === 'drink' || kind === 'popcorn'
    ? squaresInCircle(floor, x, y, tuning.spillWidth)
    : printSquares(floor, event);
  const landed = squares.filter((square) => isSquareClean(floor, square));
  // A mop resting here has not wiped the new mess yet.
  for (const square of landed) floor.visited.delete(square);
  if (kind === 'blue print') {
    for (const square of landed) floor.bluePrints[square] = 1;
    return;
  }
  if (landed.length === 0) return;
  floor.made.add(id);
  floor.cleanedUp.delete(id);
  if (!floor.messes.has(id)) floor.messes.set(id, { kind, squares: new Set() });
  for (const square of landed) {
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
  const square = row * floor.columns + column;
  if (floor.slush.marks[square] > 0) return 'slush';
  if (floor.bluePrints[square] > 0) return 'blue print';
  return floor.messes.get(floor.messIds[square])?.kind ?? null;
}

export function missedPatches(floor) {
  return describePatches(grime(floor));
}

export function missedSlush(floor) {
  return describePatches(openSlush(floor));
}

function describePatches(grid) {
  return patches(grid).map((patch) => ({
    squares: patch.length,
    pointAt: squareToPointAt(grid.columns, patch),
  }));
}

// Working out the order is slow, so it is done before the night, not at the crash.
export function planSlush(floor, foot) {
  floor.slush.order = slushOrder(floor, foot, tuning.slushSquares);
}

export function startSlush(floor) {
  floor.slush.started = true;
}

export function spreadSlush(floor, seconds) {
  const { slush } = floor;
  if (!slush.started) return;
  slush.seconds += seconds;
  const reached = Math.round(tuning.slushSquares * slush.seconds / tuning.slushTime);
  for (const square of slush.order.slice(slush.landed, reached)) {
    // A mop resting here has not wiped the Slush yet.
    floor.visited.delete(square);
    if (floor.messIds[square] > 0) takeOutOfMess(floor, square);
    floor.bluePrints[square] = 0;
    slush.marks[square] = 1;
  }
  slush.landed = reached;
}

export function hasSpread({ slush }) {
  // The tiny extra is there because many small steps do not add up exactly.
  return slush.seconds >= tuning.slushTime - 1e-9;
}

const countMarks = ({ marks }) => marks.reduce((sum, mark) => sum + mark, 0);

export function slushLeft({ slush }) {
  return countMarks(slush);
}

export function slushInReach(floor) {
  return countMarks(openSlush(floor));
}
