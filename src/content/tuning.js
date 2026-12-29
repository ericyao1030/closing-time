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
  mostMesses: 5, // messes
  shooDistance: 2.5, // metres
  shooAngle: 25 * Math.PI / 180, // radians, each side
  bumpDistance: 0.5, // metres; walking this close shoos him
  shortestHide: 8, // seconds
  longestHide: 15, // seconds
  firstVisitDelay: 20, // seconds after the first clean
  retryTime: 1, // seconds, when nothing fits
  stareTime: 2, // seconds
  pushTime: 0.5, // seconds
  longestSit: 10, // seconds
  longestFollow: 8, // seconds
  followUntil: 1.5, // metres from the mop
  followPart: 0.02, // seconds; small, so slow frames change nothing
  firstLookBack: 1, // seconds
  lookBackGrowth: 0.5, // seconds
  longestLookBack: 3, // seconds
  squeezeTime: 0.5, // seconds; hopping down takes the same
  squeezeDepth: 0.5, // metres he slides under, so none of him shows
  trotSpeed: 2.5, // metres a second
  crossSpeed: 1.5, // metres a second
  runSpeed: 3.5, // metres a second
  sillyChance: 0.25, // chance, after a prank
  sillySeenTime: 3, // seconds
  sillyGiveUp: 15, // seconds
  mostShares: 4, // shares
  spotsTried: 40, // spots
  viewAngle: 35 * Math.PI / 180, // radians, each side
  nearestPrank: 2, // metres
  furthestPrank: 6, // metres
  outOfSightAngle: 75 * Math.PI / 180, // radians, from the middle of the view
  shortestTrail: 2, // metres
  longestTrail: 4, // metres
  cleanShare: 0.75, // share of a trail
  raccoonWidth: 0.4, // metres
  sitWidth: 0.6, // metres across
  spillWidth: 0.6, // metres across
  printGap: 0.3, // metres
  printOffset: 0.1, // metres
  leftoverSquares: 12, // squares
  standBehind: 0.4, // metres behind the cup
  mopFromPlayer: 0.8, // metres, for sitting to fit
  gapFromPlayer: 1.5, // metres
  clearOfPlayer: 1, // metres
  longestWayIn: 6, // metres
  towardsPlayerAngle: 60 * Math.PI / 180, // radians
  longestWayOut: 4, // metres
  perchInset: 0.2, // metres
  cornerInset: 0.5, // metres
  doorInset: 0.4, // metres
  behindDistance: 1.2, // metres
  lookLesson: Math.PI / 2, // radians turned, left and right together
  walkLesson: 2, // metres
  stopLessonTime: 5, // seconds
  firstPrankSquares: 120, // squares cleaned before he looks for a place
  firstPrankSeen: 1, // seconds in view
  firstPrankGiveUp: 15, // seconds of staring unseen
  firstPrankBackup: 90, // seconds of play
  hintAfter: 20, // seconds without progress
  switchProgress: 1, // metres nearer
  arrowHelpsFrom: 270, // squares left
  captionTime: 4, // seconds
  slushSquares: 1800, // squares
  slushTime: 6, // seconds
  crashSideAngle: 120 * Math.PI / 180, // radians; further round is behind you
  bluePrints: 8, // prints
  switchReach: 2.5, // metres
  switchAngle: 10 * Math.PI / 180, // radians, counting up and down
  darkArrowAfter: 3, // seconds
  darkBlinksTake: 5, // seconds
  darkEndsAfter: 15, // seconds
  eyesAngle: 30 * Math.PI / 180, // radians
  raccoonEyeHeight: 0.45, // metres above whatever he sits on
  lidTime: 0.5, // seconds to close, and to open
  lidsShut: 0.25, // seconds
  // Freezing the outer object leaves a list inside it open to change.
  darkBlinks: Object.freeze([0.75, 3]), // seconds after you see him
  endBlinkEvery: 4, // seconds
});
