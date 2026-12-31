import { tuning } from '../content/tuning.js';
import { words } from '../content/words.js';

const screen = document.getElementById('screen');
const title = document.getElementById('title');
const prompt = document.getElementById('prompt');
const controls = document.getElementById('controls');
const lookBox = document.getElementById('look-box');
const look = document.getElementById('look');
const speed = document.getElementById('speed');
const volumeBox = document.getElementById('volume-box');
const volume = document.getElementById('volume');
const noSound = document.getElementById('no-sound');
const creditsBox = document.getElementById('credits');
const wordsBox = document.getElementById('words');
const caption = document.getElementById('caption');
const line = document.getElementById('line');
const label = document.getElementById('label');
const arrow = document.getElementById('arrow');
const report = document.getElementById('report');
const reportTitle = document.getElementById('report-title');
const reportLines = document.getElementById('report-lines');

let shownWords = null;

look.min = tuning.slowestLook;
look.max = tuning.fastestLook;
volume.value = tuning.startVolume;
volume.labels[0].textContent = words.page.volume;

export function showSessionText(text) {
  title.textContent = text.title;
  prompt.textContent = text.prompt;
  screen.hidden = !text.prompt;
  screen.classList.toggle('paused', text.slider);
  lookBox.hidden = !text.slider;
  controls.hidden = !text.slider;
  creditsBox.hidden = !text.slider;
  // A hidden slider that kept the keyboard would let the arrow keys change it.
  if (!text.slider) {
    look.blur();
    volume.blur();
  }
}

// Takes what screenWords gives. The report shows whether or not play goes on,
// because it only comes once the night is over.
export function showScreenWords(screenWords, isPlaying) {
  // This runs every frame, and writing to the page every time would slow the game.
  const wanted = JSON.stringify([screenWords, isPlaying]);
  if (wanted === shownWords) return;
  shownWords = wanted;

  wordsBox.hidden = !isPlaying;
  caption.textContent = screenWords.caption;
  caption.dataset.speaker = screenWords.speaker ?? '';
  line.textContent = screenWords.line;
  label.textContent = screenWords.label;
  arrow.hidden = !screenWords.arrow;
  arrow.dataset.side = screenWords.arrow ?? '';
  showReport(screenWords.report);
}

function showReport(ending) {
  screen.classList.toggle('ending', ending !== null);
  report.hidden = ending === null;
  reportTitle.textContent = ending?.title ?? '';
  reportLines.replaceChildren(...(ending?.lines ?? []).map(reportRow));
}

function reportRow([words, number]) {
  const row = document.createElement('tr');
  const name = document.createElement('th');
  name.scope = 'row';
  name.textContent = words;
  const count = document.createElement('td');
  count.textContent = number;
  row.append(name, count);
  return row;
}

export function lookSlider() {
  return Number(look.value);
}

export function volumeSlider() {
  return Number(volume.value);
}

export function showNoSound() {
  noSound.textContent = words.page.noSound;
  noSound.hidden = false;
  volumeBox.hidden = true;
}

// Takes what credits gives, for the songs and then for the models.
export function showCredits(music, models) {
  creditsBox.replaceChildren(
    creditList(words.page.music, music),
    creditList(words.page.models, models),
  );
}

function creditList(heading, credits) {
  const list = document.createElement('div');
  list.append(
    paragraph(heading, 'heading'),
    ...credits.flatMap(({ title, licence }) => [
      paragraph(title),
      ...licence.map((text) => paragraph(text, 'licence')),
    ]),
  );
  return list;
}

function paragraph(text, kind = '') {
  const element = document.createElement('p');
  element.textContent = text;
  element.className = kind;
  return element;
}

// The page's own script draws the box, because it must work without this file.
export function showBroken(message, detail) {
  window.showBroken(message, detail);
}

export function showSpeed(text) {
  speed.textContent = text;
  speed.hidden = !text;
}
