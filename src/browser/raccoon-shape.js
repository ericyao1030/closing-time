import {
  CylinderGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  Skeleton, SkinnedMesh, SphereGeometry, Uint16BufferAttribute,
} from 'three';
import { cups, joints } from '../content/raccoon-poses.js';
import { tuning } from '../content/tuning.js';
import { createSkeleton, poseSkeleton } from '../game/raccoon-skeleton.js';
import { skinShares } from '../game/raccoon-skin.js';

// In 3D, the room's y runs along z, and up is y. His cups are built facing the back
// wall, which is heading 0, so their front is towards minus z.

const mostItems = 6; // one for each of the five messes, and the one he is busy with
const brown = { tint: '#ffffff', glow: '#000000' }; // his own colours, as they are
const blue = { tint: '#3f86ff', glow: '#2a60ff' };
const glowStrength = 6; // his picture is dark, and dims his glow
// How far apart, up and forward his eyes move once the lights are out, in his file's
// units. Black on black, his muzzle and brow would cut corners off them, and he would
// look angry. Nobody can see that they have left his face.
const darkMove = [0.1, 0.1, 0.2];
const lidColour = '#5a4e44'; // paler than his mask, so that they show against it

export function createRaccoonShape(model) {
  const raccoon = createRaccoon(model);
  const items = Array.from({ length: mostItems }, createItem);
  const group = new Group().add(raccoon.group, ...items.map((item) => item.group));
  return { group, raccoon, items };
}

export function drawRaccoon({ raccoon, items }, body, itemLooks) {
  placeRaccoon(raccoon, body);
  items.forEach((item, index) => placeItem(item, itemLooks[index]));
}

function createRaccoon({ geometry, material: { map } }) {
  const skeleton = createSkeleton();
  // Glowing through his own picture, his mask and the rings on his tail stay dark.
  const fur = new MeshLambertMaterial({ map, emissiveMap: map, emissiveIntensity: glowStrength });
  const lidFur = new MeshLambertMaterial({ emissiveIntensity: glowStrength });
  const eyes = skeleton.eyes.map((eye) => createEye(eye, lidFur));
  const group = new Group().add(skeleton.root, createSkin(geometry, fur, skeleton));
  return { group, skeleton, fur, lidFur, eyes };
}

function createSkin(geometry, fur, { root, list }) {
  const { indexes, shares } = skinShares(geometry.attributes.position.array, joints);
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(indexes, 4));
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(shares, 4));
  const skin = new SkinnedMesh(geometry, fur);
  // Tied to the bones while they are still where his file has him.
  root.updateMatrixWorld(true);
  skin.bind(new Skeleton(list), new Matrix4());
  // Three.js would judge whether he is in view by how he stands in his file, and he
  // would vanish at the edge of the screen.
  skin.frustumCulled = false;
  return skin;
}

// Each part is a little bigger than the one it covers, so nothing pokes through. All
// of it turns with his gaze, so his lids stay level with whatever he looks at.
function createEye(eye, lidFur) {
  // Unlit, so that his stare shows in dark corners.
  const ball = new Mesh(new SphereGeometry(1, 24, 16), new MeshBasicMaterial({ color: '#fff1c4' }));
  const pupil = new Mesh(
    new SphereGeometry(1.02, 20, 6, 0, 2 * Math.PI, 0, Math.PI / 7.5).rotateX(Math.PI / 2),
    new MeshBasicMaterial({ color: '#000000' }),
  );
  for (const part of [ball, pupil]) part.userData.staysLit = true; // when the lights go out
  const upperLid = new Mesh(halfBall(0), lidFur);
  const lowerLid = new Mesh(halfBall(Math.PI / 2), lidFur);
  eye.rotation.order = 'YXZ';
  eye.add(ball, pupil, upperLid, lowerLid);
  return { eye, home: eye.position.clone(), ball, pupil, upperLid, lowerLid };
}

const halfBall = (from) => new SphereGeometry(1.06, 24, 12, 0, 2 * Math.PI, from, Math.PI / 2);

function placeRaccoon({ group, skeleton, fur, lidFur, eyes }, body) {
  group.visible = Boolean(body);
  if (!body) return;
  poseSkeleton(skeleton, body);
  const { tint, glow } = body.blue ? blue : brown;
  fur.color.set(tint);
  fur.emissive.set(glow);
  lidFur.color.set(lidColour).multiply(fur.color);
  lidFur.emissive.set(lidColour).multiply(fur.emissive);
  for (const eye of eyes) placeEye(eye, body);
}

function placeEye({ eye, home, ball, pupil, upperLid, lowerLid }, { pupils, eyes, lids, eyeWidth, squash }) {
  eye.position.copy(home);
  eye.rotation.set(pupils.nod, pupils.turn, 0);
  eye.scale.setScalar(eyeWidth / 2 / tuning.raccoonScale);
  if (eyeWidth === tuning.darkEyeWidth) {
    const [apart, up, forward] = darkMove;
    eye.position.add({ x: Math.sign(home.x) * apart, y: up, z: forward });
    eye.scale.y /= squash[1]; // round, however tall he sits
  }
  // How high each lid's edge is, from -1 at the bottom of his eye to 1 at the top. The
  // upper one does most of the narrowing. Alone, it would cut off the top of his pupil.
  const top = 1 - 2 * lids * 2 / 3;
  const bottom = -1 + 2 * lids / 3;
  const middle = (top + bottom) / 2; // where they meet in a blink
  upperLid.rotation.x = -Math.asin(middle + (top - middle) * eyes);
  lowerLid.rotation.x = -Math.asin(middle + (bottom - middle) * eyes);
  // Or a hair of light could show where shut lids meet.
  for (const part of [ball, pupil]) part.visible = eyes > 0;
}

function createItem() {
  // Pink like its spill, but far paler, so that it shows up lying in it.
  const drink = createCup({ ...cups.drink, side: '#ffc4d4', glow: '#55383f', inside: '#a01c38' });
  const popcorn = createCup({ ...cups.popcorn, side: '#d0402f', glow: '#3a0d08', inside: '#3a1510' });
  const heap = new Mesh(
    new SphereGeometry(0.1, 10, 6).scale(1, 0.5, 1).translate(0, 0.14, 0.08),
    new MeshLambertMaterial({ color: '#f2d878', flatShading: true }),
  );
  popcorn.group.add(heap);
  return { group: new Group().add(drink.group, popcorn.group), kinds: { drink, popcorn }, heap };
}

// Its zero point is the front edge of its base, because it tips over that edge.
function createCup({ rim, base, height, side, glow, inside }) {
  // Its side is upright, so the lamp overhead hardly lights it. Without a little glow it
  // would look as brown as the floor in the middle of the room.
  const outside = new MeshLambertMaterial({ color: side, emissive: glow });
  const cup = new Mesh(new CylinderGeometry(rim, base, height, 16).translate(0, height / 2, base), [
    outside,
    new MeshLambertMaterial({ color: inside }), // a darker top looks like an opening
    outside,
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
