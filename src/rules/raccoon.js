// Acts out his night, step by step: he hides, chooses, comes out for a prank or
// turns up in a silly place, and goes away again.
import { tuning } from '../content/tuning.js';
import { chooseVisit, createMemory, holdGrudge } from './choosing.js';
import { messCount } from './floor.js';
import { findPlace } from './places.js';
import { nearestStanding, routesTo } from './routes.js';
import { headingTo, isInReach, isInView } from './sight.js';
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
  leave: { doing: 'leaving', start: headOut, go: goHome },
  'look back': { doing: 'looking back', go: wait },
  'squeeze in': { doing: 'squeezing in', start: faceGap, go: wait },
  'turn up': { doing: 'silly', start: turnUp, go: waitToBeSeen },
  'hop down': { doing: 'hopping down', start: faceOut, go: hopDown },
  hide: { doing: 'hidden', start: pickHideTime, go: wait },
  'stay hidden': { doing: 'hidden', go: wait },
  choose: { start: choose },
  'stare until seen': { doing: 'staring', start: startWatching, go: stareUntilSeen },
  'keep waiting': { doing: 'waiting', go: wait },
  'look for a streak': { start: lookForStreak },
};

// How every visit ends, whatever he did.
function wayHome(lookBack = tuning.firstLookBack) {
  return [
    { do: 'leave' },
    { do: 'look back', seconds: lookBack },
    { do: 'squeeze in', seconds: tuning.squeezeTime },
  ];
}

function goodbye(lookBack) {
  return [...wayHome(lookBack), { do: 'hide' }, { do: 'choose' }];
}

const underMachines = ['waiting', 'hidden', 'squeezing out', 'squeezing in'];
const onHisWayHome = ['hopping down', 'leaving', 'looking back'];

export function createRaccoon(routes, lists, chance) {
  // Now, or a typing mistake would break the game in the middle of a night.
  lists.tricks.forEach(checkSteps);
  return {
    routes, lists, chance,
    memory: createMemory(),
    x: 0, y: 0, height: 0, heading: 0,
    doing: 'waiting', go: waitForStreak, timeLeft: 0,
    gap: null, place: null,
    trick: null, // the prank he came out for, if any
    // Still to do, after the one he is on.
    steps: [{ do: 'look for a streak' }],
    // For his first prank: seconds until he sits by the mop instead, whether that has come due
    // before, and whether you have missed a trot since. Null once you have seen enough of him,
    // or nothing may bring that prank back.
    plan: { backupIn: tuning.firstPrankBackup, isLate: false, missedLate: false },
    shoos: 0, // so far tonight
    isRunning: false, // home, after a shoo
    points: [], // still to pass on his way
    partLeft: 0, // seconds until he looks for the mop, or at you, again
    isSeen: false, seenLeft: 0, // while he waits to be seen: in view now, and for how much longer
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

export function startVisit(raccoon, visit, world) {
  raccoon.plan = null;
  planVisit(raccoon, visit, world);
  startNext(raccoon, world);
}

function planVisit(raccoon, { trick, place }, { player }) {
  const { routes, chance } = raccoon;
  Object.assign(raccoon, { trick, place, messId: null, isRunning: false });
  if (trick) {
    Object.assign(raccoon, wayIn(place, player, routes, chance));
    raccoon.steps = [{ do: 'squeeze out', seconds: tuning.squeezeTime }, ...trick.steps, ...goodbye()];
  } else {
    raccoon.steps = [{ do: 'turn up', seconds: tuning.sillyGiveUp }, ...hopFrom(place), ...goodbye()];
  }
}

function hopFrom({ height }) {
  return height > 0 ? [{ do: 'hop down', seconds: tuning.squeezeTime }] : [];
}

// Only plans, as whoever starts this step also moves on to the next one.
function choose(raccoon, world) {
  const { memory, lists, routes, chance } = raccoon;
  const visit = chooseVisit(memory, lists, world, routes, chance);
  if (visit) planVisit(raccoon, visit, world);
  else raccoon.steps = [{ do: 'stay hidden', seconds: tuning.retryTime }, { do: 'choose' }];
}

export function stepRaccoon(raccoon, world, seconds) {
  const events = [];
  let left = seconds;
  while (left > 0) {
    // A long step is split at the moment the backup is due.
    const part = Math.min(left, raccoon.plan?.backupIn ?? Infinity);
    if (raccoon.plan) raccoon.plan.backupIn -= part;
    act(raccoon, world, part, events);
    if (raccoon.plan?.backupIn <= 1e-9) startBackup(raccoon, world);
    left -= part;
  }
  if (isBumped(raccoon, world.player)) shooRaccoon(raccoon, world.player);
  return events;
}

function act(raccoon, world, seconds, events) {
  let left = seconds;
  // Time left over from one step goes to the next, so slow frames lose none.
  while (left > 0) {
    const unused = raccoon.go(raccoon, world, left, events);
    if (unused === null) return;
    left = unused;
    startNext(raccoon, world);
  }
}

function startBackup(raccoon, world) {
  const visit = findBackup(raccoon, world);
  if (!visit) {
    Object.assign(raccoon.plan, { isLate: true, backupIn: tuning.retryTime });
    return;
  }
  raccoon.memory.lastTrick = visit.trick;
  if (['waiting', 'hidden'].includes(raccoon.doing)) {
    startVisit(raccoon, visit, world);
    return;
  }
  // He goes straight from where he is, as coming out of another gap would be a jump.
  const steps = [...restOfSqueeze(raccoon), ...visit.trick.steps, ...goodbye()];
  Object.assign(raccoon, visit, { steps, plan: null, isRunning: false });
  startNext(raccoon, world);
}

// Unlike his usual sit, it does not matter whether the mop is on.
function findBackup(raccoon, { player, mop }) {
  if (distance(player, mop) < tuning.mopFromPlayer) return null;
  const { x, y } = nearestStanding(raccoon.routes, mop);
  return { trick: trickNamed(raccoon, 'sit'), place: { x, y } };
}

// Partly under a machine, he comes out from as deep as he has got.
function restOfSqueeze({ doing, timeLeft }) {
  if (doing === 'squeezing out') return [{ do: 'squeeze out', seconds: timeLeft }];
  if (doing === 'squeezing in') return [{ do: 'squeeze out', seconds: tuning.squeezeTime - timeLeft }];
  return [];
}

function isBumped(raccoon, player) {
  return ![...underMachines, ...onHisWayHome].includes(raccoon.doing) && raccoon.height === 0
    && distance(player, raccoon) <= tuning.bumpDistance;
}

export function canShoo(raccoon, player) {
  return !underMachines.includes(raccoon.doing) && isInReach(player, raccoon, machinesInTheWay(raccoon));
}

// Call only when canShoo is true, or when you have walked into him.
export function shooRaccoon(raccoon, player) {
  raccoon.isRunning = true;
  // He is going anyway, so an excited click may hurry him but is not held against you.
  if (onHisWayHome.includes(raccoon.doing)) return;
  const lookBack = Math.min(tuning.firstLookBack + tuning.lookBackGrowth * raccoon.shoos, tuning.longestLookBack);
  Object.assign(raccoon, { carrying: null, cup: null, steps: [...hopFrom(raccoon), ...goodbye(lookBack)] });
  raccoon.plan = null;
  raccoon.shoos += 1;
  if (raccoon.trick) holdGrudge(raccoon.memory, raccoon.trick);
  startNext(raccoon, { player });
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

function waitForStreak({ plan }, { floor }, seconds) {
  return floor.cleanings >= tuning.firstPrankSquares || plan.isLate ? seconds : null;
}

function lookForStreak(raccoon, world) {
  const { plan } = raccoon;
  // Once late, each look tries both pranks, so the backup no longer needs its own clock.
  if (plan.isLate) plan.backupIn = Infinity;
  const sit = plan.isLate ? findBackup(raccoon, world) : null;
  // Another missed trot would take too long, so after one he sits if he can.
  const trot = sit && plan.missedLate ? null : findTrot(raccoon, world);
  const visit = trot ?? sit;
  if (!visit) {
    // He has a gap once he has been out, and only then is he hiding.
    const stay = raccoon.gap ? 'stay hidden' : 'keep waiting';
    raccoon.steps = [{ do: stay, seconds: tuning.retryTime }, { do: 'look for a streak' }];
    return;
  }
  planVisit(raccoon, visit, world);
  raccoon.memory.lastTrick = visit.trick;
  if (trot) raccoon.steps = raccoon.steps.map(untilSeen);
  else raccoon.plan = null;
}

function findTrot(raccoon, world) {
  const { floor } = world;
  if (floor.cleanings < tuning.firstPrankSquares || messCount(floor) >= tuning.mostMesses) return null;
  const trick = trickNamed(raccoon, 'trot');
  const place = findPlace(trick.place, world, raccoon.routes, raccoon.chance);
  return place && { trick, place };
}

function untilSeen(step) {
  return step.do === 'stare' ? { do: 'stare until seen', seconds: tuning.firstPrankGiveUp } : step;
}

function startWatching(raccoon) {
  Object.assign(raccoon, { partLeft: 0, seenLeft: tuning.firstPrankSeen });
}

function stareUntilSeen(raccoon, world, seconds) {
  const unused = waitToBeSeen(raccoon, world, seconds);
  if (unused === null) return null;
  if (raccoon.seenLeft > 1e-9) {
    raccoon.plan.missedLate = raccoon.plan.isLate;
    raccoon.steps = [...wayHome(), { do: 'look for a streak' }];
  } else {
    raccoon.plan = null;
    const stared = tuning.firstPrankGiveUp - raccoon.timeLeft;
    raccoon.steps.unshift({ do: 'stare', seconds: Math.max(tuning.stareTime - stared, 0) });
  }
  return unused;
}

function trickNamed({ lists }, name) {
  return lists.tricks.find((trick) => trick.name === name);
}

function pickHideTime(raccoon) {
  const { shortestHide, longestHide } = tuning;
  raccoon.timeLeft = shortestHide + (longestHide - shortestHide) * raccoon.chance();
}

function wait(raccoon, world, seconds) {
  if (seconds >= raccoon.timeLeft) return seconds - raccoon.timeLeft;
  raccoon.timeLeft -= seconds;
  return null;
}

function standAtGap(raccoon) {
  const { x, y } = raccoon.gap;
  Object.assign(raccoon, { x, y });
  faceOut(raccoon);
}

function faceOut(raccoon) {
  const { outX, outY } = raccoon.gap;
  raccoon.heading = headingTo({ x: 0, y: 0 }, { x: outX, y: outY });
}

function turnUp(raccoon, { player }) {
  const { x, y, height, heading = headingTo(raccoon.place, player), gap = null } = raccoon.place;
  Object.assign(raccoon, { x, y, height, heading, gap, partLeft: 0, seenLeft: tuning.sillySeenTime });
}

// Like following the mop, he checks after each small part of time, however long a frame is.
function waitToBeSeen(raccoon, { player }, seconds) {
  let left = seconds;
  while (left > 0) {
    if (raccoon.partLeft <= 0) {
      raccoon.isSeen = isInView(player, raccoon, machinesInTheWay(raccoon));
      raccoon.partLeft = tuning.followPart;
    }
    const seenLeft = raccoon.isSeen ? raccoon.seenLeft : Infinity;
    const part = Math.min(left, raccoon.partLeft, raccoon.timeLeft, seenLeft);
    left -= part;
    raccoon.partLeft -= part;
    raccoon.timeLeft -= part;
    if (raccoon.isSeen) raccoon.seenLeft -= part;
    // The hair is only rounding. Once you look away it would never be used up.
    if (raccoon.timeLeft <= 0 || raccoon.seenLeft <= 1e-9) return left;
  }
  return null;
}

// The machine he sits on is under him, so it cannot hide him.
function machinesInTheWay({ routes, height, gap }) {
  // The one he is on does not hide him. Once he is down, it does.
  return routes.room.machines.filter((machine) => !(height > 0 && machine === gap.machine));
}

function hopDown(raccoon, world, seconds) {
  const unused = wait(raccoon, world, seconds);
  if (unused === null) return null;
  const { x, y } = raccoon.gap;
  Object.assign(raccoon, { x, y, height: 0 });
  return unused;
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

function goHome(raccoon, world, seconds) {
  return walk(raccoon, seconds, raccoon.isRunning ? tuning.runSpeed : tuning.trotSpeed);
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
