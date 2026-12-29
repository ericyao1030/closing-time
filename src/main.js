import { createControls, canHoldPointer } from './browser/controls.js';
import { createFloorSurface, resizeFloorSurface, updateFloorSurface } from './browser/floor-surface.js';
import { canDraw, createPicture, drawPicture, pictureSize, resizePicture } from './browser/picture.js';
import { lookSlider, showBroken, showSessionText, showSpeed } from './browser/screen-text.js';
import { room } from './content/room.js';
import { createFloorPicture, fadeFloorPicture } from './game/floor-picture.js';
import { frameSeconds, playFrame } from './game/frame.js';
import { createMessPicture, updateMessPicture } from './game/mess-picture.js';
import {
  broke, clicked, createSession, lookedAway, pointerGained, pointerLost, pointerRefused, sessionText,
} from './game/session.js';
import {
  countFrame, createSpeedLog, dotsPerPixel, speedMode, speedText, startCounting,
} from './game/speed.js';
import {
  clickMop, createInput, forgetInput, movePointer, pressKey, releaseKey, takeWishes,
} from './game/wishes.js';
import { createFloor } from './rules/floor.js';
import { createPlayer } from './rules/player.js';

const readoutGap = 500; // milliseconds; writing it every frame would slow the game

const session = createSession();

if (!canDraw()) {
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

  const player = createPlayer(room);
  const floor = createFloor(room);
  const floorPicture = createFloorPicture(floor);
  const messPicture = createMessPicture(floor);
  const picture = createPicture(holder, room, () => {
    stop();
    showBroken('Something broke. Reload the page to try again.', 'The browser lost the 3D drawing.');
  });
  const surface = createFloorSurface(room, floorPicture, messPicture, picture.camera);
  picture.scene.add(surface.mesh);

  // A step that takes no time and wishes for nothing says where the mop starts.
  let mop = playFrame({ player, floor, room }, 0, takeWishes(input, lookSlider()));

  resize();
  window.addEventListener('resize', resize);
  showReadout();
  showSessionText(sessionText(session));

  // Every session change goes through here, so that play starts and stops in one
  // place and there is never more than one frame waiting.
  function change(rule) {
    const wasPlaying = session.state === 'playing';
    const answer = rule(session);
    const playing = session.state === 'playing';
    if (playing !== wasPlaying) {
      forgetInput(input);
      previous = null;
      if (playing) startPlay();
      else stopPlay();
    }
    showSessionText(sessionText(session));
    return answer;
  }

  function startPlay() {
    startCounting(log);
    nextFrame = requestAnimationFrame(frame);
  }

  function stopPlay() {
    window.cancelAnimationFrame(nextFrame);
    showReadout();
  }

  function stop() {
    change(broke);
    controls.letPointerGo();
  }

  function frame(now) {
    const seconds = frameSeconds(previous, now);
    previous = now;
    const wishes = takeWishes(input, lookSlider());

    const rulesStart = performance.now();
    mop = playFrame({ player, floor, room }, seconds, wishes);
    const rulesTime = performance.now() - rulesStart;

    // Ask both every time, or a fading floor would hold up the mess.
    const floorChanged = fadeFloorPicture(floorPicture, floor, seconds);
    const messChanged = updateMessPicture(messPicture, floor);
    if (floorChanged || messChanged) updateFloorSurface(surface);
    drawPicture(picture, player, mop);

    if (mode !== 'off') {
      countFrame(log, now, rulesTime);
      if (now - readoutAt >= readoutGap) {
        readoutAt = now;
        showReadout();
      }
    }
    // Asked for last, so that an error above also ends the loop.
    nextFrame = requestAnimationFrame(frame);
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
    drawPicture(picture, player, mop);
  }
}
