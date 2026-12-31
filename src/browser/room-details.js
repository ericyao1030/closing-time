import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PlaneGeometry, SphereGeometry, SRGBColorSpace,
} from 'three';

// The radio and the things to notice, as rough shapes.
// In 3D, the room's y runs along z, and up is y. One unit is one metre.

// Each thing is built with its back at zero and its front towards plus z, then
// turned to face the open side of whatever it is fixed to.
const front = 0;
const back = Math.PI;
const left = -Math.PI / 2;
const right = Math.PI / 2;

const builders = {
  'dish': { facing: front, build: addDish },
  'feeding note': { facing: front, build: addNote },
  'slush note': { facing: left, build: addNote },
  'mop note': { facing: front, build: addNote },
  'leaning machine': { facing: front, build: addWornPatch },
  'coin machine': { facing: back, build: addSticker },
  'claw machine': { facing: front, build: addClawMachine },
  'high scores': { facing: back, build: addHighScores },
  'clock': { facing: left, build: addClock },
};

const dialColours = { off: '#8a6428', on: '#ffe29a' };
const needlePlaces = [-0.075, -0.025, 0.025, 0.075]; // off, then the three stations

export function createRoomDetails(radioSpot, things) {
  const group = new Group();
  // Whatever would still show with no light on it.
  const glowing = [];
  const radio = createRadio(glowing);
  group.add(place(radio.group, radioSpot, right));

  const crackers = [];
  for (const thing of things) {
    const { facing, build } = builders[thing.name];
    const shape = new Group();
    build(shape, { glowing, crackers });
    group.add(place(shape, thing, facing));
  }

  // Nothing drawn yet, so that the first drawing sets everything.
  const shown = { station: null, crackers: null, isLit: null };
  return { group, glowing, dialMaterial: radio.dialMaterial, needle: radio.needle, crackers, shown };
}

export function drawDetails({ glowing, dialMaterial, needle, crackers: onDish, shown }, { station, crackers, isLit }) {
  if (station !== shown.station) {
    dialMaterial.color.set(station === 0 ? dialColours.off : dialColours.on);
    needle.position.x = needlePlaces[station];
    shown.station = station;
  }
  if (crackers !== shown.crackers) {
    onDish.forEach((cracker, index) => { cracker.visible = index < crackers; });
    shown.crackers = crackers;
  }
  if (isLit !== shown.isLit) {
    for (const mesh of glowing) mesh.visible = isLit;
    shown.isLit = isLit;
  }
}

function place(shape, { x, y, height }, facing) {
  shape.position.set(x, height, y);
  shape.rotation.y = facing;
  return shape;
}

// x is along the surface, y up, and z out from the surface to the part's middle.
function addBox(group, [width, height, depth], [x, y, z], material) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

// A round flat part facing out from the surface.
function addDisc(group, radius, depth, [x, y, z], material) {
  const mesh = new Mesh(new CylinderGeometry(radius, radius, depth, 32).rotateX(Math.PI / 2), material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

// Lit by the lamp like anything else, with a little glow to find it in the dim.
function faintlyGlowing(color, emissive) {
  return new MeshLambertMaterial({ color, emissive });
}

function createRadio(glowing) {
  const group = new Group();
  const body = addBox(group, [0.36, 0.22, 0.12], [0, 0, 0.06], faintlyGlowing('#9a4a32', '#2a120c'));
  addBox(group, [0.24, 0.07, 0.006], [0, -0.055, 0.123], new MeshLambertMaterial({ color: '#2b2622' }));
  const aerial = addBox(group, [0.008, 0.22, 0.008], [0.14, 0.2, 0.05], faintlyGlowing('#c9ccd0', '#3a3c40'));
  aerial.rotation.z = -0.4;
  // Kept, because in the dark the dial wears a black that the whole room shares.
  const dialMaterial = new MeshBasicMaterial({ color: dialColours.off });
  const dial = addBox(group, [0.22, 0.075, 0.006], [0, 0.04, 0.123], dialMaterial);
  const needle = addBox(group, [0.008, 0.07, 0.004], [needlePlaces[0], 0.04, 0.129], new MeshBasicMaterial({ color: '#b01818' }));
  glowing.push(body, aerial, dial, needle);
  return { group, dialMaterial, needle };
}

function addDish(group, { crackers }) {
  const dish = new Mesh(new CylinderGeometry(0.13, 0.11, 0.025, 24), new MeshLambertMaterial({ color: '#8fb4c4' }));
  dish.position.y = 0.0125;
  group.add(dish);

  const shape = new CylinderGeometry(0.03, 0.03, 0.014, 12);
  const material = new MeshLambertMaterial({ color: '#e3a64a' });
  // Six in a ring round one in the middle.
  for (let index = 0; index < 7; index += 1) {
    const cracker = new Mesh(shape, material);
    const angle = index * Math.PI / 3;
    const out = index < 6 ? 0.075 : 0;
    cracker.position.set(Math.cos(angle) * out, 0.032, Math.sin(angle) * out);
    group.add(cracker);
    crackers.push(cracker);
  }
}

function addNote(group, { glowing }) {
  glowing.push(addBox(group, [0.2, 0.2, 0.008], [0, 0, 0.004], faintlyGlowing('#f4e58a', '#3d3818')));
  const ink = new MeshLambertMaterial({ color: '#3a3428' });
  // Scribbles of uneven length. The words themselves are in the captions.
  [0.15, 0.13, 0.16, 0.09].forEach((width, line) => {
    addBox(group, [width, 0.012, 0.002], [(width - 0.16) / 2, 0.06 - line * 0.04, 0.009], ink);
  });
}

// Where many hands have leaned, down to the bare metal.
function addWornPatch(group, { glowing }) {
  glowing.push(addBox(group, [0.22, 0.14, 0.006], [0, 0, 0.003], faintlyGlowing('#b9b3a4', '#24221e')));
  const scratch = new MeshLambertMaterial({ color: '#6f6a60' });
  for (const [x, y, width] of [[-0.03, 0.025, 0.11], [0.02, -0.01, 0.13], [-0.01, -0.04, 0.08]]) {
    addBox(group, [width, 0.008, 0.002], [x, y, 0.007], scratch).rotation.z = 0.15;
  }
}

function addSticker(group, { glowing }) {
  glowing.push(
    addDisc(group, 0.09, 0.006, [0, 0, 0.003], faintlyGlowing('#e8702a', '#4a1e06')),
    addDisc(group, 0.04, 0.002, [0, 0, 0.007], faintlyGlowing('#f2e6c8', '#3a3628')),
  );
}

// Narrow enough to stay clear of the screen beside it.
function addClawMachine(group, { glowing }) {
  const frame = new MeshLambertMaterial({ color: '#c03a5a' });
  const depth = 0.16;
  // Only as wide as the space between the sides. Flush with them, the two would flicker.
  addBox(group, [0.4, 0.6, 0.01], [0, 0, 0.005], new MeshLambertMaterial({ color: '#1c2438' }));
  addBox(group, [0.44, 0.08, depth], [0, -0.3, depth / 2], frame);
  addBox(group, [0.44, 0.06, depth], [0, 0.3, depth / 2], frame);
  for (const x of [-0.21, 0.21]) addBox(group, [0.02, 0.6, depth], [x, 0, depth / 2], frame);
  glowing.push(
    // A lit strip under the top, then the claw hanging from it.
    addBox(group, [0.38, 0.015, 0.02], [0, 0.262, depth - 0.03], new MeshBasicMaterial({ color: '#fff0d8' })),
    addBox(group, [0.008, 0.16, 0.008], [-0.08, 0.19, 0.07], faintlyGlowing('#c9ccd0', '#4a4c50')),
  );
  for (const side of [-1, 1]) {
    const prong = addBox(group, [0.01, 0.07, 0.01], [-0.08 + side * 0.022, 0.085, 0.07], faintlyGlowing('#c9ccd0', '#4a4c50'));
    prong.rotation.z = side * 0.5;
    glowing.push(prong);
  }

  const ball = new SphereGeometry(0.045, 12, 8);
  const toys = [
    [-0.15, -0.22, 0.065, '#f2c230'], [-0.07, -0.23, 0.11, '#38b6c8'], [0.01, -0.22, 0.06, '#d858a8'],
    [0.16, -0.22, 0.06, '#68c060'], [-0.13, -0.16, 0.06, '#e8702a'], [0.15, -0.15, 0.06, '#8a70e0'],
    [-0.03, -0.18, 0.06, '#e04848'],
  ];
  for (const [x, y, z, colour] of toys) {
    const toy = new Mesh(ball, faintlyGlowing(colour, '#181008'));
    toy.position.set(x, y, z);
    group.add(toy);
    glowing.push(toy);
  }
  addJanitor(group, glowing, [0.075, -0.26, 0.11]);

  // Last, so that it is seen through, and faint, so that the toys stay clear.
  glowing.push(addBox(group, [0.4, 0.53, 0.004], [0, 0.005, depth - 0.002], new MeshBasicMaterial({
    color: '#bfe4f0', transparent: true, opacity: 0.1, depthWrite: false,
  })));
}

// Standing on the floor of the claw machine, mop in hand.
function addJanitor(group, glowing, [x, y, z]) {
  const overalls = faintlyGlowing('#3f7fd0', '#142840');
  const skin = faintlyGlowing('#e8b890', '#3a2a1c');
  const wood = faintlyGlowing('#c8924c', '#38260e');
  const strands = faintlyGlowing('#e8e2d0', '#48463e');
  glowing.push(
    addBox(group, [0.018, 0.045, 0.02], [x - 0.012, y + 0.022, z], overalls),
    addBox(group, [0.018, 0.045, 0.02], [x + 0.012, y + 0.022, z], overalls),
    addBox(group, [0.05, 0.055, 0.03], [x, y + 0.07, z], overalls),
    addBox(group, [0.035, 0.035, 0.03], [x, y + 0.115, z], skin),
    addBox(group, [0.008, 0.16, 0.008], [x + 0.042, y + 0.08, z + 0.012], wood),
    addBox(group, [0.045, 0.022, 0.025], [x + 0.042, y + 0.011, z + 0.012], strands),
  );
}

function addHighScores(group, { glowing }) {
  addBox(group, [0.48, 0.72, 0.012], [0, 0, 0.006], new MeshLambertMaterial({ color: '#16141c' }));
  glowing.push(addBox(group, [0.44, 0.68, 0.002], [0, 0, 0.013], new MeshBasicMaterial({ map: scorePicture() })));
}

// Drawn once, because it never changes.
function scorePicture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 400;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#05100a';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = '#7dffa0';
  pen.font = 'bold 40px monospace';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  for (let row = 0; row < 10; row += 1) pen.fillText('RAC', canvas.width / 2, 20 + row * 40);

  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  return picture;
}

// Stopped at 2:47.
function addClock(group, { glowing }) {
  glowing.push(
    addDisc(group, 0.22, 0.03, [0, 0, 0.015], faintlyGlowing('#2c2a30', '#0c0b0e')),
    addDisc(group, 0.2, 0.004, [0, 0, 0.032], faintlyGlowing('#ece6d6', '#4a463c')),
  );
  const ink = new MeshLambertMaterial({ color: '#18161a' });
  for (let hour = 0; hour < 12; hour += 1) {
    const angle = hour * Math.PI / 6;
    addBox(group, [0.012, 0.028, 0.002], [Math.sin(angle) * 0.17, Math.cos(angle) * 0.17, 0.035], ink)
      .rotation.z = -angle;
  }
  // Just off the face and behind both hands, so the hands pass over the numbers.
  const numbers = new Mesh(
    new PlaneGeometry(0.4, 0.4),
    new MeshLambertMaterial({ map: numberPicture(), transparent: true }),
  );
  numbers.position.z = 0.0345;
  group.add(numbers);
  glowing.push(numbers);
  addHand(group, (2 + 47 / 60) / 12, 0.1, 0.022, 0.037, ink);
  addHand(group, 47 / 60, 0.165, 0.012, 0.04, ink);
  addDisc(group, 0.014, 0.004, [0, 0, 0.043], ink);
}

// Clear but for the digits. It covers the 0.4 m face, so 1280 dots make a metre.
function numberPicture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#18161a';
  pen.font = 'bold 60px sans-serif';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  for (let hour = 1; hour <= 12; hour += 1) {
    const angle = hour * Math.PI / 6;
    // 159 dots out: inside the tick marks, and past the tip of the hour hand.
    pen.fillText(String(hour), 256 + Math.sin(angle) * 159, 256 - Math.cos(angle) * 159);
  }

  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  return picture;
}

// turn is the share of a full circle, clockwise from twelve.
function addHand(group, turn, length, width, out, material) {
  const angle = turn * 2 * Math.PI;
  const middle = length / 2;
  addBox(group, [width, length, 0.002], [Math.sin(angle) * middle, Math.cos(angle) * middle, out], material)
    .rotation.z = -angle;
}
