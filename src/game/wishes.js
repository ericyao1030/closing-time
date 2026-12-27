import { tuning } from '../content/tuning.js';

// The browser's names for keys go by where they sit, so WASD keeps its shape on
// any keyboard layout.
const forwardKeys = ['KeyW', 'ArrowUp'];
const backKeys = ['KeyS', 'ArrowDown'];
const rightKeys = ['KeyD', 'ArrowRight'];
const leftKeys = ['KeyA', 'ArrowLeft'];
const mopKey = 'Space';
const gameKeys = new Set([...forwardKeys, ...backKeys, ...rightKeys, ...leftKeys, mopKey]);

export function createInput() {
  return { held: new Set(), right: 0, down: 0, click: false };
}

export function pressKey(input, { code, repeat, metaKey, ctrlKey, altKey }) {
  // A Mac may never say a key was let go while Command is down, so forget them
  // all rather than walk for ever.
  if (metaKey) {
    input.held.clear();
    return false;
  }
  // With Control or Alt held, the press is a shortcut meant for the browser.
  if (ctrlKey || altKey || !gameKeys.has(code)) return false;
  // Repeats of a key forgotten in a pause must not set you walking again. They
  // still must not scroll the page.
  if (!repeat) input.held.add(code);
  return true;
}

export function releaseKey(input, code) {
  input.held.delete(code);
}

export function clickMop(input) {
  // Each click switches the mop, so two before the next frame leave it as it was.
  input.click = !input.click;
}

export function movePointer(input, right, down) {
  input.right += right;
  input.down += down;
}

export function forgetInput(input) {
  input.held.clear();
  forgetWaiting(input);
}

export function takeWishes(input, slider) {
  const speed = tuning.lookSpeed * slider;
  // What is over the limit is dropped, not saved, or the view would carry on
  // turning by itself.
  const limit = tuning.largestLookInFrame;
  const look = (pixels) => Math.min(Math.max(pixels * speed, -limit), limit);
  const wishes = {
    forward: push(input, forwardKeys, backKeys),
    sideways: push(input, rightKeys, leftKeys),
    turn: look(input.right),
    // Screens count downwards and looking up is positive. Taking from 0 avoids
    // JavaScript's "minus zero".
    tilt: 0 - look(input.down),
    click: input.click,
    holdMop: input.held.has(mopKey),
  };
  forgetWaiting(input);
  return wishes;
}

// Held keys stay, because they are still down. Movement and clicks are spent.
function forgetWaiting(input) {
  input.right = 0;
  input.down = 0;
  input.click = false;
}

// One way or the other, or neither when both are held.
function push({ held }, one, other) {
  const any = (codes) => Number(codes.some((code) => held.has(code)));
  return any(one) - any(other);
}
