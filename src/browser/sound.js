// Plays what the sound plan and the mumbles say. It decides nothing itself.
import { tuning } from '../content/tuning.js';
import { mumble } from '../game/mumble.js';

const glideTime = 0.05; // seconds; a sudden change of volume clicks
const fadedOut = 0.1; // seconds, after which a glide to nothing cannot be heard

// A wet mop goes in separate strokes. Each is a rub that starts sharply and gets
// duller as it dies, with drops in it, a squelch as the mop turns, then a gap.
// A smooth hiss that swells and sinks sounds like wind.
const mopStroke = {
  every: [0.52, 0.44, 0.57, 0.48, 0.41, 0.55], // seconds; uneven, so it is no machine
  rubs: 0.7, // share of the stroke; the rest is the gap
  attack: 0.03, // seconds
  from: 950, // vibrations a second; the rub slides down from here
  to: 300,
  grain: 0.7, // share; how rough the rub is
  drops: 5, // in each stroke
  dropLoud: 0.18,
  squelch: 3, // bigger, lower drops at the turn
  squelchLoud: 0.3,
  // The loudest sample. Any more and a crash over a loud song could distort.
  peak: 0.47,
};

// Each made-up short sound is a few parts. A part slides from one pitch to
// another, and `noise` is a hiss around that pitch. `after` and `lasts` are seconds.
const recipes = {
  bleep: [
    { wave: 'sine', from: 1250, to: 1250, after: 0, lasts: 0.09, loud: 0.8 },
    { wave: 'sine', from: 1670, to: 1670, after: 0.1, lasts: 0.14, loud: 0.8 },
  ],
  // A clatter, then a gloopy splat.
  crash: [
    { wave: 'noise', from: 2600, to: 1800, after: 0, lasts: 0.12, loud: 1 },
    { wave: 'triangle', from: 820, to: 640, after: 0.02, lasts: 0.16, loud: 0.4 },
    { wave: 'noise', from: 3200, to: 2200, after: 0.15, lasts: 0.1, loud: 0.8 },
    { wave: 'triangle', from: 1130, to: 900, after: 0.17, lasts: 0.14, loud: 0.3 },
    { wave: 'noise', from: 2100, to: 1500, after: 0.29, lasts: 0.1, loud: 0.6 },
    { wave: 'noise', from: 900, to: 180, after: 0.45, lasts: 0.6, loud: 1 },
    { wave: 'sine', from: 210, to: 60, after: 0.45, lasts: 0.4, loud: 0.6 },
  ],
  dial: [
    { wave: 'noise', from: 3000, to: 3000, after: 0, lasts: 0.03, loud: 1 },
    { wave: 'noise', from: 1200, to: 2400, after: 0.05, lasts: 0.3, loud: 0.6 },
  ],
  paw: [{ wave: 'noise', from: 500, to: 250, after: 0, lasts: 0.07, loud: 3 }],
  cup: [
    { wave: 'triangle', from: 620, to: 400, after: 0, lasts: 0.09, loud: 0.8 },
    { wave: 'noise', from: 1500, to: 1000, after: 0, lasts: 0.04, loud: 0.5 },
  ],
  squeak: [
    { wave: 'sine', from: 900, to: 1500, after: 0, lasts: 0.13, loud: 0.7 },
    { wave: 'sine', from: 1400, to: 1000, after: 0.15, lasts: 0.12, loud: 0.6 },
  ],
  clunk: [
    { wave: 'sine', from: 130, to: 45, after: 0, lasts: 0.4, loud: 0.9 },
    { wave: 'noise', from: 700, to: 250, after: 0, lasts: 0.12, loud: 0.8 },
  ],
};

// Call this inside a click, or the browser may refuse to make any sound.
export function createSound(songs) {
  const context = new window.AudioContext();
  const main = createLevel(context, context.destination);
  const noise = createNoise(context, 1);
  return {
    context,
    main,
    noise,
    pops: createNoise(context, 0.002),
    hum: createHum(context, main),
    strokes: createStrokes(context),
    mopping: null, // the strokes being heard
    static: createHiss(context, noise, 1800, 1, createPlace(context, main)),
    songs: songs.map(({ file }) => createSong(context, main, file)),
    voice: null, // the mumble being said
    isWaking: false,
    isFrozen: false,
  };
}

// Once a frame. `heard` is null while paused.
export function playSound(sound, heard, volume) {
  if (!heard) {
    freeze(sound);
    return;
  }
  wake(sound);
  glide(sound.main, volume * tuning.headroom);
  glide(sound.hum, heard.hum);
  playSwish(sound, heard.swish);
  move(sound.static, heard.static);
  for (const song of sound.songs) playSong(sound.context, song, heard.song);
  playSpeech(sound, heard.speech);
  for (const short of heard.shorts) playShort(sound, short);
}

export function brokenSongs(sound) {
  return sound.songs.filter((song) => song.isBroken).map((song) => song.file);
}

// Stopping the context's clock holds every mumble and short sound where it is.
function freeze(sound) {
  if (sound.isFrozen) return;
  sound.isFrozen = true;
  sound.isWaking = false;
  for (const { audio } of sound.songs) audio.pause();
  sound.context.suspend().catch(report);
}

// The browser can also stop the clock by itself, so look every frame. Ask only
// once each time, because an answer can take many frames or never come.
function wake(sound) {
  sound.isFrozen = false;
  if (sound.context.state === 'running') {
    sound.isWaking = false;
  } else if (!sound.isWaking) {
    sound.isWaking = true;
    sound.context.resume().catch(report);
  }
}

// The night does not need sound, so this must not stop it.
function report(error) {
  console.error('The sound would not pause or carry on.', error);
}

// A volume that remembers where it is heading, so a steady sound costs nothing.
function createLevel(context, output, volume = 0) {
  const node = context.createGain();
  node.gain.value = volume;
  node.connect(output);
  return { context, node, param: node.gain, target: volume };
}

function glide(level, target) {
  if (target === level.target) return;
  level.target = target;
  // This gets 95% of the way in three of the times it is given.
  level.param.setTargetAtTime(target, level.context.currentTime, glideTime / 3);
}

// A volume with a left and right as well.
function createPlace(context, main, { volume, side } = { volume: 0, side: 0 }) {
  const panner = context.createStereoPanner();
  panner.pan.value = side;
  panner.connect(main.node);
  const level = createLevel(context, panner, volume);
  return { ...level, panner, side: { context, param: panner.pan, target: side } };
}

// Something that has gone quiet fades where it was, rather than in the middle.
function move(place, heard) {
  glide(place, heard ? heard.volume : 0);
  if (heard) glide(place.side, heard.side);
}

// Two seconds of chance, to be played round and round. A small share gives
// separate pops, and all of it gives a hiss.
function createNoise(context, share) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) {
    samples[i] = Math.random() < share ? Math.random() * 2 - 1 : 0;
  }
  return buffer;
}

function createLoop(context, buffer) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function createTone(context, type, pitch) {
  const tone = context.createOscillator();
  tone.type = type;
  tone.frequency.value = pitch;
  return tone;
}

function createFilter(context, type, pitch, narrowness = 0.7) {
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = pitch;
  filter.Q.value = narrowness;
  return filter;
}

// Not quite an octave apart, so that they drift against each other like old machines.
function createHum(context, main) {
  const level = createLevel(context, main.node);
  for (const [type, pitch, loud] of [['sine', 60, 0.4], ['triangle', 120.3, 0.25]]) {
    const tone = createTone(context, type, pitch);
    tone.connect(createLevel(context, level.node, loud).node);
    tone.start();
  }
  return level;
}

// The filter takes away much of the noise, so `loud` can be above 1.
function createHiss(context, noise, pitch, loud, level) {
  const source = createLoop(context, noise);
  const filter = createFilter(context, 'bandpass', pitch);
  source.connect(filter).connect(createLevel(context, level.node, loud).node);
  source.start();
  return level;
}

// A few strokes, to be played round and round. Made once, because it takes a moment.
function createStrokes(context) {
  const { every, peak } = mopStroke;
  const rate = context.sampleRate;
  const length = every.reduce((total, lasts) => total + lasts, 0);
  const buffer = context.createBuffer(1, Math.ceil(length * rate), rate);
  const samples = buffer.getChannelData(0);
  let begins = 0;
  for (const lasts of every) {
    addStroke(samples, rate, begins, lasts);
    begins += lasts;
  }
  const loudest = samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
  for (let i = 0; i < samples.length; i += 1) samples[i] *= peak / loudest;
  return buffer;
}

function addStroke(samples, rate, begins, lasts) {
  const { rubs, drops, dropLoud, squelch, squelchLoud } = mopStroke;
  const rub = lasts * rubs;
  addRub(samples, rate, begins, rub);
  for (let i = 0; i < drops; i += 1) {
    addDrop(samples, rate, begins + rub * Math.random(), 500 + 900 * Math.random(), 0.03, dropLoud);
  }
  for (let i = 0; i < squelch; i += 1) {
    addDrop(samples, rate, begins + rub * (0.8 + 0.2 * Math.random()), 220 + 200 * Math.random(), 0.06, squelchLoud);
  }
}

// Chance through a filter that slides down. The filter is worked out here because
// the browser's own would have to be started again with every stroke.
function addRub(samples, rate, begins, lasts) {
  const { attack, from, to, grain } = mopStroke;
  let low = 0;
  let band = 0;
  let rough = 1;
  let roughNext = 1;
  for (let i = 0; i < lasts * rate; i += 1) {
    const share = i / (lasts * rate);
    // Strands catch and slip on the floor about 90 times a second, never evenly.
    if (Math.random() < 90 / rate) roughNext = 1 - grain * Math.random();
    rough += (roughNext - rough) * 300 / rate;
    const slide = 2 * Math.sin(Math.PI * from * (to / from) ** share / rate);
    low += slide * band;
    band += slide * (Math.random() * 2 - 1 - low - band);
    const swell = Math.min(share * lasts / attack, 1) * (1 - share) ** 1.2;
    samples[Math.floor(begins * rate) + i] += band * rough * swell;
  }
}

// A bubble in water rings, and its pitch rises as it closes.
function addDrop(samples, rate, begins, pitch, lasts, loud) {
  let turn = 0;
  for (let i = 0; i < lasts * rate; i += 1) {
    const share = i / (lasts * rate);
    turn += 2 * Math.PI * pitch * (1 + share) / rate;
    samples[Math.floor(begins * rate) + i] += Math.sin(turn) * loud * Math.min(share * 10, 1) * (1 - share) ** 2;
  }
}

// Each time the mop sets off, it starts on a fresh stroke, never in a gap.
function playSwish(sound, loudness) {
  const { context, main, strokes } = sound;
  if (loudness > 0 && !sound.mopping) {
    const level = createLevel(context, main.node);
    const source = createLoop(context, strokes);
    source.connect(level.node);
    source.addEventListener('ended', () => level.node.disconnect());
    source.start();
    sound.mopping = { ...level, source };
  }
  if (!sound.mopping) return;
  glide(sound.mopping, loudness);
  if (loudness > 0) return;
  sound.mopping.source.stop(context.currentTime + fadedOut);
  sound.mopping = null;
}

function createSong(context, main, file) {
  const audio = new window.Audio();
  const song = { file, audio, place: createPlace(context, main), isOn: false, quietAt: 0, isBroken: false };
  audio.addEventListener('error', () => {
    song.isBroken = true;
    console.error(`Could not play ${file}.`, audio.error);
  });
  audio.preload = 'auto';
  audio.src = file;
  context.createMediaElementSource(audio).connect(song.place.node);
  // Safari may only allow a song later if a click has started it once.
  tryToPlay(audio);
  audio.pause();
  return song;
}

// Being refused or interrupted is not a fault in the song. It is still paused,
// so the next frame tries again. A real fault comes as an `error` event.
function tryToPlay(audio) {
  audio.play().catch(() => {});
}

function playSong(context, song, heard) {
  const { audio, place } = song;
  const wasOn = song.isOn;
  song.isOn = heard?.file === song.file;
  move(place, song.isOn ? heard : null);
  if (song.isBroken) return;
  if (song.isOn) {
    if (!wasOn) audio.currentTime = heard.at;
    // Playing a song that has ended would start it again from the top.
    if (audio.paused && !audio.ended) tryToPlay(audio);
    return;
  }
  // Stopping it before it has faded would click.
  if (wasOn) song.quietAt = context.currentTime + fadedOut;
  if (!audio.paused && context.currentTime >= song.quietAt) audio.pause();
}

function playSpeech(sound, speech) {
  if (sound.voice && sound.voice.turn !== speech?.turn) {
    hush(sound.voice);
    sound.voice = null;
  }
  if (!speech) return;
  if (sound.voice) move(sound.voice.place, speech);
  else sound.voice = startVoice(sound, speech);
}

function hush({ place, sources }) {
  glide(place, 0);
  for (const source of sources) source.stop(place.context.currentTime + fadedOut);
}

// One buzz and one low hum last the whole mumble. Each syllable only bends
// their pitch, reshapes the mouth and opens the volume.
function startVoice({ context, main, pops }, speech) {
  const { turn, who, words } = speech;
  const syllables = mumble(words, who, Math.random);
  const place = createPlace(context, main, speech);
  const muffle = createFilter(context, 'lowpass', tuning.muffleAbove);
  const throat = createLevel(context, muffle);

  const buzz = createTone(context, 'sawtooth', syllables[0].from);
  const low = createTone(context, 'sine', syllables[0].from);
  // The narrow filters let little through, so they are turned up to match the hum.
  const lips = createLevel(context, throat.node, 3);
  const mouth = [0, 1].map((i) => createFilter(context, 'bandpass', syllables[0].mouth[i], 8));
  for (const filter of mouth) buzz.connect(filter).connect(lips.node);
  low.connect(createLevel(context, throat.node, 0.35).node);
  const sources = [buzz, low];

  if (who === 'host') {
    const [lowest, highest] = tuning.hostRange;
    const speaker = createFilter(context, 'highpass', lowest);
    speaker.connect(createFilter(context, 'lowpass', highest)).connect(place.node);
    muffle.connect(speaker);
    const crackle = createLoop(context, pops);
    crackle.connect(createLevel(context, speaker, 0.3).node);
    sources.push(crackle);
  } else {
    muffle.connect(place.node);
  }

  const start = context.currentTime;
  syllables.forEach((syllable, i) => {
    const next = start + (syllables[i + 1]?.at ?? Infinity);
    say(syllable, start, next, [buzz, low], mouth, throat.param);
  });
  const last = syllables.at(-1);
  for (const source of sources) {
    source.start(start);
    source.stop(start + last.at + last.lasts);
  }
  release(buzz, place);
  return { turn, place, sources };
}

function say({ at, lasts, from, to, mouth: shape }, start, next, tones, mouth, volume) {
  const begins = start + at;
  // Rounding can put this end a hair after the next start. The browser would then
  // play the two out of order, which cuts the fade short and clicks.
  const ends = Math.min(begins + lasts, next);
  const fade = lasts * tuning.syllableFade;
  for (const { frequency } of tones) {
    frequency.setValueAtTime(from, begins);
    frequency.linearRampToValueAtTime(to, ends);
  }
  mouth.forEach((filter, i) => filter.frequency.setValueAtTime(shape[i], begins));
  volume.setValueAtTime(0, begins);
  volume.linearRampToValueAtTime(1, begins + fade);
  volume.setValueAtTime(1, ends - fade);
  volume.linearRampToValueAtTime(0, ends);
}

// Without this, every sound of the night would stay in memory.
function release(source, place) {
  source.addEventListener('ended', () => place.panner.disconnect());
}

function playShort({ context, main, noise }, short) {
  for (const { wave, from, to, after, lasts, loud } of recipes[short.name]) {
    const begins = context.currentTime + after;
    const ends = begins + lasts;
    const place = createPlace(context, main, short);
    const shape = createLevel(context, place.node);
    const isNoise = wave === 'noise';
    const source = isNoise ? createLoop(context, noise) : createTone(context, wave, from);
    const filter = isNoise ? createFilter(context, 'bandpass', from) : null;
    if (filter) source.connect(filter).connect(shape.node);
    else source.connect(shape.node);
    const { frequency } = filter ?? source;
    frequency.setValueAtTime(from, begins);
    frequency.linearRampToValueAtTime(to, ends);
    // Struck, then dying away.
    shape.param.setValueAtTime(0, begins);
    shape.param.linearRampToValueAtTime(loud, begins + 0.005);
    shape.param.linearRampToValueAtTime(0, ends);
    release(source, place);
    source.start(begins);
    source.stop(ends);
  }
}
