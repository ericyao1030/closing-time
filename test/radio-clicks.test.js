// Turning the radio on and changing stations by clicking it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, radioSpot, room } from '../src/content/room.js';
import { sillyPlaces, tricks } from '../src/content/tricks.js';
import { tuning } from '../src/content/tuning.js';
import { words } from '../src/content/words.js';
import { clickLabel, clickTarget } from '../src/game/clicks.js';
import { createShift, playShift } from '../src/game/shift.js';
import { startVisit } from '../src/rules/raccoon.js';
import { createRoutes } from '../src/rules/routes.js';
import { headingTo } from '../src/rules/sight.js';
import { captionNow } from '../src/rules/talk.js';
import { always } from './raccoon-help.js';

const routes = createRoutes(room);
const lists = { tricks, sillyPlaces };
const [, , sit] = tricks;
const step = 1 / 32;
const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const click = { ...still, click: true };

// Standing here and looking straight at the radio.
function aimedFrom(x, y) {
  const level = Math.hypot(radioSpot.x - x, radioSpot.y - y);
  return {
    x, y,
    heading: headingTo({ x, y }, radioSpot),
    tilt: Math.atan2(radioSpot.height - tuning.eyeHeight, level),
  };
}

// In the middle aisle of the front, to the right of its machine.
const atRadio = aimedFrom(6.4, radioSpot.y);

function newShift(pose = atRadio) {
  const shift = createShift({ room, places, routes, lists, chance: always(0.4), lessonsDone: true });
  Object.assign(shift.player, pose);
  return shift;
}

test('four clicks go round the stations', () => {
  const shift = newShift();
  const { tuning: captions } = words.radio;
  const clicks = [
    ['radioOn', 1, captions[1]],
    ['radioNext', 2, captions[2]],
    ['radioNext', 3, captions[3]],
    ['radioOff', 0, null],
  ];
  for (const [label, station, caption] of clicks) {
    assert.deepEqual([clickTarget(shift), clickLabel(shift)], ['radio', label]);
    playShift(shift, step, click);
    assert.deepEqual([shift.radio.station, captionNow(shift.talk)], [station, caption]);
  }
});

test('the raccoon wins the click over the radio', () => {
  const shift = newShift({ x: 1, y: 4.8 });
  const { raccoon, player } = shift;
  startVisit(raccoon, { trick: sit, place: { x: 5.7, y: radioSpot.y } }, shift);
  for (let i = 0; raccoon.doing !== 'sitting'; i += 1) {
    assert.ok(i < 60 / step, `still ${raccoon.doing} after a minute`);
    playShift(shift, step, still);
  }
  Object.assign(player, atRadio);
  // Between you and the radio, wherever following the mop left him.
  Object.assign(raccoon, { x: 5.7, y: radioSpot.y });
  assert.equal(clickTarget(shift), 'raccoon');
  playShift(shift, step, click);
  assert.deepEqual([raccoon.shoos, shift.radio.station], [1, 0]);
});

test('the radio is out of reach through its machine', () => {
  const behind = aimedFrom(4, 5.2);
  assert.equal(clickTarget(newShift(behind)), 'mop');
  // Off at a slant, where nothing stands in between.
  const away = (distance) => aimedFrom(radioSpot.x + distance * Math.SQRT1_2, radioSpot.y - distance * Math.SQRT1_2);
  assert.equal(clickTarget(newShift(away(2.6))), 'mop');
  assert.equal(clickTarget(newShift(away(2.4))), 'radio');
});

test('the mop never notices', () => {
  for (const on of [true, false]) {
    for (const holdMop of [true, false]) {
      const shift = newShift({ ...atRadio, clickedOn: on });
      playShift(shift, step, { ...click, holdMop });
      assert.equal(shift.radio.station, 1);
      assert.deepEqual([shift.player.clickedOn, shift.mop.on], [on, on || holdMop], `click ${on}, space ${holdMop}`);
    }
  }
});

test('the space bar never uses the radio', () => {
  const shift = newShift();
  // Looked at after every frame, as four wrong clicks would end where they began.
  for (let i = 0; i < 32; i += 1) {
    playShift(shift, step, { ...still, holdMop: true });
    assert.deepEqual([shift.radio.station, captionNow(shift.talk)], [0, null]);
  }
});
