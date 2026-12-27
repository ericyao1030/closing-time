export function speedMode(search) {
  if (search === '?speed') return 'normal';
  if (search === '?speed=hard') return 'hard';
  return 'off';
}

// Very sharp screens have more dots than a player can see, and each one costs time.
const mostDotsPerPixel = 1.5;

export function dotsPerPixel(screenDots, mode) {
  const dots = Math.min(screenDots, mostDotsPerPixel);
  return mode === 'hard' ? dots * 2 : dots;
}

// The game's first moments are slow while the browser gets ready.
const warmUpTime = 5000; // milliseconds
const onTimeLimit = 20; // milliseconds
const hitchLimit = 34; // milliseconds

export function createSpeedLog() {
  return { last: null, warmedFor: 0, frames: 0, time: 0, onTime: 0, hitches: 0, longestRules: 0 };
}

export function startCounting(log) {
  log.last = null;
}

export function countFrame(log, now, rulesTime) {
  const previous = log.last;
  log.last = now;
  // The first frame after play starts has nothing to be measured from.
  if (previous === null) return;
  const gap = now - previous;
  if (log.warmedFor < warmUpTime) {
    log.warmedFor += gap;
    return;
  }
  log.frames += 1;
  log.time += gap;
  if (gap <= onTimeLimit) log.onTime += 1;
  if (gap > hitchLimit) log.hitches += 1;
  log.longestRules = Math.max(log.longestRules, rulesTime);
}

// Whole numbers are multiplied before dividing, so an exact share stays exact.
// The caller says which way to round, so that rounding never helps.
function share(count, frames, round) {
  if (frames === 0) return '-';
  return `${(round((count * 1000) / frames) / 10).toFixed(1)}%`;
}

// Rounded up, so a time just over the limit never reads as within it. Decimals are
// inexact, so the tiny excess in clock sums such as 1000.2 - 999.1 is trimmed off first.
function roundUpToTenth(time) {
  return (Math.ceil(Number((time * 10).toFixed(6))) / 10).toFixed(1);
}

export function speedText(log, { width, height, chip }) {
  return [
    `${log.frames} frames in ${(log.time / 1000).toFixed(1)} s`,
    `On time (${onTimeLimit} ms): ${share(log.onTime, log.frames, Math.floor)}`,
    `Hitches (over ${hitchLimit} ms): ${share(log.hitches, log.frames, Math.ceil)}`,
    `Longest rules: ${roundUpToTenth(log.longestRules)} ms`,
    `Picture: ${width} x ${height}`,
    chip,
  ].filter(Boolean).join('\n');
}
