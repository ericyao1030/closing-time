import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, Euler, Float32BufferAttribute, Group, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, SphereGeometry,
  SRGBColorSpace, Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cabinets, games, grabby } from '../content/machines.js';
import { tuning } from '../content/tuning.js';

// Every machine is built facing plus z, with the middle of its front edge, on the
// floor, at zero, as the cabinet files are. `stand` then puts it in its block.

const pictureSize = 1024;
const edgeWidth = 0.013; // metres
const bodyColour = '#0b0a0e';
const glassColour = '#04060b';
const letters = "900 100px 'Arial Black', Arial, sans-serif";
const capHeight = 72; // how tall those capitals are, in dots
const typed = 'bold 100px ui-monospace, Menlo, Consolas, monospace';

// Where each face is on a cabinet's picture, as shares: left, right, bottom, top.
// A side also says how far up the picture one metre reaches, for placing its name.
const layouts = {
  standard: {
    sign: [0.503, 0.844, 0.861, 0.987],
    screen: [0.420, 0.754, 0.552, 0.804],
    door: [0.027, 0.247, 0.559, 0.747],
    coloured: [[0.668, 0.888, 0.326, 0.426], [0.666, 0.886, 0.448, 0.481], [0.739, 0.849, 0.036, 0.146]],
    sides: [{ left: 0.075, right: 0.3, floor: 0.005 }, { left: 0.338, right: 0.563, floor: 0.005 }],
    sideMetre: 0.263,
  },
  wide: {
    sign: [0.256, 0.719, 0.050, 0.151],
    screen: [0.183, 0.579, 0.204, 0.375],
    door: [0.704, 0.973, 0.386, 0.523],
    coloured: [[0.113, 0.422, 0.886, 0.987], [0.648, 0.675, 0.218, 0.527], [0.135, 0.226, 0.025, 0.173]],
    sides: [{ left: 0.327, right: 0.515, floor: 0.413 }, { left: 0.016, right: 0.204, floor: 0.413 }],
    sideMetre: 0.238,
  },
};
// The two standard cabinets share their pictures, because only their backs differ.
const layoutOf = { standardDeep: 'standard', standard: 'standard', wide: 'wide' };

export function createMachines(room, meshes) {
  const group = new Group();
  const blinking = [];
  const skins = createSkins(meshes, blinking);
  for (const cabinet of cabinets) {
    const mesh = new Mesh(meshes[cabinet.shape].geometry, skins(cabinet));
    group.add(stand(mesh, cabinet, room));
  }
  group.add(
    ...createControls(room),
    stand(createGrabby(), grabby, room),
    createSlushMachine(room),
    createDarkStrips(room),
  );
  return { group, blinking, seconds: 0 };
}

// Only the game's own materials change. In the dark every mesh wears another one,
// so a blink there cannot be seen.
export function drawMachines(machines, seconds) {
  machines.seconds += seconds;
  const isOn = machines.seconds % (2 * tuning.coinBlink) < tuning.coinBlink;
  for (const { material, on, off } of machines.blinking) material.emissiveMap = isOn ? on : off;
}

function stand(thing, { block, side, x }, room) {
  const { top, depth } = room.machines.find(({ name }) => name === block);
  thing.position.set(x, 0, side === 'front' ? top + depth : top);
  thing.rotation.y = side === 'front' ? 0 : Math.PI;
  return thing;
}

// Gives the material for a cabinet, painting each different picture only once.
function createSkins(meshes, blinking) {
  const made = new Map();
  return (cabinet) => {
    const layoutName = layoutOf[cabinet.shape];
    const key = [layoutName, cabinet.game, cabinet.isDead, cabinet.blinks, cabinet.showsScores].join();
    if (!made.has(key)) made.set(key, createSkin(cabinet, layouts[layoutName], meshes[layoutName].geometry, blinking));
    return made.get(key);
  };
}

function createSkin(cabinet, layout, shape, blinking) {
  const map = paint(pictureSize, pictureSize, (pen) => paintBody(pen, cabinet, layout, shape));
  const material = new MeshLambertMaterial({ map });
  if (cabinet.isDead) return material;

  const on = paintGlow(cabinet, layout, true);
  material.emissive.set('#e4e4e4');
  material.emissiveMap = on;
  if (cabinet.blinks) blinking.push({ material, on, off: paintGlow(cabinet, layout, false) });
  return material;
}

function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  picture.anisotropy = 8; // stays sharp when seen from the side
  return picture;
}

// From shares of the picture, counted from the bottom, to dots counted from the top.
function toDots([left, right, bottom, top]) {
  return {
    x: left * pictureSize, y: (1 - top) * pictureSize,
    width: (right - left) * pictureSize, height: (top - bottom) * pictureSize,
  };
}

function fill(pen, colour, { x, y, width, height }) {
  pen.fillStyle = colour;
  pen.fillRect(x, y, width, height);
}

function inside({ x, y, width, height }, edge) {
  return { x: x + edge, y: y + edge, width: width - 2 * edge, height: height - 2 * edge };
}

// Stretches the words to fill a share of the face, `down` being where their middle is.
function write(pen, words, font, colour, face, { wide, tall, down }) {
  pen.save();
  pen.font = font;
  pen.fillStyle = colour;
  pen.textAlign = 'center';
  pen.translate(face.x + face.width / 2, face.y + face.height * (down + tall / 2));
  pen.scale(face.width * wide / pen.measureText(words).width, face.height * tall / capHeight);
  pen.fillText(words, 0, 0);
  pen.restore();
}

function paintBody(pen, { game, isDead }, layout, shape) {
  const { main, lettering } = games[game];
  fill(pen, bodyColour, { x: 0, y: 0, width: pictureSize, height: pictureSize });
  for (const face of layout.coloured) fill(pen, main, toDots(face));
  paintEdges(pen, shape, main);
  paintDoor(pen, main, toDots(layout.door));
  paintSides(pen, game, lettering, layout);

  const sign = toDots(layout.sign);
  fill(pen, main, sign);
  fill(pen, glassColour, inside(sign, 10));
  fill(pen, glassColour, toDots(layout.screen));
  if (isDead) {
    pen.globalAlpha = 0.22; // the letters are there, but nothing lights them
    writeSign(pen, game, lettering, sign);
    pen.globalAlpha = 1;
  }
}

function writeSign(pen, game, colour, sign) {
  write(pen, game.toUpperCase(), `italic ${letters}`, colour, sign, { wide: 0.82, tall: 0.42, down: 0.5 });
}

// Two coin slots, each with a dark frame.
function paintDoor(pen, main, door) {
  fill(pen, main, door);
  for (const across of [0.36, 0.64]) {
    const slot = { x: door.x + door.width * across - 8, y: door.y + door.height * 0.42, width: 16, height: 26 };
    fill(pen, '#14100c', slot);
    fill(pen, '#6b4a1e', inside(slot, 3));
    fill(pen, '#14100c', { x: slot.x + 7, y: slot.y + 7, width: 2, height: 12 });
  }
}

function paintSides(pen, game, colour, { sides, sideMetre }) {
  for (const { left, right, floor } of sides) {
    const face = toDots([left, right, floor + 0.5 * sideMetre, floor + 0.65 * sideMetre]);
    write(pen, game.toUpperCase(), letters, colour, face, { wide: 0.94, tall: 1, down: 0.5 });
  }
}

// A thin coloured line along every outer edge. The edges come from the shape
// itself, because it has too many small faces to list.
function paintEdges(pen, shape, colour) {
  const places = shape.attributes.position;
  const half = Math.max(...triangles(shape).flat().map((corner) => places.getX(corner)));
  // Which side of the cabinet a corner is on: -1, 1, or 0 for neither.
  const sideOf = (corner) => Math.trunc(places.getX(corner) / (half - 0.001));
  const lines = [];
  const uses = new Map(); // how many triangles of a flat side share a line
  for (const corners of triangles(shape)) {
    const isFlat = sideOf(corners[0]) !== 0 && corners.every((corner) => sideOf(corner) === sideOf(corners[0]));
    corners.forEach((from, index) => {
      const to = corners[(index + 1) % 3];
      if (sideOf(from) === 0 || sideOf(from) !== sideOf(to)) return;
      const key = [from, to].map((corner) => placeOf(places, corner).toArray().map((at) => at.toFixed(3)).join()).sort().join();
      if (isFlat) uses.set(key, (uses.get(key) ?? 0) + 1);
      lines.push({ from, to, inner: corners[(index + 2) % 3], key, isFlat });
    });
  }
  pen.fillStyle = colour;
  for (const line of lines) {
    // A line that two triangles share crosses the side, and is not an edge.
    if (!line.isFlat || uses.get(line.key) === 1) paintEdge(pen, shape.attributes, line);
  }
}

// Fills the strip of a triangle that is nearest to one of its lines. Measured in
// metres on the shape, because the picture is squeezed in some places and not in others.
function paintEdge(pen, { position, uv }, { from, to, inner }) {
  const [start, end, far] = [from, to, inner].map((corner) => placeOf(position, corner));
  const along = end.clone().sub(start);
  const reach = along.clone().cross(far.sub(start)).length() / along.length();
  const share = Math.min(1, edgeWidth / reach);
  const dot = (corner, inwards) => [
    (uv.getX(corner) + inwards * (uv.getX(inner) - uv.getX(corner))) * pictureSize,
    (1 - uv.getY(corner) - inwards * (uv.getY(inner) - uv.getY(corner))) * pictureSize,
  ];
  pen.beginPath();
  for (const point of [dot(from, 0), dot(to, 0), dot(to, share), dot(from, share)]) pen.lineTo(...point);
  pen.fill();
}

function placeOf(places, corner) {
  return new Vector3().fromBufferAttribute(places, corner);
}

// The cabinet files list the three corners of each triangle one after another.
function triangles({ attributes }) {
  return Array.from({ length: attributes.position.count / 3 }, (_, triangle) => (
    [0, 1, 2].map((corner) => triangle * 3 + corner)
  ));
}

// What lights up: a second, smaller picture that covers only the sign and screen.
function paintGlow({ game, showsScores }, layout, showsCoin) {
  const sign = toDots(layout.sign);
  const screen = toDots(layout.screen);
  const margin = 8; // the picture's outermost dots spread over the whole cabinet, so they stay black
  const left = Math.floor(Math.min(sign.x, screen.x)) - margin;
  const top = Math.floor(Math.min(sign.y, screen.y)) - margin;
  const width = Math.ceil(Math.max(sign.x + sign.width, screen.x + screen.width)) + margin - left;
  const height = Math.ceil(Math.max(sign.y + sign.height, screen.y + screen.height)) + margin - top;

  const picture = paint(width, height, (pen) => {
    fill(pen, '#000000', { x: 0, y: 0, width, height });
    pen.translate(-left, -top);
    const { lettering } = games[game];
    writeSign(pen, game, lettering, sign);
    fill(pen, '#05070d', inside(screen, 10));
    if (showsScores) paintScores(pen, screen);
    else paintTitle(pen, game, lettering, screen, showsCoin);
  });
  picture.repeat.set(pictureSize / width, pictureSize / height);
  picture.offset.set(-left / width, 1 - (pictureSize - top) / height);
  return picture;
}

function paintTitle(pen, game, lettering, screen, showsCoin) {
  write(pen, game.toUpperCase(), letters, lettering, screen, { wide: 0.7, tall: 0.13, down: 0.4 });
  if (showsCoin) write(pen, 'INSERT COIN', typed, '#b9c4cc', screen, { wide: 0.38, tall: 0.07, down: 0.66 });
}

function paintScores(pen, screen) {
  for (let row = 0; row < 10; row += 1) {
    write(pen, 'RAC', typed, '#7dffa0', screen, { wide: 0.24, tall: 0.07, down: 0.095 + row * 0.09 });
  }
}

// Gives a shape one colour of its own, so that many can be joined and drawn at once.
function part(shape, colour, [x, y, z], [turnX, turnY, turnZ] = [0, 0, 0]) {
  const { r, g, b } = new Color(colour);
  const colours = Array.from({ length: shape.attributes.position.count }, () => [r, g, b]).flat();
  shape.setAttribute('color', new Float32BufferAttribute(colours, 3));
  return shape.applyMatrix4(new Matrix4().compose(
    new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(turnX, turnY, turnZ)), new Vector3(1, 1, 1),
  ));
}

function boxPart([width, height, depth], colour, place, turn) {
  return part(new BoxGeometry(width, height, depth), colour, place, turn);
}

// The stick and buttons of every cabinet, in two drawings instead of over a hundred.
function createControls(room) {
  const stick = mergeGeometries([
    part(new CylinderGeometry(0.009, 0.011, 0.09, 8), '#1b1a1e', [0, 0.045, 0]),
    part(new SphereGeometry(0.024, 12, 8), '#c8201c', [0, 0.1, 0]),
  ]);
  const button = new CylinderGeometry(0.019, 0.021, 0.02, 12);
  const sticks = new InstancedMesh(stick, new MeshLambertMaterial({ vertexColors: true }), cabinets.length);
  const buttons = new InstancedMesh(button, new MeshLambertMaterial(), cabinets.length * 4);

  const spot = new Group();
  const control = new Group();
  spot.add(control);
  control.rotation.x = 0.12; // the shelf slopes down towards you
  cabinets.forEach((cabinet, index) => {
    stand(spot, cabinet, room);
    const width = cabinet.shape === 'wide' ? 1.5 : 1;
    const put = (list, number, x) => {
      control.position.set(x, 0.896, -0.125);
      spot.updateMatrixWorld();
      list.setMatrixAt(number, control.matrixWorld);
    };
    put(sticks, index, -0.25 * width);
    for (let count = 0; count < 4; count += 1) {
      put(buttons, index * 4 + count, 0.06 * width + count * 0.085);
      buttons.setColorAt(index * 4 + count, new Color(games[cabinet.game].lettering));
    }
  });
  return [sticks, buttons];
}

// Reads as the space underneath, where the raccoon gets in and out.
function createDarkStrips({ machines }) {
  const height = 0.12;
  const proud = 0.005; // flush with the sides, the two would flicker
  const strips = machines.map(({ left, top, width, depth }) => boxPart(
    [width + 2 * proud, height, depth + 2 * proud], '#08080a', [left + width / 2, height / 2, top + depth / 2],
  ));
  // Unlit, so no lamp can grey it.
  return new Mesh(mergeGeometries(strips), new MeshBasicMaterial({ vertexColors: true }));
}

// A lit name on a flat board, with a coloured edge.
function createNameBoard(words, { main, lettering }, width, height) {
  const dots = 600;
  const picture = paint(dots * width, dots * height, (pen, across, down) => {
    const face = { x: 0, y: 0, width: across, height: down };
    fill(pen, main, face);
    fill(pen, glassColour, inside(face, 12));
    write(pen, words, `italic ${letters}`, lettering, face, { wide: 0.6, tall: 0.5, down: 0.5 });
  });
  return new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ map: picture, color: '#e4e4e4' }));
}

function createGrabby() {
  const { width } = grabby;
  const depth = 0.5;
  const shell = '#8e1f38';
  const floor = 0.8; // where the toys lie
  const headFrom = 1.6;
  const tall = tuning.machineHeight;
  const middle = -depth / 2;
  const solid = mergeGeometries([
    boxPart([width, floor, depth], shell, [0, floor / 2, middle]),
    boxPart([width, tall - headFrom, depth], shell, [0, (tall + headFrom) / 2, middle]),
    boxPart([width - 0.1, headFrom - floor, 0.02], '#1c2850', [0, (headFrom + floor) / 2, 0.01 - depth]),
    ...[-1, 1].map((side) => (
      boxPart([0.05, headFrom - floor, depth], shell, [side * (width / 2 - 0.025), (headFrom + floor) / 2, middle])
    )),
    // The door that prizes drop behind, and the coin plate beside it.
    boxPart([0.36, 0.3, 0.004], '#e0b040', [-0.45, 0.42, 0.002]),
    boxPart([0.31, 0.25, 0.004], '#0d0a10', [-0.45, 0.42, 0.005]),
    boxPart([0.14, 0.2, 0.004], '#e0b040', [0.45, 0.46, 0.002]),
    boxPart([0.012, 0.07, 0.004], '#0d0a10', [0.45, 0.47, 0.005]),
    // Inside, so that nothing pokes out of the block.
    ...createClaw(headFrom),
    ...createToys(floor),
    ...createJanitor([0.2, floor + 0.13, -0.1]),
  ]);
  const body = new Mesh(solid, new MeshLambertMaterial({ vertexColors: true, emissive: '#0c090a' }));

  const board = createNameBoard('GRABBY', { main: '#e0b040', lettering: '#ffd23a' }, width - 0.08, 0.24);
  board.position.set(0, (tall + headFrom) / 2, 0.004);
  const light = new Mesh(new BoxGeometry(width - 0.16, 0.02, 0.03), new MeshBasicMaterial({ color: '#fff0d8' }));
  light.position.set(0, headFrom - 0.012, -0.06);
  const glass = new Mesh(new PlaneGeometry(width - 0.1, headFrom - floor), new MeshBasicMaterial({
    color: '#bfe4f0', transparent: true, opacity: 0.08, depthWrite: false,
  }));
  glass.position.set(0, (headFrom + floor) / 2, -0.012);
  return new Group().add(body, board, light, glass);
}

function createClaw(ceiling) {
  const metal = '#c9ccd0';
  const x = -0.2;
  const z = -0.26;
  return [
    boxPart([1.38, 0.025, 0.03], '#70747c', [0, ceiling - 0.05, z]),
    boxPart([0.12, 0.05, 0.12], '#3c4048', [x, ceiling - 0.07, z]),
    boxPart([0.012, 0.2, 0.012], metal, [x, ceiling - 0.19, z]),
    part(new CylinderGeometry(0.03, 0.045, 0.06, 10), metal, [x, ceiling - 0.31, z]),
    ...[-1, 1].flatMap((side) => [
      boxPart([0.016, 0.11, 0.022], metal, [x + side * 0.062, ceiling - 0.37, z], [0, 0, side * 0.6]),
      boxPart([0.016, 0.08, 0.022], metal, [x + side * 0.072, ceiling - 0.45, z], [0, 0, side * -0.5]),
    ]),
  ];
}

// Two uneven layers of balls, each with a pair of ears.
function createToys(floor) {
  const colours = ['#f2c230', '#38b6c8', '#d858a8', '#68c060', '#e8702a', '#8a70e0', '#e04848'];
  const places = [];
  for (let across = 0; across < 11; across += 1) {
    for (let back = 0; back < 3; back += 1) {
      places.push([-0.61 + across * 0.122, 0.06 + 0.02 * ((across + back) % 2), -0.09 - back * 0.14]);
      if ((across * 2 + back) % 3 === 0) places.push([-0.58 + across * 0.115, 0.17, -0.13 - back * 0.13]);
    }
  }
  return places
    .filter(([x, up, z]) => up < 0.1 || Math.abs(x - 0.2) > 0.13 || z < -0.2) // room for the janitor
    .flatMap(([x, up, z], index) => {
      const colour = colours[index * 3 % colours.length];
      return [
        part(new SphereGeometry(0.066, 12, 8), colour, [x, floor + up, z]),
        ...[-1, 1].map((side) => (
          part(new SphereGeometry(0.022, 8, 6), colour, [x + side * 0.042, floor + up + 0.055, z])
        )),
      ];
    });
}

// The tiny janitor and his mop, standing on the toys.
function createJanitor([x, y, z]) {
  const overalls = '#3f7fd0';
  const skin = '#e8b890';
  const mopX = x + 0.1;
  return [
    ...[-1, 1].map((side) => boxPart([0.042, 0.1, 0.045], overalls, [x + side * 0.027, y + 0.05, z])),
    boxPart([0.115, 0.125, 0.07], overalls, [x, y + 0.16, z]),
    boxPart([0.082, 0.082, 0.07], skin, [x, y + 0.265, z]),
    boxPart([0.088, 0.03, 0.076], '#3a2618', [x, y + 0.312, z]),
    boxPart([0.09, 0.026, 0.03], skin, [x + 0.075, y + 0.18, z + 0.02]),
    boxPart([0.016, 0.36, 0.016], '#c8924c', [mopX, y + 0.19, z + 0.03]),
    boxPart([0.1, 0.05, 0.055], '#e8e2d0', [mopX, y + 0.025, z + 0.03]),
  ];
}

// A counter with two tanks between solid walls. Its roof is level, because he may sit there.
function createSlushMachine({ machines }) {
  const { left, top, width, depth } = machines.find(({ name }) => name === 'slush machine');
  const tall = tuning.machineHeight;
  const counter = 0.9;
  const headFrom = 1.58;
  const shell = '#5a7894';
  const between = headFrom - counter;
  const solid = mergeGeometries([
    boxPart([width, counter, depth], shell, [0, counter / 2, -depth / 2]),
    boxPart([width, tall - headFrom, depth], shell, [0, (tall + headFrom) / 2, -depth / 2]),
    boxPart([width - 0.1, between, 0.3], '#8c969c', [0, counter + between / 2, 0.15 - depth]),
    ...[-1, 1].map((side) => (
      boxPart([0.05, between, depth], shell, [side * (width / 2 - 0.025), counter + between / 2, -depth / 2])
    )),
    boxPart([width - 0.2, 0.62, 0.006], '#3a5270', [0, 0.48, 0.003]), // a panel, so the counter is not one flat face
    boxPart([width - 0.1, 0.03, 0.2], '#1c2026', [0, counter + 0.015, -0.12]), // the drip tray
    ...[-0.34, 0.34].flatMap((x) => [
      boxPart([0.52, 0.05, 0.34], '#1f242b', [x, counter + 0.2, -0.33]),
      boxPart([0.52, 0.04, 0.34], '#1f242b', [x, headFrom - 0.06, -0.33]),
      boxPart([0.06, 0.09, 0.08], '#1f242b', [x, counter + 0.18, -0.13]),
      boxPart([0.03, 0.12, 0.02], '#d8dce0', [x, counter + 0.24, -0.085], [-0.2, 0, 0]),
    ]),
    // A stack of paper cups between the tanks.
    part(new CylinderGeometry(0.045, 0.034, 0.3, 14), '#e6e0d2', [0, counter + 0.18, -0.2]),
  ]);
  const body = new Mesh(solid, new MeshLambertMaterial({ vertexColors: true }));

  const board = createNameBoard('SLUSH', { main: '#3f8fd0', lettering: '#8fdcff' }, width - 0.08, 0.26);
  board.position.set(0, (tall + headFrom) / 2, 0.004);
  const machine = new Group().add(
    body, board, createTank('#2f8cff', '#0c3f9c', -0.34), createTank('#ff4038', '#9c1016', 0.34),
  );
  machine.position.set(left + width / 2, 0, top + depth);
  return machine;
}

// Lit from inside, with pale lumps of ice.
function createTank(light, dark, x) {
  const height = 0.4;
  const picture = paint(256, 256, (pen, across, down) => {
    const shade = pen.createLinearGradient(0, 0, 0, down);
    shade.addColorStop(0, light);
    shade.addColorStop(1, dark);
    pen.fillStyle = shade;
    pen.fillRect(0, 0, across, down);
    pen.fillStyle = 'rgba(255, 255, 255, 0.12)';
    for (let lump = 1; lump < 70; lump += 1) {
      // These two steps scatter the lumps evenly, and the same way every time.
      pen.beginPath();
      pen.arc(lump * 0.7549 % 1 * across, lump * 0.5698 % 1 * down, 5 + lump * 7 % 11, 0, 2 * Math.PI);
      pen.fill();
    }
  });
  const tank = new Mesh(new BoxGeometry(0.48, height, 0.3), new MeshBasicMaterial({ map: picture }));
  tank.position.set(x, 1.3, -0.33);
  return tank;
}
