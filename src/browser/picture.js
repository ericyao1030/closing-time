import {
  AmbientLight, BackSide, BoxGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera, PointLight, RingGeometry, Scene,
  Vector3, WebGLRenderer,
} from 'three';
import { tuning } from '../content/tuning.js';

// In 3D, the room's y runs along z, and up is y. One unit is one metre.

// The mirror in the floor sees only layer 0, so this keeps the mop out of it.
// Lights stay on layer 0. The camera sees both layers, so they still light the mop.
const mopLayer = 1;
const headHeight = 0.09;
// Only a few machines glow, so the wet floor has something to reflect.
const screenColours = {
  'back wall machines': '#1f8f96',
  'back left aisle machines': '#7a3fa0',
  'front right aisle machines': '#a8702a',
};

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
  const sign = createSign(room);
  const lights = createLights(room);
  const lightSwitch = createSwitch(places.lightSwitch);
  const machines = room.machines.map(createMachine);
  scene.add(createShell(room), createDoor(room), sign, ...lights, lightSwitch, ...machines.flat(), mop.group);

  // Whatever still shows with no light on it: the lights, and all that glows or
  // is unlit. After its body, each machine has only such parts.
  const glowing = [sign, ...lights, lightSwitch, ...machines.flatMap(([, ...rest]) => rest)];

  return { scene, camera, renderer, mop, glowing, chip: chipName(renderer.getContext()) };
}

// The rest stays in place, black, so that it still hides what is behind it.
export function lightRoom({ glowing }, isLit) {
  for (const thing of glowing) thing.visible = isLit;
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
  const wall = new MeshLambertMaterial({ color: '#8c857b', side: BackSide });
  const ceiling = new MeshLambertMaterial({ color: '#7d776e', side: BackSide });
  // In a box's order of sides, the fourth is the bottom. The floor is drawn
  // elsewhere, so that side is left open.
  const shell = new Mesh(
    new BoxGeometry(width, tuning.wallHeight, depth),
    [wall, wall, ceiling, null, wall, wall],
  );
  shell.position.set(width / 2, tuning.wallHeight / 2, depth / 2);
  return shell;
}

function createDoor({ door, depth }) {
  const height = 2.1;
  const thickness = 0.04;
  const mesh = box(door.width, height, thickness, new MeshLambertMaterial({ color: '#4d5a58' }));
  mesh.position.set(door.left + door.width / 2, height / 2, depth - thickness / 2);
  return mesh;
}

// A plain strip where the sign will go, above the machines.
function createSign({ width }) {
  const thickness = 0.04;
  const strip = box(3, 0.25, thickness, new MeshBasicMaterial({ color: '#e0508a' }));
  strip.position.set(width / 2, 2.55, thickness / 2);
  return strip;
}

function createLights({ width, depth }) {
  const lamp = new PointLight('#ffe2bd', 25);
  lamp.position.set(width / 2, tuning.lampHeight, depth / 2);
  // Stands in for lamplight bouncing off the walls. Without it, every side
  // facing away from the lamp would be pure black.
  const bounced = new AmbientLight('#ffe9d2', 0.3);
  const tubeHeight = tuning.wallHeight - tuning.lampHeight;
  const tube = box(1.4, tubeHeight, 0.2, new MeshBasicMaterial({ color: '#fff0d8' }));
  tube.position.set(width / 2, tuning.wallHeight - tubeHeight / 2, depth / 2);
  return [lamp, bounced, tube];
}

// A flat box on the side of the machine that faces the left wall. The glow lets
// you find it in the dim.
function createSwitch({ x, y, height }) {
  const thickness = 0.04;
  const mesh = box(thickness, 0.15, 0.15, new MeshLambertMaterial({ color: '#d8d2c2', emissive: '#4a463c' }));
  mesh.position.set(x - thickness / 2, height, y);
  return mesh;
}

function createMachine({ name, left, top, width, depth }) {
  const middle = left + width / 2;
  const body = box(width, tuning.machineHeight, depth, new MeshLambertMaterial({ color: '#454350' }));
  body.position.set(middle, tuning.machineHeight / 2, top + depth / 2);
  const gap = createDarkStrip(width, depth);
  gap.position.set(middle, gap.position.y, top + depth / 2);
  if (!screenColours[name]) return [body, gap];

  const thickness = 0.02;
  const screen = box(0.9, 0.55, thickness, new MeshBasicMaterial({ color: screenColours[name] }));
  screen.position.set(middle, 1.35, top + depth + thickness / 2);
  return [body, gap, screen];
}

// Reads as the space underneath, where the raccoon gets in and out.
function createDarkStrip(width, depth) {
  const height = 0.12;
  const proud = 0.005; // flush with the sides, the two would flicker
  const strip = box(
    width + 2 * proud, height, depth + 2 * proud,
    new MeshBasicMaterial({ color: '#08080a' }), // unlit, so no lamp can grey it
  );
  strip.position.y = height / 2;
  return strip;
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
