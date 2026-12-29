import test from 'node:test';
import assert from 'node:assert/strict';
import { captionNow, createCaptions, say, stepCaptions, isSaying, interrupt, clearCaptions } from '../src/rules/captions.js';

test('a caption shows for four seconds', () => {
  const captions = createCaptions();
  assert.equal(captionNow(captions), null);
  say(captions, 'one');
  stepCaptions(captions, 3.9);
  assert.equal(captionNow(captions), 'one');
  stepCaptions(captions, 0.1);
  assert.equal(captionNow(captions), null);
});

test('a second one waits its turn', () => {
  const captions = createCaptions();
  say(captions, 'one');
  stepCaptions(captions, 1);
  say(captions, 'two');
  assert.equal(captionNow(captions), 'one');
  assert.equal(isSaying(captions, 'one'), true);
  assert.equal(isSaying(captions, 'two'), true);
  assert.equal(isSaying(captions, 'three'), false);
  stepCaptions(captions, 3);
  assert.equal(captionNow(captions), 'two');
  assert.equal(isSaying(captions, 'one'), false);
  stepCaptions(captions, 3.9);
  assert.equal(captionNow(captions), 'two');
  stepCaptions(captions, 0.1);
  assert.equal(captionNow(captions), null);
});

test('the crash never waits', () => {
  const captions = createCaptions();
  say(captions, 'one');
  say(captions, 'two');
  stepCaptions(captions, 3);
  interrupt(captions, 'crash');
  assert.equal(captionNow(captions), 'crash');
  assert.equal(isSaying(captions, 'one'), false);
  stepCaptions(captions, 3.9);
  assert.equal(captionNow(captions), 'crash');
  stepCaptions(captions, 0.1);
  assert.equal(captionNow(captions), 'two');

  const quiet = createCaptions();
  interrupt(quiet, 'crash');
  assert.equal(captionNow(quiet), 'crash');
});

test('leftover time goes to the next one', () => {
  const captions = createCaptions();
  say(captions, 'one');
  say(captions, 'two');
  stepCaptions(captions, 5);
  assert.equal(captionNow(captions), 'two');
  stepCaptions(captions, 2.9);
  assert.equal(captionNow(captions), 'two');
  stepCaptions(captions, 0.1);
  assert.equal(captionNow(captions), null);
});

test('clearing removes them all', () => {
  const captions = createCaptions();
  say(captions, 'one');
  say(captions, 'two');
  stepCaptions(captions, 3);
  clearCaptions(captions);
  assert.equal(captionNow(captions), null);
  assert.equal(isSaying(captions, 'two'), false);
  say(captions, 'three');
  stepCaptions(captions, 3.9);
  assert.equal(captionNow(captions), 'three');
});
