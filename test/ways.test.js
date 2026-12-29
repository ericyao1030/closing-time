import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import { canStand, canWalk, createRoutes, pathLength, routesTo } from '../src/rules/routes.js';
import { wayIn, wayOut } from '../src/rules/ways.js';
import { near, numbersFrom } from './raccoon-help.js';

const routes = createRoutes(room);

function apart(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function openSpot(chance) {
  for (;;) {
    const spot = { x: chance() * room.width, y: chance() * room.depth };
    if (canStand(routes, spot)) return spot;
  }
}

// 300 repeatable nights: where you are, where he is heading and how he got there.
function visits() {
  return Array.from({ length: 300 }, (_, seed) => {
    const chance = numbersFrom(seed);
    const player = openSpot(chance);
    const place = openSpot(chance);
    return { player, place, ...wayIn(place, player, routes, chance) };
  });
}

test('he comes out away from you', () => {
  for (const { player, place, gap, points } of visits()) {
    assert.ok(routes.gaps.includes(gap));
    assert.ok(apart(player, gap) >= 1.5, `only ${apart(player, gap)} m away`);
    assert.equal(points.at(-1), place);
  }
});

// Walks the route in small steps to find how near it comes to you.
function nearest(player, gap, points) {
  let best = apart(player, gap);
  let from = gap;
  for (const to of points) {
    const steps = Math.ceil(apart(from, to) / 0.005) || 1;
    for (let i = 1; i <= steps; i += 1) {
      const part = i / steps;
      const spot = { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
      best = Math.min(best, apart(player, spot));
    }
    from = to;
  }
  return best;
}

function suiting(place, player) {
  const routeFrom = routesTo(routes, place);
  return routes.gaps.filter((gap) => {
    const { length, points } = routeFrom(gap);
    return apart(player, gap) >= 1.5 && length <= 6 && nearest(player, gap, points) >= 1;
  });
}

test('he prefers a short way that keeps clear of you', () => {
  let checked = 0;
  for (const { player, place, gap, points } of visits()) {
    if (suiting(place, player).length === 0) continue;
    checked += 1;
    assert.ok(pathLength(gap, points) <= 6, `${pathLength(gap, points)} m walk`);
    assert.ok(nearest(player, gap, points) >= 1, `passes ${nearest(player, gap, points)} m from you`);
  }
  assert.ok(checked > 200, `only ${checked} nights had a good way`);
});

test('chance picks the gap', () => {
  const player = { x: 6, y: 8.2 };
  const place = { x: 6, y: 4.8 };
  const good = suiting(place, player);
  assert.ok(good.length > 1);
  assert.equal(wayIn(place, player, routes, () => 0).gap, good[0]);
  assert.equal(wayIn(place, player, routes, () => 0.999).gap, good.at(-1));
});

function nearSpot(actual, [x, y]) {
  near(actual.x, x);
  near(actual.y, y);
}

test('with no good way he takes the shortest', () => {
  const player = { x: 6, y: 4.8 };
  const place = { x: 6, y: 3.9 };
  const { gap, points } = wayIn(place, player, routes, () => assert.fail('nothing to pick from'));
  nearSpot(gap, [5.2, 3.3]);
  assert.deepEqual(points, [place]);
});

test('he leaves by the nearest gap that is not towards you', () => {
  const from = { x: 6, y: 4.8 };
  const { gap, points } = wayOut(from, { x: 6, y: 6.8 }, routes);
  nearSpot(gap, [5.2, 3.3]);
  assert.equal(points.at(-1), gap);
  assert.ok(points.every((point, i) => canWalk(routes, points[i - 1] ?? from, point)));
});

test('if that is too far he slips past you', () => {
  const { gap } = wayOut({ x: 0.5, y: 4.5 }, { x: 1.5, y: 4.5 }, routes);
  nearSpot(gap, [1.8, 3.3]);
});

test('cornered, he takes the nearest gap of all', () => {
  const { gap } = wayOut({ x: 0.5, y: 0.5 }, { x: 1.2, y: 0.9 }, routes);
  nearSpot(gap, [0.8, 0.4]);
});

// A step of no length must not upset the sum of how near it passes you.
test('a place right at a gap suits that gap', () => {
  const [first] = routes.gaps;
  const { gap, points } = wayIn(first, { x: 6, y: 8.2 }, routes, () => 0);
  assert.equal(gap, first);
  assert.deepEqual(points, [first]);
});

// He lands exactly on a gap after hopping down, and rounding may leave him a hair off.
test('a gap he is already at is never towards you', () => {
  for (const from of [{ x: 3.5, y: 5.6 }, { x: 3.5, y: 5.6 + 1e-10 }]) {
    const { gap, points } = wayOut(from, { x: 3.5, y: 4.4 }, routes);
    nearSpot(gap, [3.5, 5.6]);
    near(pathLength(from, points), 0);
  }
});
