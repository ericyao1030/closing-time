export function createSession() {
  return { state: 'waiting', wantsPointer: false, refused: false };
}

export function clicked(session) {
  if (session.state === 'broken') return 'nothing';
  if (session.state === 'playing') return 'mop';
  session.wantsPointer = true;
  session.refused = false;
  return 'ask';
}

export function pointerGained(session) {
  // Two quick clicks ask twice, and the second answer must not drop the pointer.
  if (session.state === 'playing') return true;
  if (!session.wantsPointer) return false;
  session.wantsPointer = false;
  session.refused = false;
  session.state = 'playing';
  return true;
}

export function pointerLost(session) {
  if (session.state === 'playing') session.state = 'paused';
}

export function lookedAway(session) {
  // A pointer handed over now would start play behind the player's back.
  session.wantsPointer = false;
  pointerLost(session);
}

export function pointerRefused(session) {
  // Leaves wantsPointer set: a browser can refuse and then hand it over anyway.
  if (session.wantsPointer) session.refused = true;
}

export function ended(session) {
  if (session.state !== 'playing') return;
  session.state = 'ended';
  session.wantsPointer = false;
}

export function isRunning(session) {
  // His eyes still blink at the ending.
  return session.state === 'playing' || session.state === 'ended';
}

export function sessionText(session) {
  const again = session.refused ? ' again' : '';
  if (session.state === 'paused') {
    return { title: 'Paused', prompt: `Click${again} to carry on`, slider: true };
  }
  if (session.state === 'waiting') {
    return { title: 'Closing Time', prompt: `Click${again} to start your shift`, slider: false };
  }
  if (session.state === 'ended') {
    return { title: '', prompt: `Click${again} to work it again`, slider: false };
  }
  return { title: '', prompt: '', slider: false };
}

export function broke(session) {
  session.state = 'broken';
  session.wantsPointer = false;
}
