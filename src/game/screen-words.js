// What every piece of text says now, so that the page only has to show it.
import { words } from '../content/words.js';
import { captionNow } from '../rules/captions.js';
import { currentLesson } from '../rules/lessons.js';
import { clickLabel } from './clicks.js';
import { report } from './shift.js';

export function screenWords(shift) {
  const { night, captions, arrow } = shift;
  const none = { caption: '', line: '', label: '', arrow: null, report: null };
  if (night.moment === 'dark') return { ...none, arrow };
  if (night.moment === 'ended') return { ...none, report: endingReport(shift) };
  return {
    ...none,
    caption: captionNow(captions) ?? '',
    line: lineNow(shift),
    label: words.labels[clickLabel(shift)] ?? '',
    arrow,
  };
}

function lineNow({ hint, hintAhead, lessons }) {
  if (hint === null) return words.lessons[currentLesson(lessons)] ?? '';
  if (hint === 'mop') return words.hints.mop;
  return words.hints[hint][hintAhead ? 'ahead' : 'thisWay'];
}

function endingReport(shift) {
  const counts = report(shift);
  return {
    title: words.ending.title,
    lines: ['made', 'cleaned', 'shooed', 'worked'].map((name) => [words.ending[name], counts[name]]),
  };
}
