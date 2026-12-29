import { test } from 'node:test';
import assert from 'node:assert/strict';
import { room } from '../src/content/room.js';
import {
  canStand, canWalk, createRoutes, nearestStanding, pathLength, routesTo,
} from '../src/rules/routes.js';

const routes = createRoutes(room);

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 1e-9, `${actual} is not ${expected}`);
}

function nearSpot(actual, [x, y]) {
  near(actual.x, x);
  near(actual.y, y);
}

test('there are 22 gaps', () => {
  assert.equal(routes.gaps.length, 22);
  assert.ok(routes.gaps.every((gap) => canStand(routes, gap)));
});

test('a gap is just outside its side', () => {
  const machine = room.machines.find(({ name }) => name === 'back left aisle machines');
  const [top, ...others] = routes.gaps.filter((gap) => gap.machine === machine);
  nearSpot(top, [3.5, 2.6]);
  assert.deepEqual([top, ...others].map(({ outX, outY }) => [outX, outY]), [[0, -1], [0, 1], [-1, 0], [1, 0]]);
});

test('he goes straight when he can', () => {
  const from = { x: 4.5, y: 4.2 };
  const { length, points } = routesTo(routes, { x: 7.5, y: 4.2 })(from);
  assert.deepEqual(points, [{ x: 7.5, y: 4.2 }]);
  near(length, 3);
  near(pathLength(from, points), 3);
});

test('he goes round the nearer end', () => {
  const from = { x: 3, y: 2.6 };
  const { length, points } = routesTo(routes, { x: 3, y: 4 })(from);
  assert.equal(points.length, 3);
  nearSpot(points[0], [1.8, 2.6]);
  nearSpot(points[1], [1.8, 4]);
  nearSpot(points[2], [3, 4]);
  near(length, 3.8);
  near(pathLength(from, points), 3.8);
});

test('his body needs room', () => {
  assert.equal(canStand(routes, { x: 3.5, y: 4 }), true);
  assert.equal(canStand(routes, { x: 3.5, y: 3.9 }), false);
  assert.equal(canStand(routes, { x: 0.1, y: 4 }), false);
});

test('beside a machine he moves to where he fits', () => {
  nearSpot(nearestStanding(routes, { x: 3.5, y: 3.8 }), [3.5, 4]);
  nearSpot(nearestStanding(routes, { x: 0, y: 4 }), [0.2, 4]);
  nearSpot(nearestStanding(routes, { x: 6, y: 4 }), [6, 4]);
});

test('every spot can be reached from every gap', () => {
  let longest = 0;
  for (let x = 0; x <= room.width; x += 0.25) {
    for (let y = 0; y <= room.depth; y += 0.25) {
      const goal = { x, y };
      if (!canStand(routes, goal)) continue;
      const routeFrom = routesTo(routes, goal);
      for (const gap of routes.gaps) {
        const { length, points } = routeFrom(gap);
        assert.equal(points.at(-1), goal);
        assert.ok(points.every((point, i) => canWalk(routes, points[i - 1] ?? gap, point)));
        near(length, pathLength(gap, points));
        longest = Math.max(longest, length);
      }
    }
  }
  assert.ok(longest > 14.6 && longest < 14.8, `the longest is ${longest}`);
});

test('there is no way through a wall', () => {
  assert.equal(canWalk(routes, { x: 1, y: 4.8 }, { x: 0, y: 4.8 }), false);
  assert.equal(routesTo(routes, { x: 0, y: 4.8 })({ x: 1, y: 4.8 }).length, Infinity);
});
