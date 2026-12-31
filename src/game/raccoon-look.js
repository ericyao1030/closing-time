// Decides how he and his cups look just now, so the drawing only has to draw.
import { tuning } from '../content/tuning.js';
import { messLeft } from '../rules/floor.js';
import { headingTo, turnTowards } from '../rules/sight.js';

// How he holds a cup in his teeth: metres ahead of his middle, and up off the floor.
// The bucket is too wide to go under his chin, so he has it by its nearest edge.
const holds = {
  drink: { ahead: 0.3, height: 0.2 },
  popcorn: { ahead: 0.445, height: 0.225 },
};

const poses = {
  going: 'going', crossing: 'going', following: 'going', leaving: 'going',
  staring: 'upright', pushing: 'upright', sitting: 'upright', 'looking back': 'upright', silly: 'upright',
  'squeezing out': 'flat', 'squeezing in': 'flat',
  'hopping down': 'going', strolling: 'going', 'hopping up': 'going', perched: 'upright',
};

const moves = {
  going: 'trot', crossing: 'cross', following: 'trot',
  staring: 'stare', pushing: 'push', sitting: 'sit', 'looking back': 'look back', silly: 'sit',
  'squeezing out': 'squeeze', 'squeezing in': 'squeeze',
  'hopping down': 'hop', strolling: 'trot', 'hopping up': 'hop', perched: 'sit',
};

// The movements that go from a start to an end, and the seconds each takes.
const lengths = { push: tuning.pushTime, squeeze: tuning.squeezeTime, hop: tuning.squeezeTime };

// `night` only matters once the lights are out.
export function raccoonLook(raccoon, player, floor, eyes = 1, night = null) {
  const items = [...carried(raccoon), ...standingCup(raccoon), ...fallenCups(raccoon, floor)];
  const body = bodyLook(raccoon, player, eyes);
  return { raccoon: body && { ...body, ...darkLook(night, player) }, items };
}

function darkLook(night, player) {
  const endedFor = night?.moment === 'ended' ? night.endedFor : 0;
  const bigEyes = night?.moment === 'dark' || night?.moment === 'ended';
  return { bigEyes, lids: lidsDown(endedFor), ...glanceDown(endedFor, player) };
}

// Only his eyes drop to the report, while his head stays turned to you.
function glanceDown(endedFor, { x, y }) {
  if (endedFor < tuning.glanceFrom || endedFor >= tuning.glanceUntil) return {};
  return { looking: 'report', eyesOn: { x, y, height: 0 } };
}

// Unimpressed by the report, he lets his upper lids sink and leaves them there.
function lidsDown(endedFor) {
  const sunk = (endedFor - tuning.lidsDropAt) / tuning.lidsDropTake;
  return tuning.lidsDropBy * Math.min(Math.max(sunk, 0), 1);
}

// He has no pose while he is out of sight under a machine.
function bodyLook(raccoon, player, eyes) {
  const pose = poses[raccoon.doing];
  if (!pose) return null;
  const heading = facing(raccoon, pose, player);
  const spot = standing(raccoon, pose);
  const move = movement(raccoon);
  const part = move in lengths ? 1 - raccoon.timeLeft / lengths[move] : 0;
  return {
    ...spot, heading, pose, blue: raccoon.isBlue, eyes, move, part, ...gaze(raccoon, heading, player),
    paw: pawOut(raccoon, heading), reaching: raccoon.cup?.kind ?? null, setBack: setBack(raccoon, spot.height),
  };
}

// The rules sit him near a machine's front edge, but only the middle of its top is
// flat. It shrinks as he hops down, so that he lands where the rules say.
function setBack({ doing, gap }, height) {
  const isOnTop = (doing === 'silly' && height > 0) || doing === 'hopping down';
  // From the end of a row he already sits over the middle.
  if (!isOnTop || gap.outY === 0) return { x: 0, y: 0 };
  return { x: 0, y: -gap.outY * tuning.perchSetBack * height / tuning.machineHeight };
}

// How far his paw is to the cup. If he had to turn to watch you, he cannot reach it.
function pawOut(raccoon, heading) {
  const { doing, cup, timeLeft } = raccoon;
  if (doing === 'pushing') return 1;
  if (!cup || heading !== headingTo(raccoon, cup)) return 0;
  return Math.max(1 - timeLeft / tuning.pawCreeps, 0);
}

const ahead = { looking: 'ahead', headTo: null, eyesOn: null };
const watching = ['staring', 'looking back', 'silly', 'sitting', 'perched'];

// Metres to what he looks away at. Far, because his eyes are well ahead of his middle,
// and from there anything near would be in another direction.
const farOff = 10;

// How he looks away: how far round from you, and how far up.
const aways = {
  crossing: { angle: tuning.awayAngle, lift: tuning.crossingLift },
  drink: { angle: tuning.ceilingAngle, lift: tuning.ceilingLift },
  popcorn: { angle: tuning.awayAngle, lift: 0 },
};

function gaze(raccoon, heading, player) {
  const { doing, cup } = raccoon;
  const you = { x: player.x, y: player.y, height: tuning.eyeHeight };
  if (isInCorner(raccoon)) return { looking: 'wall', headTo: null, eyesOn: null };
  if (doing === 'sitting' && !raccoon.isBlue) return onYourPatch(raccoon, you);
  if (watching.includes(doing)) return { looking: 'you', headTo: you, eyesOn: you };
  if (doing === 'crossing') return away(raccoon, heading, you, aways.crossing);
  if (doing === 'pushing') return away(raccoon, heading, you, aways[cup.kind]);
  return ahead;
}

// He looks round the room, but his eyes keep sliding back to you while his head stays put.
function onYourPatch(raccoon, you) {
  const { looksAtYou, looksRound, longestSit } = tuning;
  const oneSide = looksAtYou + looksRound;
  const time = longestSit - raccoon.timeLeft;
  const turns = Math.floor(time / oneSide);
  const side = turns % 2 === 0 ? -1 : 1;
  if (time % oneSide >= looksAtYou) {
    const spot = besideYou(raccoon, you, side);
    return { looking: side < 0 ? 'round left' : 'round right', headTo: spot, eyesOn: spot };
  }
  // The last side he looked, or the first one to come.
  const headSide = turns === 0 ? side : -side;
  return { looking: 'you', headTo: besideYou(raccoon, you, headSide), eyesOn: you };
}

// As far off and as high as your eyes, so his own only have to slide sideways.
function besideYou({ x, y }, you, side) {
  const direction = headingTo({ x, y }, you) + side * tuning.roundAngle;
  const metres = Math.hypot(you.x - x, you.y - y);
  return { x: x + Math.sin(direction) * metres, y: y - Math.cos(direction) * metres, height: you.height };
}

// Looks away from you, on whichever side of him you are not.
function away({ x, y }, heading, you, { angle, lift }) {
  const turn = turnTowards({ x, y, heading }, you);
  if (Math.abs(turn) >= angle) return ahead;
  // Dead ahead can round to a hair either side, and there he always picks the right.
  const side = turn > 1e-9 ? -1 : 1;
  const direction = heading + turn + side * Math.max(angle, leastRound({ x, y }, you, lift));
  const spot = {
    x: x + Math.sin(direction) * farOff, y: y - Math.cos(direction) * farOff,
    height: tuning.raccoonEyeHeight + Math.tan(lift) * farOff,
  };
  return { looking: side < 0 ? 'away left' : 'away right', headTo: spot, eyesOn: spot };
}

// Close by, you are high above him, so looking up is also looking nearly at you. This
// is how far round he must turn to keep his eyes 45 degrees from you all the same.
function leastRound(from, you, lift) {
  const youLift = Math.atan2(you.height - tuning.raccoonEyeHeight, Math.hypot(you.x - from.x, you.y - from.y));
  const across = Math.cos(tuning.ceilingAngle) - Math.sin(lift) * Math.sin(youLift);
  // Over 1, the difference in height alone is enough.
  return Math.acos(Math.min(across / (Math.cos(lift) * Math.cos(youLift)), 1));
}

function movement({ doing, carrying, isRunning, trick }) {
  if (carrying) return 'carry';
  if (doing !== 'leaving') return moves[doing];
  if (isRunning) return 'run';
  return trick ? 'strut' : 'trot';
}

function standing(raccoon, pose) {
  if (pose === 'flat') return { ...underGap(raccoon), height: 0 };
  if (raccoon.doing === 'hopping down') return onTheWayDown(raccoon);
  if (raccoon.doing === 'hopping up') return onTheWayUp(raccoon);
  const { x, y, height } = raccoon;
  return { x, y, height };
}

// The rules keep him on top until he lands, so the fall is worked out here.
function onTheWayDown({ x, y, height, gap, timeLeft }) {
  const left = timeLeft / tuning.squeezeTime;
  return { x: gap.x + (x - gap.x) * left, y: gap.y + (y - gap.y) * left, height: height * left };
}

// The rules leave him on the floor until he is up, so the jump is worked out here.
function onTheWayUp({ place: { x, y, height }, gap, timeLeft }) {
  const up = 1 - timeLeft / tuning.squeezeTime;
  return { x: gap.x + (x - gap.x) * up, y: gap.y + (y - gap.y) * up, height: height * up };
}

// The rules leave him at the gap while he squeezes, so the sliding is worked out here.
function underGap({ doing, gap: { x, y, outX, outY }, timeLeft }) {
  const left = timeLeft / tuning.squeezeTime;
  const deep = tuning.squeezeDepth * (doing === 'squeezing out' ? left : 1 - left);
  return { x: x - outX * deep, y: y - outY * deep };
}

function facing(raccoon, pose, player) {
  if (pose !== 'upright') return raccoon.heading;
  const { cup, doing } = raccoon;
  if (doing === 'pushing') return headingTo(raccoon, cup);
  if (cup) return turnedToReach(raccoon, headingTo(raccoon, cup), player);
  if (doing === 'looking back') return turnedToReach(raccoon, raccoon.heading, player);
  // In a corner the joke is that he has his back to the room. Otherwise all of him
  // turns to you, wherever you have got to.
  return isInCorner(raccoon) ? raccoon.place.heading : headingTo(raccoon, player);
}

// Of the silly places, only a corner says which way he faces.
function isInCorner({ doing, place }) {
  return doing === 'silly' && place.heading !== undefined;
}

// Turns his body only as far as it must for his head to reach you.
function turnedToReach({ x, y }, heading, player) {
  const turn = turnTowards({ x, y, heading }, player);
  const tooFar = Math.max(Math.abs(turn) - tuning.headTurnLimit, 0);
  return heading + Math.sign(turn) * tooFar;
}

function carried({ carrying, x, y, heading }) {
  if (!carrying) return [];
  const { ahead, height } = holds[carrying];
  const spot = { x: x + Math.sin(heading) * ahead, y: y - Math.cos(heading) * ahead };
  return [{ kind: carrying, ...spot, height, tip: 0, heading }];
}

function standingCup({ cup, doing, timeLeft }) {
  if (!cup) return [];
  const tip = doing === 'pushing' ? 1 - timeLeft / tuning.pushTime : 0;
  return [{ ...cup, height: 0, tip }];
}

// The rules keep every fallen cup, so the ones whose mess is mopped up are left out.
function fallenCups({ litter }, floor) {
  return litter.filter(({ id }) => messLeft(floor, id) > 0)
    .map(({ kind, x, y, heading }) => ({ kind, x, y, height: 0, tip: 1, heading }));
}
