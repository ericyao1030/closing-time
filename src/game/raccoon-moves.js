// Turns what he is doing into the angle of every joint, so that one movement flows
// into the next. This is the only part of his look that remembers the last picture.
import { MathUtils } from 'three';
import { eyePlaces, joints, lean, nose, poses, reach, soles } from '../content/raccoon-poses.js';
import { tuning } from '../content/tuning.js';
import { headingTo } from '../rules/sight.js';
import { createSkeleton, poseSkeleton } from './raccoon-skeleton.js';

const { clamp } = MathUtils;

const poseFor = {
  trot: poses.trot, carry: poses.trot, cross: poses.trot, strut: poses.trot, run: poses.run,
  stare: poses.sit, push: poses.sit, sit: poses.sit, 'look back': poses.stand, squeeze: poses.flat, hop: poses.hop,
};

// How far each leg swings in the movements that take steps, and how he springs. He runs
// low, so there he does not.
const trotting = { swing: tuning.legSwing, spring: tuning.hipsBob };
const stepsFor = {
  trot: trotting, carry: trotting, cross: trotting, strut: trotting, run: { swing: tuning.runSwing, spring: 0 },
};
const noSteps = { swing: 0, spring: 0 };

// Each front leg swings against the back one on its side. When they bend, his elbows go
// back and his knees forward.
const legs = [
  { leg: 'frontLeft', side: 1, bendsBack: 1 }, { leg: 'frontRight', side: -1, bendsBack: 1 },
  { leg: 'backLeft', side: -1, bendsBack: -1 }, { leg: 'backRight', side: 1, bendsBack: -1 },
];

// How long each part of a leg is, and how far its sole goes behind and ahead of its
// ankle, in his file's units.
const placeOf = (joint) => joints.find(({ name }) => name === joint).at;
const legSizes = Object.fromEntries(legs.map(({ leg }) => {
  const [, hipUp, hip] = placeOf(`${leg}Upper`);
  const [, ankleUp, ankle] = placeOf(`${leg}Lower`);
  const [heel, toes] = soles[leg.startsWith('front') ? 'front' : 'back'];
  return [leg, { upper: hipUp - ankleUp, back: hip - ankle, ankleUp, heel: heel - ankle, toes: toes - ankle }];
}));

// From where his head turns to between his eyes, in his file's units.
const headAt = placeOf('head');
const eyesUp = eyePlaces[0][1] - headAt[1];
const eyesAhead = eyePlaces[0][2] - headAt[2];

// 5 degrees to his right, 5 to his left, 10 to his right, and so on to half a turn.
const smallTurns = Array.from({ length: 72 }, (_, i) => (
  (i % 2 === 0 ? 1 : -1) * (Math.floor(i / 2) + 1) * 5 * Math.PI / 180));

const straight = { turn: 0, nod: 0 };

const nothing = {
  place: null, // where he was in the last picture
  move: null, looking: null,
  flowLeft: 0, // seconds until he has flowed into what he does now
  strutted: 0, // metres since a prank, with his nose up
  steps: 0, // whole steps of all four legs
  isHoppingDown: false,
  heading: 0,
  // How far round to his right you are as he watches you, on past half a turn if you go on
  // that way. Otherwise, how far his body has still to turn. His head leads that way.
  around: 0, wasWatching: false,
  paw: 0, // how far it is to the cup
  posture: null, // how he held himself
  // Where his head would point if it could turn right round and as fast as it liked, then
  // how far round it really was, and where his pupils pointed.
  head: null, headTurn: null, pupils: null,
};

export function createMoves() {
  return { skeleton: createSkeleton(), ...nothing };
}

export function stepMoves(moves, look, seconds) {
  if (!look) {
    Object.assign(moves, nothing);
    return null;
  }
  // Coming out of hiding, he has nothing to flow from.
  if (!moves.place) Object.assign(moves, { heading: look.heading, paw: look.paw });
  walk(moves, look);
  noticeChange(moves, look);
  turnBody(moves, look, seconds);
  movePaw(moves, look, seconds);
  const part = partFlowed(moves, seconds);
  moves.posture = mix(moves.posture, postureFor(moves, look), part);
  if (moves.wasWatching && moves.flowLeft === 0) turnUntilInSight(moves, look, seconds);
  const body = bodyFrom(moves, look);
  const target = headFor(moves, look, body);
  moves.head = mix(moves.head, target, part);
  const head = headInTime(moves, moves.head, seconds);
  moves.headTurn = head.turn;
  // Until he has flowed into it, his pupils go where they will be once his head is there.
  moves.pupils = mix(moves.pupils, pupilsFor(moves, look, body, part === 1 ? head : target), part);
  return { ...withHead(body, head), pupils: moves.pupils };
}

// Counting metres, not seconds, stops his legs when he stops.
function walk(moves, { x, y, move }) {
  // He always sets off on the same foot. On some others, a leg would jump as he gets up.
  if (moves.posture?.swing === 0) moves.steps = 0;
  const metres = moves.place ? Math.hypot(x - moves.place.x, y - moves.place.y) : 0;
  moves.strutted = move === 'strut' ? moves.strutted + metres : 0;
  // As he stops, a last bit of a step on top of the flow into standing would be a jump.
  if (stepsFor[move]) moves.steps += metres / (move === 'run' ? tuning.runStride : tuning.trotStride);
  moves.place = { x, y };
}

function noticeChange(moves, { move, looking, height }) {
  const isPastStrutting = move === 'strut' && moves.strutted >= tuning.noseUpFor;
  const now = isPastStrutting ? 'trot' : move;
  if (now === moves.move && looking === moves.looking) return;
  moves.flowLeft = moves.move === null ? 0 : tuning.moveBlend;
  // He can only hop down from high up.
  if (now !== moves.move) moves.isHoppingDown = height > tuning.machineHeight / 2;
  Object.assign(moves, { move: now, looking });
}

const shortWay = (turn) => Math.atan2(Math.sin(turn), Math.cos(turn));

function turnBody(moves, look, seconds) {
  const turn = shortWay(look.heading - moves.heading);
  const isWatching = look.move === 'look back' || look.move === 'stare';
  moves.around = isWatching ? aroundTo(moves, look, turn) : turn;
  const toTurn = isWatching ? turnWatching(moves, look, turn) : turn;
  moves.wasWatching = isWatching;
  turnBy(moves, look, toTurn * (1 - Math.exp(-seconds / tuning.bodyTurnTime)));
}

function turnBy(moves, look, turned) {
  moves.heading += turned;
  moves.around -= turned;
  // While he looks at something, his head keeps still as his body turns under it.
  if (moves.head && look.headTo) moves.head = { ...moves.head, turn: moves.head.turn + turned };
}

// Counted on from the last picture, or it would jump a whole turn as you pass behind him.
function aroundTo({ heading, around, wasWatching }, look, turn) {
  const ahead = headAt[2] * tuning.raccoonScale;
  const head = { x: look.x + Math.sin(heading) * ahead, y: look.y - Math.cos(heading) * ahead };
  const last = wasWatching ? around : turn;
  return last + shortWay(headingTo(head, look.headTo) - heading - last);
}

// How far he turns to face the way his look asks, going whichever way round keeps you in
// sight. That may be the long way, or he would lose you behind him.
function turnWatching({ around }, look, turn) {
  const { headTurnLimit } = tuning;
  const inSight = around - shortWay(around - turn);
  // As you pass behind him, his look turns him after you, and asks for the other shoulder
  // at once. He keeps to the one he has until the other is only a short turn away.
  const fromLook = Math.abs(shortWay(headingTo(look, look.headTo) - look.heading));
  const isTurnedAfterYou = fromLook > headTurnLimit - 1e-9;
  if (!isTurnedAfterYou || Math.abs(inSight) <= headTurnLimit) return inSight;
  return Math.sign(around) * Math.max(Math.abs(around) - headTurnLimit, 0);
}

// With you right on top of him his head goes round you as he turns, so there is no
// telling how far he must turn but by trying, a little further each way in turn.
function turnUntilInSight(moves, look, seconds) {
  const { heading, around, head } = moves;
  const turns = [0, ...smallTurns, 0]; // if none will do, he stays as he was
  for (const turn of turns) {
    Object.assign(moves, { heading, around, head });
    turnBy(moves, look, turn);
    moves.around = aroundTo(moves, look);
    if (isInSight(moves, look, seconds)) return;
  }
}

function isInSight(moves, look, seconds) {
  const body = bodyFrom(moves, look);
  const head = headInTime(moves, headFor(moves, look, body), seconds);
  const wanted = pupilsTowards(moves.skeleton, body, head, look.eyesOn);
  return Math.hypot(wanted.turn, wanted.nod) <= tuning.pupilLimit;
}

// As far round as his head can get by this picture.
function headInTime({ headTurn }, { turn, nod }, seconds) {
  const { headTurnLimit, headTurnSpeed } = tuning;
  const reached = clamp(turn, -headTurnLimit, headTurnLimit);
  const from = headTurn ?? reached;
  const most = headTurnSpeed * seconds;
  return { turn: clamp(reached, from - most, from + most), nod };
}

// If you walk round behind him his look drops the paw at once, so it is slowed down here.
function movePaw(moves, { paw }, seconds) {
  const most = seconds / tuning.moveBlend;
  moves.paw += clamp(paw - moves.paw, -most, most);
}

// The share of what is left to flow that this picture covers.
function partFlowed(moves, seconds) {
  // The hair is only rounding.
  const isThere = moves.flowLeft <= seconds + 1e-9;
  const part = isThere ? 1 : seconds / moves.flowLeft;
  moves.flowLeft = isThere ? 0 : moves.flowLeft - seconds;
  return part;
}

function mix(from, to, part) {
  if (part === 1) return to;
  if (typeof to === 'number') return from + (to - from) * part;
  const mixed = Object.entries(to).map(([key, value]) => [key, mix(from[key], value, part)]);
  return Array.isArray(to) ? mixed.map(([, value]) => value) : Object.fromEntries(mixed);
}

function postureFor({ move, paw, isHoppingDown }, look) {
  const { reaching, part } = look;
  const { hipsAt, squash, angles } = poseFor[move];
  const posture = { hipsAt, squash, angles, ...(stepsFor[move] ?? noSteps) };
  // Most in the middle of the hop, so that he takes off and lands on all his paws.
  if (move === 'hop') return bend(posture, isHoppingDown ? lean.down : lean.up, Math.sin(part * Math.PI));
  if (move === 'sit') return craned(posture, look);
  if (!reaching) return posture;
  const { over, ...toCup } = reach[reaching];
  // Fast at first, to keep up with the cup, then slower as it leaves his paw.
  return bend(bend(posture, toCup, paw), over, 1 - (1 - part) ** 2);
}

// Bending his head down to you drops his eyes, but the rules need them at one height
// above his seat. So the further below him you are, the taller he sits.
function craned(posture, { x, y, height, setBack, headTo }) {
  if (!headTo) return posture;
  const below = height + tuning.raccoonEyeHeight - headTo.height;
  const across = Math.hypot(headTo.x - x - setBack.x, headTo.y - y - setBack.y);
  const taller = 1 + tuning.craneUp * Math.max(below / Math.hypot(across, below), 0);
  return { ...posture, squash: [1, taller, 1] };
}

const add = (some, more, share) => some.map((value, axis) => value + more[axis] * share);

function bend(posture, { hipsBy, angles }, share) {
  const bent = Object.entries(angles).map(([name, turns]) => [name, add(posture.angles[name], turns, share)]);
  return {
    ...posture,
    hipsAt: add(posture.hipsAt, hipsBy, share),
    angles: { ...posture.angles, ...Object.fromEntries(bent) },
  };
}

// Everything but his head, which points straight ahead for now.
function bodyFrom({ posture, steps, heading }, { x, y, height, setBack, blue, eyes, lids, bigEyes }) {
  const { hipsAt, squash, angles } = posture;
  const stepping = { ...angles, ...swung(posture, steps * 2 * Math.PI) };
  return {
    x: x + setBack.x, y: y + setBack.y, height, heading, blue,
    hipsAt: add(hipsAt, [0, bob(posture, stepping, steps), 0], 1),
    squash,
    angles: { ...stepping, neck: [-(angles.hips[0] + angles.chest[0]), 0, 0], head: [0, 0, 0] },
    eyes, lids, eyeWidth: bigEyes ? tuning.darkEyeWidth : tuning.eyeWidth,
  };
}

// `round` goes once round a circle for each whole step.
function swung({ angles, swing }, round) {
  const swungLegs = legs.flatMap(({ leg, side, bendsBack }) => {
    // Only as it comes forward. Both parts bend, to lift his paw but keep it level.
    const bent = bendsBack * Math.max(-side * Math.cos(round), 0) * tuning.kneeBend * swing / tuning.legSwing;
    return [
      [`${leg}Upper`, add(angles[`${leg}Upper`], [side * Math.sin(round) * swing + bent, 0, 0], 1)],
      [`${leg}Lower`, add(angles[`${leg}Lower`], [-bent, 0, 0], 1)],
    ];
  });
  const sway = Math.sin(round) * tuning.tailSway * swing / tuning.legSwing;
  return { ...Object.fromEntries(swungLegs), tail1: add(angles.tail1, [0, sway, 0], 1) };
}

// Keeps his lowest paw on the floor, and springs him off it when his legs are furthest apart.
function bob({ angles, spring }, stepping, steps) {
  return reachDown(stepping) - reachDown(angles) + spring * Math.sin(steps * 2 * Math.PI) ** 2;
}

// How far below his body his lowest paw is.
function reachDown(angles) {
  return Math.max(...legs.map(({ leg }) => {
    const { upper, back, ankleUp, heel, toes } = legSizes[leg];
    const [first] = angles[`${leg}Upper`];
    const tilt = first + angles[`${leg}Lower`][0];
    const lowestEnd = Math.max(heel * Math.sin(tilt), toes * Math.sin(tilt));
    return upper * Math.cos(first) - back * Math.sin(first) + ankleUp * Math.cos(tilt) + lowestEnd;
  }));
}

function withHead(body, { turn, nod }) {
  const { headTurnLimit, headNodLimit } = tuning;
  const head = [clamp(nod, -headNodLimit, headNodLimit), clamp(turn, -headTurnLimit, headTurnLimit), 0];
  return { ...body, angles: { ...body.angles, head } };
}

function headFor(moves, look, body) {
  if (!look.headTo) return { turn: 0, nod: noseFor(moves, look) };
  const head = headTowardsYou(moves, look, body);
  const wanted = pupilsTowards(moves.skeleton, body, head, look.eyesOn);
  const pupils = withinReach(wanted);
  if (pupils === wanted) return head;
  // Too far for his pupils, so his head goes the rest of the way.
  return { turn: head.turn + wanted.turn - pupils.turn, nod: head.nod + wanted.nod - pupils.nod };
}

function pupilsFor({ skeleton }, look, body, head) {
  return look.eyesOn ? withinReach(pupilsTowards(skeleton, body, head, look.eyesOn)) : straight;
}

// Nodding all the way down to you would hide his eyes behind his own cheeks. So he only
// nods some of it, but enough for his pupils alone to glance at the report at your feet.
function headTowardsYou({ skeleton, around }, look, body) {
  const head = headTowards(skeleton, body, look.headTo, around);
  if (head.nod <= 0) return head;
  const toFeet = headTowards(skeleton, body, { ...look.headTo, height: 0 }, around);
  return { ...head, nod: Math.max(head.nod * tuning.nodDownShare, toFeet.nod - tuning.pupilLimit) };
}

// How far his head nods when he looks at nothing in particular.
function noseFor({ move, isHoppingDown }, { reaching }) {
  if (move === 'hop') return isHoppingDown ? nose.down : nose.up;
  if (move === 'push') return reaching === 'drink' ? nose.up : nose.usual;
  return { strut: nose.up, cross: nose.up, carry: nose.carry, sit: nose.wall }[move] ?? nose.usual;
}

// Where a spot in the room is from his head, in his file's units.
function fromHead(skeleton, body, head, { x, y, height }) {
  poseSkeleton(skeleton, withHead(body, head));
  return skeleton.bones.head.worldToLocal(skeleton.bones.head.position.clone().set(x, height, y));
}

// His eyes are above and ahead of where his head turns, so it nods a little less.
// It leads the way `around` goes, or with you right behind him it would swing from one
// shoulder to the other.
function headTowards(skeleton, body, spot, around) {
  const { x, y, z } = fromHead(skeleton, body, straight, spot);
  const up = Math.atan2(y, Math.hypot(x, z)) - Math.asin(eyesUp / Math.hypot(x, y, z));
  return { turn: shortWay(Math.atan2(x, z) + around) - around, nod: -up };
}

function pupilsTowards(skeleton, body, head, spot) {
  const { x, y, z } = fromHead(skeleton, body, head, spot);
  const ahead = z - eyesAhead;
  return { turn: Math.atan2(x, ahead), nod: -Math.atan2(y - eyesUp, Math.hypot(x, ahead)) };
}

function withinReach(pupils) {
  const far = Math.hypot(pupils.turn, pupils.nod);
  if (far <= tuning.pupilLimit) return pupils;
  const share = tuning.pupilLimit / far;
  return { turn: pupils.turn * share, nod: pupils.nod * share };
}
