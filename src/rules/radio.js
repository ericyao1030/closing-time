import { pickLine } from './picking.js';

export function createRadio(songs) {
  // Each station keeps its own place, so a song carries on where you left it.
  const shows = [1, 2].map((station) => ({
    songs: songs.filter((song) => song.station === station),
    index: 0,
    at: 0,
  }));
  return { station: 0, onFor: 0, shows, broken: new Set(), toldStatic: false, cue: null, signedOff: false };
}

function tuneTo(radio, station) {
  radio.station = station;
  radio.onFor = 0;
  radio.cue = null;
  // Tuning in to static is captioned by the click itself, so the next step has no news.
  radio.toldStatic = isStatic(radio);
}

export function clickRadio(radio) {
  tuneTo(radio, (radio.station + 1) % 4);
}

export function turnOffRadio(radio) {
  tuneTo(radio, 0);
}

const show = (radio) => radio.shows[radio.station - 1];
const isBroken = (radio, { songs, index }) => radio.broken.has(songs[index].file);

export function breakSong(radio, file) {
  radio.broken.add(file);
}

export function isStatic(radio) {
  const playing = show(radio);
  return playing !== undefined && isBroken(radio, playing);
}

export function songNow(radio) {
  if (!show(radio) || isStatic(radio)) return null;
  const { songs, index, at } = show(radio);
  return { file: songs[index].file, at };
}

// A broken song never ends, which leaves its station on static for the rest of the night.
function moveOn(radio, playing, seconds) {
  playing.at += seconds;
  while (!isBroken(radio, playing) && playing.at >= playing.songs[playing.index].length) {
    playing.at -= playing.songs[playing.index].length;
    playing.index = (playing.index + 1) % playing.songs.length;
  }
}

export function stepRadio(radio, seconds) {
  radio.onFor += seconds;
  const playing = show(radio);
  if (playing) moveOn(radio, playing, seconds);
  if (radio.toldStatic || !isStatic(radio)) return false;
  radio.toldStatic = true;
  return true;
}

export function cueBit(radio, when) {
  if (radio.station === 3) radio.cue = when;
}

export function nextBit(radio, book) {
  if (radio.station !== 3 || radio.signedOff) return null;
  return pickLine(book, radio.cue ?? 'host');
}

export function bitStarted(radio, line) {
  if (line.when === radio.cue) radio.cue = null;
  if (line.when === 'host lights') radio.signedOff = true;
}
