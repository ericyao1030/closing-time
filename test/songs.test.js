import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { songs } from '../src/content/songs.js';

const inPublic = (song) => join(import.meta.dirname, '../public', song.file);

test('two songs for each music station', () => {
  assert.deepEqual(songs.map((song) => song.station), [1, 1, 2, 2]);
});

test('every song has a file and a credit', () => {
  for (const song of songs) {
    assert.ok(existsSync(inPublic(song)), `missing public/${song.file}`);
    assert.ok(song.title, `no title for ${song.file}`);
    assert.ok(song.by, `no artist for ${song.file}`);
  }
});

// The files have a fixed 128 kilobits a second, so their size tells their length.
test('each length matches its file', () => {
  for (const song of songs) {
    const seconds = (statSync(inPublic(song)).size * 8) / 128_000;
    assert.ok(
      Math.abs(seconds - song.length) <= 1,
      `${song.file} lasts ${seconds}, not ${song.length}`,
    );
  }
});

test('the songs stay small', () => {
  const bytes = songs.reduce((total, song) => total + statSync(inPublic(song)).size, 0);
  assert.ok(bytes < 13_000_000, `${bytes} bytes`);
});

test('BossaBossa gives the credit its licence asks for', () => {
  const bossa = songs.find((song) => song.title === 'BossaBossa');
  assert.deepEqual(bossa.licence, [
    'Licensed under Creative Commons: By Attribution 4.0',
    'https://creativecommons.org/licenses/by/4.0/',
  ]);
});
