// One list for the radio and the credits, so a song cannot be added without its credit.
// Lengths are in seconds. The night ends a song by this number, not by asking the sound.
export const songs = [
  {
    file: 'songs/bossabossa.mp3',
    station: 1,
    length: 167.3,
    title: 'BossaBossa',
    by: 'Kevin MacLeod',
    site: 'incompetech.com',
    licence: [
      'Licensed under Creative Commons: By Attribution 4.0',
      'https://creativecommons.org/licenses/by/4.0/',
    ],
  },
  {
    file: 'songs/winter-blues.mp3',
    station: 1,
    length: 223.4,
    title: 'Winter Blues',
    by: 'HoliznaCC0',
    site: null,
    licence: [],
  },
  {
    file: 'songs/galaxy-guppy.mp3',
    station: 2,
    length: 214.8,
    title: 'Galaxy Guppy',
    by: 'ko0x',
    site: '100kb.de',
    licence: [],
  },
  {
    file: 'songs/chill-lofi-inspired.mp3',
    station: 2,
    length: 123.2,
    title: 'Chill lofi inspired',
    by: 'omfgdude',
    site: 'opengameart.org',
    licence: [],
  },
];
