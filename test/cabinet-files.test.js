import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const cabinets = [
  { file: 'cabinet-standard-deep.glb', width: 1, depth: 0.8 },
  { file: 'cabinet-standard.glb', width: 1, depth: 0.5 },
  { file: 'cabinet-wide.glb', width: 1.5, depth: 0.5 },
];
const height = 1.9;
const roundingError = 1e-6;

const open = (file) => readFileSync(join(import.meta.dirname, '../public/models', file));

// A .glb is a 12-byte start, then a list of contents, then the numbers. Each part begins with its length and its kind.
function readCorners(file) {
  const bytes = open(file);
  const listLength = bytes.readUInt32LE(12);
  const list = JSON.parse(bytes.toString('utf8', 20, 20 + listLength));
  const numbersStart = 20 + listLength + 8;
  const { attributes } = list.meshes[0].primitives[0];

  const read = (accessor) => {
    const { bufferView, byteOffset = 0, count } = list.accessors[accessor];
    const view = list.bufferViews[bufferView];
    const start = numbersStart + (view.byteOffset ?? 0) + byteOffset;
    return Array.from({ length: count }, (_, i) =>
      [0, 4, 8].map((part) => bytes.readFloatLE(start + i * (view.byteStride ?? 12) + part)));
  };

  const facing = read(attributes.NORMAL);
  return read(attributes.POSITION).map(([x, y, z], i) => ({ x, y, z, up: facing[i][1] }));
}

function rangeOf(corners, axis) {
  const values = corners.map((corner) => corner[axis]);
  return { low: Math.min(...values), high: Math.max(...values) };
}

function fits(size, block, what) {
  assert.ok(size > block - 0.005, `${what} ${size} is too small for ${block}`);
  assert.ok(size < block + roundingError, `${what} ${size} is over ${block}`);
}

test('each cabinet fits its block', () => {
  for (const { file, width, depth } of cabinets) {
    const corners = readCorners(file);
    const x = rangeOf(corners, 'x');
    const y = rangeOf(corners, 'y');
    const z = rangeOf(corners, 'z');
    fits(x.high - x.low, width, `${file} width`);
    fits(z.high - z.low, depth, `${file} depth`);
    fits(y.high, height, `${file} height`);
    assert.ok(y.low >= 0 && y.low <= 0.01, `${file} starts at ${y.low}`);
    // The right size in the wrong place would still poke out of the block.
    assert.ok(Math.abs(x.high + x.low) < roundingError, `${file} is not centred`);
    assert.ok(Math.abs(z.high) < roundingError, `${file} front is at ${z.high}`);
  }
});

test('the tops are flat', () => {
  for (const { file, depth } of cabinets) {
    // Only faces that point up: the sides have a seam at the back, just below the top.
    const top = readCorners(file).filter(({ y, up }) => y > 1.65 && up > 0.5);
    const frontEdge = top.reduce((front, corner) => (corner.z > front.z ? corner : front));
    const back = top.filter(({ z }) => z < 0.005 - depth);
    assert.ok(back.length > 0, `${file} has no top at the back`);
    for (const { y } of back) {
      assert.ok(Math.abs(y - frontEdge.y) < roundingError, `${file} top is ${y} at the back, ${frontEdge.y} in front`);
    }
  }
});

test('they stay small', () => {
  for (const { file } of cabinets) {
    const size = open(file).length;
    assert.ok(size < 30 * 1024, `${file} is ${size} bytes`);
  }
});
