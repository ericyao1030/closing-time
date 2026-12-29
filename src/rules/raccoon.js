// Acts out one visit, step by step: out of a gap, the prank, and away again.
import { tuning } from '../content/tuning.js';
import { nearestStanding, routesTo } from './routes.js';
import { headingTo } from './sight.js';
import { wayIn, wayOut } from './ways.js';

// What he can do. `start` runs once. `go` uses up time and gives back what it
// did not need, or null while there is more to do. No `go` means it takes no time.
const acts = {
  'squeeze out': { doing: 'squeezing out', start: standAtGap, go: wait },
  'go there': { doing: 'going', go: trot },
  'carry there': { doing: 'going', start: pickUp, go: trot },
  'put down': { start: putDown },
  stare: { doing: 'staring', go: wait },
  'push over': { doing: 'pushing', go: push },
  cross: { doing: 'crossing', start: lineUp, go: cross },
  'follow mop': { doing: 'following', start: startFollowing, go: follow },
  sit: { doing: 'sitting', go: wait },
  leave: { doing: 'leaving', start: headOut, go: trot },
  'look back': { doing: 'looking back', go: wait },
  'squeeze in': { doing: 'squeezing in', start: faceGap, go: wait },
  hide: { doing: 'hidden', go: rest },
};

export function createRaccoon(routes, { tricks }, chance) {
  // Now, or a typing mistake would break the game in the middle of a night.
  tricks.forEach(checkSteps);
  return {
    routes, chance,
    x: 0, y: 0, height: 0, heading: 0,
    doing: 'waiting', go: rest, timeLeft: 0,
    gap: null, place: null,
    steps: [], // still to do, after the one he is on
    points: [], // still to pass on his way
    partLeft: 0, // seconds until he looks for the mop again
    carrying: null,
    cup: null, // the one standing on the floor
    litter: [], // the ones lying where they spilled
    prints: 0, walked: 0, // so far on this line
    messes: 0, // made so far tonight
    messId: null, // this visit's own mess, once it has made one
  };
}

function checkSteps({ name, steps }) {
  const unknown = steps.find((step) => !Object.hasOwn(acts, step.do));
  if (unknown) throw new Error(`The trick "${name}" has an unknown step: "${unknown.do}"`);
}

export function startVisit(raccoon, { trick, place }, world) {
  const { routes, chance } = raccoon;
  const { gap, points } = wayIn(place, world.player, routes, chance);
  Object.assign(raccoon, { place, gap, points, messId: null });
  raccoon.steps = [
    { do: 'squeeze out', seconds: tuning.squeezeTime },
    ...trick.steps,
    { do: 'leave' },
    { do: 'look back', seconds: tuning.firstLookBack },
    { do: 'squeeze in', seconds: tuning.squeezeTime },
    { do: 'hide' },
  ];
  startNext(raccoon, world);
}

export function stepRaccoon(raccoon, world, seconds) {
  const events = [];
  let left = seconds;
  // Time left over from one step goes to the next, so slow frames lose none.
  while (left > 0) {
    const unused = raccoon.go(raccoon, world, left, events);
    if (unused === null) break;
    left = unused;
    startNext(raccoon, world);
  }
  return events;
}

export function sittingOn({ doing, x, y }) {
  return doing === 'sitting' ? { x, y } : null;
}

function startNext(raccoon, world) {
  const step = raccoon.steps.shift();
  const { doing, start, go } = acts[step.do];
  Object.assign(raccoon, { doing, go, timeLeft: step.seconds ?? 0 });
  start?.(raccoon, world);
  if (!go) startNext(raccoon, world);
}

function rest() {
  return null;
}

function wait(raccoon, world, seconds) {
  if (seconds >= raccoon.timeLeft) return seconds - raccoon.timeLeft;
  raccoon.timeLeft -= seconds;
  return null;
}

function standAtGap(raccoon) {
  const { x, y, outX, outY } = raccoon.gap;
  Object.assign(raccoon, { x, y, heading: headingTo({ x: 0, y: 0 }, { x: outX, y: outY }) });
}

function headOut(raccoon, { player }) {
  Object.assign(raccoon, wayOut(raccoon, player, raccoon.routes));
}

function faceGap(raccoon) {
  const { outX, outY } = raccoon.gap;
  raccoon.heading = headingTo({ x: outX, y: outY }, { x: 0, y: 0 });
}

function trot(raccoon, world, seconds) {
  return walk(raccoon, seconds, tuning.trotSpeed);
}

function startFollowing(raccoon) {
  Object.assign(raccoon, { timeLeft: tuning.longestFollow, partLeft: 0 });
}

// He looks for the mop again after each small part of time, however long a frame is.
function follow(raccoon, { mop }, seconds) {
  let left = seconds;
  while (left > 0) {
    if (raccoon.partLeft <= 0) headForMop(raccoon, mop);
    const part = Math.min(left, raccoon.partLeft, raccoon.timeLeft);
    const unused = walk(raccoon, part, tuning.trotSpeed);
    left -= part;
    if (unused !== null) return left + unused;
    raccoon.partLeft -= part;
    raccoon.timeLeft -= part;
    if (raccoon.timeLeft <= 0) return left;
  }
  return null;
}

function headForMop(raccoon, mop) {
  const { routes } = raccoon;
  raccoon.points = routesTo(routes, nearestStanding(routes, { x: mop.x, y: mop.y }))(raccoon).points;
  // Once near he stops looking, or a swinging mop could lead him round for ever.
  raccoon.partLeft = distance(raccoon, mop) <= tuning.followUntil ? Infinity : tuning.followPart;
}

function walk(raccoon, seconds, speed) {
  let far = seconds * speed;
  while (raccoon.points.length > 0) {
    const [next] = raccoon.points;
    const away = distance(raccoon, next);
    // The last hair of a way is only rounding, and points anywhere.
    if (away > 1e-9) raccoon.heading = headingTo(raccoon, next);
    if (far < away) {
      raccoon.x += (next.x - raccoon.x) * far / away;
      raccoon.y += (next.y - raccoon.y) * far / away;
      return null;
    }
    far -= away;
    Object.assign(raccoon, { x: next.x, y: next.y });
    raccoon.points.shift();
  }
  return far / speed;
}

function pickUp(raccoon) {
  raccoon.carrying = raccoon.chance() < 0.5 ? 'drink' : 'popcorn';
}

function putDown(raccoon) {
  const { carrying, place: { cup } } = raccoon;
  raccoon.cup = { kind: carrying, x: cup.x, y: cup.y, heading: headingTo(raccoon, cup) };
  raccoon.carrying = null;
}

function push(raccoon, world, seconds, events) {
  const unused = wait(raccoon, world, seconds);
  if (unused === null) return null;
  const { cup } = raccoon;
  announce(raccoon, events, cup.kind, cup);
  raccoon.litter.push({ id: raccoon.messId, ...cup });
  raccoon.cup = null;
  return unused;
}

function lineUp(raccoon) {
  Object.assign(raccoon, { prints: 0, walked: 0, heading: headingTo(raccoon.place, raccoon.place.to) });
}

function cross(raccoon, world, seconds, events) {
  const { place, heading } = raccoon;
  const length = distance(place, place.to);
  const whole = raccoon.walked + seconds * tuning.crossSpeed;
  raccoon.walked = Math.min(whole, length);
  // The hair lets a print land right at the end, whatever the rounding.
  while ((raccoon.prints + 1) * tuning.printGap <= raccoon.walked + 1e-9) {
    raccoon.prints += 1;
    const side = raccoon.prints % 2 === 1 ? -tuning.printOffset : tuning.printOffset;
    const middle = stepFrom(place, heading, raccoon.prints * tuning.printGap);
    announce(raccoon, events, 'print', stepFrom(middle, heading + Math.PI / 2, side));
  }
  Object.assign(raccoon, whole < length ? stepFrom(place, heading, raccoon.walked) : place.to);
  return whole < length ? null : (whole - length) / tuning.crossSpeed;
}

// One number for the whole trail or spill, taken only once there is a mess.
function announce(raccoon, events, kind, { x, y }) {
  if (raccoon.messId === null) {
    raccoon.messes += 1;
    raccoon.messId = raccoon.messes;
  }
  events.push({ id: raccoon.messId, kind, x, y });
}

function stepFrom({ x, y }, heading, metres) {
  return { x: x + Math.sin(heading) * metres, y: y - Math.cos(heading) * metres };
}

function distance(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}
