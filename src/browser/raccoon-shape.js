import {
  BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, SphereGeometry,
} from 'three';

// In 3D, the room's y runs along z, and up is y. He and his cups are built facing
// the back wall, which is heading 0, so their front is towards minus z.

const mostItems = 6; // one for each of the five messes, and the one he is busy with
const bobLength = 0.5; // metres he moves for each bob
const bobHeight = 0.03;
const fur = { usual: '#6b6055', lighter: '#d9cbb8' };
const furGlow = { usual: '#000000', lighter: '#4a443c' };

// Each size is width, height, length. Each place is the middle, as up and forward.
const poses = {
  going: {
    body: { size: [0.24, 0.2, 0.5], up: 0.14, forward: -0.04 },
    head: { size: [0.18, 0.16, 0.17], up: 0.26, forward: 0.24 },
  },
  upright: {
    body: { size: [0.27, 0.35, 0.24], up: 0.175, forward: 0 },
    head: { size: [0.21, 0.17, 0.2], up: 0.435, forward: 0.05 },
  },
  // Lower than the dark strip along the machines, so he fits the gap it shows.
  flat: {
    body: { size: [0.34, 0.08, 0.42], up: 0.04, forward: -0.08 },
    head: { size: [0.22, 0.07, 0.15], up: 0.045, forward: 0.2 },
  },
};

export function createRaccoonShape() {
  const raccoon = createRaccoon();
  const items = Array.from({ length: mostItems }, createItem);
  const group = new Group().add(raccoon.group, ...items.map((item) => item.group));
  return { group, raccoon, items };
}

export function drawRaccoon(shape, look) {
  placeRaccoon(shape.raccoon, look.raccoon);
  shape.items.forEach((item, index) => placeItem(item, look.items[index]));
}

function createRaccoon() {
  const material = new MeshLambertMaterial();
  const block = new BoxGeometry(1, 1, 1); // placeBlock stretches it
  const body = new Mesh(block, material);
  const head = new Mesh(block, material);
  // Always fully bright, so his stare shows in dark corners.
  const eyeMaterial = new MeshBasicMaterial({ color: '#fff6d0' });
  const eyeShape = new BoxGeometry(0.2, 0.26, 0.04); // shares of the head
  // Close to the lamp the lighter fur is as bright as his eyes, so they need dark behind them.
  const mask = new Mesh(new BoxGeometry(0.88, 0.42, 0.02), new MeshBasicMaterial({ color: '#241d18' }));
  mask.position.set(0, 0.1, -0.5);
  head.add(mask);
  for (const side of [-1, 1]) {
    const eye = new Mesh(eyeShape, eyeMaterial);
    eye.position.set(side * 0.24, 0.1, -0.5);
    head.add(eye);
  }
  const group = new Group().add(body, head);
  return { group, body, head, material, last: null, distance: 0 };
}

function placeRaccoon(parts, look) {
  const { group, body, head, material } = parts;
  group.visible = Boolean(look);
  if (!look) {
    parts.last = null;
    return;
  }
  // Counting distance, not time, stops the bob when he stops.
  if (parts.last) parts.distance += Math.hypot(look.x - parts.last.x, look.y - parts.last.y);
  parts.last = { x: look.x, y: look.y };
  const bob = look.pose === 'going' ? Math.abs(Math.sin(parts.distance / bobLength * Math.PI)) * bobHeight : 0;

  group.position.set(look.x, look.height + bob, look.y);
  group.rotation.y = -look.heading;
  placeBlock(body, poses[look.pose].body);
  placeBlock(head, poses[look.pose].head);
  const shade = look.lighter ? 'lighter' : 'usual';
  material.color.set(fur[shade]);
  // Paler fur alone still looks dark far from the lamp.
  material.emissive.set(furGlow[shade]);
}

function placeBlock(mesh, { size, up, forward }) {
  mesh.scale.set(...size);
  mesh.position.set(0, up, -forward);
}

function createItem() {
  // Pink like its spill, but far paler, so that it shows up lying in it.
  const drink = createCup({ rim: 0.05, base: 0.036, height: 0.17, side: '#ffc4d4', inside: '#a01c38' });
  const popcorn = createCup({ rim: 0.11, base: 0.08, height: 0.14, side: '#d0402f', inside: '#3a1510' });
  const heap = new Mesh(
    new SphereGeometry(0.1, 10, 6).scale(1, 0.5, 1).translate(0, 0.14, 0.08),
    new MeshLambertMaterial({ color: '#f2d878', flatShading: true }),
  );
  popcorn.group.add(heap);
  return { group: new Group().add(drink.group, popcorn.group), kinds: { drink, popcorn }, heap };
}

// Its zero point is the front edge of its base, because it tips over that edge.
function createCup({ rim, base, height, side, inside }) {
  const cup = new Mesh(new CylinderGeometry(rim, base, height, 16).translate(0, height / 2, base), [
    new MeshLambertMaterial({ color: side }),
    new MeshLambertMaterial({ color: inside }), // a darker top looks like an opening
    new MeshLambertMaterial({ color: side }),
  ]);
  const group = new Group().add(cup);
  group.rotation.order = 'YXZ'; // turn first, then tip that way
  // The rim is wider than the base, so its side meets the floor before a quarter turn.
  return { group, base, fullTip: Math.PI / 2 - Math.atan((rim - base) / height) };
}

function placeItem({ group, kinds, heap }, look) {
  group.visible = Boolean(look);
  if (!look) return;
  for (const [kind, cup] of Object.entries(kinds)) cup.group.visible = kind === look.kind;
  heap.visible = look.tip < 1; // on its side, the popcorn is all over the floor

  const { group: cup, base, fullTip } = kinds[look.kind];
  cup.position.set(
    look.x + Math.sin(look.heading) * base, look.height, look.y - Math.cos(look.heading) * base,
  );
  cup.rotation.set(-look.tip * fullTip, -look.heading, 0);
}
