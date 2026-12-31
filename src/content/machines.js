// Which cabinet stands where and which game it is, from
// docs/specs/phase-6-final-look-and-real-raccoon.md. The drawing and the floor's light both read it.

export const games = {
  'Star Mop': { main: '#8a2c55', lettering: '#ffd23a' },
  'Turbo Eel': { main: '#17706c', lettering: '#c6ff5a' },
  'Lunar Dad': { main: '#a86c1c', lettering: '#fff0c8' },
  'Ham Quest': { main: '#94305f', lettering: '#ffc0a0' },
  'Void Golf': { main: '#26407e', lettering: '#9ce0ff' },
  'Crab Law': { main: '#9c3222', lettering: '#ffe08a' },
};

// block is a machine's name in room.js. side 'front' faces the front wall and 'back' the back wall.
// x is the cabinet's middle, in room metres.
function cabinet(block, side, shape, x, game, extras) {
  return { block, side, shape, x, game, isDead: false, blinks: false, showsScores: false, ...extras };
}

const backWall = 'back wall machines';
const backLeft = 'back left aisle machines';
const backRight = 'back right aisle machines';
const frontLeft = 'front left aisle machines';
const frontRight = 'front right aisle machines';

export const cabinets = [
  cabinet(backWall, 'front', 'standardDeep', 1.5, 'Star Mop'),
  cabinet(backWall, 'front', 'standardDeep', 2.5, 'Turbo Eel'),
  cabinet(backWall, 'front', 'standardDeep', 3.5, 'Lunar Dad', { blinks: true }),
  cabinet(backWall, 'front', 'standardDeep', 4.5, 'Ham Quest'),
  cabinet(backWall, 'front', 'standardDeep', 5.5, 'Void Golf', { isDead: true }),
  cabinet(backWall, 'front', 'standardDeep', 6.5, 'Crab Law'),

  cabinet(backLeft, 'back', 'standard', 2.5, 'Ham Quest'),
  cabinet(backLeft, 'back', 'standard', 3.5, 'Star Mop', { showsScores: true }),
  cabinet(backLeft, 'back', 'standard', 4.5, 'Turbo Eel'),
  cabinet(backLeft, 'front', 'standard', 2.5, 'Void Golf'),
  cabinet(backLeft, 'front', 'standard', 3.5, 'Crab Law'),
  cabinet(backLeft, 'front', 'standard', 4.5, 'Lunar Dad'),

  cabinet(backRight, 'back', 'wide', 7.75, 'Crab Law'),
  cabinet(backRight, 'back', 'wide', 9.25, 'Void Golf'),
  cabinet(backRight, 'front', 'standard', 7.5, 'Star Mop'),
  cabinet(backRight, 'front', 'standard', 8.5, 'Turbo Eel'),
  cabinet(backRight, 'front', 'standard', 9.5, 'Ham Quest'),

  cabinet(frontLeft, 'back', 'standard', 2.5, 'Crab Law'),
  cabinet(frontLeft, 'back', 'standard', 3.5, 'Void Golf'),
  cabinet(frontLeft, 'back', 'standard', 4.5, 'Ham Quest', { isDead: true }),
  cabinet(frontLeft, 'front', 'standard', 2.5, 'Star Mop', { isDead: true }),
  cabinet(frontLeft, 'front', 'standard', 3.5, 'Turbo Eel'),
  cabinet(frontLeft, 'front', 'standard', 4.5, 'Lunar Dad'),

  cabinet(frontRight, 'back', 'standard', 7.5, 'Lunar Dad'),
  cabinet(frontRight, 'back', 'standard', 8.5, 'Turbo Eel', { isDead: true }),
  cabinet(frontRight, 'back', 'standard', 9.5, 'Crab Law'),
  cabinet(frontRight, 'front', 'wide', 7.75, 'Star Mop', { blinks: true }),
];

// The claw machine takes the rest of the last row.
export const grabby = { block: frontRight, side: 'front', x: 9.25, width: 1.5 };

// One light for each 3 metres of screens. x is the middle of those 3 metres.
export const rows = [
  { block: backWall, side: 'front', x: 2.5 },
  { block: backWall, side: 'front', x: 5.5 },
  { block: backLeft, side: 'back', x: 3.5 },
  { block: backLeft, side: 'front', x: 3.5 },
  { block: backRight, side: 'back', x: 8.5 },
  { block: backRight, side: 'front', x: 8.5 },
  { block: frontLeft, side: 'back', x: 3.5 },
  { block: frontLeft, side: 'front', x: 3.5 },
  { block: frontRight, side: 'back', x: 8.5 },
  { block: frontRight, side: 'front', x: 8.5 },
];

// How far the screen is behind the block's edge. It leans, so there are two ends.
export const glass = {
  low: { height: 0.97, back: 0.405 },
  high: { height: 1.52, back: 0.48 },
};
