import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// A .glb file is a 12-byte header, then the list of parts as text, then the numbers and pictures.
function readModel() {
  const file = readFileSync(join(import.meta.dirname, '../public/models/raccoon.glb'));
  const textLength = file.readUInt32LE(12);
  const parts = JSON.parse(file.toString('utf8', 20, 20 + textLength));
  return { parts, data: file.subarray(20 + textLength + 8) };
}

// Measured from the points themselves, because the file's own note of its size could be stale.
function cornersOf(data, view, { byteOffset, count }) {
  const start = view.byteOffset + byteOffset;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let point = 0; point < count; point += 1) {
    for (let axis = 0; axis < 3; axis += 1) {
      const value = data.readFloatLE(start + point * view.byteStride + axis * 4);
      min[axis] = Math.min(min[axis], value);
      max[axis] = Math.max(max[axis], value);
    }
  }
  return [...min, ...max];
}

test('his shape is the one we chose', () => {
  const { parts, data } = readModel();
  const [shape] = parts.meshes[0].primitives;
  const points = parts.accessors[shape.attributes.POSITION];

  assert.equal(parts.accessors[shape.indices].count / 3, 1172);
  assert.equal(points.count, 2392);
  const corners = cornersOf(data, parts.bufferViews[points.bufferView], points);
  [-0.913, 0, -2.529, 0.913, 3.286, 2.504].forEach((expected, i) => {
    assert.ok(Math.abs(corners[i] - expected) <= 0.001, `${corners[i]} is not near ${expected}`);
  });
});

test('his picture is small', () => {
  const { parts, data } = readModel();
  const [picture] = parts.images;
  const view = parts.bufferViews[picture.bufferView];

  assert.ok(view, 'the picture is not inside the file');
  assert.ok(view.byteOffset + view.byteLength <= data.length, 'the picture is cut off');
  assert.ok(view.byteLength < 200 * 1024, `the picture is ${view.byteLength} bytes`);
});
