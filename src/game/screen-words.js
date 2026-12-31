// What every piece of text says now, so that the page only has to show it.
import { words } from '../content/words.js';
import { captionNow } from '../rules/talk.js';
import { currentLesson } from '../rules/lessons.js';
import { clickLabel } from './clicks.js';
import { report } from './shift.js';

export function screenWords(shift) {
  const { night, talk, arrow } = shift;
  const none = { caption: '', speaker: null, line: '', label: '', arrow: null, report: null };
  if (night.moment === 'dark') return { ...none, arrow };
  if (night.moment === 'ended') return { ...none, report: endingReport(shift) };
  return {
    ...none,
    caption: captionNow(talk) ?? '',
    speaker: speakerNow(talk),
    line: lineNow(shift),
    label: words.labels[clickLabel(shift)] ?? '',
    arrow,
  };
}

// Read from the lists of songs and models, so neither can be added without its credit.
export function credits(works) {
  return works.map(({ title, by, site, note, licence }) => {
    const from = site === null ? '' : ` (${site})`;
    const changes = note === undefined ? '' : `, ${note}`;
    return { title: `"${title}" by ${by}${from}${changes}`, licence };
  });
}

// A caption about the radio's sound has no voice, but it is still the radio's.
function speakerNow({ showing }) {
  if (!showing) return null;
  const isRadio = showing.who === 'host' || showing.words.startsWith('[Radio:');
  return isRadio ? 'radio' : 'janitor';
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
