import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tricks, sillyPlaces } from '../src/content/tricks.js';

test('the tricks and silly places are listed as plain data', () => {
  assert.deepEqual(tricks, [
    { name: 'trot', makesMess: true, place: 'clean line',
      steps: [{ do: 'go there' }, { do: 'stare', seconds: 2 }, { do: 'cross' }] },
    { name: 'spill', makesMess: true, place: 'clean spot',
      steps: [{ do: 'carry there' }, { do: 'put down' }, { do: 'stare', seconds: 2 }, { do: 'push over', seconds: 0.5 }] },
    { name: 'sit', makesMess: false, place: 'mop spot',
      steps: [{ do: 'follow mop' }, { do: 'sit', seconds: 10 }] },
  ]);
  assert.deepEqual(sillyPlaces, [
    { name: 'machine', place: 'machine top' }, { name: 'corner', place: 'corner' },
    { name: 'door', place: 'door' }, { name: 'behind', place: 'behind you' },
  ]);
});
