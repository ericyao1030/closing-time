import { canHoldPointer, createControls, hasMouse } from './browser/controls.js';
import { createFloorSurface, lightFloor, resizeFloorSurface, updateFloorSurface } from './browser/floor-surface.js';
import { createMachines, drawMachines } from './browser/machines.js';
import { loadModels } from './browser/models.js';
import {
  canDraw, createPicture, drawPicture, lightRoom, pictureSize, resizePicture,
} from './browser/picture.js';
import { createRaccoonShape, drawRaccoon } from './browser/raccoon-shape.js';
import { createRoomDetails, drawDetails } from './browser/room-details.js';
import {
  lookSlider, showBroken, showCredits, showNoSound, showScreenWords, showSessionText, showSpeed, volumeSlider,
} from './browser/screen-text.js';
import { brokenSongs, createSound, playSound } from './browser/sound.js';
import { lines } from './content/lines.js';
import { models } from './content/models.js';
import { places, radioSpot, room, things } from './content/room.js';
import { songs } from './content/songs.js';
import { sillyPlaces, tricks } from './content/tricks.js';
import { createFloorPicture, fadeFloorPicture, refillFloorPicture } from './game/floor-picture.js';
import { frameSeconds } from './game/frame.js';
import { createMessPicture, updateMessPicture } from './game/mess-picture.js';
import { raccoonLook } from './game/raccoon-look.js';
import { createMoves, stepMoves } from './game/raccoon-moves.js';
import { credits, screenWords } from './game/screen-words.js';
import {
  broke, clicked, createSession, ended, isRunning, lookedAway, pointerGained, pointerLost,
  pointerRefused, sessionText,
} from './game/session.js';
import { createShift, playShift, songBroke } from './game/shift.js';
import { createSoundPlan, planSound } from './game/sound-plan.js';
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
  // A failed load is not caught here, so that the page's own script shows it.
  loadModels(models).then(startGame);
}

function cannotPlay(message) {
  broke(session);
  showSessionText(sessionText(session));
  showBroken(message);
}

function startGame(meshes) {
  const holder = document.getElementById('game');
  const input = createInput();
  const mode = speedMode(window.location.search);
  const log = createSpeedLog();
  let shift = null; // stays so if something breaks while it is being made
  let sound; // not made before the first click, and null if the browser can't
  let soundPlan = createSoundPlan(Math.random);
  let moves = createMoves();
  let previous = null;
  let nextFrame = null;
  let readoutAt = 0;

  const controls = createControls(holder, {
    key: (event) => session.state === 'playing' && pressKey(input, event),
    keyUp: (code) => releaseKey(input, code),
    move: (right, down) => movePointer(input, right, down),
    click() {
      const use = change(clicked);
      if (use === 'ask') {
        controls.askForPointer();
        // Browsers only allow sound that starts in a click.
        if (sound === undefined) sound = makeSound();
      }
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
  const picture = createPicture(holder, room, () => {
    stop();
    showBroken('Something broke. Reload the page to try again.', 'The browser lost the 3D drawing.');
  });
  const surface = createFloorSurface(room, floorPicture, messPicture, picture.camera);
  const raccoonShape = createRaccoonShape(meshes.raccoon);
  const details = createRoomDetails(radioSpot, places.lightSwitch, things);
  const machines = createMachines(room, meshes);
  picture.scene.add(surface.mesh, raccoonShape.group, details.group, machines.group);

  resize();
  prepareDrawing();
  window.addEventListener('resize', resize);
  showReadout();
  showCredits(credits(songs), credits(models));
  showSessionText(sessionText(session));

  function newShift(lessonsDone) {
    return createShift({
      room, places, routes, lists: { tricks, sillyPlaces }, chance: Math.random, lessonsDone,
      lines, talkChance: Math.random,
    });
  }

  // The night does not need sound, so it goes on without.
  function makeSound() {
    try {
      return createSound(songs);
    } catch (error) {
      console.error('The browser could not make any sound.', error);
      showNoSound();
      return null;
    }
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
      if (wasRunning && !isRunning(session)) {
        window.cancelAnimationFrame(nextFrame);
        // No more frames will come to quieten it.
        if (sound) playSound(sound, null, volumeSlider());
      }
    }
    showSessionText(sessionText(session));
    if (shift) showWords();
    return answer;
  }

  // The 3D scene and the sound are kept, because new ones each night would use up memory.
  function startAgain() {
    shift = newShift(true);
    soundPlan = createSoundPlan(Math.random);
    moves = createMoves(); // or he would slide in from where he sat last night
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
    if (sound) hear(seconds);

    if (session.state === 'playing' && shift.night.moment === 'ended') {
      change(ended);
      controls.letPointerGo();
    }

    // Ask both every time, or a fading floor would hold up the mess.
    const floorChanged = fadeFloorPicture(floorPicture, shift.floor, seconds);
    const messChanged = updateMessPicture(messPicture, shift.floor);
    if (floorChanged || messChanged) updateFloorSurface(surface);
    drawMachines(machines, seconds);
    draw(seconds);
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

  // Once a frame only, or short sounds would play twice.
  function hear(seconds) {
    for (const file of brokenSongs(sound)) songBroke(shift, file);
    playSound(sound, planSound(soundPlan, shift, seconds), volumeSlider());
  }

  // Every picture places him first, even the one before play starts, or he would
  // show up in a corner of the room before he has come out.
  function draw(seconds) {
    const { raccoon, player, floor, night, mop, radio, noticing } = shift;
    const isLit = night.moment !== 'dark' && night.moment !== 'ended';
    lightFloor(surface, isLit);
    lightRoom(picture, isLit);
    const look = raccoonLook(raccoon, player, floor, eyesOpen(night), night);
    drawRaccoon(raccoonShape, stepMoves(moves, look.raccoon, seconds), look.items);
    drawDetails(details, { station: radio.station, crackers: noticing.crackers });
    drawPicture(picture, player, mop);
  }

  // The browser gets each kind of drawing ready the first time it is needed, and may freeze
  // while it does. So he and the dark are drawn once behind the title, not first in play.
  function prepareDrawing() {
    raccoonShape.raccoon.group.visible = true;
    for (const isLit of [true, false]) {
      lightFloor(surface, isLit);
      lightRoom(picture, isLit);
      drawPicture(picture, shift.player, shift.mop);
    }
    draw(0); // hides him again and turns the lights on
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
    draw(0); // no time has passed, so he must not move
  }
}
