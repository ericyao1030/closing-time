// What should be heard now: how loud, from which side, and which short sounds
// just happened. The browser only plays what this says.
import { radioSpot } from '../content/room.js';
import { tuning } from '../content/tuning.js';
import { isStatic, songNow } from '../rules/radio.js';
import { turnTowards } from '../rules/sight.js';
import { speechNow } from '../rules/talk.js';

const hair = 1e-9; // adding up many small steps is never quite exact
// Only walking makes pats, so that turning up somewhere else at once makes none.
const moving = ['going', 'crossing', 'following', 'leaving', 'strolling'];

export function createSoundPlan(chance) {
  return {
    chance, bleepIn: bleepWait(chance), mop: null, swings: [],
    radio: { song: null, static: null }, // as last played with the lights on
    last: { moment: 'mopping', station: 0, litter: 0, doing: 'waiting' },
  };
}

export function planSound(plan, shift, seconds) {
  const { night, radio, raccoon } = shift;
  const shorts = happened(plan.last, shift);
  Object.assign(plan.last, {
    moment: night.moment, station: radio.station, litter: raccoon.litter.length, doing: raccoon.doing,
  });
  if (isLightsOut(night)) return dying(plan.radio, night, shorts);
  bleep(plan, seconds, shorts);
  const speech = speechOf(shift);
  plan.radio = { song: songOf(shift, speech), static: staticOf(shift, speech) };
  return {
    hum: tuning.loudness.hum, swish: swishOf(plan, shift.mop, seconds), ...plan.radio, speech, shorts,
  };
}

// Then silence, so that his eyes have the room to themselves.
function dying(radio, { moment, darkFor }, shorts) {
  const left = moment === 'dark' ? Math.max(0, 1 - darkFor / tuning.lightsOutFade) : 0;
  const fade = (sound) => (sound && left > 0 ? { ...sound, volume: sound.volume * left } : null);
  const { song } = radio;
  return {
    hum: tuning.loudness.hum * left,
    swish: 0,
    song: fade(song && { ...song, at: song.at + darkFor }),
    static: fade(radio.static),
    speech: null,
    shorts,
  };
}

function bleepWait(chance) {
  const { shortestBleepWait, longestBleepWait } = tuning;
  return shortestBleepWait + (longestBleepWait - shortestBleepWait) * chance();
}

function bleep(plan, seconds, shorts) {
  plan.bleepIn -= seconds;
  if (plan.bleepIn > hair) return;
  // What is left over comes off the next wait, so a slow frame loses no time.
  plan.bleepIn += bleepWait(plan.chance);
  shorts.push({ name: 'bleep', volume: tuning.loudness.bleep, side: 0 });
}

// Sine, so that something behind you is in the middle, like something ahead.
function heardFrom(player, spot, loudness) {
  const away = Math.hypot(spot.x - player.x, spot.y - player.y);
  const share = tuning.soundNear / Math.max(away, tuning.soundNear);
  return { volume: loudness * share, side: Math.sin(turnTowards(player, spot)) };
}

// You can enjoy the radio from anywhere, so distance only turns it down so far.
function fromRadio(player, loudness) {
  const { volume, side } = heardFrom(player, radioSpot, loudness);
  return { volume: Math.max(volume, loudness * tuning.radioQuietest), side };
}

function songOf({ radio, player }, speech) {
  const song = songNow(radio);
  const share = speech ? tuning.songsWhileSpeaking : 1;
  return song && { ...song, ...fromRadio(player, tuning.loudness.song * share) };
}

// Station 3 crackles between bits, so that you can hear the radio is on.
function staticOf({ radio, player }, speech) {
  const { loudness } = tuning;
  if (isStatic(radio)) return fromRadio(player, loudness.static);
  return radio.station === 3 && speech?.who !== 'host' ? fromRadio(player, loudness.crackle) : null;
}

function speechOf({ talk, player }) {
  const speech = speechNow(talk);
  if (!speech) return null;
  if (speech.who === 'host') return { ...speech, ...fromRadio(player, tuning.loudness.host) };
  return { ...speech, volume: tuning.loudness.janitor, side: 0 };
}

// The sounds of something happening, read by comparing with the frame before.
function happened(last, { night, player, places, radio, raccoon }) {
  const { loudness } = tuning;
  if (isLightsOut(night)) {
    const isClunk = night.moment === 'dark' && last.moment !== 'dark';
    return isClunk ? [{ name: 'clunk', volume: loudness.clunk, side: 0 }] : [];
  }
  const shorts = [];
  const add = (name, spot) => shorts.push({ name, ...heardFrom(player, spot, loudness[name]) });
  if (night.moment === 'crash' && last.moment !== 'crash') add('crash', places.slushFoot);
  if (radio.station !== last.station) shorts.push({ name: 'dial', ...fromRadio(player, loudness.dial) });
  if (raccoon.litter.length > last.litter) add('cup', raccoon.litter.at(-1));
  if (raccoon.doing === 'squeezing in' && last.doing !== 'squeezing in') add('squeak', raccoon);
  if (paws(last, raccoon)) add('paw', raccoon);
  return shorts;
}

function isLightsOut({ moment }) {
  return moment === 'dark' || moment === 'ended';
}

function paws(last, { x, y, doing }) {
  const { spot, walked = 0 } = last;
  last.spot = { x, y };
  if (!moving.includes(doing) || !moving.includes(last.doing)) return false;
  last.walked = walked + Math.hypot(x - spot.x, y - spot.y);
  if (last.walked < tuning.pawGap - hair) return false;
  last.walked -= tuning.pawGap;
  return true;
}

function swishOf(plan, mop, seconds) {
  const speed = mopSpeed(plan, mop, seconds);
  return mop.on ? tuning.loudness.swishMoving * Math.min(speed / tuning.swishFullSpeed, 1) : 0;
}

// Taken over the last few frames, because a mouse does not report in every one.
// From one frame alone, a steady swing would stutter.
function mopSpeed(plan, { x, y }, seconds) {
  const metres = plan.mop ? Math.hypot(x - plan.mop.x, y - plan.mop.y) : 0;
  plan.mop = { x, y };
  // No time passes in the first frame after a pause, and the swing before it is over.
  plan.swings = seconds > 0 ? [...plan.swings, { metres, seconds }] : [];
  while (sum(plan.swings.slice(1), 'seconds') >= tuning.swishSteadies - hair) plan.swings.shift();
  return seconds > 0 ? sum(plan.swings, 'metres') / sum(plan.swings, 'seconds') : 0;
}

function sum(swings, part) {
  return swings.reduce((total, swing) => total + swing[part], 0);
}
