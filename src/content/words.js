// The words on the screen, copied from docs/specs/phase-4-a-full-night.md,
// docs/specs/phase-5-voices-radio-and-sound.md and docs/specs/phase-6-final-look-and-real-raccoon.md,
// so that rewording never means hunting through the rules.

// The hint says it again word for word, so it is written only once.
const startMopping = 'Click to start mopping';

export const words = {
  lessons: {
    look: 'Move the mouse, or slide a finger, to look around',
    walk: 'Walk with W A S D or the arrow keys',
    mop: startMopping,
    stop: 'Click again to stop',
    stain: 'Stubborn stain. Go over it a few times',
  },
  // No direction for the mop: it is off, so there is nowhere to point.
  hints: {
    mop: startMopping,
    grime: { thisWay: "There's still grime this way", ahead: "There's still grime in front of you" },
    slush: { thisWay: "There's still Slush this way", ahead: "There's still Slush in front of you" },
    switch: { thisWay: 'The light switch is this way', ahead: 'The light switch is in front of you' },
  },
  labels: {
    raccoon: 'Click to shoo him',
    switch: 'Turn off lights',
    radioOn: 'Turn on radio',
    radioNext: 'Next station',
    radioOff: 'Turn off radio',
  },
  captions: {
    done: "Done. Actually done. I'm going home.",
    blue: "...You're blue.",
    tooEarly: "Not yet. I'd still have to mop it in the dark.",
    lightsOff: 'Right. Lights off. Then home.',
    lightsOffMessy: "Right. Lights off. The rest is tomorrow's problem.",
  },
  // Named for where the slush machine is when it goes over.
  crash: {
    here: '[CRASH]',
    ahead: '[CRASH, up ahead]',
    left: '[CRASH, to your left]',
    right: '[CRASH, to your right]',
    behind: '[CRASH, behind you]',
  },
  ending: {
    title: 'Shift over.',
    made: 'Messes he made',
    cleaned: 'Messes you cleaned up',
    shooed: 'Times you shooed him',
    worked: 'Times it worked',
  },
  radio: {
    prefix: 'Radio: ',
    tuning: {
      1: '[Radio: slow, swaying music]',
      2: '[Radio: bleepy game music]',
      3: '[Radio: a man being very cheerful]',
    },
    static: '[Radio: just static]',
  },
  page: {
    volume: 'Volume',
    music: 'Music',
    noSound: "This browser can't play the sound.",
    opening: 'Opening up...',
    models: 'Models',
  },
};
