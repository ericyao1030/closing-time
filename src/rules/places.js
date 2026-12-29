// Finds good places for his pranks, where you are likely to see them.
import { tuning } from '../content/tuning.js';
import { grown } from './boxes.js';
import { cleanedAt, isCircleClean, isClean, messCount } from './floor.js';
import { canStand, canWalk, nearestStanding } from './routes.js';
import { headingTo, isOutOfSight, nothingBetween } from './sight.js';

const finders = {
  // The number is how many chance numbers each try takes.
  'clean line': (...given) => search(4, lineThrough, ...given),
  'clean spot': (...given) => search(2, spillAt, ...given),
  'mop spot': besideMop,
};

export function findPlace(name, world, routes, chance) {
  return finders[name](world, routes, chance);
}

const sillyFinders = {
  'machine top': machineTops,
  corner: corners,
  door: atDoor,
  'behind you': behindYou,
};

export function isPlaceName(name) {
  return Object.hasOwn(finders, name);
}

export function isSillyPlaceName(name) {
  return Object.hasOwn(sillyFinders, name);
}

// All the silly places of this kind where he could appear unseen just now.
export function sillySpots(name, world, routes) {
  const { player } = world;
  return sillyFinders[name](player, routes)
    // Any nearer and you would bump into him, which shoos him at once.
    .filter((place) => place.height > 0 || distance(player, place) > tuning.bumpDistance)
    .filter((place) => isOutOfSight(player, place, routes.room.machines));
}

// On each machine, the middle of the side nearest you.
function machineTops(player, { room: { machines }, gaps }) {
  return machines.map((machine) => {
    const sides = gaps.filter((gap) => gap.machine === machine).map((gap) => {
      const middle = outFrom(gap, -tuning.raccoonWidth / 2);
      return { gap, away: distanceToSide(player, gap, middle), toMiddle: distance(player, middle) };
    });
    // Past a corner two sides are equally near, give or take rounding.
    const nearest = Math.min(...sides.map(({ away }) => away)) + 1e-9;
    const { gap } = sides.filter(({ away }) => away <= nearest)
      .reduce((best, side) => (side.toMiddle < best.toMiddle ? side : best));
    const spot = outFrom(gap, -tuning.raccoonWidth / 2 - tuning.perchInset);
    return { ...spot, height: tuning.machineHeight, gap };
  });
}

function outFrom({ x, y, outX, outY }, metres) {
  return { x: x + outX * metres, y: y + outY * metres };
}

// To the nearest part of the side, which is flat along x or along y.
function distanceToSide(player, { machine, outX }, middle) {
  const { x, y } = grown(machine, 0);
  return outX === 0
    ? Math.hypot(beyond(player.x, x), player.y - middle.y)
    : Math.hypot(player.x - middle.x, beyond(player.y, y));
}

function beyond(value, [low, high]) {
  return Math.max(low - value, 0, value - high);
}

function corners(player, { room: { width, depth } }) {
  const inset = tuning.cornerInset;
  return [0, width].flatMap((x) => [0, depth].map((y) => {
    const spot = { x: Math.abs(x - inset), y: Math.abs(y - inset) };
    return { ...spot, height: 0, heading: headingTo(spot, { x, y }) };
  }));
}

function atDoor(player, { room: { door, depth } }) {
  return [{ x: door.left + door.width / 2, y: depth - tuning.doorInset, height: 0 }];
}

function behindYou(player, routes) {
  const spot = stepFrom(player, player.heading, -tuning.behindDistance);
  const fits = canStand(routes, spot) && nothingBetween(player, spot, routes.room.machines);
  return fits ? [{ ...spot, height: 0 }] : [];
}

function search(numbers, placeAt, world, routes, chance) {
  let best = null;
  let freshest = -1;
  for (let i = 0; i < tuning.spotsTried; i += 1) {
    // Every try takes all its numbers, even if it fails early, so what one try
    // finds never changes where the next one looks.
    const [angle, away, ...rest] = Array.from({ length: numbers }, () => chance());
    const heading = world.player.heading + (2 * angle - 1) * tuning.viewAngle;
    const spot = stepFrom(world.player, heading, between(tuning.nearestPrank, tuning.furthestPrank, away));
    // The quick checks go first, as all the tries happen in one frame. Standing
    // comes before the floor, which can only be asked about spots in the room.
    if (!canStand(routes, spot) || cleanedAt(world.floor, spot) <= freshest) continue;
    const place = nothingBetween(world.player, spot, routes.room.machines) && placeAt(world, routes, spot, rest);
    if (!place) continue;
    best = place;
    freshest = cleanedAt(world.floor, spot);
  }
  return best;
}

function lineThrough({ floor }, routes, middle, [turn, size]) {
  const direction = turn * 2 * Math.PI;
  const length = between(tuning.shortestTrail, tuning.longestTrail, size);
  const from = stepFrom(middle, direction, -length / 2);
  const to = stepFrom(from, direction, length);
  // Walking first: the floor can only be asked about spots in the room.
  return canWalk(routes, from, to) && isMostlyClean(floor, from, direction, length) ? { ...from, to } : null;
}

function isMostlyClean(floor, from, direction, length) {
  const last = Math.floor(length / tuning.squareSize);
  let clean = 0;
  for (let i = 0; i <= last; i += 1) {
    if (isClean(floor, stepFrom(from, direction, i * tuning.squareSize))) clean += 1;
  }
  return clean / (last + 1) >= tuning.cleanShare;
}

function besideMop({ player, floor, mop }, routes) {
  // With no mess left to make, he would rather sit by a still mop than do nothing.
  const fits = mop.on || messCount(floor) >= tuning.mostMesses;
  if (!fits || distance(player, mop) < tuning.mopFromPlayer) return null;
  const { x, y } = nearestStanding(routes, mop);
  return { x, y };
}

// He stands behind the cup as you see it, so that he faces you over it.
function spillAt({ player, floor }, routes, cup) {
  const spot = stepFrom(cup, headingTo(player, cup), tuning.standBehind);
  return canWalk(routes, spot, cup) && isCircleClean(floor, cup, tuning.spillWidth) ? { ...spot, cup } : null;
}

function between(low, high, part) {
  return low + (high - low) * part;
}

function stepFrom({ x, y }, heading, distance) {
  return { x: x + Math.sin(heading) * distance, y: y - Math.cos(heading) * distance };
}

function distance(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}
