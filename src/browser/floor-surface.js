import {
  Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, PlaneGeometry, RedFormat, UnsignedByteType, Vector2,
  Vector3, Vector4,
} from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { rows } from '../content/machines.js';
import { tuning } from '../content/tuning.js';

// The same colours as the room's lamps in picture.js, at the strength each has on
// the floor at its brightest. If a mess gets hard to tell apart, turn the pink down first.
const neonGlow = { colour: '#ff4a90', strength: 0.22 };
const screenGlows = { front: '#48b8d0', back: '#c060c0' }; // by which wall the screens face
const screenStrength = 0.10;

const vertexShader = /* glsl */`
uniform mat4 textureMatrix;
varying vec4 mirrorSpot;
varying vec3 worldSpot;

void main() {
  mirrorSpot = textureMatrix * vec4(position, 1.0);
  worldSpot = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// The colours are far darker than paint would be, because the room is dim.
const fragmentShader = (machineCount) => /* glsl */`
uniform sampler2D tDiffuse; // the room as the mirror sees it
uniform sampler2D dots;
uniform sampler2D messDots;
uniform vec2 roomSize;
uniform vec3 lamp;
uniform vec4 machines[${machineCount}]; // left, back, right, front
uniform vec2 neonSpot;
uniform vec3 neonColour;
// For each row of screens: its middle, the edge it faces out from, and 1 or -1 for which way.
uniform vec3 screenRows[${rows.length}];
uniform vec3 frontColour;
uniform vec3 backColour;
uniform float machineHeight;
uniform bool isLit;
varying vec4 mirrorSpot;
varying vec3 worldSpot;

const float ONE_PASS = 85.0 / 255.0; // as floor-picture.js stores it
const float TILES_PER_METRE = 2.0;
const vec3 PALE_TILE = vec3(0.38, 0.35, 0.31);
const vec3 DARK_TILE = vec3(0.205, 0.195, 0.19);
const vec3 GRIME = vec3(0.100, 0.076, 0.048);
const vec3 MUD = vec3(0.34, 0.155, 0.06);
const vec3 DRINK = vec3(1.25, 0.15, 0.30);
const vec3 POPCORN = vec3(1.45, 0.98, 0.16);
// Slush and blue prints. Enough green to stay brighter than a drink in dark corners.
const vec3 BLUE = vec3(0.07, 0.70, 2.20);
// Turned down by as much as the room's lamps, to leave space for the coloured glows.
const vec3 LAMP_LIGHT = vec3(0.150, 0.138, 0.118) * (22.0 / 25.0);
const vec3 LIGHT_EVERYWHERE = vec3(0.072, 0.069, 0.068) * (0.28 / 0.3);
const int BLUR_SAMPLES = 25;
const vec2 BLUR_SIZE = vec2(0.016, 0.040); // share of the picture; taller, like a wet floor

float speckle(vec2 cell) {
  vec3 mixed = fract(vec3(cell.xyx) * 0.1031);
  mixed += dot(mixed, mixed.yzx + 33.33);
  return fract((mixed.x + mixed.y) * mixed.z);
}

// Smooth random blotches from 0 to 1, about one for each unit.
float blotches(vec2 spot) {
  vec2 cell = floor(spot);
  vec2 part = fract(spot);
  part = part * part * (3.0 - 2.0 * part);
  return mix(
    mix(speckle(cell), speckle(cell + vec2(1.0, 0.0)), part.x),
    mix(speckle(cell + vec2(0.0, 1.0)), speckle(cell + vec2(1.0, 1.0)), part.x),
    part.y);
}

float passesAt(vec2 place) {
  return texture2D(dots, place).r / ONE_PASS;
}

// Whether one square is dirty: 1 or more passes left counts as 1, and a fading
// square is in between.
float dirtyDot(ivec2 square) {
  ivec2 last = textureSize(dots, 0) - 1;
  return min(texelFetch(dots, clamp(square, ivec2(0), last), 0).r / ONE_PASS, 1.0);
}

// Smooths between the four nearest dots. Counting a stain as 1 first matters:
// smoothing its 3 would push the edge up to 6 cm out into clean floor.
// Gives the dirt, and how steeply it changes across one square, which keeps the
// dark line the same width everywhere. A flat, fading area has no slope, so no line.
vec2 dirtAndSlopeAt(vec2 place) {
  vec2 spot = place * vec2(textureSize(dots, 0)) - 0.5;
  ivec2 square = ivec2(floor(spot));
  vec2 part = fract(spot);
  float a = dirtyDot(square);
  float b = dirtyDot(square + ivec2(1, 0));
  float c = dirtyDot(square + ivec2(0, 1));
  float d = dirtyDot(square + ivec2(1, 1));
  float dirt = mix(mix(a, b, part.x), mix(c, d, part.x), part.y);
  float slope = length(vec2(mix(b - a, d - c, part.y), mix(c - a, d - b, part.x)));
  return vec2(dirt, slope);
}

// Adds one square's mess to a share for each kind: print, popcorn and drink in
// dull, Slush and blue print in blue. Squares are read singly, so that two kinds
// side by side never blend into a third.
void addMessDot(ivec2 square, float weight, inout vec3 dull, inout vec2 blue) {
  ivec2 last = textureSize(messDots, 0) - 1;
  // One step for each kind, as mess-picture.js stores it.
  int kind = int(texelFetch(messDots, clamp(square, ivec2(0), last), 0).r * 5.0 + 0.5);
  dull += weight * vec3(kind == 1, kind == 2, kind == 3);
  blue += weight * vec2(kind == 4, kind == 5);
}

// Smoothing the shares rounds the corners but keeps the edges on the squares.
void messAt(vec2 place, out vec3 dull, out vec2 blue) {
  vec2 spot = place * vec2(textureSize(messDots, 0)) - 0.5;
  ivec2 square = ivec2(floor(spot));
  vec2 part = fract(spot);
  dull = vec3(0.0);
  blue = vec2(0.0);
  addMessDot(square, (1.0 - part.x) * (1.0 - part.y), dull, blue);
  addMessDot(square + ivec2(1, 0), part.x * (1.0 - part.y), dull, blue);
  addMessDot(square + ivec2(0, 1), (1.0 - part.x) * part.y, dull, blue);
  addMessDot(square + ivec2(1, 1), part.x * part.y, dull, blue);
}

vec3 tileAt(vec2 spot) {
  vec2 tile = spot * TILES_PER_METRE;
  // Blending over a pixel stops far tiles from flickering as you walk.
  vec2 pixel = max(fwidth(tile), vec2(0.001));
  vec2 side = clamp(2.0 * (abs(fract(tile * 0.5) - 0.5) - 0.25) / pixel, -0.5, 0.5);
  vec3 colour = mix(PALE_TILE, DARK_TILE, 0.5 - 2.0 * side.x * side.y);
  colour *= 0.84 + 0.32 * speckle(floor(tile));
  colour *= 0.85 + 0.30 * blotches(spot * 5.0);
  vec2 fromMiddle = abs(fract(tile) - 0.5);
  vec2 blur = max(pixel, vec2(0.012));
  vec2 gap = smoothstep(0.5 - blur, vec2(0.5), fromMiddle) * min(vec2(1.0), 0.02 / blur);
  return colour * (1.0 - 0.7 * max(gap.x, gap.y));
}

// How far, in metres, the way to the lamp runs through one machine.
float blockedBy(vec4 machine, vec2 spot, vec2 toLamp) {
  // A zero would divide by nothing straight under the lamp.
  vec2 way = vec2(
    abs(toLamp.x) < 0.0001 ? 0.0001 : toLamp.x,
    abs(toLamp.y) < 0.0001 ? 0.0001 : toLamp.y);
  vec2 first = (machine.xy - spot) / way;
  vec2 second = (machine.zw - spot) / way;
  vec2 enters = min(first, second);
  vec2 leaves = max(first, second);
  float enter = max(max(enters.x, enters.y), 0.0);
  // Past this share of the way, the light is above the machine's top.
  float leave = min(min(leaves.x, leaves.y), machineHeight / lamp.y);
  return max(leave - enter, 0.0) * length(way);
}

// The neon sign and the screens. Every fade is smooth, so that no glow has an edge.
vec3 glowAt(vec2 spot) {
  vec3 glow = neonColour * (1.0 - smoothstep(0.0, 7.0, distance(spot, neonSpot)));
  for (int i = 0; i < ${rows.length}; i += 1) {
    vec3 row = screenRows[i];
    float forwards = (spot.y - row.y) * row.z;
    // The sideways fades of two rows side by side add up to 1, so no seam shows.
    float near = (1.0 - smoothstep(0.9, 2.1, abs(spot.x - row.x)))
      * smoothstep(-0.3, 0.05, forwards) * (1.0 - smoothstep(0.0, 1.3, forwards));
    glow += (row.z > 0.0 ? frontColour : backColour) * near;
  }
  return glow;
}

vec3 lightAt(vec2 spot) {
  vec2 toLamp = lamp.xz - spot;
  float strength = pow(lamp.y / length(vec3(toLamp, lamp.y)), 1.5);
  for (int i = 0; i < ${machineCount}; i += 1) {
    strength *= 1.0 - smoothstep(0.0, 0.4, blockedBy(machines[i], spot, toLamp));
  }
  return LIGHT_EVERYWHERE + LAMP_LIGHT * strength + glowAt(spot);
}

vec3 blurredMirror(vec2 spot) {
  vec2 middle = mirrorSpot.xy / mirrorSpot.w;
  // Uneven vinyl bends the reflection a little.
  middle += 0.008 * (vec2(blotches(spot * 3.0), blotches(spot * 3.0 + 40.0)) - 0.5);
  // The samples are a few dots apart. Reading a copy shrunk to match skips no dots,
  // which would show as stripes in the lamp's reflection.
  float dotsApart = BLUR_SIZE.y * float(textureSize(tDiffuse, 0).y) * 2.0 / sqrt(float(BLUR_SAMPLES));
  float shrunk = log2(max(dotsApart, 1.0));
  vec3 total = vec3(0.0);
  float weights = 0.0;
  for (int i = 0; i < BLUR_SAMPLES; i += 1) {
    // A sunflower spiral spreads the samples evenly, with no rows to notice.
    float outward = sqrt((float(i) + 0.5) / float(BLUR_SAMPLES));
    float turn = float(i) * 2.399963;
    float weight = 1.0 - 0.7 * outward * outward;
    vec2 place = middle + BLUR_SIZE * outward * vec2(cos(turn), sin(turn));
    total += weight * textureLod(tDiffuse, place, shrunk).rgb;
    weights += weight;
  }
  return total / weights;
}

void main() {
  // Lights out: no lamp to see by, and nothing for the floor to mirror.
  if (!isLit) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec2 spot = worldSpot.xz;
  vec2 place = spot / roomSize;
  float passes = passesAt(place);
  vec2 dirtAndSlope = dirtAndSlopeAt(place);

  // At most 0.15 either way, so a lone dirty square can never vanish.
  float ragged = 0.15 * (1.3 * (blotches(spot * 11.0) - 0.5) + 0.7 * (blotches(spot * 37.0) - 0.5));
  float pastEdge = dirtAndSlope.x + ragged - 0.5;
  float softness = clamp(fwidth(dirtAndSlope.x), 0.12, 0.35);
  float dirty = smoothstep(-softness, softness, pastEdge);

  float squaresPastEdge = pastEdge / max(dirtAndSlope.y, 0.001);
  float darkLine = smoothstep(-0.05, 0.08, squaresPastEdge) * (1.0 - smoothstep(0.2, 0.7, squaresPastEdge));

  vec3 tile = tileAt(spot);
  vec3 grime = mix(tile, GRIME, 0.82) * (0.8 + 0.4 * blotches(spot * 1.7));
  grime *= mix(1.0, 0.35, clamp((passes - 1.0) / 2.0, 0.0, 1.0));
  grime *= 1.0 - 0.6 * darkLine;
  vec3 ground = mix(tile, grime, dirty);

  vec3 mess;
  vec2 blue;
  messAt(place, mess, blue);
  float blueness = blue.x + blue.y;
  float anyMess = mess.x + mess.y + mess.z + blueness;
  // The edge fades over 3 cm, or over a pixel when far away.
  float messSoftness = max(0.15, 0.5 * fwidth(anyMess));
  float messy = smoothstep(0.5 - messSoftness, 0.5 + messSoftness, anyMess);
  vec3 messColour = mess.x > max(mess.y, mess.z)
    ? MUD * (0.75 + 0.5 * blotches(spot * 23.0))
    : (mess.y > mess.z ? POPCORN : DRINK);
  if (blueness > max(mess.x, max(mess.y, mess.z))) messColour = BLUE;
  vec3 colour = lightAt(spot) * mix(ground, messColour, messy);

  // Clean floor and Slush are wet, so they shine, even Slush on top of grime.
  // Every other mess is matt. Skip the blur's cost where nothing shines.
  float slushShare = blue.x / max(anyMess, 0.001);
  float wet = mix(1.0 - dirty, slushShare, messy);
  if (wet > 0.0) {
    vec3 toEye = normalize(cameraPosition - worldSpot);
    // Like real water, it mirrors more when seen from a low angle.
    float shine = (0.08 + 0.6 * pow(1.0 - clamp(toEye.y, 0.0, 1.0), 4.0)) * wet;
    colour = mix(colour, blurredMirror(spot), shine);
  }

  gl_FragColor = vec4(colour, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function createDotsTexture({ columns, rows, dots }) {
  const texture = new DataTexture(dots, columns, rows, RedFormat, UnsignedByteType);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function screenRow({ block, side, x }, machines) {
  const { top, depth } = machines.find(({ name }) => name === block);
  return side === 'front' ? new Vector3(x, top + depth, 1) : new Vector3(x, top, -1);
}

export function createFloorSurface(room, picture, messPicture, camera) {
  const { width, depth, machines } = room;
  const mesh = new Reflector(new PlaneGeometry(width, depth), {
    multisample: 0, // the blur hides rough edges anyway
    shader: {
      name: 'FloorSurface',
      uniforms: {
        color: { value: null }, // Reflector insists on it; the drawing code has no use for it
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        dots: { value: null },
        messDots: { value: null },
        roomSize: { value: [width, depth] },
        lamp: { value: new Vector3(width / 2, tuning.lampHeight, depth / 2) },
        machines: {
          value: machines.map((machine) => new Vector4(
            machine.left, machine.top, machine.left + machine.width, machine.top + machine.depth,
          )),
        },
        machineHeight: { value: tuning.machineHeight },
        isLit: { value: true },
        neonSpot: { value: new Vector2(width / 2, 0.7) },
        neonColour: { value: new Color(neonGlow.colour).multiplyScalar(neonGlow.strength) },
        screenRows: { value: rows.map((row) => screenRow(row, machines)) },
        frontColour: { value: new Color(screenGlows.front).multiplyScalar(screenStrength) },
        backColour: { value: new Color(screenGlows.back).multiplyScalar(screenStrength) },
      },
      vertexShader,
      fragmentShader: fragmentShader(machines.length),
    },
  });
  // Reflector copies the textures it is given, and a copy would never change.
  const dots = createDotsTexture(picture);
  mesh.material.uniforms.dots.value = dots;
  const messDots = createDotsTexture(messPicture);
  mesh.material.uniforms.messDots.value = messDots;
  // Makes the shrunken copies that the blur reads.
  const mirror = mesh.getRenderTarget().texture;
  mirror.generateMipmaps = true;
  mirror.minFilter = LinearMipmapLinearFilter;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(width / 2, 0, depth / 2);
  // The mop is on layer 1, so this keeps it out of the mirror.
  mesh.getReflectionCamera(camera).layers.set(0);
  return { mesh, dots, messDots };
}

export function updateFloorSurface(surface) {
  surface.dots.needsUpdate = true;
  surface.messDots.needsUpdate = true;
}

// The floor works out its own light, so turning off the room's lamp is not enough.
export function lightFloor(surface, isLit) {
  surface.mesh.material.uniforms.isLit.value = isLit;
}

// Half the screen picture each way is enough for a blurred reflection.
export function resizeFloorSurface(surface, width, height) {
  surface.mesh.getRenderTarget().setSize(
    Math.max(1, Math.round(width / 2)), Math.max(1, Math.round(height / 2)),
  );
}
