import { tuning } from '../content/tuning.js';
import { mopFloor } from '../rules/floor.js';
import { stepPlayer } from '../rules/player.js';

export function frameSeconds(previous, now) {
  if (previous === null) return 0;
  // A stalled tab must not throw you across the room when it wakes.
  return Math.min((now - previous) / 1000, tuning.longestFrame);
}

export function playFrame({ player, floor, room }, seconds, wishes) {
  const path = stepPlayer(player, room, seconds, wishes);
  // Every position, not just the last, or a fast swing would leave gaps.
  for (const mop of path) mopFloor(floor, mop);
  return path.at(-1);
}
