import { test } from 'node:test';
import assert from 'node:assert/strict';
import { broke, clicked, createSession, lookedAway, pointerGained, pointerLost, pointerRefused, sessionText } from '../src/game/session.js';

test('the night waits for a click', () => {
  assert.deepEqual(createSession(), { state: 'waiting', wantsPointer: false, refused: false });
});

test('a click asks for the pointer but does not start', () => {
  const session = createSession();
  assert.equal(clicked(session), 'ask');
  assert.equal(session.state, 'waiting');
  assert.equal(session.wantsPointer, true);
});

function playing() {
  const session = createSession();
  clicked(session);
  pointerGained(session);
  return session;
}

test('playing starts when the pointer arrives', () => {
  const session = createSession();
  clicked(session);
  assert.equal(pointerGained(session), true);
  assert.equal(session.state, 'playing');
  assert.equal(session.wantsPointer, false);
});

test('a click while playing is for the mop', () => {
  const session = playing();
  assert.equal(clicked(session), 'mop');
  assert.equal(session.state, 'playing');
  assert.equal(session.wantsPointer, false);
});

test('losing the pointer pauses', () => {
  const session = playing();
  pointerLost(session);
  assert.equal(session.state, 'paused');
});

test('looking away pauses', () => {
  const session = playing();
  lookedAway(session);
  assert.equal(session.state, 'paused');
});

test('losing the pointer before starting changes nothing', () => {
  const session = createSession();
  pointerLost(session);
  assert.equal(session.state, 'waiting');
});

function paused() {
  const session = playing();
  pointerLost(session);
  return session;
}

test('a click resumes and is not for the mop', () => {
  const session = paused();
  assert.equal(clicked(session), 'ask');
  assert.equal(session.state, 'paused');
  assert.equal(pointerGained(session), true);
  assert.equal(session.state, 'playing');
});

test('leaving before the pointer arrives keeps it paused', () => {
  for (const session of [createSession(), paused()]) {
    const before = session.state;
    clicked(session);
    lookedAway(session);
    assert.equal(pointerGained(session), false);
    assert.equal(session.state, before);
  }
});

test('a refusal asks for another click', () => {
  for (const session of [createSession(), paused()]) {
    const before = session.state;
    clicked(session);
    pointerRefused(session);
    pointerRefused(session);
    assert.equal(session.state, before);
    assert.match(sessionText(session).prompt, /again/);
  }
});

test('a pointer that comes after a refusal still counts', () => {
  const session = createSession();
  clicked(session);
  pointerRefused(session);
  assert.equal(pointerGained(session), true);
  assert.equal(session.state, 'playing');
  // The refusal was answered, so the next pause must not mention it.
  pointerLost(session);
  assert.equal(sessionText(session).prompt, 'Click to carry on');
});

test('a late refusal changes nothing', () => {
  const session = playing();
  pointerRefused(session);
  pointerLost(session);
  assert.equal(sessionText(session).prompt, 'Click to carry on');
});

test('another click clears the refusal', () => {
  const session = createSession();
  clicked(session);
  pointerRefused(session);
  clicked(session);
  assert.doesNotMatch(sessionText(session).prompt, /again/);
});

test('broken stays broken', () => {
  const asked = createSession();
  clicked(asked);
  for (const session of [createSession(), asked, playing(), paused()]) {
    broke(session);
    assert.equal(session.state, 'broken');
    assert.equal(clicked(session), 'nothing');
    assert.equal(pointerGained(session), false);
    pointerLost(session);
    pointerRefused(session);
    lookedAway(session);
    assert.equal(session.state, 'broken');
    assert.equal(clicked(session), 'nothing');
    assert.equal(pointerGained(session), false);
  }
});

test('each state has its text', () => {
  const cases = [
    ['waiting', false, '', 'Click to start', false],
    ['waiting', true, '', 'Click again to start', false],
    ['playing', false, '', '', false],
    ['broken', false, '', '', false],
    ['paused', false, 'Paused', 'Click to carry on', true],
    ['paused', true, 'Paused', 'Click again to carry on', true],
  ];
  for (const [state, refused, title, prompt, slider] of cases) {
    const text = sessionText({ state, wantsPointer: false, refused });
    assert.deepEqual(text, { title, prompt, slider }, `${state}, refused: ${refused}`);
  }
});

test('a second answer for the same pointer keeps it', () => {
  const session = createSession();
  clicked(session);
  clicked(session);
  pointerGained(session);
  assert.equal(pointerGained(session), true);
  assert.equal(session.state, 'playing');
});
