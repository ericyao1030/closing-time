import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { words } from '../src/content/words.js';

const page = readFileSync(join(import.meta.dirname, '../index.html'), 'utf8');

// The page shows this before any file arrives, so it cannot come from words.js.
test('the page opens with the right words', () => {
  const [, prompt] = page.match(/<p id="prompt">(.*?)<\/p>/) ?? [];
  assert.equal(prompt, words.page.opening);
});
