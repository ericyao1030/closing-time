// Decides who speaks, so there are never two voices. The caption and the mumble both follow it.
import { tuning } from '../content/tuning.js';
import { words as text } from '../content/words.js';

const hair = 1e-9; // adding up many small steps is never quite exact

export function createTalk() {
  return {
    turn: 0, // how many captions have started
    showing: null,
    waiting: [], // story lines
    reaction: null, // a line about the raccoon that is waiting
    bitLeft: [], // what the host has yet to finish, from the caption he is on or lost
    quietFor: Infinity, janitorQuietFor: null, bitEndedFor: Infinity,
  };
}

export function say(talk, words) {
  talk.waiting.push(words);
  giveWay(talk);
  startNext(talk);
}

export function interrupt(talk, words) {
  show(talk, 'crash', 'sound', words);
}

export function tune(talk, words) {
  if (['bit', 'tuning'].includes(talk.showing?.kind)) talk.showing = null;
  talk.bitLeft = [];
  // On a new station he need not rest after a bit on the last one.
  talk.bitEndedFor = Infinity;
  if (words !== null && !talk.showing) show(talk, 'tuning', 'sound', words);
}

export function clearTalk(talk) {
  talk.showing = null;
  talk.waiting = [];
  talk.reaction = null;
  talk.bitLeft = [];
}

export function isSaying({ showing, waiting }, words) {
  return waiting.includes(words) || (showing?.kind === 'story' && showing.words === words);
}

export function captionNow({ showing }) {
  if (!showing) return null;
  return showing.who === 'host' ? text.radio.prefix + showing.words : showing.words;
}

// Null for a caption in brackets, as nobody is speaking.
export function speechNow({ showing, turn }) {
  if (!showing || showing.who === 'sound') return null;
  return { turn, who: showing.who, words: showing.words };
}

export function stepTalk(talk, offers, seconds) {
  const started = [];
  const offered = { comments: [...offers.comments], bit: offers.bit };
  if (offers.reaction && !talk.reaction) {
    talk.reaction = { line: offers.reaction, waited: 0 };
    giveWay(talk);
  }
  startNext(talk, offered, started);
  let left = seconds;
  while (left > 0) {
    const part = Math.min(left, untilChange(talk));
    passTime(talk, part);
    left -= part;
    startNext(talk, offered, started);
  }
  return started;
}

// The host, a comment and a tuning caption make room for a story line or one about the raccoon.
function giveWay(talk) {
  if (['bit', 'comment', 'tuning'].includes(talk.showing?.kind)) talk.showing = null;
}

// Seconds until something could start, so each thing happens at its own moment in a long step.
function untilChange({ showing, quietFor, bitEndedFor }) {
  if (showing) return tuning.captionTime - showing.shownFor;
  const waits = [tuning.hostQuiet - quietFor, tuning.hostRest - bitEndedFor];
  return Math.min(...waits.filter((wait) => wait > hair));
}

function passTime(talk, seconds) {
  talk.bitEndedFor += seconds;
  if (talk.reaction) {
    talk.reaction.waited += seconds;
    if (talk.reaction.waited > tuning.reactionWaits + hair) talk.reaction = null;
  }
  if (talk.janitorQuietFor !== null && talk.showing?.who !== 'janitor') talk.janitorQuietFor += seconds;
  if (!talk.showing) {
    talk.quietFor += seconds;
    return;
  }
  talk.showing.shownFor += seconds;
  if (talk.showing.shownFor >= tuning.captionTime - hair) finish(talk);
}

function finish(talk) {
  const { kind } = talk.showing;
  talk.showing = null;
  if (kind !== 'bit') return;
  // Only a caption shown to its end is done with, so one that was cut off comes again.
  talk.bitLeft.shift();
  if (talk.bitLeft.length > 0) showBit(talk);
  else talk.bitEndedFor = 0;
}

function startNext(talk, offered = { comments: [], bit: null }, started = []) {
  if (talk.showing) return;
  if (talk.waiting.length > 0) {
    show(talk, 'story', 'janitor', talk.waiting.shift());
  } else if (talk.reaction) {
    show(talk, 'reaction', 'janitor', talk.reaction.line.says);
    started.push(talk.reaction.line);
    talk.reaction = null;
  } else if (talk.bitLeft.length > 0) {
    if (isQuiet(talk)) showBit(talk);
  } else if (offered.comments.length > 0) {
    const line = offered.comments.shift();
    show(talk, 'comment', 'janitor', line.says);
    started.push(line);
  } else if (offered.bit && isQuiet(talk) && talk.bitEndedFor >= tuning.hostRest - hair) {
    talk.bitLeft = [...offered.bit.says];
    showBit(talk);
    started.push(offered.bit);
    offered.bit = null;
  }
}

function isQuiet({ quietFor }) {
  return quietFor >= tuning.hostQuiet - hair;
}

// In a bit the host's own captions are plain words, and the janitor's answers are marked as his.
function showBit(talk) {
  const [caption] = talk.bitLeft;
  if (caption.janitor) show(talk, 'bit', 'janitor', caption.janitor);
  else show(talk, 'bit', 'host', caption);
}

function show(talk, kind, who, words) {
  talk.turn += 1;
  talk.quietFor = 0;
  if (who === 'janitor') talk.janitorQuietFor = 0;
  talk.showing = { kind, who, words, shownFor: 0 };
}
