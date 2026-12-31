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
  grumbleFirst: 10, // seconds into the night
  grumbleEvery: 25, // seconds after his last words
  reactionGap: 10, // seconds between lines about the raccoon
  reactionWaits: 2, // seconds before such a line is dropped
  hostRest: 6, // seconds between bits
  hostQuiet: 2, // seconds of quiet he needs before he starts
  remarkAfter: 5, // seconds on one station
  noticeReach: 2, // metres
  noticeAngle: 12 * Math.PI / 180, // radians
  noticeTime: 0.5, // seconds
  noticeForget: 3, // metres
  crackers: 7, // crackers on the dish
  crackerGoesAfter: 20, // seconds out of view
  longestMumble: 3.6, // seconds
  startVolume: 0.7, // share of full
  // How they speak. Pitch is vibrations a second. Shares are of the pitch.
  voices: Object.freeze({
    janitor: Object.freeze({ pitch: 98, syllable: 0.19, wander: 0.05, fall: 0.18 }),
    host: Object.freeze({ pitch: 165, syllable: 0.14, wander: 0.22, fall: 0.04 }),
  }),
  stretch: 4, // times as long, for a word like "Goooood"
  lastSyllable: 1.5, // times as long
  rests: Object.freeze({ comma: 0.12, dots: 0.5, other: 0.28 }), // seconds
  questionRise: 0.45, // share of the pitch
  shoutJump: 0.25, // share
  shoutDrop: 0.15, // share
  stopFall: 0.18, // share
  mouths: Object.freeze([ // vibrations a second
    Object.freeze([600, 1000]), Object.freeze([450, 1700]), Object.freeze([350, 800]),
    Object.freeze([550, 1500]), Object.freeze([400, 1100]),
  ]),
  syllableFade: 0.3, // share of it, at each end
  muffleAbove: 1300, // vibrations a second
  hostRange: Object.freeze([450, 2600]), // vibrations a second
  // How loud each sound is, from 0 to 1.
  loudness: Object.freeze({
    hum: 0.12, bleep: 0.05, swishMoving: 0.35, song: 0.7, static: 0.12, crackle: 0.03,
    janitor: 0.7, host: 0.7, crash: 0.9, dial: 0.3, paw: 0.15, cup: 0.3, squeak: 0.25, clunk: 0.7,
  }),
  // Sounds add up, and past 1 they distort. This leaves room for the crash on top of a loud song.
  headroom: 0.4, // share of the volume slider
  songsWhileSpeaking: 0.4, // share
  radioQuietest: 0.5, // share
  soundNear: 3, // metres; full loudness within this
  swishFullSpeed: 2, // metres a second; no louder above this
  swishSteadies: 0.05, // seconds of the mop's movement that its speed is taken over
  shortestBleepWait: 10, // seconds
  longestBleepWait: 30, // seconds
  pawGap: 0.3, // metres between pats
  lightsOutFade: 0.5, // seconds
  moveBlend: 0.15, // seconds for one movement to flow into the next
  bodyTurnTime: 0.05, // seconds; his body closes about two thirds of a turn in this
  headTurnLimit: 80 * Math.PI / 180, // radians, each side
  headTurnSpeed: 3200 * Math.PI / 180, // radians a second, at most; only reached if you walk through him
  headNodLimit: 60 * Math.PI / 180, // radians, up and down
  pupilLimit: 35 * Math.PI / 180, // radians, any way
  pawCreeps: 0.6, // seconds before the push
  pawCatchesUp: 0.2, // seconds into the push, if he had to turn round
  looksRound: 2, // seconds
  looksAtYou: 1.3, // seconds
  roundAngle: 40 * Math.PI / 180, // radians to one side of you
  awayAngle: 70 * Math.PI / 180, // radians from you
  ceilingAngle: 45 * Math.PI / 180, // radians from you
  crossingLift: 15 * Math.PI / 180, // radians up, so his nose is in the air
  ceilingLift: 45 * Math.PI / 180, // radians up
  noseUpFor: 1, // metres after a prank
  trotStride: 0.5, // metres for each whole step of his legs
  runStride: 0.7, // metres
  legSwing: 26 * Math.PI / 180, // radians each way, for each leg
  runSwing: 24 * Math.PI / 180, // radians
  kneeBend: 22 * Math.PI / 180, // radians, as a leg comes forward
  hipsBob: 0.12, // in the units of his file
  tailSway: 10 * Math.PI / 180, // radians each way
  craneUp: 0.4, // share taller he sits, if you were straight below him
  nodDownShare: 0.4, // least share of the way down to you; his pupils do the rest
  glanceFrom: 0.3, // seconds after the ending starts
  glanceUntil: 2.3, // seconds
  lidsDropAt: 3, // seconds
  lidsDropTake: 0.7, // seconds
  lidsDropBy: 0.45, // share of his eyes
  eyeWidth: 0.04, // metres
  darkEyeWidth: 0.065, // metres
  perchSetBack: 0.3, // metres further back than the rules sit him, or he would float
  raccoonScale: 0.145, // metres for each unit in his file
  coinBlink: 1, // seconds
});
