// What the arrow points at, and where on the screen it sits.
import { tuning } from '../content/tuning.js';
import { missedPatches, missedSlush } from './floor.js';
import { squareMiddle } from './grid.js';
import { liftTowards, nothingBetween, seesEyes, turnTowards } from './sight.js';

const kinds = {
  grime: {
    missed: missedPatches,
    isLeft: (floor, square) => floor.passes[square] > 0,
  },
  slush: {
    missed: missedSlush,
    // What is under him cannot be mopped, so it is nothing to point at.
    isLeft: (floor, square) => floor.slush.marks[square] > 0 && !floor.blocked.has(square),
  },
};

export function createPointer() {
  return { kind: null, square: null };
}

// The same square is kept until it is clean, or the arrow would flicker between patches.
export function patchToPointAt(pointer, floor, player, kind) {
  const { missed, isLeft } = kinds[kind];
  if (pointer.kind !== kind || pointer.square === null || !isLeft(floor, pointer.square)) {
    pointer.kind = kind;
    const squares = missed(floor).map(({ pointAt }) => pointAt.row * floor.columns + pointAt.column);
    pointer.square = nearest(floor, player, squares);
  }
  return pointer.square === null ? null : squareMiddle(floor, pointer.square);
}

function nearest(floor, player, squares) {
  const far = (square) => {
    const { x, y } = squareMiddle(floor, square);
    return Math.hypot(x - player.x, y - player.y);
  };
  return squares.reduce((best, square) => (best === null || far(square) < far(best) ? square : best), null);
}

const toOneSide = (turn) => (turn < 0 ? 'left' : 'right');

export function sideOf(player, spot, machines) {
  const turn = turnTowards(player, spot);
  if (Math.abs(turn) > tuning.viewAngle) return toOneSide(turn);
  // Up means "further on": you face it, but a machine is in the way.
  return nothingBetween(player, spot, machines) ? null : 'up';
}

// In the dark there are no machines to see, but looking too high or low can miss him.
export function sideOfEyes(player, eyes) {
  if (seesEyes(player, eyes)) return null;
  const turn = turnTowards(player, eyes);
  if (Math.abs(turn) > tuning.eyesAngle) return toOneSide(turn);
  return liftTowards(player, eyes) > 0 ? 'up' : 'down';
}

export function crashDirection(player, foot, machines) {
  const side = sideOf(player, foot, machines);
  if (side === null) return 'here';
  if (side === 'up') return 'ahead';
  // The tiny extra is there because a turn of exactly the limit can come out a hair over.
  return Math.abs(turnTowards(player, foot)) <= tuning.crashSideAngle + 1e-9 ? side : 'behind';
}
