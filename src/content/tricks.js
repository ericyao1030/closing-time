import { tuning } from './tuning.js';

// Each prank is a short script the raccoon acts out, one step at a time.
// The seconds come from tuning.js so every timing lives in one place.
export const tricks = [
  { name: 'trot', makesMess: true, place: 'clean line',
    steps: [{ do: 'go there' }, { do: 'stare', seconds: tuning.stareTime }, { do: 'cross' }] },
  { name: 'spill', makesMess: true, place: 'clean spot',
    steps: [
      { do: 'carry there' },
      { do: 'put down' },
      { do: 'stare', seconds: tuning.stareTime },
      { do: 'push over', seconds: tuning.pushTime },
    ] },
  { name: 'sit', makesMess: false, place: 'mop spot',
    steps: [{ do: 'follow mop' }, { do: 'sit', seconds: tuning.longestSit }] },
];

// Places he can be seen when no prank fits. None of them leaves a mess.
export const sillyPlaces = [
  { name: 'machine', place: 'machine top' },
  { name: 'corner', place: 'corner' },
  { name: 'door', place: 'door' },
  { name: 'behind', place: 'behind you' },
];
