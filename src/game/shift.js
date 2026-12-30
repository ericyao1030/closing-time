// Runs a whole shift: every rule part in order, and what the Night announces
// passed on to the others.
import { tuning } from '../content/tuning.js';
import { words } from '../content/words.js';
import {
  clearCaptions, createCaptions, interrupt, isSaying, say, stepCaptions,
} from '../rules/captions.js';
import {
  createFloor, grimeLeft, hasSpread, messCount, planSlush, slushInReach, slushLeft, spreadSlush, startSlush,
} from '../rules/floor.js';
import { createLessons, hasLearntMop, stepLessons } from '../rules/lessons.js';
import {
  arrowWants, createNight, hintNow, stepNight, turnOffLights,
} from '../rules/night.js';
import { createPlayer } from '../rules/player.js';
import {
  crashDirection, createPointer, patchToPointAt, sideOf, sideOfEyes,
} from '../rules/pointing.js';
import {
  comeOutBlue, createRaccoon, isHidden, isPerched, isSeated, sendHome, strollToPerch,
} from '../rules/raccoon.js';
import { isInView, seesEyes } from '../rules/sight.js';
import { clickTarget } from './clicks.js';
import { playFrame, playNight } from './frame.js';

const nothing = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };

export function createShift({ room, places, routes, lists, chance, lessonsDone }) {
  const shift = {
    room, places,
    player: createPlayer(room),
    floor: createFloor(room),
    raccoon: createRaccoon(routes, lists, chance),
    night: createNight(),
    lessons: createLessons(lessonsDone),
    captions: createCaptions(),
    pointer: createPointer(),
    hint: null, hintAhead: false, arrow: null,
  };
  planSlush(shift.floor, places.slushFoot);
  // A step that takes no time and wishes for nothing says where the mop starts.
  shift.mop = playFrame(shift, 0, nothing);
  return shift;
}

// Plays one frame of the whole night.
export function playShift(shift, seconds, asked) {
  // Judged on the picture you clicked on, before anything moves.
  const isForSwitch = asked.click && !isLightsOut(shift.night) && clickTarget(shift) === 'switch';
  if (isForSwitch) useSwitch(shift);
  const wishes = allowed(shift.night, isForSwitch ? { ...asked, click: false } : asked);
  const before = { ...shift.player };
  shift.mop = playNight(shift, seconds, wishes);
  spreadSlush(shift.floor, seconds);
  stepLessons(shift.lessons, lessonFacts(shift, before), seconds);
  stepCaptions(shift.captions, seconds);
  const facts = factsNow(shift);
  for (const news of stepNight(shift.night, facts, seconds)) act[news](shift);
  point(shift, facts);
}

// Sets the hint and the arrow, which can be about different things: the crash
// takes the arrow while the hint is still about the Slush.
function point(shift, facts) {
  const hint = hintNow(shift.night, facts);
  const target = hintTarget(hint, facts);
  shift.hint = hint;
  shift.hintAhead = target !== null && sideNow(shift, target) === null;
  shift.arrow = sideNow(shift, arrowWants(shift.night, facts));
}

function hintTarget(hint, { slushInReach: inReach }) {
  if (hint === 'switch') return 'switch';
  if (hint === 'grime') return 'patch';
  // Looking for a patch reads the whole floor, so never ask when there is none.
  return hint === 'slush' && inReach > 0 ? 'patch' : null;
}

// Null when there is nothing to point at, or when it is in view already.
function sideNow(shift, target) {
  const { room, places, player } = shift;
  if (target === null) return null;
  if (target === 'eyes') return sideOfEyes(player, eyesAt(places.perch));
  return sideOf(player, spotOf(shift, target), room.machines);
}

function spotOf({ places, pointer, floor, player, night }, target) {
  if (target === 'switch') return places.lightSwitch;
  if (target === 'crash') return places.slushFoot;
  return patchToPointAt(pointer, floor, player, night.moment === 'mopping' ? 'grime' : 'slush');
}

function useSwitch({ night, player, captions }) {
  const { tooEarly } = words.captions;
  if (turnOffLights(night)) {
    player.clickedOn = false;
    clearCaptions(captions);
  } else if (!isSaying(captions, tooEarly)) say(captions, tooEarly);
}

function isLightsOut({ moment }) {
  return moment === 'dark' || moment === 'ended';
}

// In the dark there is nothing to do but look round for him, and then the night is over.
function allowed(night, wishes) {
  if (night.moment === 'ended') return nothing;
  return isLightsOut(night) ? { ...nothing, turn: wishes.turn, tilt: wishes.tilt } : wishes;
}

// What happens when the Night announces something.
const act = {
  'all clean'({ raccoon, player, captions }) {
    sendHome(raccoon, player);
    say(captions, words.captions.done);
  },
  crash({ room, places, floor, raccoon, player, captions }) {
    startSlush(floor);
    comeOutBlue(raccoon, places.slushFoot, places.slushSeat);
    interrupt(captions, words.crash[crashDirection(player, places.slushFoot, room.machines)]);
  },
  'he is blue'({ captions }) {
    say(captions, words.captions.blue);
  },
  'only his patch'({ raccoon, places }) {
    strollToPerch(raccoon, places.perch);
  },
  lights({ floor, captions }) {
    say(captions, messCount(floor) > 0 ? words.captions.lightsOffMessy : words.captions.lightsOff);
  },
  // Nothing in the arcade changes. Whoever draws the ending asks the Night.
  ended() {},
};

// Judged by where you got to, as pushing at a wall is not walking.
function lessonFacts({ player, floor, mop }, before) {
  return {
    turned: Math.abs(player.heading - before.heading),
    walked: Math.hypot(player.x - before.x, player.y - before.y),
    mopOn: mop.on, byClick: player.clickedOn,
    leftStain: floor.leftStain, scrubbedStain: floor.scrubbedStain,
  };
}

// Where his eyes are once he sits on the cabinet.
function eyesAt({ x, y, height }) {
  return { x, y, height: height + tuning.raccoonEyeHeight };
}

function factsNow({ room, places, player, floor, raccoon, lessons, captions, mop }) {
  return {
    mopOn: mop.on, hasLearntMop: hasLearntMop(lessons),
    grimeLeft: grimeLeft(floor), grimeWiped: floor.grimeWiped,
    slushLeft: slushLeft(floor), slushInReach: slushInReach(floor),
    slushWiped: floor.slushWiped, hasSpread: hasSpread(floor),
    captionOver: !isSaying(captions, words.captions.done),
    isHidden: isHidden(raccoon), isSeated: isSeated(raccoon), isPerched: isPerched(raccoon),
    seesHim: isInView(player, raccoon, room.machines),
    seesCrash: isInView(player, places.slushFoot, room.machines),
    seesEyes: seesEyes(player, eyesAt(places.perch)),
    toSwitch: Math.hypot(places.lightSwitch.x - player.x, places.lightSwitch.y - player.y),
  };
}

export function report({ floor, raccoon }) {
  // It never works. That is the joke.
  return { made: floor.messesMade, cleaned: floor.messesCleaned, shooed: raccoon.shoos, worked: 0 };
}
