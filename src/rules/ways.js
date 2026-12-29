// Which machine gap he uses, coming and going.
import { tuning } from '../content/tuning.js';
import { routesTo } from './routes.js';
import { headingTo } from './sight.js';

export function wayIn(place, player, routes, chance) {
  const routeFrom = routesTo(routes, place);
  const away = routes.gaps.filter((gap) => apart(player, gap) >= tuning.gapFromPlayer);
  const good = away.filter((gap) => {
    const { length, points } = routeFrom(gap);
    return length <= tuning.longestWayIn && keepsClear(player, gap, points);
  });
  const gap = good.length > 0 ? good[Math.floor(chance() * good.length)] : shortest(away, routeFrom);
  return { gap, points: routeFrom(gap).points };
}

// The first in the list wins a tie, as only a shorter walk replaces it.
function shortest(gaps, routeFrom) {
  return gaps.reduce((best, gap) => (routeFrom(gap).length < routeFrom(best).length ? gap : best));
}

function keepsClear(player, from, points) {
  return points.every((to, i) => distanceToLine(player, points[i - 1] ?? from, to) >= tuning.clearOfPlayer);
}

// How near the spot comes to the stretch from one end to the other, ends included.
function distanceToLine(spot, from, to) {
  const x = to.x - from.x;
  const y = to.y - from.y;
  const along = ((spot.x - from.x) * x + (spot.y - from.y) * y) / (x * x + y * y || 1);
  const part = Math.min(Math.max(along, 0), 1);
  return apart(spot, { x: from.x + x * part, y: from.y + y * part });
}

export function wayOut(from, player, routes) {
  // One search from where he is serves every gap: the same way, walked backwards.
  const routeFrom = routesTo(routes, from);
  const safe = routes.gaps.filter((gap) => !isTowards(from, player, gap));
  let gap = safe.length > 0 ? shortest(safe, routeFrom) : undefined;
  // Trapped or a long way round: he would sooner slip past you.
  if (!gap || routeFrom(gap).length > tuning.longestWayOut) gap = shortest(routes.gaps, routeFrom);
  return { gap, points: [...routeFrom(gap).points.slice(0, -1).reverse(), gap] };
}

function isTowards(from, player, spot) {
  // Somewhere he already is has no direction, though the sum below would give it one.
  if (apart(from, spot) <= 1e-9) return false;
  const turn = headingTo(from, spot) - headingTo(from, player);
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) <= tuning.towardsPlayerAngle;
}

function apart(from, to) {
  return Math.hypot(to.x - from.x, to.y - from.y);
}
