// Who gets a click, and the label that says so, decided together so they always agree.
import { canShoo, wouldShoo } from '../rules/raccoon.js';
import { isLookingAtSwitch } from '../rules/sight.js';

export function clickTarget({ player, raccoon, room, places }) {
  if (canShoo(raccoon, player)) return 'raccoon';
  return isLookingAtSwitch(player, places.lightSwitch, room.machines) ? 'switch' : 'mop';
}

export function clickLabel(shift) {
  if (['dark', 'ended'].includes(shift.night.moment)) return null;
  const target = clickTarget(shift);
  // He still takes the click while leaving, but it only hurries him, so there is nothing to say.
  if (target === 'raccoon' && !wouldShoo(shift.raccoon, shift.player)) return null;
  return target === 'mop' ? null : target;
}
