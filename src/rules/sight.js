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
export function turnTowards(player, spot) {
  const turn = headingTo(player, spot) - player.heading;
  return Math.atan2(Math.sin(turn), Math.cos(turn));
}

export function liftTowards(player, spot) {
  const level = Math.hypot(spot.x - player.x, spot.y - player.y);
  return Math.atan2(spot.height - tuning.eyeHeight, level) - player.tilt;
}

// One rule for everything you can point at, so that they all feel the same to aim at.
export function isLookingAt(player, spot, machines, reach, angle) {
  return Math.hypot(spot.x - player.x, spot.y - player.y) <= reach
    && angleFromView(player, spot) <= angle
    && nothingBetween(player, spot, machines);
}

export function isLookingAtSwitch(player, lightSwitch, machines) {
  return isLookingAt(player, lightSwitch, machines, tuning.switchReach, tuning.switchAngle);
}

export function seesEyes(player, eyes) {
  return angleFromView(player, eyes) <= tuning.eyesAngle;
}

export function isInView(player, spot, machines) {
  return Math.abs(turnTowards(player, spot)) <= tuning.viewAngle
    && nothingBetween(player, spot, machines);
}

export function isInReach(player, spot, machines) {
  return Math.hypot(spot.x - player.x, spot.y - player.y) <= tuning.shooDistance
    && Math.abs(turnTowards(player, spot)) <= tuning.shooAngle
    && nothingBetween(player, spot, machines);
}

// The true angle from your eyes, so that looking down counts as much as turning.
function angleFromView({ x, y, heading, tilt }, spot) {
  const across = spot.x - x;
  const up = spot.height - tuning.eyeHeight;
  const down = spot.y - y;
  const along = Math.cos(tilt) * (across * Math.sin(heading) - down * Math.cos(heading))
    + Math.sin(tilt) * up;
  // Looking dead at the spot can round to a hair over 1, which has no angle
  return Math.acos(Math.min(along / Math.hypot(across, up, down), 1));
}

export function isOutOfSight(player, spot, machines) {
  // Only the floor: something up on a machine shows over its edge.
  return angleFromView(player, spot) > tuning.outOfSightAngle
    || (spot.height === 0 && !nothingBetween(player, spot, machines));
}
