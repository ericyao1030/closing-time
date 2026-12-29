import { tuning } from '../content/tuning.js';

// The moments that end on something in the facts, in the story's order. The
// lights moment ends in turnOffLights, and the dark ends on time.
const cues = {
  mopping: { next: 'done', says: ['all clean'], isOver: (facts) => facts.grimeLeft === 0 },
  done: { next: 'crash', says: ['crash'], isOver: (facts) => facts.captionOver && facts.isHidden },
  crash: { next: 'slush', says: [], isOver: (facts) => facts.hasSpread },
  slush: {
    next: 'last patch', says: ['only his patch'], isOver: (facts) => facts.isSeated && facts.slushInReach === 0,
  },
  'last patch': { next: 'lights', says: ['lights'], isOver: (facts) => facts.slushLeft === 0 && facts.isPerched },
};

const slushMoments = ['crash', 'slush', 'last patch'];

export function createNight() {
  return {
    moment: 'mopping',
    stuckFor: 0, // seconds since you last got anywhere
    grimeWiped: 0, slushWiped: 0, switchMark: 0, // where progress was last counted from
    hasSaidBlue: false, hasSeenCrash: false, hasSeenEyes: false,
    darkFor: 0, seenFor: 0, endedFor: 0, // seconds in the dark, since you saw his eyes, and at the ending
  };
}

export function stepNight(night, facts, seconds) {
  if (night.moment === 'dark') return stepDark(night, facts, seconds);
  if (night.moment === 'ended') night.endedFor += seconds;
  // The lesson is a hint already, so the wait for one starts after it.
  if (madeProgress(night, facts) || !facts.hasLearntMop) night.stuckFor = 0;
  else night.stuckFor += seconds;
  // His blue comes first, because the same step can send him off.
  const says = [...noticeBlue(night, facts), ...endMoment(night, facts)];
  // Before the crash there is nothing there to see.
  if (slushMoments.includes(night.moment) && facts.seesCrash) night.hasSeenCrash = true;
  return says;
}

function madeProgress(night, { grimeWiped, slushWiped, toSwitch }) {
  const wipedGrime = grimeWiped > night.grimeWiped;
  const wipedSlush = slushWiped > night.slushWiped;
  night.grimeWiped = grimeWiped;
  night.slushWiped = slushWiped;
  if (night.moment === 'mopping') return wipedGrime;
  if (slushMoments.includes(night.moment)) return wipedSlush;
  return night.moment === 'lights' && cameNearer(night, toSwitch);
}

// Counts whole steps from the mark, so one long frame leaves the mark where many
// short ones would.
function cameNearer(night, toSwitch) {
  const steps = Math.floor((night.switchMark - toSwitch) / tuning.switchProgress);
  if (steps < 1) return false;
  night.switchMark -= steps * tuning.switchProgress;
  return true;
}

function noticeBlue(night, { isSeated, seesHim }) {
  if (night.hasSaidBlue || !isSeated || !seesHim) return [];
  night.hasSaidBlue = true;
  return ['he is blue'];
}

function endMoment(night, facts) {
  const cue = cues[night.moment];
  if (!cue?.isOver(facts)) return [];
  night.moment = cue.next;
  night.stuckFor = 0;
  night.switchMark = facts.toSwitch;
  return cue.says;
}

export function turnOffLights(night) {
  if (night.moment !== 'lights') return false;
  night.moment = 'dark';
  return true;
}

function stepDark(night, { seesEyes }, seconds) {
  night.darkFor += seconds;
  if (night.hasSeenEyes) night.seenFor += seconds;
  // What you see is how things stand after this step, so counting starts with the next.
  else if (seesEyes) night.hasSeenEyes = true;
  const extra = night.hasSeenEyes
    ? night.seenFor - tuning.darkBlinksTake
    : night.darkFor - tuning.darkEndsAfter;
  if (extra < 0) return [];
  night.moment = 'ended';
  night.endedFor = extra;
  return ['ended'];
}

export function hintNow(night, { mopOn }) {
  if (night.stuckFor < tuning.hintAfter) return null;
  if (night.moment === 'lights') return 'switch';
  const isMopping = night.moment === 'mopping';
  if (!isMopping && !slushMoments.includes(night.moment)) return null;
  if (!mopOn) return 'mop';
  return isMopping ? 'grime' : 'slush';
}

export function arrowWants(night, facts) {
  if (night.moment === 'dark') {
    return !night.hasSeenEyes && night.darkFor >= tuning.darkArrowAfter ? 'eyes' : null;
  }
  const hint = hintNow(night, facts);
  if (hint === 'switch') return 'switch';
  if (night.moment === 'mopping') return wantsPatch(hint, facts.grimeLeft, facts.grimeLeft);
  if (!slushMoments.includes(night.moment)) return null;
  if (!night.hasSeenCrash) return 'crash';
  // While it spreads, a small patch is about to grow and needs no finding.
  const left = night.moment === 'crash' ? Infinity : facts.slushLeft;
  return wantsPatch(hint, left, facts.slushInReach);
}

// Looking for a patch reads the whole floor, so never ask when none can be reached.
function wantsPatch(hint, left, inReach) {
  const isHinting = hint === 'grime' || hint === 'slush';
  return inReach > 0 && (isHinting || left <= tuning.arrowHelpsFrom) ? 'patch' : null;
}

export function eyesOpen(night) {
  if (night.moment === 'ended') {
    // Halfway through each wait, which carries on the beat of the two in the dark.
    return lidsAfter(night.endedFor % tuning.endBlinkEvery - tuning.endBlinkEvery / 2);
  }
  return Math.min(...tuning.darkBlinks.map((start) => lidsAfter(night.seenFor - start)));
}

// How open his eyes are, this long after a blink starts. Before it starts they are open.
function lidsAfter(seconds) {
  const closing = 1 - seconds / tuning.lidTime;
  const opening = (seconds - tuning.lidTime - tuning.lidsShut) / tuning.lidTime;
  return Math.min(1, Math.max(0, closing, opening));
}
