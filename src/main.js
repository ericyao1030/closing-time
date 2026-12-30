import { canHoldPointer, createControls, hasMouse } from './browser/controls.js';
import { createFloorSurface, lightFloor, resizeFloorSurface, updateFloorSurface } from './browser/floor-surface.js';
import {
  canDraw, createPicture, drawPicture, lightRoom, pictureSize, resizePicture,
} from './browser/picture.js';
import { createRaccoonShape, drawRaccoon, lightRaccoon } from './browser/raccoon-shape.js';
import {
  lookSlider, showBroken, showScreenWords, showSessionText, showSpeed,
} from './browser/screen-text.js';
import { places, room } from './content/room.js';
import { sillyPlaces, tricks } from './content/tricks.js';
import { createFloorPicture, fadeFloorPicture, refillFloorPicture } from './game/floor-picture.js';
import { frameSeconds } from './game/frame.js';
import { createMessPicture, updateMessPicture } from './game/mess-picture.js';
import { raccoonLook } from './game/raccoon-look.js';
import { screenWords } from './game/screen-words.js';
import {
  broke, clicked, createSession, ended, isRunning, lookedAway, pointerGained, pointerLost,
  pointerRefused, sessionText,
} from './game/session.js';
import { createShift, playShift } from './game/shift.js';
import {
  countFrame, createSpeedLog, dotsPerPixel, speedMode, speedText, startCounting,
} from './game/speed.js';
import {
  clickMop, createInput, forgetInput, movePointer, pressKey, releaseKey, takeWishes,
} from './game/wishes.js';
import { eyesOpen } from './rules/night.js';
import { createRoutes } from './rules/routes.js';

const readoutGap = 500; // milliseconds; writing it every frame would slow the game

const session = createSession();

if (!hasMouse()) {
  cannotPlay('The arcade needs a keyboard and a trackpad or mouse. Come back on a laptop.');
} else if (!canDraw()) {
  cannotPlay("This browser can't draw the arcade. Try an up-to-date Chrome, Edge, Safari or Firefox.");
} else if (!canHoldPointer()) {
  cannotPlay("This browser can't hold the pointer, which the game needs. Try an up-to-date Chrome, Edge, Safari or Firefox on a laptop or desktop.");
} else {
  startGame();
}

function cannotPlay(message) {
  broke(session);
  showSessionText(sessionText(session));
  showBroken(message);
}

function startGame() {
  const holder = document.getElementById('game');
  const input = createInput();
  const mode = speedMode(window.location.search);
  const log = createSpeedLog();
  let shift = null; // stays so if something breaks while it is being made
  let previous = null;
  let nextFrame = null;
  let readoutAt = 0;

  const controls = createControls(holder, {
    key: (event) => session.state === 'playing' && pressKey(input, event),
    keyUp: (code) => releaseKey(input, code),
    move: (right, down) => movePointer(input, right, down),
    click() {
      const use = change(clicked);
      if (use === 'ask') controls.askForPointer();
      if (use === 'mop') clickMop(input);
    },
    gained() {
      if (!change(pointerGained)) controls.letPointerGo();
    },
    lost: () => change(pointerLost),
    refused: () => change(pointerRefused),
    away() {
      change(lookedAway);
      controls.letPointerGo();
    },
  });

  // Listen before building anything, so that a failure while building counts too.
  // The page's own script shows the message. Like that script, pass true to hear
  // about files that fail to load.
  window.addEventListener('error', stop, true);
  window.addEventListener('unhandledrejection', stop);

  const routes = createRoutes(room);
  shift = newShift(false);
  const floorPicture = createFloorPicture(shift.floor);
  const messPicture = createMessPicture(shift.floor);
  const picture = createPicture(holder, room, places, () => {
    stop();
    showBroken('Something broke. Reload the page to try again.', 'The browser lost the 3D drawing.');
  });
  const surface = createFloorSurface(room, floorPicture, messPicture, picture.camera);
  const raccoonShape = createRaccoonShape();
  picture.scene.add(surface.mesh, raccoonShape.group);

  resize();
  window.addEventListener('resize', resize);
  showReadout();
  showSessionText(sessionText(session));

  function newShift(lessonsDone) {
    return createShift({
      room, places, routes, lists: { tricks, sillyPlaces }, chance: Math.random, lessonsDone,
    });
  }

  // Every session change goes through here, so that play starts and stops in one
  // place and there is never more than one frame waiting.
  function change(rule) {
    const before = session.state;
    const wasRunning = isRunning(session);
    const answer = rule(session);
    if (session.state !== before) {
      forgetInput(input);
      previous = null;
      if (before === 'ended' && session.state === 'playing') startAgain();
      if (session.state === 'playing') startCounting(log);
      if (before === 'playing') showReadout();
      // Frames never stop at the ending, so a new night must not start a second run of them.
      if (!wasRunning && isRunning(session)) nextFrame = requestAnimationFrame(frame);
      if (wasRunning && !isRunning(session)) window.cancelAnimationFrame(nextFrame);
    }
    showSessionText(sessionText(session));
    if (shift) showWords();
    return answer;
  }

  // The 3D scene is kept, because a second one each night would use up memory.
  function startAgain() {
    shift = newShift(true);
    refillFloorPicture(floorPicture, shift.floor);
    updateMessPicture(messPicture, shift.floor);
    updateFloorSurface(surface);
  }

  function stop() {
    // First, in case what broke breaks again while showing the change.
    controls.letPointerGo();
    change(broke);
  }

  function frame(now) {
    const seconds = frameSeconds(previous, now);
    previous = now;
    const wishes = takeWishes(input, lookSlider());

    const rulesStart = performance.now();
    playShift(shift, seconds, wishes);
    const rulesTime = performance.now() - rulesStart;

    if (session.state === 'playing' && shift.night.moment === 'ended') {
      change(ended);
      controls.letPointerGo();
    }

    // Ask both every time, or a fading floor would hold up the mess.
    const floorChanged = fadeFloorPicture(floorPicture, shift.floor, seconds);
    const messChanged = updateMessPicture(messPicture, shift.floor);
    if (floorChanged || messChanged) updateFloorSurface(surface);
    draw();
    showWords();

    if (mode !== 'off' && session.state === 'playing') {
      countFrame(log, now, rulesTime);
      if (now - readoutAt >= readoutGap) {
        readoutAt = now;
        showReadout();
      }
    }
    // Asked for last, so that an error above also ends the loop.
    nextFrame = requestAnimationFrame(frame);
  }

  // Every picture places him first, even the one before play starts, or he would
  // show up in a corner of the room before he has come out.
  function draw() {
    const { raccoon, player, floor, night, mop } = shift;
    const isLit = night.moment !== 'dark' && night.moment !== 'ended';
    lightFloor(surface, isLit);
    lightRaccoon(raccoonShape, isLit);
    lightRoom(picture, isLit);
    drawRaccoon(raccoonShape, raccoonLook(raccoon, player, floor, eyesOpen(night)));
    drawPicture(picture, player, mop);
  }

  function showWords() {
    showScreenWords(screenWords(shift), session.state === 'playing');
  }

  function showReadout() {
    if (mode !== 'off') showSpeed(speedText(log, pictureSize(picture)));
  }

  function resize() {
    resizePicture(
      picture, window.innerWidth, window.innerHeight, dotsPerPixel(window.devicePixelRatio, mode),
    );
    const { width, height } = pictureSize(picture);
    resizeFloorSurface(surface, width, height);
    draw();
  }
}
