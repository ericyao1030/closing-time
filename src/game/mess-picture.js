import { messKind } from '../rules/floor.js';

// Far enough apart for the drawing to tell the kinds apart; 0 is no mess.
const dotFor = { print: 51, popcorn: 102, drink: 153, slush: 204, 'blue print': 255 };

export function createMessPicture({ columns, rows }) {
  return { columns, rows, dots: new Uint8Array(columns * rows) };
}

export function updateMessPicture({ columns, dots }, floor) {
  let changed = false;
  for (let square = 0; square < dots.length; square += 1) {
    const kind = messKind(floor, square % columns, Math.floor(square / columns));
    const dot = kind ? dotFor[kind] : 0;
    if (dot !== dots[square]) {
      dots[square] = dot;
      changed = true;
    }
  }
  return changed;
}
