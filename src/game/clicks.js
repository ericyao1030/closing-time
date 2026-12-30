// Who gets a click, and the label that says so, decided together so they always agree.
import { radioSpot } from '../content/room.js';
import { canShoo, wouldShoo } from '../rules/raccoon.js';
import { isLookingAtSwitch } from '../rules/sight.js';

// By the station that is on: the label says what the click will do.
const radioLabels = ['radioOn', 'radioNext', 'radioNext', 'radioOff'];

export function clickTarget({ player, raccoon, room, places }) {
  if (canShoo(raccoon, player)) return 'raccoon';
  if (isLookingAtSwitch(player, places.lightSwitch, room.machines)) return 'switch';
  // The radio is aimed at and reached just as the switch is.
  return isLookingAtSwitch(player, radioSpot, room.machines) ? 'radio' : 'mop';
}

export function clickLabel(shift) {
  if (['dark', 'ended'].includes(shift.night.moment)) return null;
  const target = clickTarget(shift);
  // He still takes the click while leaving, but it only hurries him, so there is nothing to say.
  if (target === 'raccoon' && !wouldShoo(shift.raccoon, shift.player)) return null;
  if (target === 'radio') return radioLabels[shift.radio.station];
  return target === 'mop' ? null : target;
}
