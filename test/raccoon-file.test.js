import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readModel } from './model-file.js';

// Measured from the points themselves, because the file's own note of its size could be stale.
function cornersOf(points) {
  const along = [0, 1, 2].map((axis) => points.filter((_, i) => i % 3 === axis));
  return [...along.map((values) => Math.min(...values)), ...along.map((values) => Math.max(...values))];
}

test('his shape is the one we chose', () => {
  const { points, triangles } = readModel('raccoon.glb');

  assert.equal(triangles.length / 3, 1172);
  assert.equal(points.length / 3, 2392);
  const corners = cornersOf(points);
  [-0.913, 0, -2.529, 0.913, 3.286, 2.504].forEach((expected, i) => {
    assert.ok(Math.abs(corners[i] - expected) <= 0.001, `${corners[i]} is not near ${expected}`);
  });
});

test('his picture is small', () => {
  const { parts, data } = readModel('raccoon.glb');
  const [picture] = parts.images;
  const view = parts.bufferViews[picture.bufferView];

  assert.ok(view, 'the picture is not inside the file');
  assert.ok(view.byteOffset + view.byteLength <= data.length, 'the picture is cut off');
  assert.ok(view.byteLength < 200 * 1024, `the picture is ${view.byteLength} bytes`);
});
