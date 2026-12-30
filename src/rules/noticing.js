// What you have walked up to and looked at, for him to comment on.
import { tuning } from '../content/tuning.js';
import { isLookingAt, isOutOfSight } from './sight.js';

// In any other moment a comment would spoil the story.
const noticingMoments = ['mopping', 'slush', 'last patch', 'lights'];

export function createNoticing(things) {
  return {
    things, waiting: [], said: new Set(), looking: null, lookedFor: 0,
    crackers: tuning.crackers, unseenFor: 0,
  };
}

export function stepNoticing(noticing, { player, machines, moment }, seconds) {
  // Before the story's check: a cracker can go whatever the moment.
  takeCracker(noticing, player, machines, seconds);
  if (!noticingMoments.includes(moment)) {
    forgetAll(noticing);
    return;
  }
  forgetFarOnes(noticing, player);
  look(noticing, player, machines, seconds);
}

export function toSay(noticing) {
  return [...noticing.waiting];
}

export function hasSaid(noticing, name) {
  noticing.said.add(name);
  noticing.waiting = noticing.waiting.filter((each) => each !== name);
}

// One goes once, after he has spoken of them and while you are not watching.
function takeCracker(noticing, player, machines, seconds) {
  if (!noticing.said.has('dish') || noticing.crackers < tuning.crackers) return;
  const unseen = isOutOfSight(player, find(noticing, 'dish'), machines);
  noticing.unseenFor = unseen ? noticing.unseenFor + seconds : 0;
  if (noticing.unseenFor >= tuning.crackerGoesAfter) noticing.crackers -= 1;
}

function forgetAll(noticing) {
  noticing.waiting = [];
  noticing.looking = null;
}

// Too far off by the time there is a gap to say it, so it can be noticed again later.
function forgetFarOnes(noticing, player) {
  noticing.waiting = noticing.waiting.filter((name) => {
    const { x, y } = find(noticing, name);
    return Math.hypot(x - player.x, y - player.y) <= tuning.noticeForget;
  });
}

function find(noticing, name) {
  return noticing.things.find((thing) => thing.name === name);
}

// The half second is in one go on one thing, so anything else starts it again.
function look(noticing, player, machines, seconds) {
  const thing = noticing.things.find((each) =>
    !noticing.said.has(each.name) && !noticing.waiting.includes(each.name)
    && isLookingAt(player, each, machines, tuning.noticeReach, tuning.noticeAngle));
  if (thing?.name !== noticing.looking) noticing.lookedFor = 0;
  noticing.looking = thing?.name;
  if (!thing) return;
  noticing.lookedFor += seconds;
  if (noticing.lookedFor >= tuning.noticeTime) noticing.waiting.push(thing.name);
}
