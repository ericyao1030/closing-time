// Decides how he and his cups look just now, so the drawing only has to draw.
import { tuning } from '../content/tuning.js';
import { messLeft } from '../rules/floor.js';
import { headingTo } from '../rules/sight.js';

// How he holds a cup: metres ahead of his middle, and up off the floor.
const carryAhead = 0.3;
const carryHeight = 0.2;

const poses = {
  going: 'going', crossing: 'going', following: 'going', leaving: 'going',
  staring: 'upright', pushing: 'upright', sitting: 'upright', 'looking back': 'upright', silly: 'upright',
  'squeezing out': 'flat', 'squeezing in': 'flat',
  'hopping down': 'going', strolling: 'going', 'hopping up': 'going', perched: 'upright',
};

export function raccoonLook(raccoon, player, floor, eyes = 1) {
  const items = [...carried(raccoon), ...standingCup(raccoon), ...fallenCups(raccoon, floor)];
  return { raccoon: bodyLook(raccoon, player, eyes), items };
}

// He has no pose while he is out of sight under a machine.
function bodyLook(raccoon, player, eyes) {
  const pose = poses[raccoon.doing];
  if (!pose) return null;
  const heading = facing(raccoon, pose, player);
  return { ...standing(raccoon, pose), heading, pose, blue: raccoon.isBlue, eyes };
}

function standing(raccoon, pose) {
  if (pose === 'flat') return { ...underGap(raccoon), height: 0 };
  if (raccoon.doing === 'hopping down') return onTheWayDown(raccoon);
  if (raccoon.doing === 'hopping up') return onTheWayUp(raccoon);
  const { x, y, height } = raccoon;
  return { x, y, height };
}

// The rules keep him on top until he lands, so the fall is worked out here.
function onTheWayDown({ x, y, height, gap, timeLeft }) {
  const left = timeLeft / tuning.squeezeTime;
  return { x: gap.x + (x - gap.x) * left, y: gap.y + (y - gap.y) * left, height: height * left };
}

// The rules leave him on the floor until he is up, so the jump is worked out here.
function onTheWayUp({ place: { x, y, height }, gap, timeLeft }) {
  const up = 1 - timeLeft / tuning.squeezeTime;
  return { x: gap.x + (x - gap.x) * up, y: gap.y + (y - gap.y) * up, height: height * up };
}

// The rules leave him at the gap while he squeezes, so the sliding is worked out here.
function underGap({ doing, gap: { x, y, outX, outY }, timeLeft }) {
  const left = timeLeft / tuning.squeezeTime;
  const deep = tuning.squeezeDepth * (doing === 'squeezing out' ? left : 1 - left);
  return { x: x - outX * deep, y: y - outY * deep };
}

function facing(raccoon, pose, player) {
  if (pose !== 'upright') return raccoon.heading;
  // In a corner the joke is that he has his back to the room.
  const corner = raccoon.doing === 'silly' ? raccoon.place.heading : undefined;
  // Otherwise his head is turned to you, wherever you have got to.
  return corner ?? headingTo(raccoon, player);
}

function carried({ carrying, x, y, heading }) {
  if (!carrying) return [];
  const ahead = { x: x + Math.sin(heading) * carryAhead, y: y - Math.cos(heading) * carryAhead };
  return [{ kind: carrying, ...ahead, height: carryHeight, tip: 0, heading }];
}

function standingCup({ cup, doing, timeLeft }) {
  if (!cup) return [];
  const tip = doing === 'pushing' ? 1 - timeLeft / tuning.pushTime : 0;
  return [{ ...cup, height: 0, tip }];
}

// The rules keep every fallen cup, so the ones whose mess is mopped up are left out.
function fallenCups({ litter }, floor) {
  return litter.filter(({ id }) => messLeft(floor, id) > 0)
    .map(({ kind, x, y, heading }) => ({ kind, x, y, height: 0, tip: 1, heading }));
}
