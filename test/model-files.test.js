import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { models } from '../src/content/models.js';

const publicFolder = join(import.meta.dirname, '../public');
const listed = models.flatMap((model) => Object.values(model.files));

test('every model file is there', () => {
  const inFolder = readdirSync(join(publicFolder, 'models')).map((name) => `models/${name}`);
  assert.deepEqual(inFolder.sort(), [...listed].sort());
});

test('the models stay small', () => {
  const sizes = listed.map((file) => statSync(join(publicFolder, file)).size);
  const total = sizes.reduce((sum, size) => sum + size, 0);
  assert.ok(total > 0, 'the files are empty');
  assert.ok(total < 400_000, `${total} bytes in all`);
});
