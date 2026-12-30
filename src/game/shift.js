// Runs a whole shift: every rule part in order, and what the Night announces
// passed on to the others.
import { things } from '../content/room.js';
import { songs } from '../content/songs.js';
import { tuning } from '../content/tuning.js';
import { words } from '../content/words.js';
import { chatterSaid, createChatter, stepChatter } from '../rules/chatter.js';
import {
  createFloor, grimeLeft, hasSpread, messCount, planSlush, slushInReach, slushLeft, spreadSlush, startSlush,
} from '../rules/floor.js';
import { createLessons, hasLearntMop, stepLessons } from '../rules/lessons.js';
import {
  arrowWants, createNight, hintNow, stepNight, turnOffLights,
} from '../rules/night.js';
import { createNoticing, hasSaid, stepNoticing, toSay } from '../rules/noticing.js';
import { createPlayer } from '../rules/player.js';
import {
  crashDirection, createPointer, patchToPointAt, sideOf, sideOfEyes,
} from '../rules/pointing.js';
import {
  comeOutBlue, createRaccoon, isHidden, isPerched, isSeated, sendHome, strollToPerch,
} from '../rules/raccoon.js';
import {
  bitStarted, breakSong, clickRadio, createRadio, cueBit, isStatic, nextBit, stepRadio, turnOffRadio,
} from '../rules/radio.js';
import { isInView, seesEyes } from '../rules/sight.js';
import {
  clearTalk, createTalk, interrupt, isSaying, say, stepTalk, tune,
} from '../rules/talk.js';
import { clickTarget } from './clicks.js';
import { playFrame, playNight } from './frame.js';

const nothing = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const notice = 'notice '; // then the thing's name, in lines.js

// Talk's chance is its own, or every line said would change what the raccoon does next.
export function createShift({ room, places, routes, lists, chance, lessonsDone, lines = [], talkChance = null }) {
  const shift = {
    room, places,
    player: createPlayer(room),
    floor: createFloor(room),
    raccoon: createRaccoon(routes, lists, chance),
    night: createNight(),
    lessons: createLessons(lessonsDone),
    talk: createTalk(),
    radio: createRadio(songs),
    noticing: createNoticing(things),
    chatter: createChatter(lines, talkChance),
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
  const clicked = asked.click && !isLightsOut(shift.night) ? clickTarget(shift) : null;
  if (clicked === 'switch') useSwitch(shift);
  if (clicked === 'radio') useRadio(shift);
  // A click used up here never reaches the mop.
  const isUsed = clicked === 'switch' || clicked === 'radio';
  const wishes = allowed(shift.night, isUsed ? { ...asked, click: false } : asked);
  const before = { ...shift.player };
  shift.mop = playNight(shift, seconds, wishes);
  spreadSlush(shift.floor, seconds);
  stepLessons(shift.lessons, lessonFacts(shift, before), seconds);
  if (stepRadio(shift.radio, seconds)) tune(shift.talk, words.radio.static);
  stepNoticing(shift.noticing, { player: shift.player, machines: shift.room.machines, moment: shift.night.moment }, seconds);
  chat(shift, seconds);
  const facts = factsNow(shift);
  for (const news of stepNight(shift.night, facts, seconds)) act[news](shift);
  point(shift, facts);
}

// In the dark there is nothing to offer: the radio is off, and he has nothing to remark on.
function chat(shift, seconds) {
  const { talk, chatter, radio, noticing } = shift;
  const offers = { ...stepChatter(chatter, chatterFacts(shift), seconds), bit: nextBit(radio, chatter.book) };
  for (const line of stepTalk(talk, offers, seconds)) {
    chatterSaid(chatter, line);
    if (line === offers.bit) bitStarted(radio, line);
    if (line.when.startsWith(notice)) hasSaid(noticing, line.when.slice(notice.length));
  }
}

function chatterFacts({ night, player, raccoon, radio, noticing, talk }) {
  return {
    moment: night.moment, player, raccoon,
    station: radio.station, onFor: radio.onFor,
    noticed: toSay(noticing), janitorQuietFor: talk.janitorQuietFor,
  };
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

function useSwitch({ night, player, talk, radio }) {
  const { tooEarly } = words.captions;
  if (turnOffLights(night)) {
    player.clickedOn = false;
    clearTalk(talk);
    turnOffRadio(radio);
  } else if (!isSaying(talk, tooEarly)) say(talk, tooEarly);
}

function useRadio({ radio, talk }) {
  clickRadio(radio);
  tune(talk, tuningCaption(radio));
}

// Off has no caption.
function tuningCaption(radio) {
  if (isStatic(radio)) return words.radio.static;
  return words.radio.tuning[radio.station] ?? null;
}

// The browser finds out that a song will not load, and only the rules know what that means.
export function songBroke({ radio }, file) {
  breakSong(radio, file);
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
  'all clean'({ raccoon, player, talk }) {
    sendHome(raccoon, player);
    say(talk, words.captions.done);
  },
  crash({ room, places, floor, raccoon, player, talk, radio }) {
    startSlush(floor);
    comeOutBlue(raccoon, places.slushFoot, places.slushSeat);
    interrupt(talk, words.crash[crashDirection(player, places.slushFoot, room.machines)]);
    cueBit(radio, 'host after crash');
  },
  'he is blue'({ talk }) {
    say(talk, words.captions.blue);
  },
  'only his patch'({ raccoon, places }) {
    strollToPerch(raccoon, places.perch);
  },
  lights({ floor, talk, radio }) {
    say(talk, messCount(floor) > 0 ? words.captions.lightsOffMessy : words.captions.lightsOff);
    cueBit(radio, 'host lights');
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

function factsNow({ room, places, player, floor, raccoon, lessons, talk, mop }) {
  return {
    mopOn: mop.on, hasLearntMop: hasLearntMop(lessons),
    grimeLeft: grimeLeft(floor), grimeWiped: floor.grimeWiped,
    slushLeft: slushLeft(floor), slushInReach: slushInReach(floor),
    slushWiped: floor.slushWiped, hasSpread: hasSpread(floor),
    captionOver: !isSaying(talk, words.captions.done),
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
