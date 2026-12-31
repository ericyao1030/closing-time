import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// How a .glb names its kinds of number, how long each is, and how many make one item.
const kinds = {
  5123: { size: 2, read: 'readUInt16LE' },
  5125: { size: 4, read: 'readUInt32LE' },
  5126: { size: 4, read: 'readFloatLE' },
};
const widths = { SCALAR: 1, VEC2: 2, VEC3: 3 };

// Reads one model from public/models. A .glb is a 12-byte start, then a list of parts as text,
// then the numbers and pictures. The text and the numbers each begin with their length and kind.
export function readModel(name) {
  const file = readFileSync(join(import.meta.dirname, '../public/models', name));
  const textLength = file.readUInt32LE(12);
  const parts = JSON.parse(file.toString('utf8', 20, 20 + textLength));
  const data = file.subarray(20 + textLength + 8);

  const numbers = (accessor) => {
    const { bufferView, byteOffset = 0, componentType, count, type } = parts.accessors[accessor];
    const view = parts.bufferViews[bufferView];
    const { size, read } = kinds[componentType];
    const width = widths[type];
    const start = (view.byteOffset ?? 0) + byteOffset;
    const step = view.byteStride ?? width * size;
    return Array.from({ length: count * width }, (_, i) =>
      data[read](start + Math.floor(i / width) * step + (i % width) * size));
  };

  const [{ attributes, indices }] = parts.meshes[0].primitives;
  const points = numbers(attributes.POSITION);
  return {
    bytes: file.length,
    parts,
    data,
    points,
    facing: numbers(attributes.NORMAL),
    // Three points each. A file with no list of them simply uses its points in order.
    triangles: indices === undefined ? Array.from({ length: points.length / 3 }, (_, i) => i) : numbers(indices),
  };
}
