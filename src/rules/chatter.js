// When he grumbles or reacts, and which line. Talk decides whether he gets to say it.
import { tuning } from '../content/tuning.js';
import { createBook, markSaid, pickLine } from './picking.js';
import { seesRaccoon } from './raccoon.js';

const hair = 1e-9; // adding up many small steps is never quite exact

// From the crash on, only the story is about him.
const reactingMoments = ['mopping', 'done'];
const grumblingMoments = ['mopping', 'slush', 'last patch'];
// In these a remark would talk over the story's surprise or its ending.
const noRemarkMoments = ['done', 'crash', 'dark', 'ended'];
// In the order that wins when several things happen in one frame.
const reactions = ['sees him', 'shooed', 'cup', 'crosses', 'sits', 'silly'];

export function createChatter(lines, chance) {
  return {
    book: createBook(lines, chance),
    played: 0, hasGrumbled: false, remarked: new Set(),
    sinceReaction: Infinity,
    before: { shoos: 0, litter: 0, doing: 'waiting' }, // the raccoon a frame ago
    hasSeen: false,
    hasFound: false, // in the silly place he is in now
  };
}

export function chatterSaid(chatter, line) {
  markSaid(chatter.book, line);
  if (reactions.includes(line.when)) chatter.sinceReaction = 0;
  if (line.when === 'grumble') chatter.hasGrumbled = true;
  if (line.when.startsWith('station ')) chatter.remarked.add(line.when);
}

export function stepChatter(chatter, facts, seconds) {
  chatter.played += seconds;
  chatter.sinceReaction += seconds;
  return { reaction: react(chatter, facts), comments: commentsNow(chatter, facts) };
}

// Watched in every moment, so that nothing old counts as news later.
function watch(chatter, { player, raccoon }) {
  const { before } = chatter;
  const inView = seesRaccoon(raccoon, player);
  const began = (doing) => inView && raccoon.doing === doing && before.doing !== doing;
  if (raccoon.doing !== 'silly') chatter.hasFound = false;
  const happened = {
    'sees him': inView && !chatter.hasSeen,
    shooed: raccoon.shoos > before.shoos,
    cup: inView && raccoon.litter.length > before.litter,
    crosses: began('crossing'),
    sits: began('sitting'),
    silly: inView && raccoon.doing === 'silly' && !chatter.hasFound,
  };
  chatter.hasSeen ||= inView;
  chatter.hasFound ||= happened.silly;
  chatter.before = { shoos: raccoon.shoos, litter: raccoon.litter.length, doing: raccoon.doing };
  return reactions.find((when) => happened[when]);
}

// News that comes too soon after the last line is lost, not saved up.
function react(chatter, facts) {
  const when = watch(chatter, facts);
  if (!when || !reactingMoments.includes(facts.moment)) return null;
  return chatter.sinceReaction >= tuning.reactionGap - hair ? pickLine(chatter.book, when) : null;
}

function commentsNow(chatter, { moment, station, onFor, noticed, janitorQuietFor }) {
  const { book } = chatter;
  const comments = noticed.map((name) => pickLine(book, `notice ${name}`));
  const remark = `station ${station}`;
  if (onFor >= tuning.remarkAfter - hair && !noRemarkMoments.includes(moment) && !chatter.remarked.has(remark)) {
    comments.push(pickLine(book, remark));
  }
  if (grumblingMoments.includes(moment) && isGrumbleDue(chatter, janitorQuietFor)) {
    comments.push(pickLine(book, 'grumble'));
  }
  return comments.filter(Boolean);
}

// The first one counts from the start of the night, whatever he has said by then.
function isGrumbleDue({ hasGrumbled, played }, janitorQuietFor) {
  if (!hasGrumbled) return played >= tuning.grumbleFirst - hair;
  return janitorQuietFor >= tuning.grumbleEvery - hair;
}
