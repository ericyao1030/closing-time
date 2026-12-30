// Pretend players for whole nights. They only read the shift, and act on it the way
// a person does: by wishing to walk, turn, look up or down, click or hold the space bar.
import { clickTarget } from '../src/game/clicks.js';
import { missedPatches, missedSlush } from '../src/rules/floor.js';
import { squareMiddle } from '../src/rules/grid.js';
import { wouldShoo } from '../src/rules/raccoon.js';
import { canStand, createRoutes, nearestStanding, routesTo } from '../src/rules/routes.js';
import { liftTowards, nothingBetween, turnTowards } from '../src/rules/sight.js';
import { tuning } from '../src/content/tuning.js';

const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const quickestTurn = 0.1; // radians a frame, no faster than a hand would turn
const patience = 8; // seconds
const aisles = [1.8, 4.8, 7.9]; // how far each one is from the back wall

const distance = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);
const limited = (angle) => Math.max(-quickestTurn, Math.min(quickestTurn, angle));

function walkTowards(player, spot, swing) {
  const turn = limited(turnTowards(player, spot) + swing);
  // A big turn is made on the spot, or you would circle round where you are going.
  return { turn, forward: Math.abs(turn) < quickestTurn ? 1 : 0 };
}

const elbowRoom = 0.05; // metres

// Routes are for the raccoon, who is narrower than you. Wider machines, and a little
// elbow room, take your walks round their corners, or you could push against one for ever.
export function createPlayerRoutes(room) {
  const extra = (tuning.bodyWidth - tuning.raccoonWidth) / 2 + elbowRoom;
  const machines = room.machines.map(({ left, top, width, depth }) => ({
    left: left - extra, top: top - extra, width: width + 2 * extra, depth: depth + 2 * extra,
  }));
  return createRoutes({ ...room, machines });
}

// Everything still to mop. Only the tidy player goes after Raccoon Messes.
function squaresToMop({ floor, night }, mopsMesses) {
  const missed = night.moment === 'mopping' ? missedPatches(floor) : missedSlush(floor);
  const squares = missed.map(({ pointAt }) => pointAt.row * floor.columns + pointAt.column);
  const messes = mopsMesses ? [...floor.messes.values()].flatMap((mess) => [...mess.squares]) : [];
  return [...squares, ...messes.filter((square) => !floor.blocked.has(square))];
}

function needsMopping({ passes, slush, messIds, blocked }, square, mopsMesses) {
  if (blocked.has(square)) return false;
  return passes[square] > 0 || slush.marks[square] > 0 || (mopsMesses && messIds[square] > 0);
}

// Walks to within the mop's reach of the nearest missed patch and swings, for as long
// as there is one. Gives no wishes when there is nothing to mop.
function createMopping(shift, routes, chance, mopsMesses) {
  const { player, floor, room } = shift;
  let square = null;
  let detour = null; // somewhere else to go first, after getting stuck
  let points = [];
  let giveUpAt = 0;

  const planWalk = (goal, time) => {
    points = [...routesTo(routes, nearestStanding(routes, goal))(nearestStanding(routes, player)).points];
    giveUpAt = time + patience;
  };
  const walk = (time) => {
    if (points.length > 1 && distance(player, points[0]) < 0.3) points.shift();
    return walkTowards(player, points[0], 0.4 * Math.sin(3 * time));
  };
  const pickSquare = (time) => {
    const far = (each) => distance(player, squareMiddle(floor, each));
    square = squaresToMop(shift, mopsMesses)
      .reduce((best, each) => (best === null || far(each) < far(best) ? each : best), null);
    if (square !== null) planWalk(squareMiddle(floor, square), time);
  };

  return (time) => {
    if (detour) {
      if (distance(player, detour) >= 0.3 && time < giveUpAt) return walk(time);
      detour = null;
      square = null;
    }
    if (square === null || !needsMopping(floor, square, mopsMesses)) pickSquare(time);
    if (square === null) return {};
    if (time >= giveUpAt) {
      detour = { x: 1 + 10 * chance(), y: aisles[Math.floor(chance() * aisles.length)] };
      planWalk(detour, time);
      return walk(time);
    }
    const target = squareMiddle(floor, square);
    const away = distance(player, target);
    if (away > tuning.mopReach || !nothingBetween(player, target, room.machines)) return walk(time);
    // Wide enough for the mop to leave a stain, or it would never need its next pass.
    const turn = limited(turnTowards(player, target) + 0.6 * Math.sin(3 * time));
    return { turn, forward: away < tuning.mopReach - 0.1 ? -1 : 0 };
  };
}

// Somewhere to the left of the switch that you can stand, 1.5 to 2.3 metres from it.
function spotBySwitch({ room, places: { lightSwitch } }, routes, chance) {
  for (let tries = 0; tries < 1000; tries += 1) {
    const away = 1.5 + 0.8 * chance();
    // The switch works only from its own end, so stay well round to the left.
    const angle = Math.PI / 2 * (chance() - 0.5);
    const spot = { x: lightSwitch.x - Math.cos(angle) * away, y: lightSwitch.y + Math.sin(angle) * away };
    if (canStand(routes, spot) && nothingBetween(spot, lightSwitch, room.machines)) return spot;
  }
  throw new Error('There is nowhere to stand by the switch');
}

function lookAt(player, spot) {
  return { turn: limited(turnTowards(player, spot)), tilt: limited(liftTowards(player, spot)) };
}

// Walks up to the switch, looks at it and clicks.
function createSwitching(shift, routes, chance) {
  const { player, places: { lightSwitch } } = shift;
  const spot = spotBySwitch(shift, routes, chance);
  let points = null;
  let giveUpAt = 0;
  let hasArrived = false;
  return (time) => {
    hasArrived ||= distance(player, spot) < 0.1;
    if (hasArrived) {
      const look = lookAt(player, lightSwitch);
      const isLooking = Math.abs(look.turn) + Math.abs(look.tilt) < 0.01;
      return { ...look, click: isLooking && clickTarget(shift) === 'switch' };
    }
    if (points === null || time >= giveUpAt) {
      points = [...routesTo(routes, spot)(nearestStanding(routes, player)).points];
      giveUpAt = time + patience;
    }
    if (points.length > 1 && distance(player, points[0]) < 0.3) points.shift();
    return walkTowards(player, points[0], 0);
  };
}

const worthShooing = ['going', 'staring', 'pushing', 'crossing', 'following', 'sitting', 'silly'];

// He is near, up to something, and not behind a machine.
function isWorthShooing({ player, raccoon, room }) {
  const { doing, isBlue, isTried, height } = raccoon;
  if (!worthShooing.includes(doing) || distance(player, raccoon) > 5) return false;
  // In the Slush he only stares, so one try is enough.
  if (isBlue && (doing !== 'sitting' || isTried)) return false;
  return height > 0 || nothingBetween(player, raccoon, room.machines);
}

function isDawdling(time) {
  return time < 100 || (time - 100) % 120 >= 90;
}

export const kinds = {
  tidy: { shoos: true, mopsMesses: true, looksUp: true },
  bystander: {},
  dawdler: { stops: true, looksUp: true },
  'space bar': { holdsSpace: true, looksUp: true },
};

// Gives this player's wishes for each frame, asked for one frame at a time.
export function createNightPlayer(kind, shift, routes, chance) {
  const { shoos, mopsMesses, looksUp, stops, holdsSpace } = kinds[kind];
  const { player, raccoon, night, places: { perch } } = shift;
  const mopping = createMopping(shift, routes, chance, mopsMesses);
  const switching = createSwitching(shift, routes, chance);
  const eyes = { ...perch, height: perch.height + tuning.raccoonEyeHeight };

  const act = (time) => {
    if (stops && isDawdling(time)) return {};
    if (night.moment === 'dark') return looksUp ? lookAt(player, eyes) : {};
    if (shoos && isWorthShooing(shift)) {
      return { ...walkTowards(player, raccoon, 0), click: wouldShoo(raccoon, player) };
    }
    // Someone holding the space bar never clicks to mop, and nobody clicks when it would shoo him instead.
    const click = !holdsSpace && !player.clickedOn && night.moment !== 'lights' && clickTarget(shift) === 'mop';
    if (night.moment !== 'lights') return { ...mopping(time), click };
    const hasMessLeft = mopsMesses && player.clickedOn && shift.floor.messes.size > 0;
    return hasMessLeft ? mopping(time) : switching(time);
  };
  return (time) => ({ ...still, ...act(time), holdMop: holdsSpace === true });
}
