import { tuning } from '../content/tuning.js';

export function createLessons(allDone = false) {
  const lessons = {
    turned: 0, walked: 0, mopped: false, stopped: false, stopShown: 0, leftStain: false, scrubbed: false,
  };
  if (allDone) {
    Object.assign(lessons, {
      turned: tuning.lookLesson, walked: tuning.walkLesson, mopped: true, stopped: true, scrubbed: true,
    });
  }
  return lessons;
}

export function stepLessons(lessons, { turned, walked, mopOn, byClick, leftStain, scrubbedStain }, seconds) {
  if (leftStain) lessons.leftStain = true;
  if (scrubbedStain) lessons.scrubbed = true;
  // Asked before this frame changes anything, so only time on the screen counts.
  if (currentLesson(lessons) === 'stop') lessons.stopShown += seconds;
  if (lessons.stopShown >= tuning.stopLessonTime) lessons.stopped = true;
  lessons.turned += turned;
  lessons.walked += walked;
  if (lessons.mopped && !mopOn) lessons.stopped = true;
  if (mopOn && !lessons.mopped) {
    lessons.mopped = true;
    // Someone holding the space bar has no click to make again.
    if (!byClick) lessons.stopped = true;
  }
}

export function currentLesson(lessons) {
  if (lessons.turned < tuning.lookLesson) return 'look';
  if (lessons.walked < tuning.walkLesson) return 'walk';
  if (!lessons.mopped) return 'mop';
  if (!lessons.stopped) return 'stop';
  return lessons.leftStain && !lessons.scrubbed ? 'stain' : null;
}

export function hasLearntMop(lessons) {
  return lessons.mopped;
}
