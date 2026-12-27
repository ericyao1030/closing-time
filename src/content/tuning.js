// Every number that changes how the game feels, in one place, so it can be
// adjusted without hunting through the rules.
export const tuning = Object.freeze({
  walkSpeed: 2.0, // metres a second
  bodyWidth: 0.5, // metres
  mopWidth: 0.6, // metres
  mopReach: 1.4, // metres
  squareSize: 0.1, // metres
  ordinaryPasses: 1, // passes
  stainPasses: 3, // passes
  tinyPatchSquares: 12, // squares
  longestWalkPart: 0.05, // metres
  largestTurnPart: 0.05, // radians
  eyeHeight: 1.6, // metres
  viewHeight: 68, // degrees, top to bottom of the screen
  lookDownLimit: 75 * Math.PI / 180, // radians
  lookUpLimit: 60 * Math.PI / 180, // radians
  lookSpeed: 0.0022, // radians for each pixel
  slowestLook: 0.25, // slider, times lookSpeed
  fastestLook: 3, // slider, times lookSpeed
  largestLookInFrame: 0.5, // radians
  longestFrame: 0.1, // seconds
  fadeTime: 0.2, // seconds for a mopped spot to fade one pass
  wallHeight: 3.2, // metres
  machineHeight: 1.9, // metres
  lampHeight: 3.1, // metres; the lamp is over the room's middle
  mopLift: 0.1, // metres, when the mop is off
});
