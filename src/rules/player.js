import { tuning } from '../content/tuning.js';

export function createPlayer(room) {
  return { ...room.start, clickedOn: false };
}

export function stepPlayer(player, room, seconds, wishes) {
  if (wishes.click) player.clickedOn = !player.clickedOn;
  player.tilt = Math.min(Math.max(player.tilt + wishes.tilt, -tuning.lookDownLimit), tuning.lookUpLimit);
  const distance = tuning.walkSpeed * seconds / Math.max(1, Math.hypot(wishes.forward, wishes.sideways));
  const walked = distance * Math.hypot(wishes.forward, wishes.sideways);
  const parts = Math.max(1, Math.ceil(walked / tuning.longestWalkPart),
    Math.ceil(Math.abs(wishes.turn) / tuning.largestTurnPart));
  const path = [];
  for (let part = 0; part < parts; part += 1) {
    player.heading += wishes.turn / parts;
    const sin = Math.sin(player.heading);
    const cos = Math.cos(player.heading);
    move(player, room, 'x', (sin * wishes.forward + cos * wishes.sideways) * distance / parts);
    move(player, room, 'y', (sin * wishes.sideways - cos * wishes.forward) * distance / parts);
    path.push({ ...mopSpot(player, room), on: player.clickedOn || wishes.holdMop });
  }
  return path;
}

// One direction at a time, so that pushing at an angle slides along.
function move(player, room, axis, amount) {
  const half = tuning.bodyWidth / 2;
  const size = axis === 'x' ? room.width : room.depth;
  player[axis] = Math.min(Math.max(player[axis] + amount, half), size - half);
  for (const machine of room.machines) {
    const box = grown(machine, half);
    // Strictly inside: being on the edge counts as outside, or you would stick.
    if (player.x > box.x[0] && player.x < box.x[1] && player.y > box.y[0] && player.y < box.y[1]) {
      player[axis] = amount > 0 ? box[axis][0] : box[axis][1];
    }
  }
}

// The mop is out in front, but stops where it meets a real edge.
function mopSpot({ x, y, heading }, room) {
  const stepX = Math.sin(heading);
  const stepY = -Math.cos(heading);
  // Leaving the room's own box means meeting a wall.
  const wall = crossing(x, y, stepX, stepY, grown({ ...room, left: 0, top: 0 }, 0));
  let reach = Math.min(tuning.mopReach, wall.leave);
  for (const machine of room.machines) {
    const { enter, leave } = crossing(x, y, stepX, stepY, grown(machine, 0));
    if (enter >= 0 && enter <= leave) reach = Math.min(reach, enter);
  }
  return { x: x + stepX * reach, y: y + stepY * reach };
}

// How far along a line you go into a box, and how far until you are out again.
function crossing(x, y, stepX, stepY, box) {
  const across = span(x, stepX, box.x);
  const down = span(y, stepY, box.y);
  return { enter: Math.max(across[0], down[0]), leave: Math.min(across[1], down[1]) };
}

// The same for one direction only.
function span(from, step, [low, high]) {
  // A line that never moves this way is between the two ends always or never.
  // Dividing by zero would not say which when it starts exactly on one.
  if (step === 0) {
    return from >= low && from <= high ? [-Infinity, Infinity] : [Infinity, -Infinity];
  }
  const ends = [(low - from) / step, (high - from) / step];
  return step > 0 ? ends : ends.reverse();
}

// The space a box covers along x and along y, widened by margin on every side.
function grown({ left, top, width, depth }, margin) {
  return {
    x: [left - margin, left + width + margin],
    y: [top - margin, top + depth + margin],
  };
}
