import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  PlaneGeometry, SRGBColorSpace,
} from 'three';
import { glass } from '../content/machines.js';

// The radio and the things to notice, fixed to the machines and the room.
// In 3D, the room's y runs along z, and up is y. One unit is one metre.

// Each thing is built with its back at zero and its front towards plus z, then
// turned to face the open side of whatever it is fixed to.
const front = 0;
const back = Math.PI;
const left = -Math.PI / 2;
const right = Math.PI / 2;

const builders = {
  'dish': { facing: front, build: addDish },
  'feeding note': { facing: front, build: addNote, isOnGlass: true, lowered: 0.08 }, // clear of the sign above
  'slush note': { facing: left, build: addNote },
  'mop note': { facing: front, build: addNote, isOnGlass: true, lowered: 0.08 },
  'leaning machine': { facing: front, build: addWornPatch, isOnGlass: true },
  'coin machine': { facing: back, build: addSticker, isOnGlass: true },
  'clock': { facing: left, build: addClock },
};
const drawnWithMachines = ['claw machine', 'high scores'];

const dialColours = { off: '#d8922c', on: '#ffe9ae' };
const needlePlaces = [-0.105, -0.035, 0.035, 0.105]; // off, then the three stations

export function createRoomDetails(radioSpot, things) {
  const group = new Group();
  const radio = createRadio();
  group.add(place(radio.group, radioSpot, right));

  const crackers = [];
  for (const thing of things) {
    if (drawnWithMachines.includes(thing.name)) continue;
    const { facing, build, isOnGlass, lowered = 0 } = builders[thing.name];
    const shape = new Group();
    build(shape, crackers);
    group.add(isOnGlass ? placeOnGlass(shape, thing, facing, lowered) : place(shape, thing, facing));
  }

  // Nothing drawn yet, so that the first drawing sets everything.
  const shown = { station: null, crackers: null };
  return { group, dialMaterial: radio.dialMaterial, needle: radio.needle, crackers, shown };
}

export function drawDetails({ dialMaterial, needle, crackers: onDish, shown }, { station, crackers }) {
  if (station !== shown.station) {
    dialMaterial.color.set(station === 0 ? dialColours.off : dialColours.on);
    needle.position.x = needlePlaces[station];
    shown.station = station;
  }
  if (crackers !== shown.crackers) {
    onDish.forEach((cracker, index) => { cracker.visible = index < crackers; });
    shown.crackers = crackers;
  }
}

function place(shape, { x, y, height }, facing) {
  shape.position.set(x, height, y);
  shape.rotation.y = facing;
  return shape;
}

// The rules keep these at the block's edge, but the screens are further back and lean.
function placeOnGlass(shape, { x, y, height }, facing, lowered) {
  const { low, high } = glass;
  const slope = (high.back - low.back) / (high.height - low.height);
  const drawnAt = height - lowered;
  const behind = low.back + (drawnAt - low.height) * slope;
  shape.position.set(x, drawnAt, y - Math.cos(facing) * behind);
  shape.rotation.set(-Math.atan(slope), facing, 0, 'YXZ'); // turn first, so that it leans away from you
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

function createRadio() {
  const group = new Group();
  addBox(group, [0.36, 0.22, 0.12], [0, 0, 0.06], faintlyGlowing('#9a4a32', '#2a120c'));
  addBox(group, [0.28, 0.065, 0.006], [0, -0.065, 0.123], new MeshLambertMaterial({ color: '#2b2622' }));
  addBox(group, [0.008, 0.22, 0.008], [0.14, 0.2, 0.05], faintlyGlowing('#c9ccd0', '#3a3c40')).rotation.z = -0.4;
  // Kept, because in the dark the dial wears a black that the whole room shares.
  const dialMaterial = new MeshBasicMaterial({ color: dialColours.off });
  addBox(group, [0.3, 0.1, 0.006], [0, 0.035, 0.123], dialMaterial);
  const needle = addBox(group, [0.01, 0.095, 0.004], [needlePlaces[0], 0.035, 0.129], new MeshBasicMaterial({ color: '#b01818' }));
  addShelf(group);
  return { group, dialMaterial, needle };
}

// The machine's side is narrower than the radio there, which would seem to float without a shelf.
function addShelf(group) {
  const wood = faintlyGlowing('#6b4c36', '#1a120c');
  addBox(group, [0.4, 0.02, 0.15], [0, -0.12, 0.075], wood);
  addBox(group, [0.05, 0.15, 0.015], [0, -0.205, 0.0075], wood);
  addBox(group, [0.03, 0.18, 0.015], [0, -0.186, 0.065], wood).rotation.x = 0.8;
}

function addDish(group, crackers) {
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

function addNote(group) {
  // Mostly its own light, or the coloured screens would turn it green.
  addBox(group, [0.2, 0.2, 0.008], [0, 0, 0.004], faintlyGlowing('#4a4420', '#d8c04a'));
  const ink = new MeshLambertMaterial({ color: '#3a3428' });
  // Scribbles of uneven length. The words themselves are in the captions.
  [0.15, 0.13, 0.16, 0.09].forEach((width, line) => {
    addBox(group, [width, 0.012, 0.002], [(width - 0.16) / 2, 0.06 - line * 0.04, 0.009], ink);
  });
}

// Where many hands have leaned. An oval with scratches at all angles, or it would look
// like a grey note with writing on it.
function addWornPatch(group) {
  addDisc(group, 0.12, 0.004, [0, 0, 0.002], faintlyGlowing('#b9b3a4', '#24221e')).scale.y = 0.65;
  const scratch = new MeshLambertMaterial({ color: '#6f6a60' });
  for (const [x, y, width, angle] of [[-0.05, 0.02, 0.09, 1.0], [0.01, -0.01, 0.12, 0.7], [0.05, 0.01, 0.08, 1.2], [0, 0.02, 0.1, -0.4]]) {
    addBox(group, [width, 0.005, 0.002], [x, y, 0.004], scratch).rotation.z = angle;
  }
}

function addSticker(group) {
  addDisc(group, 0.09, 0.006, [0, 0, 0.003], faintlyGlowing('#e8702a', '#4a1e06'));
  // Mostly its own light, or the coloured screens would turn it pink.
  addDisc(group, 0.04, 0.002, [0, 0, 0.007], faintlyGlowing('#4a4638', '#d8ccae'));
}

// Stopped at 2:47.
function addClock(group) {
  addDisc(group, 0.22, 0.03, [0, 0, 0.015], faintlyGlowing('#2c2a30', '#0c0b0e'));
  addDisc(group, 0.2, 0.004, [0, 0, 0.032], faintlyGlowing('#ece6d6', '#4a463c'));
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
