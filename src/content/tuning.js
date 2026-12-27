// Every number that changes how the game feels, in one place, so it can be
// adjusted without hunting through the rules.
export const tuning = Object.freeze({
  walkSpeed: 1.5, // metres a second; a guess until phase 2, when it can be felt
  bodyWidth: 0.5, // metres
  mopWidth: 0.6, // metres
  mopReach: 0.9, // metres
  squareSize: 0.1, // metres
  ordinaryPasses: 1, // passes
  stainPasses: 3, // passes
  tinyPatchSquares: 12, // squares
  longestWalkPart: 0.05, // metres
  largestTurnPart: 0.05, // radians
});
