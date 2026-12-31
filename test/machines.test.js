import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cabinets, games, glass, grabby, rows } from '../src/content/machines.js';
import { room, things } from '../src/content/room.js';

// Metres. The cabinet files are made to these sizes.
const sizes = {
  standardDeep: { width: 1.0, depth: 0.8 },
  standard: { width: 1.0, depth: 0.5 },
  wide: { width: 1.5, depth: 0.5 },
};
const grabbyDepth = 0.5;

// From left to right. A star marks a dead one.
const planned = {
  'back wall machines front': ['Star Mop', 'Turbo Eel', 'Lunar Dad', 'Ham Quest', 'Void Golf*', 'Crab Law'],
  'back left aisle machines back': ['Ham Quest', 'Star Mop', 'Turbo Eel'],
  'back left aisle machines front': ['Void Golf', 'Crab Law', 'Lunar Dad'],
  'back right aisle machines back': ['Crab Law', 'Void Golf'],
  'back right aisle machines front': ['Star Mop', 'Turbo Eel', 'Ham Quest'],
  'front left aisle machines back': ['Crab Law', 'Void Golf', 'Ham Quest*'],
  'front left aisle machines front': ['Star Mop*', 'Turbo Eel', 'Lunar Dad'],
  'front right aisle machines back': ['Lunar Dad', 'Turbo Eel*', 'Crab Law'],
  'front right aisle machines front': ['Star Mop', 'Grabby'],
};

const near = (actual, expected) => Math.abs(actual - expected) < 1e-9;
const blockNamed = (name) => room.machines.find((machine) => machine.name === name);

// Everything standing in the rows, with the floor it covers.
const standing = [
  ...cabinets.map((cabinet) => ({ ...cabinet, ...sizes[cabinet.shape] })),
  { ...grabby, game: 'Grabby', depth: grabbyDepth },
].map((item) => ({ ...item, left: item.x - item.width / 2, right: item.x + item.width / 2 }));

const rowOf = (block, side) =>
  standing
    .filter((item) => item.block === block && item.side === side)
    .sort((a, b) => a.x - b.x);

const allRows = Object.keys(planned).map((key) => {
  const side = key.slice(key.lastIndexOf(' ') + 1);
  const block = key.slice(0, key.lastIndexOf(' '));
  return { key, block, side, items: rowOf(block, side) };
});

test('every row is filled exactly', () => {
  assert.equal(allRows.flatMap((row) => row.items).length, standing.length);
  for (const { key, block, items } of allRows) {
    const { left, width } = blockNamed(block);
    let edge = left;
    for (const item of items) {
      assert.ok(near(item.left, edge), `${key}: gap or overlap at ${edge}`);
      edge = item.right;
    }
    assert.ok(near(edge, left + width), `${key}: ends at ${edge}`);
  }
});

test('the rows hold the planned games in order', () => {
  for (const { key, items } of allRows) {
    const names = items.map((item) => (item.isDead ? `${item.game}*` : item.game));
    assert.deepEqual(names, planned[key], key);
  }
});

test('every cabinet is inside its block', () => {
  assert.equal(cabinets.length, 27);
  for (const item of standing) {
    const block = blockNamed(item.block);
    assert.ok(item.left >= block.left - 1e-9, `${item.game} at ${item.x}`);
    assert.ok(item.right <= block.left + block.width + 1e-9, `${item.game} at ${item.x}`);
    assert.ok(item.depth <= block.depth, `${item.game} at ${item.x}`);
  }
  // Two sides stand back to back, so their depths add up.
  for (const block of room.machines) {
    const deepest = (side) => Math.max(0, ...rowOf(block.name, side).map((item) => item.depth));
    assert.ok(deepest('front') + deepest('back') <= block.depth + 1e-9, block.name);
  }
});

test('no two neighbours are the same game', () => {
  for (const { key, items } of allRows) {
    assert.ok(items.length > 1, key);
    items.slice(1).forEach((item, i) => assert.notEqual(item.game, items[i].game, key));
  }
});

test('only the six games are used', () => {
  assert.deepEqual(games, {
    'Star Mop': { main: '#8a2c55', lettering: '#ffd23a' },
    'Turbo Eel': { main: '#17706c', lettering: '#c6ff5a' },
    'Lunar Dad': { main: '#a86c1c', lettering: '#fff0c8' },
    'Ham Quest': { main: '#94305f', lettering: '#ffc0a0' },
    'Void Golf': { main: '#26407e', lettering: '#9ce0ff' },
    'Crab Law': { main: '#9c3222', lettering: '#ffe08a' },
  });
  assert.deepEqual(new Set(cabinets.map((cabinet) => cabinet.game)), new Set(Object.keys(games)));
});

test('about one in seven is dead', () => {
  assert.equal(cabinets.filter((cabinet) => cabinet.isDead).length, 4);
  const showingScores = cabinets.filter((cabinet) => cabinet.showsScores);
  assert.equal(showingScores.length, 1);
  assert.equal(showingScores[0].isDead, false);
});

test('one or two blink', () => {
  const blinking = cabinets.filter((cabinet) => cabinet.blinks);
  assert.ok(blinking.length === 1 || blinking.length === 2, `${blinking.length} blink`);
  assert.ok(blinking.every((cabinet) => !cabinet.isDead));
});

// The row a thing is fixed to the front or back of, if any.
const rowUnder = (thing) =>
  allRows.find(({ block, side }) => {
    const { left, width, top, depth } = blockNamed(block);
    const face = side === 'front' ? top + depth : top;
    return near(thing.y, face) && thing.x >= left && thing.x <= left + width;
  });

test('each thing to notice is on one cabinet', () => {
  const landed = {};
  for (const thing of things) {
    const row = rowUnder(thing);
    if (!row) continue;
    const under = row.items.filter(
      (item) => thing.x >= item.left + 0.1 - 1e-9 && thing.x <= item.right - 0.1 + 1e-9,
    );
    assert.equal(under.length, 1, thing.name);
    landed[thing.name] = under[0];
  }
  assert.deepEqual(Object.keys(landed).sort(), [
    'claw machine',
    'coin machine',
    'feeding note',
    'high scores',
    'leaning machine',
    'mop note',
  ]);
  assert.equal(landed['high scores'].showsScores, true);
  assert.equal(landed['claw machine'].game, 'Grabby');
});

test('each three metres of screens has a light', () => {
  assert.equal(rows.length, 10);
  for (const { key, block, side } of allRows) {
    const { left, width } = blockNamed(block);
    const middles = rows
      .filter((row) => row.block === block && row.side === side)
      .map((row) => row.x);
    const expected = Array.from({ length: width / 3 }, (_, i) => left + 1.5 + 3 * i);
    assert.deepEqual(middles, expected, key);
  }
});

test('the glass leans as the cabinets do', () => {
  assert.deepEqual(glass, {
    low: { height: 0.97, back: 0.405 },
    high: { height: 1.52, back: 0.48 },
  });
});
