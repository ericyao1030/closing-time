// A pretend player who picks a station before starting work. The radio is within reach
// of where the night begins, so there is no walking to it.
import { radioSpot } from '../src/content/room.js';
import { clickTarget } from '../src/game/clicks.js';
import { liftTowards, turnTowards } from '../src/rules/sight.js';
import { createNightPlayer } from './night-player.js';

const still = { forward: 0, sideways: 0, turn: 0, tilt: 0, click: false, holdMop: false };
const quickestTurn = 0.1; // radians a frame, no faster than a hand would turn
const betweenClicks = 0.5; // seconds
const longestTuning = 10; // seconds

const limited = (angle) => Math.max(-quickestTurn, Math.min(quickestTurn, angle));
const isThere = ({ turn, tilt }) => Math.abs(turn) + Math.abs(tilt) < 0.01;

// Gives this player's wishes for each frame, asked for one frame at a time.
export function createRadioPlayer(kind, clicks, shift, routes, chance) {
  const { player, radio } = shift;
  const { heading, tilt } = player;
  const work = createNightPlayer(kind, shift, routes, chance);
  let clicksLeft = clicks;
  let nextClickAt = 0;
  let isWorking = false;

  const lookAtRadio = (time) => {
    const look = { turn: limited(turnTowards(player, radioSpot)), tilt: limited(liftTowards(player, radioSpot)) };
    const click = isThere(look) && time >= nextClickAt && clickTarget(shift) === 'radio';
    if (click) {
      clicksLeft -= 1;
      nextClickAt = time + betweenClicks;
    }
    return { ...still, ...look, click };
  };

  return (time) => {
    if (isWorking) return work(time);
    if (time > longestTuning) throw new Error(`The radio is on ${radio.station}, not ${clicks}`);
    if (clicksLeft > 0) return lookAtRadio(time);
    const back = { turn: limited(heading - player.heading), tilt: limited(tilt - player.tilt) };
    if (!isThere(back)) return { ...still, ...back };
    if (radio.station !== clicks) throw new Error(`The radio is on ${radio.station}, not ${clicks}`);
    isWorking = true;
    return work(time);
  };
}
