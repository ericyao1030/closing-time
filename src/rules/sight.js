// What the player can see and reach, decided in one place.
import { tuning } from '../content/tuning.js';
import { grown, lineHits } from './boxes.js';

export function headingTo(from, to) {
  return Math.atan2(to.x - from.x, from.y - to.y);
}

export function nothingBetween(from, to, machines) {
  return !machines.some((machine) => lineHits(from, to, grown(machine, 0)));
}

// How far you would have to turn to face the spot, however often you have spun round.
function turnTo(player, spot) {
  const turn = headingTo(player, spot) - player.heading;
  return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
}

export function isInView(player, spot, machines) {
  return turnTo(player, spot) <= tuning.viewAngle
    && nothingBetween(player, spot, machines);
}

export function isInReach(player, spot, machines) {
  return Math.hypot(spot.x - player.x, spot.y - player.y) <= tuning.shooDistance
    && turnTo(player, spot) <= tuning.shooAngle
    && nothingBetween(player, spot, machines);
}

// The true angle from your eyes, so that looking down counts as much as turning.
function angleFromView({ x, y, heading, tilt }, spot) {
  const across = spot.x - x;
  const up = spot.height - tuning.eyeHeight;
  const down = spot.y - y;
  const along = Math.cos(tilt) * (across * Math.sin(heading) - down * Math.cos(heading))
    + Math.sin(tilt) * up;
  return Math.acos(along / Math.hypot(across, up, down));
}

export function isOutOfSight(player, spot, machines) {
  // Only the floor: something up on a machine shows over its edge.
  return angleFromView(player, spot) > tuning.outOfSightAngle
    || (spot.height === 0 && !nothingBetween(player, spot, machines));
}
