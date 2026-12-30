// Passes what the browser says on to the game, and decides nothing itself. Left
// out of the coverage check because it needs real browser events.

export function canHoldPointer() {
  return 'requestPointerLock' in document.documentElement;
}

// Phones and most tablets have nothing but fingers.
export function hasMouse() {
  return window.matchMedia('(any-pointer: fine)').matches;
}

export function createControls(holder, heard) {
  const held = () => document.pointerLockElement === holder;

  window.addEventListener('keydown', (event) => {
    if (heard.key(event)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => heard.keyUp(event.code));

  document.addEventListener('mousemove', (event) => {
    if (held()) heard.move(event.movementX, event.movementY);
  });
  // A drag into or out of the slider is aimed by the browser at what holds both
  // ends, so look at where the press landed and lifted, or it would start play.
  // A drag let go outside the window may be aimed at the document, which has no
  // `closest`.
  const barred = (event) => Boolean(event.target.closest?.('[data-no-start]'));
  let dragBarred = false;
  document.addEventListener('mousedown', (event) => { dragBarred = barred(event); });
  document.addEventListener('mouseup', (event) => { dragBarred ||= barred(event); });
  // Browsers send "click" for the main button only.
  document.addEventListener('click', (event) => {
    if (!dragBarred && !barred(event)) heard.click();
  });
  // A two-finger tap is a right click, and its menu would get in the way of play.
  document.addEventListener('contextmenu', (event) => {
    if (held()) event.preventDefault();
  });

  document.addEventListener('pointerlockchange', () => {
    if (held()) heard.gained();
    else heard.lost();
  });
  document.addEventListener('pointerlockerror', () => heard.refused());

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) heard.away();
  });
  window.addEventListener('blur', () => heard.away());

  return {
    askForPointer() {
      // Some browsers answer with a promise and others with nothing. A refusal
      // may arrive here and as an event too, and the game counts it once.
      holder.requestPointerLock()?.catch((error) => {
        console.warn('The browser did not hand over the pointer:', error);
        heard.refused();
      });
    },
    letPointerGo() {
      document.exitPointerLock();
    },
  };
}
