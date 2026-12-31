import {
  AmbientLight, BackSide, BoxGeometry, CanvasTexture, CylinderGeometry, DoubleSide,
  Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera,
  PlaneGeometry, PointLight, RingGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { rows } from '../content/machines.js';
import { tuning } from '../content/tuning.js';

// In 3D, the room's y runs along z, and up is y. One unit is one metre.

// The mirror in the floor sees only layer 0, so this keeps the mop out of it.
// Lights stay on layer 0. The camera sees both layers, so they still light the mop.
const mopLayer = 1;
const headHeight = 0.09;
const rowColours = { front: '#48b8d0', back: '#c060c0' }; // by which wall the screens face
// Unlit, so that no lamp or glow can show what it covers. Both sides, because the
// walls are seen from inside their box.
const black = new MeshBasicMaterial({ color: '#000000', side: DoubleSide });

export function canDraw() {
  return Boolean(document.createElement('canvas').getContext('webgl2'));
}

export function createPicture(holder, room, places, onLost) {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.domElement.style.display = 'block'; // inline would leave a strip below it
  renderer.domElement.addEventListener('webglcontextlost', () => onLost());
  holder.append(renderer.domElement);

  const camera = new PerspectiveCamera(tuning.viewHeight, 1, 0.05, 30);
  camera.rotation.order = 'YXZ'; // turn first, then tilt, so the view never leans
  camera.layers.enable(mopLayer);

  const scene = new Scene();
  const mop = createMop();
  scene.add(
    createShell(room), createDoor(room), createSign(room), ...createLights(room),
    createSwitch(places.lightSwitch), mop.group,
  );

  // What lights out has changed, so that lights on can put it back.
  const covered = { materials: new Map(), lights: [] };
  return { scene, camera, renderer, mop, covered, chip: chipName(renderer.getContext()) };
}

// In the dark, everything stays in place but black, so that it still hides what is
// behind it. Going through the whole scene each time means no part can be forgotten,
// even one that was added or given its colour back since the last picture.
export function lightRoom({ scene, covered }, isLit) {
  if (isLit) uncover(covered);
  else scene.traverse((thing) => cover(covered, thing));
}

function cover({ materials, lights }, thing) {
  if (thing.isLight && thing.visible) {
    thing.visible = false;
    lights.push(thing);
  }
  if (!thing.isMesh || thing.userData.staysLit || thing.material === black) return;
  // The floor works out its own light, and turns itself black.
  if (thing.material.isShaderMaterial) return;
  materials.set(thing, thing.material);
  thing.material = black;
}

function uncover({ materials, lights }) {
  for (const light of lights) light.visible = true;
  lights.length = 0;
  for (const [mesh, material] of materials) {
    // Something else may already have given it its colour back.
    if (mesh.material === black) mesh.material = material;
  }
  materials.clear();
}

export function drawPicture(picture, player, mop) {
  const { camera, renderer, scene } = picture;
  camera.position.set(player.x, tuning.eyeHeight, player.y);
  camera.rotation.y = -player.heading;
  camera.rotation.x = player.tilt;
  placeMop(picture.mop, player, mop);
  renderer.render(scene, camera);
}

export function resizePicture({ camera, renderer }, width, height, dotsPerPixel) {
  renderer.setPixelRatio(dotsPerPixel);
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

export function pictureSize({ renderer, chip }) {
  return { width: renderer.domElement.width, height: renderer.domElement.height, chip };
}

function chipName(gl) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
}

// Walls and ceiling: one box seen from inside.
function createShell({ width, depth }) {
  const wall = new MeshLambertMaterial({ map: paint(1536, 512, paintWall), side: BackSide });
  const ceiling = new MeshLambertMaterial({ map: paint(1536, 1152, paintCeiling), side: BackSide });
  // In a box's order of sides, the fourth is the bottom. The floor is drawn
  // elsewhere, so that side is left open.
  const shell = new Mesh(
    new BoxGeometry(width, tuning.wallHeight, depth),
    [wall, wall, ceiling, null, wall, wall],
  );
  shell.position.set(width / 2, tuning.wallHeight / 2, depth / 2);
  return shell;
}

// Paints a picture once, on a canvas of the size given.
function paint(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const picture = new CanvasTexture(canvas);
  picture.colorSpace = SRGBColorSpace;
  picture.anisotropy = 8; // stays sharp when seen from a low angle
  return picture;
}

// From 0 to 1, looks random, but the same each time, so the room never changes.
function uneven(number) {
  const mixed = Math.sin(number * 12.9898 + 4.1) * 43758.5453;
  return mixed - Math.floor(mixed);
}

// Pale plaster with stains run down it, a rail 1 metre up, and dark paint below.
function paintWall(pen, width, height) {
  const metre = height / tuning.wallHeight;
  const railTop = height - metre;
  pen.fillStyle = '#90806e';
  pen.fillRect(0, 0, width, height);
  for (let stain = 0; stain < 90; stain += 1) {
    const length = (0.3 + 0.7 * uneven(stain + 0.3)) * railTop;
    const fade = pen.createLinearGradient(0, 0, 0, length);
    const colour = uneven(stain + 0.7) < 0.7 ? '62, 44, 30' : '190, 168, 138';
    fade.addColorStop(0, `rgba(${colour}, ${0.08 + 0.16 * uneven(stain + 0.5)})`);
    fade.addColorStop(1, `rgba(${colour}, 0)`);
    pen.fillStyle = fade;
    pen.fillRect(uneven(stain) * width, 0, 6 + 40 * uneven(stain + 0.9), length);
  }

  pen.fillStyle = '#3d3740';
  pen.fillRect(0, railTop, width, metre);
  for (let scuff = 0; scuff < 30; scuff += 1) {
    pen.fillStyle = `rgba(20, 16, 18, ${0.1 + 0.2 * uneven(scuff + 0.4)})`;
    const top = railTop + (0.3 + 0.7 * uneven(scuff + 0.6)) * metre;
    pen.fillRect(uneven(scuff) * width, top, 10 + 60 * uneven(scuff + 0.8), 3);
  }
  pen.fillStyle = '#1c181c'; // along the floor
  pen.fillRect(0, height - 0.1 * metre, width, 0.1 * metre);

  pen.fillStyle = '#6b4c36';
  pen.fillRect(0, railTop, width, 0.05 * metre);
  pen.fillStyle = '#2a1a14'; // its shadow, so it seems to stand out
  pen.fillRect(0, railTop + 0.05 * metre, width, 0.02 * metre);
}

function paintCeiling(pen, width, height) {
  const tile = width / 16; // 0.75 metres
  for (let across = 0; across < 16; across += 1) {
    for (let down = 0; down * tile < height; down += 1) {
      const pale = 96 + 14 * uneven(across * 31 + down);
      pen.fillStyle = `rgb(${pale}, ${pale * 0.94}, ${pale * 0.86})`;
      pen.fillRect(across * tile, down * tile, tile, tile);
    }
  }
  paintDampPatch(pen, width * 0.72, height * 0.55, tile * 1.4);
  pen.fillStyle = '#37312b';
  for (let line = 0; line <= 16; line += 1) {
    pen.fillRect(line * tile - 1, 0, 2, height);
    pen.fillRect(0, line * tile - 1, width, 2);
  }
}

// Overlapping rings, each darkest at its rim, as water leaves when it dries.
function paintDampPatch(pen, x, y, size) {
  for (let ring = 0; ring < 7; ring += 1) {
    const middleX = x + (uneven(ring + 0.2) - 0.5) * size;
    const middleY = y + (uneven(ring + 0.6) - 0.5) * size * 0.7;
    const radius = size * (0.4 + 0.5 * uneven(ring + 0.8));
    const stain = pen.createRadialGradient(middleX, middleY, 0, middleX, middleY, radius);
    stain.addColorStop(0, 'rgba(74, 48, 24, 0.1)');
    stain.addColorStop(0.9, 'rgba(74, 48, 24, 0.17)');
    stain.addColorStop(1, 'rgba(74, 48, 24, 0)');
    pen.fillStyle = stain;
    pen.fillRect(middleX - radius, middleY - radius, 2 * radius, 2 * radius);
  }
}

function createDoor({ door, depth }) {
  const height = 2.1;
  const thickness = 0.04;
  const mesh = box(door.width, height, thickness, new MeshLambertMaterial({ map: paint(256, 512, paintDoor) }));
  mesh.position.set(door.left + door.width / 2, height / 2, depth - thickness / 2);
  return mesh;
}

// A frame, two sunk panels, a kick plate and a handle.
function paintDoor(pen, width, height) {
  pen.fillStyle = '#5a3826';
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = '#4d5a58';
  pen.fillRect(18, 18, width - 36, height - 18);
  for (const [top, tall] of [[46, 180], [262, 150]]) {
    pen.fillStyle = '#2c3534';
    pen.fillRect(46, top, width - 92, tall);
    pen.fillStyle = '#445150';
    pen.fillRect(52, top + 6, width - 98, tall - 6);
  }
  pen.fillStyle = '#6c6a62';
  pen.fillRect(28, height - 72, width - 56, 60);
  pen.fillStyle = '#1e2423'; // the handle's shadow
  pen.fillRect(24, 236, 20, 28);
  pen.fillStyle = '#b8a878';
  pen.fillRect(22, 232, 18, 26);
}

// Unlit, so the letters glow by themselves. The pink on the wall round them comes
// from a light. The dark board keeps the painted glow from spilling past its edge.
function createSign({ width }) {
  const size = { width: 3.3, height: 0.72, thickness: 0.05 };
  const board = box(size.width, size.height, size.thickness, new MeshBasicMaterial({ color: '#07060a' }));
  const face = new Mesh(
    new PlaneGeometry(size.width, size.height),
    new MeshBasicMaterial({ map: paint(1408, 307, paintSign) }),
  );
  face.position.z = size.thickness / 2 + 0.004; // flush with the board, the two would flicker
  const sign = new Group().add(board, face);
  sign.position.set(width / 2, 2.62, size.thickness / 2);
  return sign;
}

function paintSign(pen, width, height) {
  pen.fillStyle = '#07060a';
  pen.fillRect(0, 0, width, height);
  pen.font = `900 ${height * 0.66}px 'Arial Black', Arial, sans-serif`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.lineJoin = 'round';
  [...'ARCADE'].forEach((letter, index) => {
    const x = width * (0.105 + index * 0.158);
    const isDead = index === 3;
    const stroke = (colour, thickness, glow) => {
      pen.strokeStyle = colour;
      pen.lineWidth = thickness;
      pen.shadowColor = '#ff2a7a';
      pen.shadowBlur = glow;
      pen.strokeText(letter, x, height * 0.53);
    };
    if (isDead) {
      stroke('#2e2630', 19, 0);
      stroke('#453a46', 8, 0);
      return;
    }
    stroke('#ff3d88', 22, 44);
    stroke('#ff5a9a', 19, 16);
    stroke('#ffe0ee', 9, 0);
  });
}

function createLights({ width, depth, machines }) {
  const lamp = new PointLight('#ffe2bd', 22);
  lamp.position.set(width / 2, tuning.lampHeight, depth / 2);
  // Stands in for lamplight bouncing off the walls. Without it, every side
  // facing away from the lamp would be pure black.
  const bounced = new AmbientLight('#ffe9d2', 0.28);
  const neon = new PointLight('#ff4a90', 11, 7);
  neon.position.set(width / 2, 2.6, 0.7);
  const tubeHeight = tuning.wallHeight - tuning.lampHeight;
  const tube = box(1.4, tubeHeight, 0.2, new MeshBasicMaterial({ color: '#fff0d8' }));
  tube.position.set(width / 2, tuning.wallHeight - tubeHeight / 2, depth / 2);
  return [lamp, bounced, neon, tube, ...rows.map((row) => createRowLight(row, machines))];
}

// The colour that a row of screens throws on whatever is in front of it.
function createRowLight({ block, side, x }, machines) {
  const { top, depth } = machines.find(({ name }) => name === block);
  const light = new PointLight(rowColours[side], 1.1, 3.2);
  light.position.set(x, 1.3, side === 'front' ? top + depth + 0.45 : top - 0.45);
  return light;
}

// A flat box on the side of the machine that faces the left wall. The glow lets
// you find it in the dim.
function createSwitch({ x, y, height }) {
  const thickness = 0.04;
  const mesh = box(thickness, 0.15, 0.15, new MeshLambertMaterial({ color: '#d8d2c2', emissive: '#4a463c' }));
  mesh.position.set(x - thickness / 2, height, y);
  return mesh;
}

function box(width, height, depth, material) {
  return new Mesh(new BoxGeometry(width, height, depth), material);
}

function createMop() {
  const half = tuning.mopWidth / 2;
  // Round, because the rules clean a round spot. The flat sides make its twist show.
  const head = new Mesh(
    new CylinderGeometry(half * 0.7, half, headHeight, 12),
    new MeshLambertMaterial({ color: '#aaa494', flatShading: true }),
  );

  const handle = new Mesh(
    // One metre long, laid along z from its lower end. placeMop points and stretches it.
    new CylinderGeometry(0.016, 0.016, 1, 10).rotateX(Math.PI / 2).translate(0, 0, 0.5),
    new MeshLambertMaterial({ color: '#8a6238' }),
  );

  const shadow = createMopShadow();
  // Three.js checks each part's own layer, so setting the group's is not enough.
  for (const part of [head, handle, shadow]) part.layers.set(mopLayer);
  const group = new Group().add(head, handle, shadow);
  return { group, head, handle, shadow, last: null, distance: 0 };
}

// A dark round patch with a soft rim. The lamp casts no real shadows, and without
// one a lifted mop looks as if it still touches the floor.
function createMopShadow() {
  const radius = tuning.mopWidth / 2;
  const shape = new RingGeometry(0, radius, 32, 4).rotateX(-Math.PI / 2);
  const { position } = shape.attributes;
  const colours = [];
  for (let point = 0; point < position.count; point += 1) {
    const outward = Math.hypot(position.getX(point), position.getZ(point)) / radius;
    colours.push(0, 0, 0, Math.min(0.85, 4 * (1 - outward)));
  }
  shape.setAttribute('color', new Float32BufferAttribute(colours, 4));
  const shadow = new Mesh(shape, new MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false,
  }));
  shadow.position.y = 0.004; // just above the floor, or the two would flicker
  return shadow;
}

function placeMop(parts, player, mop) {
  const { group, head, handle, shadow } = parts;
  // Counting distance, not time, stops the wiggle when the player stops.
  if (mop.on && parts.last) parts.distance += Math.hypot(mop.x - parts.last.x, mop.y - parts.last.y);
  parts.last = { x: mop.x, y: mop.y };

  group.position.set(mop.x, 0, mop.y);
  group.rotation.y = -player.heading;
  const wiggle = mop.on ? Math.sin(parts.distance / 0.5 * 2 * Math.PI) : 0; // once each half metre
  head.position.x = wiggle * 0.015;
  head.rotation.y = wiggle * 0.15;
  handle.position.x = head.position.x;

  // On, the strands spread flat to the streak's width. Off, they hang in a tall
  // bunch above their shadow. Lifting alone looked nearly the same in a still picture.
  const height = headHeight * (mop.on ? 0.6 : 2);
  const spread = mop.on ? 1 : 0.7;
  const lift = mop.on ? 0 : tuning.mopLift;
  head.scale.set(spread, height / headHeight, spread);
  head.position.y = lift + height / 2;
  handle.position.y = lift + height;
  shadow.scale.setScalar(mop.on ? 1.2 : 1); // pressed down, only the rim shows

  // The handle runs past your right hip and ends behind you. There it stays below
  // the screen even when you look down as far as you can. Its length changes when a
  // wall pushes the mop closer, but with the end out of sight you can't tell.
  const sin = Math.sin(player.heading);
  const cos = Math.cos(player.heading);
  const hands = new Vector3(
    player.x + cos * 0.25 - sin * 0.35, 1.15, player.y + sin * 0.25 + cos * 0.35,
  );
  handle.lookAt(hands);
  handle.scale.z = handle.getWorldPosition(new Vector3()).distanceTo(hands);
}
