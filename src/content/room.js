// The arcade written as data, so the rules and later the picture share one
// layout. All measurements are in metres: x runs from the left wall to the
// right, y from the back wall to the front wall.
export const room = {
  width: 12,
  depth: 9,
  // Every edge must land on a whole floor square, so none is half covered.
  machines: [
    { name: 'back wall machines', left: 1.0, top: 0.0, width: 6.0, depth: 0.8 },
    { name: 'slush machine', left: 9.5, top: 0.0, width: 1.5, depth: 0.8 },
    { name: 'back left aisle machines', left: 2.0, top: 2.8, width: 3.0, depth: 1.0 },
    { name: 'back right aisle machines', left: 7.0, top: 2.8, width: 3.0, depth: 1.0 },
    { name: 'front left aisle machines', left: 2.0, top: 5.8, width: 3.0, depth: 1.0 },
    { name: 'front right aisle machines', left: 7.0, top: 5.8, width: 3.0, depth: 1.0 },
  ],
  start: { x: 6.0, y: 8.2, heading: 0, tilt: -25 * Math.PI / 180 }, // 0 faces the back wall; a tilt below 0 looks down
  door: { left: 5.5, width: 1.0 }, // on the front wall; it stays shut
  stainWidth: 0.6,
  stains: [
    { x: 10.2, y: 1.2 },
    { x: 3.5, y: 1.8 },
    { x: 1.0, y: 3.3 },
    { x: 6.0, y: 4.8 },
    { x: 8.4, y: 4.6 },
    { x: 11.0, y: 6.3 },
    { x: 3.2, y: 7.8 },
    { x: 7.2, y: 8.4 },
  ],
};
