import { tuning } from '../content/tuning.js';
import { passesLeft } from '../rules/floor.js';

const dotPerPass = 85; // three passes fill a byte

// For each square, the square its dot copies. A square under a machine copies
// the nearest floor, or smoothing the dots would draw a false clean rim there.
function copiedSquares(floor) {
  const { columns, rows } = floor;
  const source = new Int32Array(columns * rows);
  const open = [];
  const covered = [];
  for (let square = 0; square < source.length; square += 1) {
    source[square] = square;
    // Only a new floor works: nothing but machines is clean yet.
    const clean = passesLeft(floor, square % columns, Math.floor(square / columns)) === 0;
    (clean ? covered : open).push(square);
  }
  for (const square of covered) {
    let nearest = Infinity;
    for (const other of open) {
      const across = (other % columns) - (square % columns);
      const down = Math.floor(other / columns) - Math.floor(square / columns);
      const distance = across * across + down * down;
      // Only a nearer square replaces the choice, so a tie keeps the first.
      if (distance < nearest) {
        nearest = distance;
        source[square] = other;
      }
    }
  }
  return source;
}

function dotFor(floor, square) {
  return dotPerPass * passesLeft(floor, square % floor.columns, Math.floor(square / floor.columns));
}

export function createFloorPicture(floor) {
  const { columns, rows } = floor;
  const picture = {
    columns,
    rows,
    dots: new Uint8Array(columns * rows),
    source: copiedSquares(floor),
    // The exact fading values: rounded dots alone would lose tiny steps.
    levels: new Float64Array(columns * rows),
  };
  refillFloorPicture(picture, floor);
  return picture;
}

export function fadeFloorPicture(picture, floor, seconds) {
  const { dots, source, levels } = picture;
  const step = (dotPerPass * seconds) / tuning.fadeTime;
  let changed = false;
  for (let square = 0; square < dots.length; square += 1) {
    // Grime only ever goes down, so the new value is the lowest to stop at.
    levels[square] = Math.max(dotFor(floor, source[square]), levels[square] - step);
    const dot = Math.round(levels[square]);
    if (dot !== dots[square]) {
      dots[square] = dot;
      changed = true;
    }
  }
  return changed;
}

// For a new night: the drawing holds on to these lists, so they are filled, not
// replaced. The room is the same, so each square still copies the same one.
export function refillFloorPicture(picture, floor) {
  const { dots, source, levels } = picture;
  for (let square = 0; square < dots.length; square += 1) {
    dots[square] = dotFor(floor, source[square]);
    levels[square] = dots[square];
  }
}
