import { tuning } from '../content/tuning.js';
import { addMess, blockFloor, mopFloor } from '../rules/floor.js';
import { stepPlayer } from '../rules/player.js';
import { canShoo, shooRaccoon, sittingOn, solidSpot, stepRaccoon } from '../rules/raccoon.js';

export function frameSeconds(previous, now) {
  if (previous === null) return 0;
  // A stalled tab must not throw you across the room when it wakes.
  return Math.min((now - previous) / 1000, tuning.longestFrame);
}

export function playFrame({ player, floor, room }, seconds, wishes, solid = null) {
  const path = stepPlayer(player, room, seconds, wishes, solid);
  // Every position, not just the last, or a fast swing would leave gaps.
  for (const mop of path) mopFloor(floor, mop);
  return path.at(-1);
}

// One frame of the whole night. Returns where the mop ended up.
export function playNight(night, seconds, wishes) {
  const { player, floor, raccoon } = night;
  // Judged on the picture you clicked on, before anything moves.
  const isShoo = wishes.click && canShoo(raccoon, player);
  if (isShoo) shooRaccoon(raccoon, player);
  blockFloor(floor, sittingOn(raccoon));
  const mop = playFrame(night, seconds, isShoo ? { ...wishes, click: false } : wishes, solidSpot(raccoon));
  for (const event of stepRaccoon(raccoon, { player, floor, mop }, seconds)) addMess(floor, event);
  return mop;
}
