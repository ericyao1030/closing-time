import { tuning } from '../content/tuning.js';
import { crossing, grown, isInside } from './boxes.js';

export function createPlayer(room) {
  return { ...room.start, clickedOn: false };
}

export function stepPlayer(player, room, seconds, wishes, solid = null) {
  if (wishes.click) player.clickedOn = !player.clickedOn;
  player.tilt = Math.min(Math.max(player.tilt + wishes.tilt, -tuning.lookDownLimit), tuning.lookUpLimit);
  const distance = tuning.walkSpeed * seconds / Math.max(1, Math.hypot(wishes.forward, wishes.sideways));
  const walked = distance * Math.hypot(wishes.forward, wishes.sideways);
  const parts = Math.max(1, Math.ceil(walked / tuning.longestWalkPart),
    Math.ceil(Math.abs(wishes.turn) / tuning.largestTurnPart));
  const boxes = obstacles(player, room, solid);
  const path = [];
  for (let part = 0; part < parts; part += 1) {
    player.heading += wishes.turn / parts;
    const sin = Math.sin(player.heading);
    const cos = Math.cos(player.heading);
    move(player, room, boxes, 'x', (sin * wishes.forward + cos * wishes.sideways) * distance / parts);
    move(player, room, boxes, 'y', (sin * wishes.sideways - cos * wishes.forward) * distance / parts);
    path.push({ ...mopSpot(player, room), on: player.clickedOn || wishes.holdMop });
  }
  return path;
}

// Where your middle may not go: each thing in the way, widened by half your body.
// The mop has its own list, so that it reaches through him.
// He can sit down where you stand. He is left out until you are clear of him, or
// he would trap you or jump you to his edge.
function obstacles(player, room, solid) {
  const half = tuning.bodyWidth / 2;
  const boxes = room.machines.map((machine) => grown(machine, half));
  if (solid) {
    const spot = { left: solid.x, top: solid.y, width: 0, depth: 0 };
    const box = grown(spot, tuning.raccoonWidth / 2 + half);
    if (!isInside(player, box)) boxes.push(box);
  }
  return boxes;
}

// One direction at a time, so that pushing at an angle slides along.
function move(player, room, boxes, axis, amount) {
  const half = tuning.bodyWidth / 2;
  const size = axis === 'x' ? room.width : room.depth;
  player[axis] = Math.min(Math.max(player[axis] + amount, half), size - half);
  for (const box of boxes) {
    if (isInside(player, box)) {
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
