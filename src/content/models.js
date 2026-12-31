// One list for the models and the credits, so a model cannot be added without its credit.
export const models = [
  {
    files: { raccoon: 'models/raccoon.glb' },
    title: 'Raccoon',
    by: 'Poly by Google',
    site: 'poly.pizza',
    note: 'changed for this game',
    licence: [
      'Licensed under Creative Commons: By Attribution 3.0',
      'https://creativecommons.org/licenses/by/3.0/',
    ],
  },
  {
    // Named after the cabinet shapes in the list of machines.
    files: {
      standardDeep: 'models/cabinet-standard-deep.glb',
      standard: 'models/cabinet-standard.glb',
      wide: 'models/cabinet-wide.glb',
    },
    title: 'Arcade Machine Pack',
    by: 'BenjaTheMaker',
    site: 'opengameart.org',
    note: 'changed for this game',
    licence: [],
  },
];
