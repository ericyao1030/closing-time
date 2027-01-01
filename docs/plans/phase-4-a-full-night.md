# Phase 4: A full night, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to carry out this plan. Steps use
> checkbox (`- [ ]`) syntax for tracking. Where that skill and "How to run this
> plan" below differ, this plan wins, because it follows `CLAUDE.md`.

**Goal:** one whole night you can play from the title to the ending, and then play again.

**Architecture:** a new rule part, the Night, holds the story's moments in order and announces what
happens. `src/game/shift.js` runs every part in order, and passes the Night's announcements on to the
Floor and the Raccoon. Tested files decide every word and arrow, and thin browser files show them.

**Tech stack:** plain JavaScript modules, Node 26 and its built-in test tool, Three.js 0.188, Vite and
ESLint. Nothing new is installed.

**Spec:** `docs/specs/phase-4-a-full-night.md`. Read it with this plan. It holds the reasons, the exact
words and what was rejected. Its decisions are settled.

## Global constraints

- No new add-ons, and no new files left out of coverage.
- Test-driven development: see each test fail for the right reason before writing the code that passes it.
  Never weaken, skip or delete a test to make it pass.
- **Keep every existing test unchanged, except those named in "Earlier tests that may change" below.** If
  another one fails, stop and ask the owner.
- 100% coverage of lines, branches and functions.
- Files in `src/rules/`, `src/game/` and `src/content/` never read a clock, pick a random number or touch the
  browser. Time comes in as seconds, and chance as `chance()`.
- **The Night tells, and the others do.** It never changes the Floor or the Raccoon.
- A slow frame must not change what happens. Leftover time goes to the next thing.
- Positions are in metres and angles in radians. Heading 0 faces the back wall, and right is positive.
  "Within" a limit includes the limit.
- Every number that changes how the game feels is in `src/content/tuning.js`. Every line the player reads during
  the night is in `src/content/words.js`, copied exactly from the spec.
- Leave out all sound, the radio, song credits, things to notice, other janitor lines and the final look. Add no
  empty places for them.
- Use plain words in comments, which say why and not what. Use project-relative paths.
- **Never push.** Only the owner does that.

## Review focus

These situations are likely to catch a player out, and the spec only hints at them. Each has a test in the task named.

1. You double-click the light switch in excitement. The second click lands in the dark and must do nothing. (Task 18)
2. You only ever hold the space bar and never click. The lessons must still finish, and so must the night. (Tasks 6 and 20)
3. You are standing on the spot where he sits down in the Slush. You must be able to walk out. (Task 9)
4. You press Escape while the Slush is spreading, or in the middle of a blink. Nothing may move until you come back. (Task 18)
5. Your mop is resting where the Slush arrives. It must be wiped, not stuck under the mop until you leave and return. (Task 5)

## Progress

The main session ticks a wave here, in that wave's last commit. **The first unticked line is where to resume.**

- [x] Wave 1: numbers and places, words, grid sums, session, refilling the floor picture
- [x] Wave 2: Slush, lessons, captions, sight, blocking, the first prank
- [x] Wave 3: his part in the story, pointing, mess dots, the Night
- [x] Wave 4: his look, one frame, who gets the click
- [x] Wave 5: running a whole shift
- [x] Wave 6: screen words, whole-night tests, all the drawing
- [x] Wave 7: game loop, docs
- [x] Wave 8: fixes from the trial run
- [x] Owner's checks passed
- [x] Milestone gate

## Tasks and waves

A wave is a group of tasks done at the same time. No two tasks in a wave change the same file.

| Wave | Task | Main files | Needs |
|---|---|---|---|
| 1 | 1 Numbers, stains and places | `src/content/tuning.js`, `src/content/room.js` | Nothing |
| 1 | 2 Words | `src/content/words.js` | Nothing |
| 1 | 3 Grid sums in their own file | `src/rules/grid.js`, `src/rules/floor.js` | Nothing |
| 1 | 4a Session | `src/game/session.js` | Nothing |
| 1 | 4b Refilling the floor picture | `src/game/floor-picture.js` | Nothing |
| 2 | 5 Slush, blue prints and counts | `src/rules/floor.js`, `src/rules/slush.js` | 1, 3 |
| 2 | 6 Lessons | `src/rules/lessons.js` | 1 |
| 2 | 7 Captions | `src/rules/captions.js` | 1 |
| 2 | 8 Sight | `src/rules/sight.js` | 1 |
| 2 | 9 Blocking the way | `src/rules/player.js` | Nothing |
| 2 | 10 The first prank | `src/rules/raccoon.js`, `src/content/tuning.js` | 1 |
| 3 | 11 His part in the story | `src/rules/raccoon.js` | 5, 10 |
| 3 | 12 Pointing | `src/rules/pointing.js` | 5, 8 |
| 3 | 13 Mess dots | `src/game/mess-picture.js`, `src/browser/floor-surface.js` | 5 |
| 3 | 14 The Night | `src/rules/night.js` | 1 |
| 4 | 15 His look | `src/game/raccoon-look.js` | 11 |
| 4 | 16 One frame | `src/game/frame.js` | 9, 11 |
| 4 | 17 Who gets the click | `src/game/clicks.js` | 8, 11 |
| 5 | 18 Running a shift | `src/game/shift.js` | 5 to 8, 11, 12, 14, 16, 17 |
| 6 | 19 Screen words | `src/game/screen-words.js` | 2, 18 |
| 6 | 20 Whole nights | `test/whole-night.test.js` | 18 |
| 6 | 21 Drawing the floor | `src/browser/floor-surface.js` | 13 |
| 6 | 22 Drawing him | `src/browser/raccoon-shape.js` | 15 |
| 6 | 23 Lights and switch | `src/browser/picture.js`, one call in `src/main.js` | 1 |
| 6 | 24 The page | `index.html`, `src/browser/screen-text.js`, `src/browser/controls.js` | 2, 4a |
| 7 | 25 Game loop | `src/main.js` | 4a, 4b, 19, 21 to 24 |
| 7 | 26 Docs | Three documents | 18 |
| 8 | 27 Fixes from the trial run | Whatever the trial shows | 20, 25 |

```text
Wave 1         Wave 2              Wave 3            Wave 4        Wave 5       Wave 6                Wave 7      Wave 8
1 numbers ---> 6, 7 ------------------------------------------+
          ---> 8 sight ----------> 12 pointing ---------------+
          ---> 10 first prank ---> 11 story ----> 16, 17 -----+--> 18 shift --> 19 words, 20 --+
          -----------------------> 14 Night ------------------+             \-> 26 docs        +--> 25 loop --> 27 --> owner
3 grid ------> 5 Slush ----------> 11, 12                                                      |                   |
                       ----------> 13 dots -------------------------------> 21 floor ----------+               milestone
               9 blocking -----------------------> 16                                          |
                                   11 story -----> 15 look ---------------> 22 him ------------+
1 numbers ----------------------------------------------------------------> 23 lights ---------+
2 words, 4a session ------------------------------------------------------> 24 page -----------+
4b refill -------------------------------------------------------------------------------------+
```

This refines the spec's file list. `slush.js` and `grid.js` keep `floor.js` from growing too long. `shift.js` holds the
order of the whole night, so `frame.js` stays small and its tests stay unchanged. `clicks.js` is the single place that decides
who gets a click, so the label and the click can never disagree. The whole-night tests come before the drawing, because a story that gets stuck is cheaper to fix then.

## Earlier tests that may change

Nothing else in an existing test may change. The spec has the reasons.

| Test | Allowed change | Task |
|---|---|---|
| `tuning numbers match the spec` | New numbers. `firstVisitDelay` goes | 1, 10 |
| `the room matches the spec` | The 17 new stains | 1 |
| `stains need three passes and the rest one` | Its counts become `[1800, 8200, 0, 800]` **(owner, while planning)** | 1 |
| `a player can mop the whole arcade` | `scrubRoute` gets the 17 new stains. `firstLap` gets one more stop, at (1, 1.2) **(owner, while executing)** | 1 |
| `each state has its text`, in `test/session.test.js` | The two `waiting` rows | 4a |
| `his first visit is 20 seconds after it`, `he waits for the first clean`, `he keeps trying until something fits` | Replaced by the tests in task 10 | 10 |
| `a silly visit starts out of view` | Only how it gets past his first visit | 10 |
| `picnicNight` in `test/new-trick.test.js` | Only how it gets past his first visit | 10 |
| `one very long step is the same as many short ones` | Only the chance number, 6 **(owner, while planning)** | 10 |
| `each kind has its own value`, in `test/mess-picture.test.js` | The three dot numbers | 13 |
| `he is lighter when a click would shoo him` | Removed, because a label replaces it | 15 |

## Small choices this plan makes

The spec leaves these open. All are **ours**.

| Question | Choice |
|---|---|
| When does the 1 second of seeing him start to count? | When he starts to stare, and afresh on each try. If it counted while he walked up, he could still trot behind your back. |
| What counts as a cleaned square for the 120? | Every cleaning the Floor already counts, so a pass over a stain counts too. |
| Which moments can he be shooed in after the crash? | Only while he sits in the Slush, and only once. While he trots there, strolls off or sits on the cabinet, clicks go to the mop and bumping into him does nothing. |
| He is leaving and in reach, and so is the switch. | The click goes to him, as in phase 3. No label shows, because a label must say what the click does. |
| The mop is off, but 270 squares or fewer are left. | The arrow still shows. Only the *hint's* arrow goes away. |
| How long is a slow blink? | Lids close over 0.5 seconds, stay shut 0.25 and open over 0.5. The two start 0.75 and 3 seconds after you see him. At the ending he blinks every 4 seconds. |
| His eyes are 31 to 35 degrees to one side in the dark. | The side arrow shows, so that there is no gap between "in view" and "to one side". |
| "Not yet" is waiting its turn, and you click the switch again. | Nothing happens, as if it were showing. |
| How does the Slush measure walking distance? | From square to square along sides and corners, never cutting a machine's corner. |

**A throwaway trial says this can work.** The Slush covered 1,800 squares, reached 4.1 metres and flowed round the machines. Over 240 trial
nights, the first prank was seen for a second by 105 seconds at the latest. Every earlier test passed, apart from those in the table above. His perch, his seat and the
switch all fit the real room, and his stroll is 6.6 metres, long enough for 8 prints.

## Shared shapes of data

Tasks pass these to each other. Use exactly these names.

```js
// src/content/room.js, beside `room`, so that the test of `room` changes only in its stains
places = {
  slushFoot: { x: 10.25, y: 0.85 },
  slushSeat: { x: 9.9, y: 1.9 },
  perch: { x: 7.2, y: 6.3, height: 1.9 },
  lightSwitch: { x: 7.0, y: 6.3, height: 1.7 }, // moved to the wall by the door in phase 6
}

moment   // 'mopping', 'done', 'crash', 'slush', 'last patch', 'lights', 'dark' or 'ended'
side     // where the arrow sits: 'left', 'right', 'up', 'down', or null for hidden
lesson   // 'look', 'walk', 'mop', 'stop', 'stain' or null
hint     // 'mop', 'grime', 'slush', 'switch' or null
target   // who gets a click: 'raccoon', 'switch' or 'mop'
event    // from the Raccoon, as in phase 3, plus { id: null, kind: 'blue print', x, y }

// What the Night is told each frame. shift.js builds it, and the tests write it by hand.
facts = {
  mopOn, hasLearntMop,           // booleans. hasLearntMop: the lesson 'mop' is done
  grimeLeft, grimeWiped,         // squares left; passes done so far tonight, which only rises
  slushLeft, slushInReach,       // squares left; the same without those under him
  slushWiped, hasSpread,         // squares wiped so far; has it stopped spreading
  captionOver,                   // the "Done" caption is neither showing nor waiting
  isHidden, isSeated, isPerched, // where he is
  seesHim, seesCrash, seesEyes,  // what you have in view now
  toSwitch,                      // metres from you to the switch
}

shift = {
  room, places, player, floor, raccoon,           // the first five are what playNight already uses
  night, lessons, captions, pointer,
  mop,                                            // { x, y, on }, where it ended up
  hint, hintAhead, arrow,                         // hintAhead: the hint's target is in view
}
```

## How to run this plan

- Work in the existing worktree `.claude/worktrees/phase-4-a-full-night`, on branch
  `worktree-phase-4-a-full-night`. Don't make a new one. The spec and this plan are only there.
- The main session gives each task to one subagent and writes no code itself. It starts all tasks in a wave together, using
  `superpowers:dispatching-parallel-agents`.
- Give each subagent its task, the global constraints, "Earlier tests that may change", "Small choices", "Shared shapes of data", and the paths of
  the spec and this plan. Tell it to use `superpowers:test-driven-development`, change only its own files, not commit, and report the failing and
  passing output it saw.
- In a shared wave, a subagent runs only its own tests and the older tests of its own files.
- Work through each table one row at a time: write a test, see it fail, make it pass. If a test passes at once, break the code briefly to prove that it can fail.
  Every test uses `node:test` and `node:assert/strict`. Compare decimals to within 1e-9. "Real room" means `src/content/room.js`.
- To check one file's coverage, swap in the names:

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/rules/lessons.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/lessons.test.js
  ```

- A task is done when every row of its table has a passing test that was seen to fail, its file has 100% coverage and `npx eslint` on its files finds nothing.
  Tasks 21 to 25 change files that need a browser. They are done when their checks in the wave gate pass.
- After the wave gate passes, the main session commits each task separately, with the message given in the task.

### The wave gate

The main session runs this once, after every task in the wave is in.

1. `npm test` exits with 0. Every test passes, and coverage shows 100.00 for lines, branches and functions. Every file in `src/` is listed, apart from the six left out by name in `CLAUDE.md`.
2. `npm run lint` exits with 0 and prints no problems.
3. `npm run build` exits with 0.
4. `git diff main -- test/` changes only new files and the tests in "Earlier tests that may change". Read it, rather than only listing the files.
5. The extra checks listed for that wave pass.
6. Run `git add --intent-to-add .` so new files show in the diff. Then use `superpowers:requesting-code-review` on the whole wave, which is `git diff HEAD`. Give the reviewer the spec, this plan and the tasks covered. Report only real, verified problems.
7. If there were real problems, have a subagent fix them, starting with a failing test where the code can be tested, and run the whole gate again.

If a step fails, do not start the next wave. Find the cause with `superpowers:systematic-debugging`. If the gate passes, commit and go straight on.

**Stop and ask the owner only for:** a change to the spec or scope, an earlier test that fails and is not in the table, a test that looks wrong, a new add-on, a blocked permission, anything that cannot be undone, and
the planned stop after wave 8.

### Checking in a browser

Start `npm run dev` and use the address it prints. Bring the tab to the front before clicking, or Chrome may refuse the pointer. A scripted Escape key does not release the pointer, so
use `document.exitPointerLock()`. Afterwards, stop the server, close the browser and delete any files they leave.

**To reach a late moment quickly,** add the line `window.shift = shift;` to `src/main.js` for the check. Then from the console you can, for example, clear most of the grime with `shift.floor.passes.fill(0, 0, 9000)`.
**This line is never committed.** Check with `git diff` that it is gone before the gate's review. The speed check and the full trial night are played without such shortcuts.

---

## Wave 1

### Task 1: Numbers, stains and places

**Result:** every new number and place is in the content files.

**Files:** change `src/content/tuning.js`, `src/content/room.js`, `test/tuning.test.js`, `test/room.test.js`, `test/floor.test.js`, `test/walk-and-mop.test.js`.

Add these to `tuning`. Leave `firstVisitDelay` until task 10, because the Raccoon still uses it.

```js
lookLesson: Math.PI / 2,   // radians turned, left and right together
walkLesson: 2,             // metres
stopLessonTime: 5,         // seconds
firstPrankSquares: 120,    // squares cleaned before he looks for a place
firstPrankSeen: 1,         // seconds in view
firstPrankGiveUp: 15,      // seconds of staring unseen
firstPrankBackup: 90,      // seconds of play
hintAfter: 20,             // seconds without progress
switchProgress: 1,         // metres nearer
arrowHelpsFrom: 270,       // squares left
captionTime: 4,            // seconds
slushSquares: 1800,        // squares
slushTime: 6,              // seconds
crashSideAngle: 120 * Math.PI / 180, // radians; further round is behind you
bluePrints: 8,             // prints
switchReach: 2.5,          // metres
switchAngle: 10 * Math.PI / 180, // radians, counting up and down
darkArrowAfter: 3,         // seconds
darkBlinksTake: 5,         // seconds
darkEndsAfter: 15,         // seconds
eyesAngle: 30 * Math.PI / 180, // radians
raccoonEyeHeight: 0.45,    // metres above whatever he sits on
lidTime: 0.5,              // seconds to close, and to open
lidsShut: 0.25,            // seconds
darkBlinks: [0.75, 3],     // seconds after you see him
endBlinkEvery: 4,          // seconds
```

`Object.freeze` does not freeze a list inside, so freeze `darkBlinks` itself.

Add the 17 stains from the spec to `room.stains`, after the first eight, in the spec's order. Export `places` as in "Shared shapes".

| Test name | Checked |
|---|---|
| `tuning numbers match the spec`, `the room matches the spec` (changed) | The new values |
| `stains need three passes and the rest one` (changed) | `[1800, 8200, 0, 800]` |
| `there are 25 stains, well apart` | 25, and no two middles nearer than 1.5 metres |
| `the story's places match the spec` | `deepEqual` on `places` |
| `the story's places fit the room` | `canStand` at the seat. The slush foot is on open floor. The perch is over the front right aisle machines, and the switch is on their left side (moved to the wall by the door in phase 6) |
| `a player can mop the whole arcade` (changed) | `scrubRoute` has an entry for each of the 25 stains, in an order that is easy to walk. The test's checks stay the same |

**Commit:** `feat: add the numbers and places for a full night`

### Task 2: Words

**Result:** every line the night shows is in one list.

**Files:** create `src/content/words.js` and `test/words.test.js`.

```js
export const words = {
  lessons: { look, walk, mop, stop, stain },
  hints: {                       // a line for each hint. 'mop' has no direction
    mop,                         // the same words as lessons.mop
    grime: { thisWay, ahead }, slush: { thisWay, ahead }, switch: { thisWay, ahead },
  },
  labels: { raccoon, switch },
  captions: { done, blue, tooEarly, lightsOff, lightsOffMessy },
  crash: { here, ahead, left, right, behind },
  ending: { title, made, cleaned, shooed, worked },   // 'Shift over.' and the report's four lines
};
```

**Test:** `the words match the spec` compares the whole of `words` with the spec's text, letter for letter. They are in the spec's "Lessons", "Click labels", "Progress", "Done, and the crash", "The ending" and "Captions".

**Commit:** `feat: write down the words for a full night`

### Task 3: Grid sums in their own file

**Result:** the sums about squares and patches can serve Slush as well as grime.

**Files:** create `src/rules/grid.js` and `test/grid.test.js`. Change `src/rules/floor.js`.

**Produces:**

```js
toSquares(metres)                            // moved
squaresInCircle({ columns, rows }, x, y, across)   // moved
squareAt({ columns }, spot)                  // moved
squareMiddle({ columns }, square)            // new: { x, y }
patches({ columns, marks })                  // every group of squares where marks[square] > 0, touching along sides
tinyPatchesFrom({ columns, marks }, starts, canClear)  // canClear(patch) says whether a patch may go
patchCorners({ columns, marks })             // moved
squareToPointAt(columns, patch)              // moved: { column, row }
```

- This is a move, so behaviour stays the same. `marks` is `floor.passes` for grime. Read it from the floor each time, because an older test swaps it.
- The older tests of the Floor, `first-search` and `tiny-bits` must pass unchanged. They are the real check.
- New tests: `the middle of a square` (square 0 is at 0.05, 0.05, and square 121 of 120 columns is at 0.15, 0.15), `patches touch along sides, not corners`, and `a patch stays if it may not be cleared`.

**Commit:** `refactor: move the grid sums out of the floor`

### Task 4a: Session

**Result:** the page has an ended state, and can start again.

**Files:** change `src/game/session.js` and `test/session.test.js`.

**Produces:** `ended(session)` moves `playing` to `ended`, clears `wantsPointer`, and does nothing in any other state. `isRunning(session)` is true while `playing` or `ended`, because his eyes still blink at the ending.
`createSession()` keeps exactly its three fields.

| Test name | What happens | Result |
|---|---|---|
| `each state has its text` (two rows changed) | `waiting`, not refused and refused | Title "Closing Time", prompts "Click to start your shift" and "Click again to start your shift", no slider |
| `the ending asks you to play again` | `ended`, not refused and refused | Title "", prompts "Click to work it again" and "Click again to work it again", no slider |
| `only a night being played can end` | `ended` in every state | Only `playing` changes. `broken` stays broken |
| `nothing at the ending pauses it` | `pointerLost`, `lookedAway` | Still `ended` |
| `a click at the ending starts a new night` | `clicked`, then `pointerGained` | `'ask'`, then `true` and `playing` |
| `a pointer you did not ask for does not start a new night` | `pointerGained` alone | `false`, still `ended` |
| `the loop runs while playing and at the ending` | `isRunning` in each state | True only for those two |

**Commit:** `feat: end a night and offer another`

### Task 4b: Refilling the floor picture

**Result:** a new night can reuse the picture of the floor, so the 3D scene is made only once.

**Files:** change `src/game/floor-picture.js` and `test/floor-picture.test.js`.

**Produces:** `refillFloorPicture(picture, floor)`. It copies the new floor's grime into the picture's own `dots` and `levels` at once, without fading.

| Test name | Result |
|---|---|
| `a refilled picture looks new` | Mop and fade a floor, then refill from a new one. `dots` and `levels` equal those of a new picture |
| `refilling keeps the same list of dots` | `picture.dots` is the same object, because the drawing holds on to it |

**Commit:** `feat: let a new night reuse the floor picture`

### Wave 1 gate

Run the wave gate. In a browser: the title and "Click to start your shift" show, 25 stains are on the floor, and mopping still works.

---

## Wave 2

### Task 5: Slush, blue prints and counts

**Result:** the Floor can hold, spread and count the new kinds of mess.

**Files:** create `src/rules/slush.js` and `test/slush.test.js`. Change `src/rules/floor.js`.

**Produces:**

```js
// slush.js, which only does sums on the grid
slushOrder(floor, foot, howMany)   // squares in the order they are reached, nearest by walking distance first

// floor.js
planSlush(floor, foot)             // works out the order once. Call it when the night is made
startSlush(floor)
spreadSlush(floor, seconds)        // does nothing until started
hasSpread(floor)
slushLeft(floor)                   // squares
slushInReach(floor)                // squares not blocked by him
missedSlush(floor)                 // like missedPatches, leaving out blocked squares
messKind(floor, column, row)       // now also 'slush' and 'blue print'
floor.grimeWiped, floor.slushWiped // counts that only rise
floor.messesMade, floor.messesCleaned
floor.leftStain, floor.scrubbedStain   // booleans, for the stain lesson
```

- `slushOrder` is Dijkstra's method over floor squares, as in `routes.js`: 0.1 for a side, 0.1 times the square root of 2 for a corner, and a corner step only if both squares beside it are open. Break ties by the lower
  square number. **Do it in `planSlush`, never at the crash,** or the picture would stutter at the best moment.
- After `t` seconds, `Math.round(slushSquares * t / slushTime)` squares have had their Slush.
- Slush and blue prints each get their own record, like `messIds`. When Slush lands, take the square out of any Raccoon Mess and out of `visited`. A mess that loses its last square this way is gone, but does not raise `messesCleaned`.
- `addMess` takes `kind: 'blue print'`. It uses the same 2 by 2 block, lands only on clean floor and touches neither `messes` nor the counts. Clean floor now also means no Slush and no blue print.
- Once it has spread, wiping Slush clears separate patches of 12 or fewer. The first wipe after spreading searches everywhere. Later ones search near what was wiped. Blocked squares count as empty, so a rim round him clears.
- `grimeWiped` counts passes done, tiny bits included. `slushWiped` also counts bits that clear themselves.
- `leftStain` turns true when the mop leaves a stain square that still needs passes. `scrubbedStain` turns true when a stain square reaches 0.

| Test name | Checked |
|---|---|
| `Slush covers exactly a fifth of the real room` | 1,800 different squares, none under a machine. The furthest is 3.5 to 4.5 metres away |
| `it reaches the nearest squares first` | An empty room: walking distance never falls along the order |
| `it flows round a machine` | A small room cut by a machine with one way round: the far side comes after the way round |
| `it spreads over six seconds` | 0 before the start, 900 at 3 seconds, 1,800 at 6 and at 60. `hasSpread` only from 6 |
| `large and small steps spread the same` | Steps of 0.1, 1/60 and 6 seconds give the same squares |
| `a spot you mop stays clean` | Wipe at 2 seconds and spread on. Those squares stay clean |
| `a resting mop wipes Slush as it arrives` | A still, running mop: nothing is left under it |
| `one wipe cleans it` | |
| `it covers a Raccoon Mess` | The mess is gone, `messCount` falls and `messesCleaned` does not change. A mess partly covered and then mopped does count |
| `no square has two kinds` | After a crash over prints and spills |
| `tiny bits of Slush clear once it has spread` | 12 go, 13 stay, and nothing clears by itself while spreading |
| `a thin rim round him clears` | A blocked circle and 10 Slush squares round it: the rim goes, and the Slush under him stays |
| `Slush under him cannot be mopped` | `slushInReach` is 0 and `slushLeft` is not. Unblock, and a mop resting there cleans it at once |
| `blue prints are not Raccoon Messes` | `messCount` and `messesMade` do not change. One wipe cleans them |
| `blue prints land only on clean floor` | Not on grime, Slush or a Raccoon Mess |
| `messes made and cleaned are counted once each` | A trail of 10 prints is 1. One that lands on nothing is 0 |
| `progress counts only its own kind` | Wiping prints changes neither `grimeWiped` nor `slushWiped` |
| `leaving a stain half scrubbed is noticed` | `leftStain` only once the mop has left. `scrubbedStain` after the third pass |

**Commit:** `feat: spread Slush and count the night's messes`

### Task 6: Lessons

**Result:** the right lesson shows, one at a time.

**Files:** create `src/rules/lessons.js` and `test/lessons.test.js`.

**Produces:**

```js
createLessons(allDone = false)
stepLessons(lessons, { turned, walked, mopOn, byClick, leftStain, scrubbedStain }, seconds)
currentLesson(lessons)   // a lesson or null
hasLearntMop(lessons)
```

`turned` and `walked` are for this frame, and never below 0. `byClick` says that a click, not the space bar, has the mop on.

| Test name | Checked |
|---|---|
| `the lessons come in order` | look, walk, mop, stop, then null |
| `looking adds up left and right` | An eighth of a turn each way finishes it, and a hair less does not |
| `walking adds up to two metres` | 1.99 does not, 2 does |
| `a lesson already done never shows` | Mop and walk before looking: after looking, neither shows |
| `"stop" goes after five seconds` | Counted only while it shows. 4.9 no, 5 yes |
| `"stop" goes when the mop goes off` | |
| `the space bar skips "stop"` | Mop first on with `byClick` false: it never shows, even after a later click |
| `only "stop" times out` | An hour changes none of the others |
| `the stain lesson waits for the others` | `leftStain` early: it shows only after "stop" |
| `the stain lesson goes for good` | Once `scrubbedStain` is true, and never shows if that came first |
| `a second night has no lessons` | `createLessons(true)`: always null, and `hasLearntMop` is true |

**Commit:** `feat: teach one control at a time`

### Task 7: Captions

**Result:** captions take turns.

**Files:** create `src/rules/captions.js` and `test/captions.test.js`.

**Produces:** `createCaptions()`, `say(captions, words)`, `interrupt(captions, words)`, `isSaying(captions, words)` (showing or waiting), `captionNow(captions)` (words or null), `clearCaptions(captions)`, `stepCaptions(captions, seconds)`.

| Test name | Checked |
|---|---|
| `a caption shows for four seconds` | There at 3.9, gone at 4 |
| `a second one waits its turn` | It starts as the first ends, and gets its own 4 seconds |
| `the crash never waits` | `interrupt` replaces what is showing at once. Anything waiting comes after it |
| `leftover time goes to the next one` | One step of 5 seconds leaves the second with 3 |
| `clearing removes them all` | |

**Commit:** `feat: let captions take turns`

### Task 8: Sight

**Result:** the game knows when you are looking at the switch, and at his eyes.

**Files:** change `src/rules/sight.js` and `test/sight.test.js`.

**Produces:**

```js
turnTowards(player, spot)              // signed, from -PI to PI. Right is positive
liftTowards(player, spot)              // how far your view must tilt up to be level with spot.height; below 0 is down
isLookingAtSwitch(player, lightSwitch, machines)
seesEyes(player, eyes)                 // eyes: { x, y, height }
```

| Test name | Checked |
|---|---|
| `turning is counted the shorter way` | Left below 0, right above 0, and right after three full spins |
| `the switch works within 2.5 metres` | 2.4 yes, 2.6 no, along the floor |
| `you must look within 10 degrees of it` | 9 yes and 11 no, to the side, up and down |
| `the switch works only from its own end` | From the right-hand end and across the machine: no (moved to the wall by the door in phase 6) |
| `its own surface never hides it` | From 1,000 spots left of the machine and within reach, facing it: always yes |
| `eyes count within 30 degrees, up and down too` | 29 yes and 31 no, each way |

**Commit:** `feat: tell when you look at the switch or his eyes`

### Task 9: Blocking the way

**Result:** you cannot walk through him in the Slush, and can never be trapped by him.

**Files:** change `src/rules/player.js` and `test/player.test.js`.

**Produces:** `stepPlayer(player, room, seconds, wishes, solid = null)`. `solid` is a spot. It stops you like a machine `raccoonWidth` across, but never stops the mop.

If your body already overlaps him at the start of the step, he does not block you for that step. Nothing needs remembering: once you are clear, you can't get back in.

| Test name | Checked |
|---|---|
| `he stops you like a machine` | Walk at him from each side: you stop 0.45 metres from his middle |
| `you slide along him` | Walking at an angle |
| `he does not stop the mop` | The mop reaches 1.4 metres, straight through him |
| `standing where he sits never traps you` | From 200 spots overlapping him, walking any one way gets you clear. Walking back does not get you in |

**Commit:** `feat: stop the player at the raccoon in the Slush`

### Task 10: The first prank

**Result:** his first prank is planned, and he waits until you see it.

**Files:** change `src/rules/raccoon.js`, `src/content/tuning.js`, `test/tuning.test.js`, `test/raccoon-visits.test.js`, `test/new-trick.test.js`. Create `test/first-prank.test.js`.

**Produces:** nothing new to call. `createRaccoon` starts with the plan, and he still says `'waiting'` until he first comes out. `startVisit` cancels the plan, so older tests that start a visit are unaffected.

- **Looking for a place:** from 120 cleanings (`floor.cleanings`), try at once and then every second. Use `findPlace` with the `trot` trick's own place. Never trot with five messes on the floor.
- **Staring:** the trot's usual 2 second stare becomes one that ends when both the 2 seconds and the 1 second in view are done. It works like `waitToBeSeen`: check the view every `followPart`, and leave no crumb of rounding.
- **15 seconds unseen:** he leaves, squeezes under and looks for a place again straight away, without the usual hiding time.
- **The backup:** at exactly 90 seconds of play, if he has not been seen for 1 second, he drops what he is doing and does the `sit` trick. He starts from where he is, or from a gap if he is under the machines. Split a long step at that moment.
  If the mop is under 0.8 metres from you, he tries the trot and then the sit again each second.
- **Over:** when he has been seen for 1 second and the prank has ended, when you shoo or bump him out of it, or when the backup has ended. A click while he is already leaving is not a shoo. Remember the prank as his last one, so the next one differs.
- Remove `firstVisitDelay`. Keep `anythingCleaned` in `floor.js`, because an older test uses it.

| Test name | What happens | Result |
|---|---|---|
| `he waits for 120 squares` | 119 cleanings for a minute, then one more | He is `waiting`, then comes out to trot |
| `he waits until the streak is in view` | The only clean line is behind you. Then you turn round | Nothing, then he comes out within a second |
| `he stares until you have seen him` | You look away for 6 seconds, then at him | He crosses 1 second after you look |
| `he always stares for two seconds` | You watch him all along | He crosses at 2 seconds |
| `unseen, he gives up and tries again` | You never look | At 15 seconds he leaves with no prints. Once under, he looks for a place again without hiding |
| `at 90 seconds he sits by your mop` | Nothing mopped, and the mop is off | At 89.9 he is `waiting`. At 90 he is on his way, and then sits |
| `he comes straight from wherever he is` | At 90 seconds he is going, staring unseen, leaving | He heads for the mop from that spot, without a jump |
| `someone he has shown himself to gets no backup` | Seen for 1 second by 89 seconds | He carries on trotting |
| `with the mop too close he keeps trying` | The mop is 0.5 metres away at 90 seconds, then 1.4 | He waits, then comes within a second |
| `a shoo ends the first prank for good` | Shoo at each step of it, and walk into him | The grudge grows by one. He hides 8 to 15 seconds, and there is no backup at 90 |
| `with five messes he does not trot` | | Only the backup |
| `large and small steps give the same first prank` | Steps of 0.001, 1/60 and 0.1, and one of 120 seconds, with a still player | The same events, place and time |

For the older tests, change only what the table of allowed changes says:

- `a silly visit starts out of view` and `picnicNight` begin with `startVisit` for an ordinary `sit`, which leaves no mess, then wait until he is `hidden`. What they check stays the same.
- For `one very long step…`, use a chance number for which he never comes within a metre of the player, as its comment promises. 19 and 28 worked in our trial. Check yours, and don't trust ours.

**Commit:** `feat: plan his first prank so you see it`

### Wave 2 gate

Run the wave gate. In a browser: mop a streak, turn round, and he comes out, stares and trots over it. Reload and stand still. He comes to sit by your mop at about 90 seconds.

---

## Wave 3

### Task 11: His part in the story

**Result:** the story can send him home, into the Slush and up onto his cabinet.

**Files:** change `src/rules/raccoon.js`. Create `test/raccoon-story.test.js`.

**Produces:**

```js
sendHome(raccoon, player)            // no more pranks tonight. If he is out, he leaves as if by himself
isHidden(raccoon)                    // under the machines, and not on his way in or out
comeOutBlue(raccoon, foot, seat)     // out of the gap nearest `foot`, trot to `seat`, and sit for good
strollToPerch(raccoon, perch)        // get up, stroll to the gap nearest `perch` leaving blue prints, hop up and stay
isSeated(raccoon), isPerched(raccoon)
solidSpot(raccoon)                   // { x, y } while he sits in the Slush, or null
wouldShoo(raccoon, player)           // canShoo, and he is not already leaving. For the label
raccoon.isBlue
```

- In the Slush he is `doing: 'sitting'`, so `sittingOn` blocks the floor under him as before. New names for what he does: `'strolling'`, `'hopping up'` and `'perched'`.
- `sendHome` clears `carrying` and `cup`, keeps `shoos` and the grudge as they are, and cancels the planned first prank. If he is on top of a machine, he hops down first. If he is already leaving, he carries on.
- **Shooing in the story:** `canShoo` is true only while he sits in the Slush and has not been tried. `shooRaccoon` then adds 1 to `shoos` and nothing else. Bumping never shoos him.
- **The 8 blue prints** are placed like his muddy ones: one every `printGap` metres walked, by turns left and right of his way. They follow his route round corners. Place them by distance, not by frame.
- Hopping up takes `squeezeTime`. During it, the rules keep him at the gap, as they keep him on top while he hops down.

| Test name | Checked |
|---|---|
| `he goes home from anything he is doing` | From every step of every prank and silly place, and while squeezing out and in: he ends `isHidden`, with no new mess, no standing cup, and `shoos` and shares unchanged |
| `a half-finished trail keeps its prints` | |
| `he does no more pranks` | Ten minutes after `sendHome`, still hidden. The same if he never came out, or with the first prank planned |
| `he comes out by the slush machine, blue` | From (10.25, 1.0). Seated at (9.9, 1.9) within 2 seconds, and still there after an hour |
| `you can try to shoo him once` | `wouldShoo` and `canShoo` are true, then both false. He has not moved, and `shoos` is one higher |
| `on his way he cannot be shooed` | While trotting there, strolling, hopping up and perched, by click or by bump |
| `he is solid only while he sits in the Slush` | Not during an ordinary sit |
| `he strolls off leaving eight prints` | 8 events with `id: null`, 0.3 metres apart along his way, by turns either side |
| `he ends on his cabinet` | At (7.2, 6.3), height 1.9, `isPerched`, for good |
| `large and small steps give the same story` | The same events and places for 0.001, 1/60, 0.1 and one long step |

**Commit:** `feat: give the raccoon his part in the story`

### Task 12: Pointing

**Result:** the arrow knows what it points at and where it sits.

**Files:** create `src/rules/pointing.js` and `test/pointing.test.js`.

**Produces:**

```js
createPointer()                               // remembers the patch it chose
patchToPointAt(pointer, floor, player, kind)  // kind: 'grime' or 'slush'. A spot, or null if none is left
sideOf(player, spot, machines)                // a side: null in view, 'left', 'right', or 'up' if behind a machine
sideOfEyes(player, eyes)                      // a side, also 'down'
crashDirection(player, foot, machines)        // 'here', 'ahead', 'left', 'right' or 'behind'
```

| Test name | Checked |
|---|---|
| `it takes the nearest patch` | Of three, in a straight line, using the square each patch points at |
| `it keeps its patch until that square is clean` | Walk nearer to another: no change. Clean the square: it chooses again |
| `it searches only when it must` | A second call with the target still dirty does not call the whole-floor search. Count reads of `floor.passes`, as `first-search.test.js` does |
| `it leaves out Slush under him` | |
| `a new kind means a new choice` | Grime, then Slush |
| `the arrow hides when the target is in view` | 34 degrees each way, at 0.5 and 11 metres |
| `it takes the shorter turn` | 36 and 170 degrees each way, and after two full spins |
| `it points up when a machine is in the way` | |
| `his eyes: left, right, up and down` | 31 degrees to a side gives that side. Facing him, but too low gives `'up'`, too high gives `'down'`, and within 30 gives null |
| `the crash says where it was` | In view, behind a machine, 36 and 120 degrees each way, and 121 |

**Commit:** `feat: point at what the player needs`

### Task 13: Mess dots

**Result:** Slush and blue prints can be told apart from the other messes in the picture.

**Files:** change `src/game/mess-picture.js`, `test/mess-picture.test.js` and `src/browser/floor-surface.js`.

Five kinds in equal steps: `print` 51, `popcorn` 102, `drink` 153, `slush` 204, `blue print` 255. Zero is still no mess.

- `each kind has its own value` (changed) uses the three new numbers.
- `Slush and blue prints have their own values` (new) uses a real `startSlush` and `addMess`.

The floor's drawing reads the kinds in equal steps, so change it in the same commit: `r * 5.0 + 0.5`, and blend five shares instead of three. Both new kinds are a flat bright blue for now. Task 21 does the rest.

**Commit:** `feat: make room for blue in the mess dots`

### Task 14: The Night

**Result:** the whole story is in one file, and moves only forwards.

**Files:** create `src/rules/night.js` and `test/night.test.js`. It imports only `tuning`.

**Produces:**

```js
createNight()                       // night.moment is 'mopping'
stepNight(night, facts, seconds)    // returns announcements, in order
turnOffLights(night)                // true and goes dark in 'lights'; otherwise false and changes nothing
hintNow(night, facts)               // a hint or null
arrowWants(night, facts)            // 'crash', 'patch', 'switch', 'eyes' or null
eyesOpen(night)                     // 0 shut to 1 open
```

| From | When | Announces | To |
|---|---|---|---|
| mopping | `grimeLeft` is 0 | `'all clean'` | done |
| done | `captionOver` and `isHidden` | `'crash'` | crash |
| crash | `hasSpread` | nothing | slush |
| slush | `isSeated` and `slushInReach` is 0 | `'only his patch'` | last patch |
| last patch | `slushLeft` is 0 and `isPerched` | `'lights'` | lights |
| lights | `turnOffLights` | nothing. The caller acts on `true` | dark |
| dark | 5 seconds after first `seesEyes`, or 15 seconds unseen | `'ended'` | ended |

It also announces `'he is blue'` once, the first time `isSeated` and `seesHim` are both true. At most one moment ends in each step, so `shift.js` can act on each announcement before the next.

| Test name | Checked |
|---|---|
| `each moment ends only on its own cue` | For each row, all other facts set to true or 0: nothing moves until its own cue |
| `the night never goes back` | 1,000 rounds of facts picked by a seeded chance: the moment's place in the list never falls |
| `the crash waits for the caption and for him` | Each alone is not enough |
| `he gets up only when it has stopped spreading` | `slushInReach` is 0 while still in `crash`: nothing |
| `the last patch needs both` | Slush gone with him still strolling, and the other way round |
| `he is announced as blue once` | |
| `a hint comes after 20 seconds` | 19.9 none, 20 yes, for mopping, Slush, last patch and lights |
| `progress takes the hint away` | Each row of the spec's progress table, and the 20 seconds start again |
| `nearer the switch means a metre nearer` | 0.9 no and 1 yes, from the nearest you were at your last progress. Walking away and back is no progress |
| `other things are not progress` | Facts that do not name the right count change nothing |
| `no hint before "Click to start mopping" is done` | 60 seconds with `hasLearntMop` false. Then 20 more are needed |
| `each moment starts its own 20 seconds` | |
| `with the mop off the hint is to start it` | `'mop'` for grime and Slush, never for the switch |
| `no hints in the other moments` | done, dark and ended, after an hour |
| `the arrow helps with the last 270` | 271 no, 270 yes, for grime and, once spread, for Slush. Also with the mop off |
| `a hint brings the arrow` | grime, Slush and switch. Not for `'mop'` with 271 left |
| `the arrow points at the crash until you see it` | It wins over a patch, and stops for good once `seesCrash` |
| `the arrow finds his eyes after three seconds` | 2.9 no, 3 yes, and gone for good once seen |
| `looking at him ends it after two slow blinks` | Seen at 1 second. Counting from then: fully shut at 1.3 and 3.6, fully open at 0.7, 2.1 and 4.3, and `'ended'` at 5. Looking away changes nothing |
| `looking late still gets both blinks` | Seen at 14 seconds: ends at 19 |
| `never looking ends it at 15 seconds` | Eyes open all along |
| `he goes on blinking at the ending` | One blink every 4 seconds. At no moment before `dark` are the eyes less than fully open |
| `the lights go out only in time` | `turnOffLights` is false in every other moment, `dark` included |

**Commit:** `feat: tell the story of the night`

### Wave 3 gate

Run the wave gate. In a browser: muddy prints, popcorn and drinks still have their usual colours.

---

## Wave 4

### Task 15: His look

**Result:** he looks blue, hops up and blinks.

**Files:** change `src/game/raccoon-look.js` and `test/raccoon-look.test.js`.

**Produces:** `raccoonLook(raccoon, player, floor, eyes = 1)`. His look gains `blue` (boolean) and `eyes` (0 to 1), and loses `lighter`.

| Test name | Checked |
|---|---|
| `he is lighter when a click would shoo him` | Removed, with the code |
| `he turns blue in the Slush` | False before `comeOutBlue`, true ever after |
| `he strolls low, then stares from his cabinet` | `'going'` while strolling. `'upright'`, height 1.9 and turned to you when perched |
| `he hops up smoothly` | Halfway: half the height, and halfway between the gap and the perch |
| `his eyes close as he is told` | 1 by default, and 0.5 passed through |

**Commit:** `feat: show him blue and blinking`

### Task 16: One frame

**Result:** he can block your way while you play.

**Files:** change `src/game/frame.js`. Create `test/story-frame.test.js`.

`playFrame(night, seconds, wishes, solid = null)` passes `solid` to `stepPlayer`. `playNight` gives it `solidSpot(raccoon)`. Nothing else changes, and `test/frame.test.js` and `test/raccoon-frame.test.js` pass unchanged.

| Test name | Checked |
|---|---|
| `you cannot walk through him in the Slush` | Through `playNight`: you stop, and he stays |
| `a try to shoo him leaves the mop alone, and the next click works it` | The first click leaves the mop as it was. The second switches it |

**Commit:** `feat: make him solid in the Slush`

### Task 17: Who gets the click

**Result:** the label and the click always agree.

**Files:** create `src/game/clicks.js` and `test/clicks.test.js`.

**Produces:**

```js
clickTarget({ player, raccoon, room, places })  // 'raccoon' if canShoo, else 'switch' if you look at it, else 'mop'
clickLabel(shift)                               // 'raccoon', 'switch' or null. Null for a raccoon who is already leaving, and in 'dark' and 'ended'
```

| Test name | Checked |
|---|---|
| `the raccoon comes first` | Both in reach |
| `then the switch, then the mop` | |
| `a leaving raccoon takes the click without a label` | Also when the switch is in reach |
| `there is no label in the dark` | |

**Commit:** `feat: decide who gets a click`

### Wave 4 gate

Run the wave gate. In a browser: he no longer turns lighter when you walk up to him, and shooing still works.

---

## Wave 5

### Task 18: Running a shift

**Result:** a whole night runs from start to finish without a browser.

**Files:** create `src/game/shift.js` and `test/shift.test.js`.

**Produces:**

```js
createShift({ room, places, routes, lists, chance, lessonsDone })   // the shift. Its mop is already in front of you
playShift(shift, seconds, wishes)                                   // plays one frame
report(shift)                                                       // { made, cleaned, shooed, worked: 0 }
```

`playShift` does this, in order:

1. Judge the click with `clickTarget`, before anything moves. In `dark` and `ended`, drop walking, clicking and the space bar. In `ended`, drop looking too.
2. A click on the switch never reaches the mop. If `turnOffLights` says true: switch the mop off, drop the space bar for this frame, and clear the captions. If false: say `tooEarly`, unless `isSaying` it already.
3. `playNight`. Then `spreadSlush`.
4. `stepLessons`, using how far the player really moved, and `stepCaptions`.
5. Build `facts`. `stepNight`, and act on what it announces:

| Announcement | What happens |
|---|---|
| `'all clean'` | `sendHome`, and say `done` |
| `'crash'` | `startSlush`, `comeOutBlue`, and `interrupt` with the crash line for `crashDirection` |
| `'he is blue'` | Say `blue` |
| `'only his patch'` | `strollToPerch` |
| `'lights'` | Say `lightsOffMessy` if `messCount` is over 0, or else `lightsOff` |

6. Set `hint`, `hintAhead` and `arrow`. `hintAhead` is about the hint's own target, and `arrow` is about what `arrowWants` says.

His eyes are at the perch, `raccoonEyeHeight` above it. Ask `patchToPointAt` only when a patch is wanted.

| Test name | What happens | Checked |
|---|---|---|
| `the last grime sends him home` | Clear all but one square with him sitting elsewhere, then mop it | He leaves, the caption is `done`, `shoos` is unchanged |
| `the crash comes four seconds later` | He is hidden already | Not at 3.9. At 4: Slush, caption and blue raccoon |
| `the crash waits for him to go` | He is halfway across a trail when the last grime goes | No crash until he is hidden |
| `the crash says where it was` | Five directions | Each line of `words.crash` |
| `Raccoon Messes do not hold anything up` | Five of them on the floor throughout | The crash and the lights still come. The caption is `lightsOffMessy` |
| `the switch too early` | Click it in every earlier moment, with the mop on and off | Lights stay on, the mop is untouched, and one caption however many clicks |
| `the switch in time` | | `dark`, mop off, no captions |
| `an excited second click does nothing` | Click in the next frame, and every frame until the end | Still `dark`. The mop stays off, and the night ends as usual |
| `in the dark you can only look` | Wish for everything | Heading and tilt change. Place and mop do not |
| `the space bar never uses the switch` | | |
| `a pause freezes everything` | Steps of 0 seconds, halfway through the Slush, a caption, his stroll and a blink | Nothing changes, and it carries on as an unpaused twin does |
| `the last patch is cleaned at once if the mop is on it` | Mop resting beside him as he gets up | No Slush left there |
| `the report counts what happened` | Two trails, one mopped and one covered by Slush, three shoos, one more click while he leaves, and the try in the Slush | `{ made: 2, cleaned: 1, shooed: 4, worked: 0 }` |
| `the arrow and the hint can point at different things` | Slush hint due, and the crash never seen | The arrow points at the crash |
| `large and small steps tell the same story` | The same wishes in steps of 1/120 and 1/30, with a still player | The same moments in the same order, each within a tenth of a second |
| `a new night starts fresh` | `createShift` again with `lessonsDone: true` | Door, 9,000 dirty squares, mop off, `mopping`, no raccoon, zero counts, no lesson |

**Commit:** `feat: run a whole shift from grime to lights out`

### Wave 5 gate

Run the wave gate. The game does not use the shift yet, so no browser check is needed.

---

## Wave 6

### Task 19: Screen words

**Result:** what the page must show is worked out in one tested place.

**Files:** create `src/game/screen-words.js` and `test/screen-words.test.js`.

**Produces:** `screenWords(shift)`, which returns `{ caption, line, label, arrow, report }`:

- `caption`, `line` and `label` are words or `''`. `line` is the hint if there is one, or else the lesson.
- `arrow` is a side or null.
- `report` is null until `ended`. Then it is `{ title, lines: [[words, number], ...] }`, four lines in the spec's order.
- In `dark`, only the arrow shows. In `ended`, only the report does.

| Test name | Checked |
|---|---|
| `each lesson has its words` | All five |
| `a hint takes a lesson's place` | |
| `a hint says which way` | "this way" and "in front of you" for each of the three. "Click to start mopping" has no direction |
| `each label has its words` | |
| `only the arrow shows in the dark` | |
| `the report comes at the ending` | Title, four lines in order, and the last is always 0 |

**Commit:** `feat: work out the words on screen`

### Task 20: Whole nights

**Result:** proof that every kind of player reaches the ending.

**Files:** create `test/night-player.js` (the pretend players) and `test/whole-night.test.js`. Change nothing in `src/`. If a night gets stuck, report it with its player and chance number.

**Uses:** only `playShift` and wishes. It reads the shift, but never changes it.

Play in steps of 1/30 of a second, in the real room, with seeded chance. Follow the style of `test/many-nights.test.js`: `routesTo` plans walks, turning is no faster than 0.1 a frame, and after 8 seconds without arriving the player picks another point.
To clean, walk to within mop's reach of the nearest missed patch and swing. For the ending: walk to 1.5 to 2.3 metres left of the switch (moved to the wall by the door in phase 6), look at it, click, then look up at his eyes.

| Player | How they play | Nights |
|---|---|---|
| Tidy | Turns to him within 5 metres and shoos him. Mops up his messes | 6 |
| Bystander | Ignores him. Never looks up in the dark | 6 |
| Dawdler | Does nothing for the first 100 seconds, then stops for 30 seconds every two minutes | 6 |
| Space bar | Holds the space bar and only clicks on the switch | 6 |

| Test name | Checked |
|---|---|
| `every night reaches the ending` | Within 25 minutes. Name the player, the number and the moment if not |
| `the moments come in order` | All eight, once each |
| `his first prank is in view within two minutes` | He has been in view for 1 second in all, in every night |
| `a player who stops gets a hint` | The Dawdler, 20 seconds after each last progress, once the mop lesson is done |
| `the Slush is all gone before the lights` | |
| `the report matches what was seen` | Shoos and messes counted by the test itself |
| `you can play again straight away` | One night of each player is followed by a second with `lessonsDone: true`. It ends too, with no lesson shown and its own counts |

Play the nights once, and let every test read the results. Report how long the nights took and how long the test takes. If it takes over 30 seconds, report that too.

**If the steady nights are far from four minutes,** only report it. A pretend player is no judge of pace, and the owner decides.

**Commit:** `test: play whole nights from grime to lights out`

### Task 21: Drawing the floor

**Files:** change `src/browser/floor-surface.js`.

**Produces:** `lightFloor(surface, isLit)`, which makes the whole floor black when false, reflections included.

- Slush is bright blue and keeps its shine, unlike other messes. Blue prints are the same blue, but matt. Slush must be easy to tell from a pink drink, even in dark corners.
- Skip the blur's cost where nothing shines, as now.

**Commit:** `feat: draw bright blue Slush`

### Task 22: Drawing him

**Files:** change `src/browser/raccoon-shape.js`.

**Produces:** `lightRaccoon(shape, isLit)`. When false, only his eyes can be seen. The dark mask behind them, his fur and all cups go black or hide.

- `look.blue` gives him a plain blue body. Remove `lighter` and its colours.
- `look.eyes` squashes his eyes from full height to a thin line, and hides them at 0.

**Commit:** `feat: draw him blue and blinking`

### Task 23: Lights and switch

**Files:** change `src/browser/picture.js`, and its one call in `src/main.js`.

**Produces:** `createPicture(holder, room, places, onLost)` and `lightRoom(picture, isLit)`.

- The switch is a pale box about 0.15 metres across with a small steady glow, at `places.lightSwitch`, on the machine's left side (moved to the wall by the door in phase 6).
- Dark means the lamp, the bounced light, the tube, the pink strip, the screens, the dark strips and the switch are all out. Lit puts everything back exactly as it was.
- In `src/main.js`, change only the `createPicture` call, so that the game keeps working. Task 25 does the rest.

**Commit:** `feat: add the light switch and the dark`

### Task 24: The page

**Files:** change `index.html`, `src/browser/screen-text.js`, `src/browser/controls.js`.

**Produces:** `showScreenWords(screenWords, isPlaying)` in `screen-text.js`, and `hasMouse()` in `controls.js`, which is `window.matchMedia('(any-pointer: fine)').matches`.

- Captions at the bottom, `line` just above, the label just under the middle. Each has a dark, half see-through backing, sits in its own place and hides when empty. They never overlap, even at 800 by 500.
- The arrow is one shape, turned and moved to the left, right, top or bottom edge.
- While paused, hide them all. The pause screen gains the spec's three rows of controls, shown whenever the slider is. That way `sessionText` keeps its shape.
- The ending: title, four lines with numbers in a column, then the session's prompt. It fades in over 1 second, and the page's usual dimming is off, so his eyes stay bright. His eyes must not be covered when he is in the middle of the view.
- Write to the page only when the words change, because this runs every frame.
- Clicks pass through all of it to the game.

**Commit:** `feat: lay out the words on screen`

### Wave 6 gate

Run the wave gate. In a browser: the old game still starts, mops and pauses. The switch shows on its machine, and the pause screen lists the controls. The rest of tasks 21 to 24 can't show until the game loop uses it, so its checks are in the wave 7 gate.

---

## Wave 7

### Task 25: Game loop

**Result:** the full night is in the game.

**Files:** change `src/main.js`.

- [ ] **First,** before the 3D and pointer checks: if `hasMouse()` is false, call `cannotPlay` with "The arcade needs a keyboard and a trackpad or mouse. Come back on a laptop."
- [ ] Make the routes once. Make the shift with `createShift` and `Math.random`, and use `playShift` in each frame, inside the part that is timed.
- [ ] After the rules: update both floor pictures. Draw him with `raccoonLook(..., eyesOpen(shift.night))`. Show `screenWords(shift)`. Set the lights for the floor, him and the room from the moment: out in `dark` and `ended`.
- [ ] When the moment becomes `ended`, `change(ended)` and let the pointer go. Run the loop while `isRunning(session)`, so his eyes go on blinking. Stop counting speed at the ending.
- [ ] When `change` takes the session from `ended` to `playing`, make a new shift with `lessonsDone: true`, call `refillFloorPicture`, and put the lights on. Keep the 3D scene, the look speed and the speed count.
- [ ] Pausing hides the words. Pausing in the dark works as usual.

**Commit:** `feat: play a full night from title to ending`

### Task 26: Docs

**Result:** the documents match what was built.

**Files:** change `docs/architecture.md`, `docs/specs/phase-1-setup-and-mopping.md` and `docs/specs/phase-3-the-raccoon.md`.

- [ ] `docs/architecture.md`: the lessons, captions, arrow and clicks have parts of their own, and `src/game/shift.js` passes the Night's announcements on. Correct "Player… works out what a click will do", which is now `src/game/clicks.js`.
- [ ] Phase 1 spec, beside the stains: phase 4 raised them from 8 to 25.
- [ ] Phase 3 spec, beside the first visit and the lighter shape: phase 4 replaced them with the planned first prank and the click label.
- [ ] Check that `CLAUDE.md`'s table of left-out files is still right. It should need no change.

**Commit:** `docs: record how a full night fits together`

### Wave 7 gate

Run the wave gate. Extra checks in scripted Chrome, on the packed game with `npx vite preview` where possible, with no console errors and a screenshot of each:

- The title and "Click to start your shift". A refused pointer shows "Click again to start your shift".
- Each lesson in turn. Then a hint after 20 seconds of standing still, and the arrow at the left, right and top.
- "Click to shoo him" shows and works. "Turn off lights" shows and says "Not yet…" early on.
- The crash seen, and from behind you. The Slush spreads round the machines, and he comes out blue and sits.
- You can't walk through him. The first click on him does nothing, and the next works the mop.
- He strolls off, leaves blue prints and climbs his cabinet. The last patch can be mopped.
- The lights go out. **Only** his eyes show: look round the whole room for anything still lit, including reflections. The arrow, two slow blinks, then the report.
- "Click to work it again" gives a fresh, lit, filthy night with no lessons. Do this three times. `renderer.info.memory` is the same each time.
- Pause in the Slush, in the dark and in the middle of a caption. Everything freezes, the words hide and the controls list shows.
- Lose the window's focus at the ending. Nothing changes.
- The phone message, using the browser's phone view.

---

## Wave 8

### Task 27: Fixes from the trial run

**Result:** the night reads clearly and meets the speed limits.

**Files:** mostly `src/browser/` and `index.html`, and others only if the trial shows the need. Any change to a rule or to `src/game/` starts with a failing test.

This is one task, because each fix depends on the last. Change one thing at a time, and look again.

- [ ] **Step 1: The look.** In still pictures, in light and dark places: Slush beside a drink, blue prints beside muddy ones, his blue, the switch from the door, and every piece of text over clean floor and over Slush.
- [ ] **Step 2: A whole night,** normal speed, from title to ending with `?speed`, driven by a script and without shortcuts. Write down the readout and how long each moment took. Then start another night.
- [ ] **Step 3: Tougher.** From the last grime to the ending with `?speed=hard` and the processor slowed 4 times, using Chrome's `Emulation.setCPUThrottlingRate`.
- [ ] **Step 4: Fix what missed the limits** in the normal run: at least 95% on time, no more than 1% hitches, and rules never over 4 ms. First find out whether the rules or the drawing are to blame. Look first at the crash and at each new choice of patch for the arrow, because both touch many squares.
  For drawing, follow "If it is too slow" in the phase 2 spec. **Never replace the real reflections or change an owner's number without asking.**

**Commits:** one for each fix, such as `fix: make the switch easier to find`.

### Wave 8 gate

Run the wave gate and the wave 7 extra checks again. Report both sets of trial numbers as **an early warning only**, never as a pass.

**Then stop.** Tick wave 8, commit, and give the owner the next section in full, with the trial numbers and the length of the scripted night above it. Every item is **not checked yet**.

---

## Stop: the owner's checks

*The main session copies this to the owner after wave 8.*

**Everything here is "not checked yet" until you have done it.** If something is wrong, write down what you saw and where. You don't need to know why.

**Open the game.** In a terminal, from the main project folder:

```bash
cd .claude/worktrees/phase-4-a-full-night
npm run dev
```

Open the address it prints. Press Ctrl+C in the terminal when you have finished.

**1. A whole night,** in Chrome with the trackpad. Load the page afresh, note the time and play steadily, without hurrying.

- [ ] *Not checked yet:* the lessons told you what to do, one at a time.
- [ ] *Not checked yet:* you saw his first prank happen, and it was funny.
- [ ] *Not checked yet:* the crash came as a surprise.
- [ ] *Not checked yet:* you could always tell what to do next.
- [ ] *Not checked yet:* his eyes were the last thing you saw, and it was funny, not scary.
- [ ] *Not checked yet:* you reached the shift report. It took ______ minutes. About four is the goal.
- [ ] *Not checked yet:* a click started a fresh night, without lessons.

**2. Getting stuck on purpose**

- [ ] *Not checked yet:* start mopping, then stand still for 20 seconds. A hint shows, and it goes away when you mop.
- [ ] *Not checked yet:* click the light switch early. It is on the wall by the door, on the handle's side. He says "Not yet", and your mop stays as it was.

**3. Normal speed check, in Chrome**

- [ ] *Not checked yet:* plug in the laptop and close other programs. Add `?speed` to the end of the address and press Enter. Make the window full screen with Control + Command + F. Play until the Slush is mopped up, swinging the view fast for ten seconds while it spreads.
  Press Escape and copy down the numbers. They pass if **On time** is at least 95%, **Hitches** is no more than 1%, and **Longest rules** is no more than 4 ms.
- [ ] *Not checked yet:* you noticed no stutter. Any is a fail, whatever the numbers say.

**4. Chrome and Safari**

- [ ] *Not checked yet:* a whole night works in Safari too, with one pause in the Slush and one in the dark.

**5. After the merge and push only**

- [ ] *Not checked yet:* open `https://ericyao1030.github.io/closing-time/` and play a full night.

**Worth doing, but not needed to finish:** let one new person play, without helping them. Write down where they get lost.

Paste your results and numbers into the session.

### After the owner reports

- Fix one thing at a time through a subagent, using the rules in task 27. Run the wave 8 gate, commit, and ask the owner to repeat **only** the checks the fix could affect.
- The owner kept the night at about four minutes, so the number of stains stays at 25.
- Changing anything marked **owner** in the spec needs the owner's yes. Update the spec, the number and its test in the same commit.
- When items 1 to 4 all pass, tick "Owner's checks passed" and run the milestone gate.

---

## Milestone gate

1. Run the wave gate on the finished work, reviewing the whole branch (`git diff main...HEAD`).
2. From a clean start, `npm ci`, `npm test`, `npm run lint` and `npm run build` all exit with 0. The packed game opens with `npx vite preview` and plays from title to ending, then starts again, with no console errors.
3. Check every item under "Done when" in the spec and in phase 4 of `docs/roadmap.md`, saying how each was checked:
   - All tests pass with 100% coverage, and lint finds no problems.
   - A test plays a whole night, and then another (task 20).
   - The first prank is in view before two minutes (task 20), and a hint comes after 20 seconds without progress (tasks 14 and 20).
   - The builder played a night in a browser and reported its speed numbers (task 27).
   - The owner has passed checks 1 to 4 above.
4. These stay **not checked**: the public link, until after the merge and push. Edge and Firefox, until phase 7. A laptop about five years old, until phase 6.
5. Tick the milestone and commit. Then use `superpowers:finishing-a-development-branch`. The owner decides when to merge, and only the owner pushes. Give the prompt for phase 5 from `docs/roadmap.md`, with the public link check above it.
