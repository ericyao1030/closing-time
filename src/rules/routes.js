import { tuning } from '../content/tuning.js';
import { grown, isInside, lineHits } from './boxes.js';

// He is a square that never turns, so growing each machine by half of him lets
// the rest of this file treat him as a point.
const half = tuning.raccoonWidth / 2;
// Machines grow by a hair less, or rounding would stop him sliding along an edge.
const hair = 1e-9;

export function createRoutes(room) {
  const routes = {
    room,
    inner: grown({ ...room, left: 0, top: 0 }, hair - half),
    boxes: room.machines.map((machine) => grown(machine, half - hair)),
  };
  routes.gaps = room.machines.flatMap(gapsBeside).filter((gap) => canStand(routes, gap));
  // Machines never move, so which corners see each other is worked out only once.
  const corners = room.machines.flatMap(cornersOf).filter((corner) => canStand(routes, corner));
  routes.corners = corners.map((spot) => ({
    spot,
    links: corners.map((other) => (canWalk(routes, spot, other) ? distance(spot, other) : Infinity)),
  }));
  return routes;
}

function cornersOf(machine) {
  const { x, y } = grown(machine, half);
  return x.flatMap((cornerX) => y.map((cornerY) => ({ x: cornerX, y: cornerY })));
}

function gapsBeside(machine) {
  const { x: [left, right], y: [top, bottom] } = grown(machine, half);
  const x = (left + right) / 2;
  const y = (top + bottom) / 2;
  return [
    { machine, x, y: top, outX: 0, outY: -1 },
    { machine, x, y: bottom, outX: 0, outY: 1 },
    { machine, x: left, y, outX: -1, outY: 0 },
    { machine, x: right, y, outX: 1, outY: 0 },
  ];
}

export function canStand({ inner, boxes }, spot) {
  return isInside(spot, inner) && !boxes.some((box) => isInside(spot, box));
}

// With both ends in the room, the whole line is, as the room has no nooks.
export function canWalk({ inner, boxes }, from, to) {
  return isInside(from, inner) && isInside(to, inner)
    && !boxes.some((box) => isNear(from, to, box) && lineHits(from, to, box));
}

// Most machines are wholly to one side of the line. Ruling those out first saves
// time, as many routes are planned in one frame.
function isNear(from, to, { x, y }) {
  return Math.max(from.x, to.x) > x[0] && Math.min(from.x, to.x) < x[1]
    && Math.max(from.y, to.y) > y[0] && Math.min(from.y, to.y) < y[1];
}

export function nearestStanding(routes, spot) {
  if (canStand(routes, spot)) return spot;
  const { width, depth, machines } = routes.room;
  const inRoom = { x: clamp(spot.x, half, width - half), y: clamp(spot.y, half, depth - half) };
  // Machines stand too far apart for him to touch two at once, so the way out of
  // this one is straight to one of its sides.
  const box = machines.map((machine) => grown(machine, half)).find((each) => isInside(inRoom, each));
  if (!box) return inRoom;
  return [...box.x.map((x) => ({ x, y: inRoom.y })), ...box.y.map((y) => ({ x: inRoom.x, y }))]
    .filter((side) => canStand(routes, side))
    .reduce((best, side) => (distance(spot, side) < distance(spot, best) ? side : best));
}

function clamp(value, low, high) {
  return Math.min(Math.max(value, low), high);
}

export function pathLength(from, points) {
  return points.reduce((sum, point, i) => sum + distance(points[i - 1] ?? from, point), 0);
}

function distance(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}

// The slow part, from every corner to the goal, is done once here, so asking
// about many starting places is cheap. No way at all has a length of Infinity.
export function routesTo(routes, goal) {
  const corners = cornersByLength(routes, goal);
  return (from) => {
    if (canWalk(routes, from, goal)) return { length: distance(from, goal), points: [goal] };
    let best = { length: Infinity, points: [goal] };
    for (const { spot, length, points } of corners) {
      // The nearest corners to the goal come first, so no later one can be better.
      if (length >= best.length) break;
      const whole = distance(from, spot) + length;
      if (whole < best.length && canWalk(routes, from, spot)) best = { length: whole, points };
    }
    return best;
  };
}

// Dijkstra's method: always settle the corner nearest the goal next, as no way
// through a further corner could make it nearer.
function cornersByLength(routes, goal) {
  const waiting = new Set(routes.corners.map(({ spot, links }, index) => {
    const seen = canWalk(routes, spot, goal);
    return { spot, links, index, length: seen ? distance(spot, goal) : Infinity, points: [spot, goal] };
  }));
  const settled = [];
  while (waiting.size > 0) {
    let next = { length: Infinity };
    for (const corner of waiting) if (corner.length <= next.length) next = corner;
    waiting.delete(next);
    settled.push(next);
    for (const corner of waiting) {
      const length = next.length + next.links[corner.index];
      if (length < corner.length) Object.assign(corner, { length, points: [corner.spot, ...next.points] });
    }
  }
  return settled;
}
