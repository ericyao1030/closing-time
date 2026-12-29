import { test } from 'node:test';
import assert from 'node:assert/strict';
import { places, room } from '../src/content/room.js';
import { tuning } from '../src/content/tuning.js';
import { clickLabel, clickTarget } from '../src/game/clicks.js';

// Left of the switch, turned and tilted straight at it, with him on the floor on the way there.
function shiftAtSwitch({ doing = 'sitting', moment = 'lights' } = {}) {
  const { x, y, height } = places.lightSwitch;
  const tilt = Math.atan2(height - tuning.eyeHeight, 2);
  return {
    room, places,
    player: { x: x - 2, y, heading: Math.PI / 2, tilt },
    raccoon: { doing, x: x - 1, y, height: 0, isBlue: false, isTried: false, routes: { room } },
    night: { moment },
  };
}

test('the raccoon comes first', () => {
  assert.equal(clickTarget(shiftAtSwitch()), 'raccoon');
});

test('then the switch, then the mop', () => {
  const shift = shiftAtSwitch({ doing: 'hidden' });
  assert.deepEqual([clickTarget(shift), clickLabel(shift)], ['switch', 'switch']);
  shift.player.heading = -Math.PI / 2;
  assert.deepEqual([clickTarget(shift), clickLabel(shift)], ['mop', null]);
});

test('a leaving raccoon takes the click without a label', () => {
  const shift = shiftAtSwitch({ doing: 'leaving' });
  assert.deepEqual([clickTarget(shift), clickLabel(shift)], ['raccoon', null]);
  shift.raccoon.doing = 'sitting';
  assert.equal(clickLabel(shift), 'raccoon');
});

test('there is no label in the dark', () => {
  for (const moment of ['dark', 'ended']) {
    for (const doing of ['hidden', 'sitting']) {
      assert.equal(clickLabel(shiftAtSwitch({ doing, moment })), null, `${moment}, ${doing}`);
    }
  }
});
