import { test } from 'node:test';
import assert from 'node:assert/strict';
import { models } from '../src/content/models.js';

test('every model has a credit', () => {
  // Without a count, an empty list would pass.
  assert.equal(models.length, 2);
  for (const model of models) {
    assert.ok(model.title, 'no title');
    assert.ok(model.by, `no maker for ${model.title}`);
    assert.ok(model.site, `no site for ${model.title}`);
    assert.equal(model.note, 'changed for this game', model.title);
  }
});

test('the raccoon gives the credit his licence asks for', () => {
  const [raccoon] = models;
  assert.equal(raccoon.title, 'Raccoon');
  assert.equal(raccoon.by, 'Poly by Google');
  assert.deepEqual(raccoon.licence, [
    'Licensed under Creative Commons: By Attribution 3.0',
    'https://creativecommons.org/licenses/by/3.0/',
  ]);
});

// A leading slash would look for the file above the game's folder on the public link.
test('their addresses work on the public link', () => {
  for (const model of models) {
    const addresses = Object.values(model.files ?? {});
    assert.ok(addresses.length > 0, `no files for ${model.title}`);
    for (const address of addresses) assert.ok(address.startsWith('models/'), address);
  }
});
