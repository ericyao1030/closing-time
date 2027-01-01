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
    { x: 6.8, y: 1.3 },
    { x: 0.5, y: 6.6 },
    { x: 11.5, y: 3.6 },
    { x: 3.3, y: 5.1 },
    { x: 0.7, y: 0.7 },
    { x: 9.7, y: 8.4 },
    { x: 5.3, y: 6.9 },
    { x: 1.3, y: 8.6 },
    { x: 8.5, y: 2.3 },
    { x: 5.3, y: 2.6 },
    { x: 11.6, y: 8.4 },
    { x: 1.5, y: 5.1 },
    { x: 4.9, y: 8.6 },
    { x: 8.5, y: 7.1 },
    { x: 8.3, y: 0.5 },
    { x: 10.1, y: 4.8 },
    { x: 1.9, y: 2.0 },
  ],
};

// Where the night's story happens. Kept apart from the room, which only says
// what is built there.
export const places = {
  slushFoot: { x: 10.25, y: 0.85 }, // where the Slush starts, under its machine
  slushSeat: { x: 9.9, y: 1.9 }, // where he sits in the Slush
  perch: { x: 7.2, y: 6.3, height: 1.9 }, // on top of the front right aisle machines, behind you at the switch
  lightSwitch: { x: 6.8, y: 9.0, height: 1.3 }, // on the front wall, on the handle's side of the door
};

// Apart from `places`, which is only for the story.
export const radioSpot = { x: 5.0, y: 6.3, height: 1.3 }; // on the right end of the front left machines

// What he comments on when he walks up and looks. A height of 0 is on the floor.
export const things = [
  { name: 'dish', x: 0.2, y: 0.2, height: 0 },
  { name: 'feeding note', x: 3.5, y: 6.8, height: 1.5 },
  { name: 'slush note', x: 9.5, y: 0.4, height: 1.5 },
  { name: 'mop note', x: 8.5, y: 3.8, height: 1.5 },
  { name: 'leaning machine', x: 2.5, y: 0.8, height: 1.4 },
  { name: 'coin machine', x: 8.0, y: 2.8, height: 1.4 },
  { name: 'claw machine', x: 9.2, y: 6.8, height: 1.3 },
  { name: 'high scores', x: 3.5, y: 2.8, height: 1.4 },
  { name: 'clock', x: 12.0, y: 5.0, height: 2.2 },
];
