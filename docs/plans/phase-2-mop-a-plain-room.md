# Phase 2: Mop a plain room, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to carry out this plan. Steps use
> checkbox (`- [ ]`) syntax for tracking. Where that skill and "How to run this
> plan" below differ, this plan wins, because it follows `CLAUDE.md`.

**Goal:** a rough 3D arcade that you can walk around and mop using only a
trackpad, ready for the owner to judge whether it feels good and runs smoothly.

**Architecture:** the tested rules from phase 1 stay in charge. New files in
`src/game/` make every decision that needs no browser, such as when to pause.
Thin files in `src/browser/` listen, draw and show text. `src/main.js` joins them
in the game loop.

**Tech stack:** plain JavaScript modules, Node 26 and its built-in test tool,
Three.js 0.188 with its `Reflector` mirror, Vite and ESLint.

**Spec:** `docs/specs/phase-2-mop-a-plain-room.md`. Read it with this plan. It
holds the reasons, the look and what was rejected. Its decisions are settled.

## Global constraints

- **Three.js 0.188** is the only new add-on. Anything else needs the owner.
- Test-driven development: see each test fail for the right reason before writing
  the code that passes it. Never weaken, skip or delete a test to make it pass.
- 100% coverage of lines, branches and functions. Only these may be left out:
  `src/main.js`, `src/browser/controls.js`, `src/browser/picture.js`,
  `src/browser/floor-surface.js` and `src/browser/screen-text.js`. Keep them thin:
  a decision belongs in `src/game/`.
- Phase 1 tests change only as Task 2 lists. The tiny-bit tests never change.
- Files in `src/rules/`, `src/game/` and `src/content/` never read a clock, pick a
  random number or touch the browser.
- Angles are in radians, except the view height, which Three.js wants in degrees.
  Turning right and looking up are positive.
- In 3D, `x` is the room's `x`, `z` is the room's `y`, and up is `y`. One unit is
  one metre.
- Leave out sound, the raccoon, other messes, the crash, hints, the arrow, the
  title, control teaching, click labels, volume, credits, the phone message,
  detailed machines and the radio. Add no empty places for them.
- Use plain words in comments, which say why and not what. Use project-relative
  paths.
- **Never push.** Only the owner does that.

## Review focus

These situations are likely to catch a player out, and the spec implies them
without spelling them out. Each has a test in the task named.

1. You hold W and press Command. A Mac may never report that W was let go, so you
   would walk for ever. Command must forget held keys. (Task 5)
2. You hold W and the up arrow, then let go of one. You keep walking. (Task 5)
3. You keep a key held through a pause. Its automatic repeats must not count as a
   new press. (Task 5)
4. You click twice in one frame. The mop must end as it began. (Task 5)
5. The browser hands over the pointer after you have switched to another tab. The
   game must stay paused and let the pointer go. (Task 6)

## Progress

The main session ticks a wave here, in that wave's last commit. **The first
unticked line is where to resume.**

- [x] Wave 1: Three.js, new numbers
- [x] Wave 2: tilt, cheaper search, wishes, session, speed, floor dots
- [x] Wave 3: one frame, controls, picture, floor surface, page
- [x] Wave 4: game loop, docs
- [x] Wave 5: first fixes from the trial run
- [x] Owner's checks passed, except those the owner skipped: Firefox, Edge and a second
  "feels good" go on another day
- [x] Milestone gate

## Tasks and waves

A wave is a group of tasks done at the same time. No two tasks in a wave change
the same file.

| Wave | Task | Main files | Needs |
|---|---|---|---|
| 1 | 1 Three.js | `package.json`, `package-lock.json`, `eslint.config.js` | Nothing |
| 1 | 2 New numbers | `src/content/*.js`, four phase 1 test files | Nothing |
| 2 | 3 Looking up and down | `src/rules/player.js` | 2 |
| 2 | 4 Cheaper search | `src/rules/floor.js` | 2 |
| 2 | 5 Wishes | `src/game/wishes.js` | 2 |
| 2 | 6 Session | `src/game/session.js` | Nothing |
| 2 | 7 Speed sums | `src/game/speed.js` | Nothing |
| 2 | 8 Floor dots | `src/game/floor-picture.js` | 2 |
| 3 | 9 One frame of rules | `src/game/frame.js` | 3, 4 |
| 3 | 10 Controls | `src/browser/controls.js` | 1, 5 |
| 3 | 11 Room, lights and mop | `src/browser/picture.js` | 1, 2 |
| 3 | 12 Floor surface | `src/browser/floor-surface.js` | 1, 8 |
| 3 | 13 Page text | `index.html`, `src/browser/screen-text.js` | 1, 6 |
| 4 | 14 Game loop | `src/main.js`, one line of `index.html` | 3 to 13 |
| 4 | 15 Docs | Four documents | The finished waves 1 to 3 |
| 5 | 16 Fixes from the trial run | Whatever the trial shows | 14 |

```text
1 Three.js -----------------> 10, 11, 12, 13 --\
2 numbers --> 3, 4 --> 9 ------------------------> 14 --> 16 --> owner --> milestone
         \--> 5 --> 10                          /
          \-> 8 --> 12                         /
6 session --> 13,  7 speed -------------------/          15 docs (beside 14)
```

This plan adds two things to the spec's file list. `src/game/frame.js` holds the
time limit and the order of the rules, so that both are tested and the loop stays
thin. A few sizes join `tuning.js`, so the picture and the floor share them.

## How to run this plan

- Work in the existing worktree `.claude/worktrees/phase-2-mop-a-plain-room`, on
  branch `worktree-phase-2-mop-a-plain-room`.
- The main session gives each task to one subagent and writes no code itself. It
  starts all tasks in a wave together, using
  `superpowers:dispatching-parallel-agents`.
- Give each subagent its task, the global constraints, and the paths of the spec
  and this plan. Tell it to use `superpowers:test-driven-development`, change only
  its own files, not commit, and report the failing and passing output it saw.
- In a shared wave, a subagent runs only its own tests. Task 8 loads
  `src/rules/floor.js` while Task 4 is changing it, so if that import breaks, wait
  and run it again. Do not touch that file.
- Work through each table one row at a time: write a test, see it fail, make it
  pass. Every test uses `node:test` and `node:assert/strict`. Compare decimals to
  within 1e-9.
- To check one file's coverage, swap in the names:

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/game/wishes.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/wishes.test.js
  ```

- After the wave gate passes, the main session commits each task separately with
  the message given in the task.

### The wave gate

The main session runs this once, after every task in the wave is in.

1. `npm test` exits with 0. Every test passes, and coverage shows 100.00 for
   lines, branches and functions. Every file in `src/` is listed, apart from those
   left out by name.
2. `npm run lint` exits with 0 and prints no problems.
3. The extra checks listed for that wave pass.
4. Run `git add --intent-to-add .` so new files show in the diff. Then use
   `superpowers:requesting-code-review` on the whole wave, which is
   `git diff HEAD`. Give the reviewer the spec, this plan and the tasks covered.
   Report only real, verified problems.
5. If there were real problems, have a subagent fix them, starting with a failing
   test where the code can be tested, and run the whole gate again.

If a step fails, do not start the next wave. Find the cause with
`superpowers:systematic-debugging`. If the gate passes, commit and go straight on.

**Stop and ask the owner only for:** a change to the spec or scope, a test that
looks wrong, a new add-on, a blocked permission, anything that cannot be undone,
and the planned stop after wave 5.

### Checking in a browser

Start `npm run dev` and use the address it prints. While writing this plan we
tried these in scripted Chrome:

- Bring the tab to the front before clicking. Without that, Chrome refused the
  pointer once.
- Moving the scripted mouse turns the view, and holding keys works.
- A scripted Escape key does **not** release the pointer. Use
  `document.exitPointerLock()` instead. Only the owner can check the real key.

Stop the server and close the browser afterwards. Delete any files they leave.

---

## Wave 1

### Task 1: Three.js

**Result:** the project can use Three.js, and lint knows which files may touch the
browser.

**Files:** change `package.json`, `package-lock.json` and `eslint.config.js`.

- [ ] **Step 1:** run `npm install three@0.188`. It must appear under
  `dependencies`, because players download it.
- [ ] **Step 2: See lint fail.** Create `src/main.js` holding
  `document.title = 'x';`. `npm run lint` must report that `document` is not
  defined.
- [ ] **Step 3:** add this to the list in `eslint.config.js`, with a comment saying
  that leaving the rules out makes lint catch them if they touch the browser:

  ```js
  {
    files: ['src/main.js', 'src/browser/*.js'],
    languageOptions: {
      globals: {
        window: 'readonly', document: 'readonly', console: 'readonly',
        performance: 'readonly', requestAnimationFrame: 'readonly',
      },
    },
  },
  ```

  Browser files reach anything else through `window.`, so no extra add-on is
  needed for this.
- [ ] **Step 4:** lint now passes. Copy the same line to `src/rules/try.js`: lint
  must still fail there. Delete both files, and lint passes again.

**Commit:** `build: add Three.js`

### Task 2: New numbers

**Result:** the new speed, reach and view numbers are in place, and the phase 1
tests agree with them.

**Files:** change `src/content/tuning.js`, `src/content/room.js`,
`test/tuning.test.js`, `test/room.test.js`, `test/player.test.js` and
`test/walk-and-mop.test.js`.

**Produces:** in `tuning`, `walkSpeed` becomes 2.0 and `mopReach` becomes 1.4.
These are new:

```js
eyeHeight: 1.6,                       // metres
viewHeight: 68,                       // degrees, top to bottom of the screen
lookDownLimit: 75 * Math.PI / 180,    // radians
lookUpLimit: 60 * Math.PI / 180,      // radians
lookSpeed: 0.0022,                    // radians for each pixel
slowestLook: 0.25,                    // slider, times lookSpeed
fastestLook: 3,                       // slider, times lookSpeed
largestLookInFrame: 0.5,              // radians
longestFrame: 0.1,                    // seconds
fadeTime: 0.2,                        // seconds for a mopped spot to fade one pass
wallHeight: 3.2,                      // metres
machineHeight: 1.9,                   // metres
lampHeight: 3.1,                      // metres; the lamp is over the room's middle
mopLift: 0.1,                         // metres, when the mop is off
```

`room.start` gains `tilt: -25 * Math.PI / 180`, which looks down.

- [ ] **Step 1: Update the two tests that list the numbers.** Put the values above
  in `tuning numbers match the spec`, and the tilt in `the room matches the spec`.
  Run both files and see those two tests fail.
- [ ] **Step 2: Change the two content files.** Those two tests now pass. Remove the
  note calling walking speed a guess. `npm test` must now fail in exactly these 12
  tests, because the old speed or reach is written into them. If any other test
  fails, stop and report it.
- [ ] **Step 3: Change only these expectations in `test/player.test.js`:**

  | Test | New values |
  |---|---|
  | `you walk at walking speed` | Ends at (3, 4) |
  | `a diagonal is no faster` | Moved 2 m |
  | `half a push is half speed` | Moved 1 m |
  | `backward and left work` | Walk for 0.5 s each way, not 1 s, or the wall stops you. (3, 5), then (2, 5) |
  | `you walk the way you face` | (5, 4) |
  | `you slide along a machine` | `x` is 3 + 1/√2 |
  | `you do not stick to a machine` | (3.4, 3.25), and (3, 5.25) |
  | `the mop is 0.9 m in front` | Rename to `the mop is 1.4 m in front`. (4.5, 1.8) |
  | `the mop passes a corner to open floor` | (4.5, 1.8) |
  | `a quick turn is split up` | Gaps of no more than 0.07 m |

- [ ] **Step 4: Change `test/walk-and-mop.test.js`.** In
  `a fast swing leaves no gaps`, check squares from 1.2 to 1.6 m away, instead of
  0.7 to 1.1. In `a player can mop the whole arcade`, `firstLap` still works, so
  leave it alone. Only the scrubbing spots move, to 1.4 m from each stain:

  ```js
  const scrubRoute = [
    { stain: [11.0, 6.3], walk: [[11, 4.9]] },
    { stain: [7.2, 8.4], walk: [[11, 7.9], [5.8, 8.4]] },
    { stain: [3.2, 7.8], walk: [[4.6, 7.8]] },
    { stain: [1.0, 3.3], walk: [[1, 7.8], [1, 4.7]] },
    { stain: [3.5, 1.8], walk: [[1, 1.8], [2.1, 1.8]] },
    { stain: [6.0, 4.8], walk: [[6, 1.8], [6, 3.4]] },
    { stain: [8.4, 4.6], walk: [[6, 4.6], [7.0, 4.6]] },
    { stain: [10.2, 1.2], walk: [[6, 4.6], [6, 1.8], [8.8, 1.2]] },
  ];
  ```

  Change none of its checks. It still starts with 9,000 dirty squares, uses only
  player wishes and ends with none.
- [ ] **Step 5:** `npm test` passes all 60 tests with 100% coverage.

**Commit:** `feat: walk faster and mop further ahead`

### Wave 1 gate

Run the wave gate. Extra checks:

- `package.json` has only `three` added.
- `git diff HEAD --stat` shows no change to `test/floor.test.js`.
- The changed phase 1 tests match the tables above, and nothing else in them moved.

---

## Wave 2

### Task 3: Looking up and down

**Result:** the Player has a tilt that stops at both limits and never moves the mop.

**Files:** change `src/rules/player.js`. Add tests to the end of
`test/player.test.js`.

**Produces:** `player.tilt`, which `createPlayer` already copies from `room.start`.
`stepPlayer` takes one new wish, `tilt`, in radians.

The older tests pass no tilt, and need no change because it affects nothing else.
Don't add a fallback value for it. New tests use their own room, whose start
includes `tilt: 0`.

| Test name | Wishes | Result |
|---|---|---|
| `looking up tilts the view up` | tilt 0.2 | `player.tilt` is 0.2 |
| `you cannot look past the lower limit` | tilt -5, then 0.1 | -75°, then 0.1 above that |
| `you cannot look past the upper limit` | tilt 5, then -0.1 | 60°, then 0.1 below that |
| `looking up or down never moves the mop` | Same start, tilt 0 and tilt -1 | Both paths are equal, and so are both players' `x`, `y` and `heading` |

**Done when:** each test was seen failing first. For the last, which passes at once,
briefly make reach depend on tilt and see it fail. Then undo that.

**Commit:** `feat: let the player look up and down`

### Task 4: Cheaper search for tiny missed bits

**Result:** the same results as before for much less work in each frame.

**Files:** change `src/rules/floor.js`. Create `test/tiny-bits.test.js`. Do not touch
`test/floor.test.js`.

**Produces:** no change to any function other files use.

**How it works:**

- The first call that cleans anything still searches the whole floor, as now. The
  floor remembers that this has been done.
- After that, start only from the squares just cleaned and the squares touching them
  along a side. A cleaned stain square can still be dirty, so it counts too.
- Grow each patch from there. Give up when it passes `tinyPatchSquares`, or when a
  square needs more than one more pass. Don't grow the same patch twice in one call.
- `missedPatches` keeps its whole-floor search.

- [ ] **Step 1: Write the comparison test**, named
  `the cheaper search matches a plain search of the whole floor`. The test keeps its
  own plain copy of the passes and cleans it independently: the mop circle, leaving
  and coming back, then a whole-floor search after every clean. After every move,
  each square must equal `passesLeft`.

  ```js
  const small = {
    width: 3, depth: 3, stainWidth: 0.6,
    machines: [{ left: 1, top: 1, width: 0.5, depth: 0.3 }],
    stains: [{ x: 0.6, y: 0.6 }, { x: 2.2, y: 2 }],
  };
  // A repeatable stand-in for chance: the same seed gives the same numbers.
  function numbersFrom(seed) {
    let state = seed;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }
  ```

  Use seeds 1 to 40, each with 150 moves. Start at (1.5, 1.5). Each move adds
  `(next() - 0.5) * 0.8` to `x`, then the same to `y`, both kept from 0 to 3. The mop
  is on when `next() < 0.8`. Also count the tiny patches that the plain search
  clears, and check that there are more than 100, so the test cannot pass without
  meeting any. Our trial found 231.

- [ ] **Step 2: Prove the test works.** It passes with the old code, because results
  must not change. Now write the new search, starting **only from the squares just
  cleaned**. The comparison must fail.
- [ ] **Step 3: Add the touching squares.** The comparison passes. `node --test
  test/floor.test.js` must still fail in three tests: `12 ordinary squares clear
  themselves`, `touching at a corner does not join patches` and `a clean floor has no
  missed patches`.
- [ ] **Step 4: Add the first full search.** Both test files pass, with 100% coverage
  of `src/rules/floor.js` when both are run together.
- [ ] **Step 5: Measure.** With a throwaway script outside the project, time a
  0.5-radian swing over dirty floor after the first clean, using the old and new
  code. Report both. Our trial gave a worst time of 1.76 ms before and 0.14 ms after.

**Commit:** `perf: search for tiny missed bits only where something changed`

### Task 5: Wishes

**Result:** held keys, clicks and pointer movement become the wishes the Player
understands.

**Files:** create `src/game/wishes.js` and `test/wishes.test.js`.

**Produces:**

```js
createInput()                    // -> input. Others use it only through these functions
pressKey(input, keyEvent)        // keyEvent: { code, repeat, metaKey, ctrlKey, altKey }
                                 // -> true if the page must not act on the key too
releaseKey(input, code)
clickMop(input)
movePointer(input, right, down)  // pixels, added up until the next takeWishes
forgetInput(input)               // drops everything held or waiting
takeWishes(input, slider)        // -> { forward, sideways, turn, tilt, click, holdMop }
```

Keys use the browser's `code` names, which go by position on the keyboard: `KeyW`,
`KeyA`, `KeyS`, `KeyD`, `ArrowUp`, `ArrowLeft`, `ArrowDown`, `ArrowRight` and `Space`.
`slider` is 1 for normal look speed.

`takeWishes` uses up the click and the movement, but not held keys. Work out tilt as
`0 - down`, because `-down` gives JavaScript's "minus zero", which strict tests treat
as different from 0.

| Test name | What happens | Result |
|---|---|---|
| `nothing held means no wishes` | A new input | All 0 and false |
| `each key makes its wish` | Each of the nine keys alone | W and up: forward 1. S and down: -1. D and right: sideways 1. A and left: -1. Space: `holdMop` true |
| `opposite keys cancel` | W and S, then A and D | 0 and 0 |
| `two keys for one direction are no faster` | W and up arrow | Forward 1 |
| `letting go of one still leaves the other` | Then release W | Forward 1 |
| `other keys are left to the browser` | `KeyR`, and `KeyW` with Control or Alt | `pressKey` is false, no wish |
| `game keys do not scroll the page` | All nine keys, and a repeat of Space | `pressKey` is true |
| `Command forgets held keys` | Hold W, then `MetaLeft` with `metaKey` true | False, and forward 0 |
| `a repeat is not a new press` | Hold W, `forgetInput`, then W with `repeat` true | Forward 0 |
| `right turns right and up looks up` | Pointer 100 right, 50 up (`down` is -50), slider 1 | turn 0.22, tilt 0.11 |
| `movement adds up within a frame` | 10 right, twice | turn 0.044 |
| `the slider changes look speed` | 100 right at 0.25, then again at 2 | 0.055, then 0.44 |
| `a very fast swing is capped` | 1000 right and 1000 down | turn 0.5, tilt -0.5 |
| `movement over the cap is thrown away` | Take wishes again | 0 and 0 |
| `a click is used once` | Click, take twice | true, then false |
| `two clicks in one frame cancel` | Click, click | false |
| `forgetting drops everything` | Hold W and Space, click, move, `forgetInput` | All 0 and false |

**Commit:** `feat: turn keys and pointer movement into wishes`

### Task 6: Session

**Result:** one tested place decides when the game waits, plays, pauses or breaks.

**Files:** create `src/game/session.js` and `test/session.test.js`.

**Produces:**

```js
createSession()          // -> { state: 'waiting', wantsPointer: false, refused: false }
clicked(session)         // -> 'mop' while playing, 'ask' while waiting or paused, 'nothing' if broken
pointerGained(session)   // -> true to keep the pointer, false to let it go
pointerLost(session)
pointerRefused(session)
lookedAway(session)      // the tab was hidden or the window lost focus
broke(session)
sessionText(session)     // -> { title, prompt, slider }
```

`state` is `'waiting'`, `'playing'`, `'paused'` or `'broken'`. How it works:

- A click that asks sets `wantsPointer` and clears `refused`. Asking again while
  still waiting for an answer is allowed, so a browser that never answers cannot
  leave you stuck.
- Gaining the pointer starts play only if `wantsPointer` is true, and then clears it.
- Looking away clears `wantsPointer` and pauses play.
- A refusal counts only while `wantsPointer` is true, and leaves it true. In our trial
  Chrome refused and then handed over the pointer after the same click.

| Test name | What happens | Result |
|---|---|---|
| `the night waits for a click` | New session | waiting |
| `a click asks for the pointer but does not start` | Click | `'ask'`, still waiting |
| `playing starts when the pointer arrives` | Click, gained | true, playing |
| `a click while playing is for the mop` | Click while playing | `'mop'`, playing |
| `losing the pointer pauses` | Lost while playing | paused |
| `looking away pauses` | Looked away while playing | paused |
| `losing the pointer before starting changes nothing` | Lost while waiting | waiting |
| `a click resumes and is not for the mop` | Click while paused, gained | `'ask'`, then playing |
| `leaving before the pointer arrives keeps it paused` | From waiting and from paused: click, looked away, gained | false, state unchanged |
| `a refusal asks for another click` | Click, refused twice, from waiting and from paused | State unchanged, "again" in the prompt |
| `a pointer that comes after a refusal still counts` | Click, refused, gained | true, playing |
| `a late refusal changes nothing` | Click, gained, refused, lost | Prompt is `Click to carry on` |
| `another click clears the refusal` | Click, refused, click | No "again" in the prompt |
| `broken stays broken` | From each state: broke, then every other function | broken, `'nothing'`, false |

`sessionText` returns exactly these, tested in `each state has its text`:

| State | `title` | `prompt` | `slider` |
|---|---|---|---|
| waiting | `''` | `Click to start`, or `Click again to start` if refused | false |
| playing, broken | `''` | `''` | false |
| paused | `Paused` | `Click to carry on`, or `Click again to carry on` if refused | true |

**Commit:** `feat: decide when the night waits, plays and pauses`

### Task 7: Speed sums

**Result:** correct numbers for the hidden speed readout.

**Files:** create `src/game/speed.js` and `test/speed.test.js`.

**Produces:**

```js
speedMode(search)              // '?speed' -> 'normal', '?speed=hard' -> 'hard', otherwise 'off'
dotsPerPixel(screenDots, mode) // screenDots is the browser's devicePixelRatio
createSpeedLog()
startCounting(log)             // call whenever play starts or resumes
countFrame(log, now, rulesTime)  // both in milliseconds
speedText(log, { width, height, chip })  // -> several lines of text. chip may be ''
```

A frame's time is the gap since the frame before it. The first frame after
`startCounting` has no gap, so it is skipped. Frames are also skipped until 5,000 ms of
gaps have gone by. That happens once, not after every pause. A skipped frame's rules
time is ignored too.

| Test name | What happens | Result |
|---|---|---|
| `the web address chooses the mode` | `''`, `?speed`, `?speed=hard`, `?other` | off, normal, hard, off |
| `sharp screens are limited` | 1, 2 and 3 in normal and off | 1, 1.5, 1.5 |
| `hard draws twice as many dots each way` | 1 and 2 in hard | 2 and 3 |
| `shares are worked out from the frame times` | See below | See below |
| `exactly 20 ms is on time and exactly 34 is not a hitch` | After warming up, one frame of each | On time 50%, hitches 0% |
| `the first frame after a pause is skipped` | After warming up: 16 ms, `startCounting`, a 9-second gap, 16 ms | 2 frames, no hitches |
| `rules time in skipped frames is ignored` | 50 ms of rules while warming up, then 1.2 ms | Longest is 1.2 ms |
| `a near miss is never rounded into a pass` | 9,496 of 10,000 on time, 101 over 34 ms, the rest 25 ms | On time 94.9%, hitches 1.1% |
| `no frames yet gives no shares` | A new log | Shares shown as `-` |
| `the chip is left out if unknown` | chip `''` | No chip line |

For the shares test: start, one frame, then 100 frames of 50 ms to warm up. Then 95
frames of 16 ms, 3 of 25 ms and 2 of 40 ms, with rules taking 0.3 ms, but 1.5 ms once.
The text with a 1920 × 1080 picture and chip `Test chip` is exactly:

```text
100 frames in 1.7 s
On time (20 ms): 95.0%
Hitches (over 34 ms): 2.0%
Longest rules: 1.5 ms
Picture: 1920 x 1080
Test chip
```

Round the on-time share down and the hitch share up, so rounding never helps.

**Commit:** `feat: add the sums for the speed readout`

### Task 8: Floor dots

**Result:** a small picture of the floor, one dot per square, that fades and never
leaves a false clean rim beside a machine.

**Files:** create `src/game/floor-picture.js` and `test/floor-picture.test.js`.

**Uses:** `createFloor(room)` and `passesLeft(floor, column, row)`. `floor.columns` and
`floor.rows` give the size.

**Produces:**

```js
createFloorPicture(floor)                  // floor must be new. -> { columns, rows, dots }
fadeFloorPicture(picture, floor, seconds)  // changes picture.dots. -> true if any dot changed
```

- `dots` is a `Uint8Array`, row by row from the back wall, holding 85 for each pass
  needed: 0 clean, 85 ordinary, 170 and 255 for a stain.
- On a new floor, only squares under machines need 0 passes. That is how the picture
  finds them, and why the floor must be new.
- Each covered square always copies its nearest floor square, measured between middles.
  If several are equally near, take the first, reading rows from the back and each row
  from the left. Work this out once, when the picture is made.
- Fading takes `fadeTime` for one pass, at a steady rate, and stops exactly on the new
  value. Keep the exact fading value apart from the rounded dot, or tiny steps would be
  lost to rounding.

| Test name | What happens | Result |
|---|---|---|
| `a new picture shows the starting grime` | Real room: dots at column, row (60, 70), and (60, 48) in a stain | 85 and 255 |
| `there is one dot for each square` | Real room | 120 × 90, 10,800 dots |
| `squares under machines copy their nearest floor` | Real room, never 0 anywhere at the start | Every dot is over 0 |
| `a machine follows the square beside it` | Real room, mop on at (5.2, 3.3), fade 1 s. (49, 33) is under a machine and its nearest floor is (50, 33) | (49, 33) is 0 |
| `a tie takes the first square` | A 3 × 3 room with the middle square a machine. Clean only (1, 0) by setting `floor.passes[1] = 0`, then fade 1 s | The middle dot is 0 |
| `a mopped spot fades` | Real room, mop on at (6, 7). Fade 0.1 s twice, reading (60, 70) | 43, then 0 |
| `a stain fades one pass at a time` | Mop on at (6, 4.8), fade 0.2 s | (60, 48) is 170 |
| `tiny steps still add up` | As the first fade, in 200 steps of 0.001 s, then one more | 0 |
| `it says whether anything changed` | Fade with nothing mopped, after a clean, and again once settled | false, true, false |

**Commit:** `feat: add a fading picture of the floor squares`

### Wave 2 gate

Run the wave gate. Extra checks:

- `git diff HEAD --stat` shows no change to `test/floor.test.js` or
  `test/walk-and-mop.test.js`, and `test/player.test.js` only gained tests.
- Report the before and after times from Task 4.

Nothing the player sees has changed, so no browser check is needed.

---

## Wave 3

The browser files have no automatic tests. Each task (10 to 13) proves its file with a
throwaway page in the project folder, `try-controls.html`, `try-picture.html`,
`try-floor.html` or `try-text.html`. **Only one browser is shared,** so subagents write
these pages but do not open them. At the gate, the main session opens them one at a time,
then deletes them.

### Task 9: One frame of rules

**Result:** a tested step that runs the rules in the right order and never lurches.

**Files:** create `src/game/frame.js` and `test/frame.test.js`.

**Produces:**

```js
frameSeconds(previous, now)  // milliseconds in, seconds out. previous is null for the first frame
playFrame({ player, floor, room }, seconds, wishes)  // -> the last mop position, { x, y, on }
```

`playFrame` steps the Player, then passes every mop position to `mopFloor`, in order.

| Test name | What happens | Result |
|---|---|---|
| `the first frame takes no time` | `frameSeconds(null, 900000)` | 0 |
| `an ordinary frame takes its real time` | 1000 to 1016 | 0.016 |
| `a long hitch is cut short` | 0 to 1000 | 0.1 |
| `after a one-second hitch you move only a tenth` | Real room, forward for `frameSeconds(0, 1000)` | `y` goes from 8.2 to 8.0 |
| `a frame walks and mops` | The same, with a click | Mop ends on, at (6, 6.6), and `grimeLeft` is 8962 |
| `a fast swing mops all the way along` | Turn 0.5 with `holdMop`, no time | The squares under every position in a matching `stepPlayer` path are clean |

**Commit:** `feat: run one frame of the rules`

### Task 10: Controls

**Result:** real keys, clicks and pointer events reach the game.

**Files:** create `src/browser/controls.js`, and temporarily `try-controls.html`.

**Produces:**

```js
canHoldPointer()                     // -> false if the browser has no pointer lock
createControls(holder, heard)        // holder: the page element that asks for the pointer
// -> { askForPointer(), letPointerGo() }
```

`heard` is an object of functions, called with plain values:

| Function | When |
|---|---|
| `key(event)` | A key goes down. If it returns true, stop the browser acting on it |
| `keyUp(code)` | A key comes up |
| `move(right, down)` | The pointer moves while held |
| `click()` | A main-button click, except inside an element marked `data-no-start` |
| `gained()`, `lost()`, `refused()` | The pointer's answer |
| `away()` | The tab is hidden or the window loses focus |

- `requestPointerLock()` may return a promise or nothing. Send both a failed promise and
  a `pointerlockerror` event to `refused()`. The session counts them once.
- A two-finger tap on a trackpad is a right click. While the pointer is held, stop the
  menu it opens.

**Try page:** shows every call to `heard` as text, with a box marked `data-no-start`.

**Commit:** `feat: listen to the keys and trackpad`

### Task 11: Room, lights and mop

**Result:** a plain, dim arcade in 3D with a mop you can read at a glance.

**Files:** create `src/browser/picture.js`, and temporarily `try-picture.html`.

**Uses:** `room`, and from `tuning` the heights, `viewHeight`, `mopWidth` and `mopLift`.

**Produces:**

```js
canDraw()                              // -> false if a new canvas gives no 'webgl2'
createPicture(holder, room, onLost)    // -> picture, with picture.scene and picture.camera
drawPicture(picture, player, mop)      // mop: { x, y, on }
resizePicture(picture, width, height, dotsPerPixel)
pictureSize(picture)                   // -> { width, height, chip }, in dots
```

- Follow "The look" in the spec for the walls, ceiling, door, machine boxes, a few glowing
  screens and the pink strip on the back wall. The floor is Task 12, so leave a gap.
- One slightly warm, steady light, over the middle of the room at `lampHeight`. Use plain
  `MeshLambertMaterial` for lit things and `MeshBasicMaterial` for glowing ones. No shadow
  maps, tone mapping or full-screen effects.
- Set `camera.rotation.order = 'YXZ'`. The camera sits at (`x`, `eyeHeight`, `y`), with
  `rotation.y = -heading` and `rotation.x = tilt`.
- The head sits at the mop's `x` and `y`, touching the floor when on, and `mopLift` above it
  when off. The wiggle grows with distance moved, so it stops when you do.
- Put the mop on layer 1 and let the camera see layers 0 and 1. This is how Task 12 keeps it
  out of the mirror.
- Call `onLost` on the canvas's `webglcontextlost` event. The chip name comes from
  `WEBGL_debug_renderer_info`, or is `''`.

**Try page:** the start view, with buttons for mop on, mop off and facing each wall.

**Commit:** `feat: draw the room and the mop`

### Task 12: Floor surface

**Result:** a grimy floor with a pale, wet, blurry-mirrored streak that always matches the
rules.

**Files:** create `src/browser/floor-surface.js`, and temporarily `try-floor.html`.

**Uses:** `{ columns, rows, dots }` from Task 8. Import `Reflector` from
`three/addons/objects/Reflector.js`.

**Produces:**

```js
createFloorSurface(room, picture, camera)     // picture: the floor picture. -> surface, with surface.mesh
updateFloorSurface(surface)                   // call when dots changed
resizeFloorSurface(surface, width, height)    // the screen picture's size in dots
```

These were tried with version 0.188 and work:

- Send `dots` to the graphics chip as a `DataTexture` with `RedFormat`, `UnsignedByteType`
  and `LinearFilter`. Set `needsUpdate` after each change.
- `Reflector` copies the settings (called uniforms) you give it, **including textures**. So
  set the dots on `mesh.material.uniforms` after making it. Set beforehand, the floor would
  never change.
- Its settings must include `color`, `tDiffuse` and `textureMatrix`. End the drawing code
  with Three.js's `tonemapping_fragment` and `colorspace_fragment` pieces.
- Turn the flat shape by `-Math.PI / 2` around `x` and centre it on the room. Look up dots by
  position in the room, `(x / width, z / depth)`. Row 0 is then the back wall, with nothing
  to flip.
- Use `multisample: 0`, because the reflection is blurred anyway. Resize it with
  `getRenderTarget().setSize()`, at half the screen picture each way.
- `mesh.getReflectionCamera(camera).layers.set(0)` keeps the mop out of the mirror.

Drawing decisions:

- **Edge:** clean turns to dirty where the smoothed value, in passes, crosses 0.5. The ragged
  edge may move that by 0.15 at most, so a lone dirty square always shows and every edge
  stays within 5 cm.
- **Grime** hides most of the tiles, and is darker for 2 and 3 passes. A thin dark line runs
  just outside the clean edge.
- **Clean floor** is pale tile plus the mirror, blurred with at most 25 samples.
- **Light:** this drawing code gets no light from Three.js, so work it out here from the
  lamp's position. Darken a spot if a machine box stands between it and the lamp, with a
  soft edge. There are six boxes, so check each one.

**Try page:** the real floor with four boxes and a pink strip. It shows a clean streak, a lone
dirty square, the three stain levels, and a clean area beside a machine. A button mops more,
to prove that the floor updates.

**Commit:** `feat: draw the grimy floor and the wet streak`

### Task 13: Page text

**Result:** messages, the slider and the speed readout, with an error message that works even
if the game file never loads.

**Files:** change `index.html`. Create `src/browser/screen-text.js`, and temporarily
`try-text.html`.

**Produces:**

```js
showSessionText({ title, prompt, slider })  // dims the room when there is a prompt
lookSlider()                                // -> the slider's number, 1 at the start
showBroken(message, detail)
showSpeed(text)
```

- `index.html` has a full-window holder with the id `game`, and replaces phase 1's two lines.
  The prompt says `Loading...` until the game takes over. The slider is labelled `Look speed`,
  runs from 0.25 to 3 in steps of 0.05, and sits in a box marked `data-no-start`. Take the
  limits from `tuning` when the module loads.
- **Load failures:** a small ordinary script in the page, before any module, listens for
  `error` (with `true` as the last argument, or it misses files that fail to load) and
  `unhandledrejection`. It shows `Something broke. Reload the page to try again.` with the
  error in small text, and writes it to the console. For a file, the error is
  `Could not load` and its address. This was tried: it survives `npm run build`, and works
  when a file that the game imports is missing. An `onerror` on the script tag is not
  enough, because Vite rewrites that tag.
- The first message stays if a second error follows.
- Don't link to `src/main.js` yet. Task 14 adds that line when the file exists.

**Try page:** a copy of the page with buttons for each session text, each message and the
readout.

**Commit:** `feat: add the start, pause and error messages`

### Wave 3 gate

Before the checks, the main session adds this to the test command in `package.json`, just
before `--test-coverage-lines`. It goes in the last commit of the wave:

```text
--test-coverage-exclude='src/browser/controls.js' --test-coverage-exclude='src/browser/picture.js' --test-coverage-exclude='src/browser/floor-surface.js' --test-coverage-exclude='src/browser/screen-text.js' --test-coverage-exclude='src/main.js'
```

Run the wave gate. Extra checks:

- Prove that coverage still catches other files: a throwaway `src/browser/extra.js` that no
  test loads must make `npm test` fail. Delete it.
- Open each try page in a browser, look at a screenshot, and check it against its task. The
  console has no errors.
- Read the four browser files for decisions that belong in `src/game/`.
- Delete the try pages. `git status` shows only the planned files.

---

## Wave 4

### Task 14: The game loop

**Result:** you can open the page, start, walk, look, mop, pause and carry on.

**Files:** create `src/main.js`. In `index.html`, add
`<script type="module" src="/src/main.js"></script>` at the end of the body.

**Uses:** every function in the Produces blocks above.

**At the start:** check `canDraw()`, then `canHoldPointer()`. If either is false, show its
message from the spec's table, put the session in `broken` and stop. Otherwise build
everything, add `surface.mesh` to `picture.scene`, set the sizes and draw one frame.

**Each frame while playing**, in this order:

1. `frameSeconds`, then `takeWishes` with the slider's number.
2. `playFrame`, timed with `performance.now()`.
3. `fadeFloorPicture`, then `updateFloorSurface` if it returned true.
4. `drawPicture`. With `?speed`, also `countFrame`. Refresh the readout about twice a second,
   so that writing it does not slow the game.

**When things change:**

- Moving into or out of playing calls `forgetInput` and sets the previous frame time to null.
  Moving into it also calls `startCounting`.
- `clicked` decides what a click does. Only `'mop'` calls `clickMop`.
- If `pointerGained` returns false, let the pointer go. Also let it go after `away()` and
  after a break.
- Pass keys to `pressKey` only while playing, so the slider's own keys still work when paused.
- An `error`, an `unhandledrejection` or a lost drawing calls `broke`, which stops the loop.
  The page already shows the message for the first two. For a lost drawing, call `showBroken`.
- A change of window size resizes the picture and floor. Draw again even if not playing.

- [ ] **Step 1:** `npm run build` still works before you start.
- [ ] **Step 2:** write the file, then see the wave gate for the checks.

Vite may warn that the packed file is over 500 kB. That is Three.js. It was about 137 kB once
squeezed for download, so leave the warning alone.

**Commit:** `feat: join the parts into a game you can play`

### Task 15: Docs

**Result:** the documents match what was built and decided.

**Files:** change `docs/roadmap.md`, `docs/architecture.md`,
`docs/specs/phase-1-setup-and-mopping.md` and `CLAUDE.md`.

- [ ] `docs/roadmap.md`, phase 2 "Done when": replace the older laptop with "It passes the
  speed check on the owner's laptop, an Apple M2 Pro." In the side jobs table, the borrowed
  laptop is needed before the end of phase 6. In phase 6, "It still runs smoothly on the
  older laptop" becomes "It runs smoothly on a real laptop about five years old. This is
  the first check on one."
- [ ] `docs/architecture.md`: the build order row for phase 2 says "it runs smoothly on the
  owner's laptop". The risk "Too slow on a five-year-old laptop" says that phase 2 gives an
  early warning on a slowed-down modern laptop, and a real one is tried at phases 6 and 7.
- [ ] `docs/specs/phase-1-setup-and-mopping.md`: beside walking speed and mop reach, wherever
  they are given, note that phase 2 changed them to 2.0 and 1.4.
- [ ] `CLAUDE.md`, under the coverage rules: name the five left-out files, each with its reason.
  `controls.js` needs real key and pointer events, `picture.js` and `floor-surface.js` need
  3D, `screen-text.js` needs the page, and `main.js` joins them and runs on the browser's
  frame timer.

**Commit:** `docs: record the phase 2 numbers, checks and left-out files`

### Wave 4 gate

Run the wave gate. Extra checks:

- `npm run build` exits with 0, and the packed game opens with `npx vite preview`.
- **Playing, in scripted Chrome:** click to start. The mop stays off. Walk, turn and look.
  Click, and a streak appears where the mop is. Release the pointer: `Paused` shows and the
  picture freezes. Move the slider: the game does not resume. Click: you carry on in the same
  place with the mop still on. The console has no errors.
- **Every message seen, each with a screenshot:**

  | Message | How to cause it |
  |---|---|
  | Cannot draw 3D | Before loading, make `getContext` return null |
  | Cannot hold the pointer | Before loading, delete `Element.prototype.requestPointerLock` |
  | A file did not load | Block `src/main.js`, then instead one file it imports |
  | An error happened | Throw one from a timer while playing |
  | The drawing was lost | Call `loseContext()` from the canvas's `WEBGL_lose_context` |
  | Click again | Make `requestPointerLock` return a failed promise |

- With `?speed` and `?speed=hard`, the readout shows, and the second has twice the width and
  height. Without them, nothing shows.

---

## Wave 5

### Task 16: First fixes from the trial run

**Result:** the look matches the spec, and the trial run meets the speed limits.

**Files:** `src/browser/picture.js`, `src/browser/floor-surface.js`, and others only if the
trial shows the need. Any change to a rule or to `src/game/` starts with a failing test.

This is one task, because its fixes touch the same files and each depends on the last. Change
one thing at a time, and look again.

- [ ] **Step 1: The look.** Take a screenshot from the start position, and others of a clean
  streak in the light, in a dark corner and beside a machine. Put them next to
  `backup/closing-time-mockups/pictures/room.png`, which is outside the worktree, beside the
  main project folder. Measure average brightness in the places listed in the spec's table.
  Aim within 3 points of its numbers, but trust the eye over the number.
- [ ] **Step 2: Read the floor.** Check that a lone dirty square is easy to see, that there is no
  false clean rim beside machines, that the three stain levels differ, and that reflections are
  blurry. Mop on and off must be obvious in still pictures.
- [ ] **Step 3: Trial run, normal.** In a visible Chrome window, open `?speed` and script about
  three minutes of play: walk every aisle, mop, scrub a stain, look along the longest wet
  stretch, and swing fast over dirty floor for ten seconds. Write down the readout.
- [ ] **Step 4: Trial run, tougher.** Do the same with `?speed=hard` and the processor slowed 4
  times, using Chrome's `Emulation.setCPUThrottlingRate`.
- [ ] **Step 5: Fix what missed the limits:** at least 95% on time, no more than 1% hitches, and
  rules never over 4 ms. First find out whether the rules or the drawing are to blame, then
  follow the order under "If it is too slow" in the spec. **Never replace the real reflections
  without asking the owner.**

**Commits:** one for each fix, such as `fix: lighten the clean floor`.

### Wave 5 gate

Run the wave gate and the wave 4 extra checks again. Report both sets of trial numbers as **an
early warning only**, never as a pass. If the tougher run still misses a limit after the allowed
fixes, report that too.

**Then stop.** Tick wave 5, commit, and give the owner the next section in full, with the trial
numbers above it. Every item is **not checked yet**.

---

## Stop: the owner's checks

*The main session copies this to the owner after wave 5.*

**Everything here is "not checked yet" until you have done it.** If something is wrong, write
down what you saw and where. You don't need to know why.

**Open the game.** In a terminal, from the main project folder:

```bash
cd .claude/worktrees/phase-2-mop-a-plain-room
npm run dev
```

Open the address it prints. Press Ctrl+C in the terminal when you have finished.

**1. The look**

- [ ] Open `backup/closing-time-mockups/pictures/room.png` beside the game. Is the room as dark?
- [ ] Mop a streak in the middle of the room, and another in a dark corner. Is clean floor obvious
  in both?

**2. Normal speed check, in Chrome**

- [ ] Plug in the laptop and close other programs. Add `?speed` to the end of the address, and
  press Enter. Make the window full screen with Control + Command + F.
- [ ] Play for three minutes with the trackpad. Walk every aisle, mop, scrub a dark stain and look
  across the longest wet stretch. For ten seconds, swing the view as fast as you can while
  mopping dirty floor.
- [ ] Press Escape and copy down the numbers in the corner. They pass if **On time** is at least
  95%, **Hitches** is no more than 1%, and **Longest rules** is no more than 4 ms.
- [ ] Did you notice any stutter? Any is a fail, whatever the numbers say.

**3. Tougher speed check, in Chrome**

- [ ] Change the end of the address to `?speed=hard`.
- [ ] Press Option + Command + I to open the developer tools. In their three-dot menu, choose the
  separate window for **Dock side**. Open the **Performance** tab, click its gear, and set **CPU**
  to **4x slowdown**. Leave that window open, or the setting is lost.
- [ ] Go back to the game and play the same three minutes, with the same limits. Then set CPU back
  to no slowdown. This is a good warning, but cannot prove that an older laptop will cope.

**4. Does it feel good?** (The owner later skipped the second go.) Do this twice, **on different days**, using only the trackpad and the plain
address. Reload, then mop until the floor is clean or you have had enough. Write down how long it
took. It passes only if all six answers are yes, both times:

- [ ] Did you keep mopping because you wanted to, not just to finish the test?
- [ ] Could you always tell whether the mop was on?
- [ ] Could you always tell clean floor from dirty floor, even in dark corners?
- [ ] Did the mop go where you expected?
- [ ] Was scrubbing a stubborn stain satisfying, not annoying?
- [ ] Were your hand and eyes comfortable, with no queasiness?

**5. Other browsers.** Do this in Chrome and Safari. The owner left Edge and Firefox for
phase 7:

- [ ] Click to start, walk with W, A, S, D and the arrow keys, look around, and mop by clicking and
  by holding the space bar.
- [ ] Press Escape. It pauses. Click straight away. It carries on, or asks you to click again.
- [ ] Switch to another tab and back, then to another program and back. It is paused each time, and
  a click carries on where you were, without switching the mop.
- [ ] Pause and move the look speed slider. It does not resume, and the change works at once.

**6. After the merge and push only:**

- [ ] Open `https://ericyao1030.github.io/closing-time/`. The game starts and mops.

Paste your results and numbers into the session.

### After the owner reports

- Fix one thing at a time through a subagent, using the rules in Task 16. Run the wave 5 gate, commit,
  and ask the owner to repeat **only** the checks the fix could affect. A change to speed, reach, look
  or drawing means repeating the "feels good" check too.
- Changing walking speed, mop width, darkness or the real reflections changes an owner decision. Ask
  first, then update the spec in the same commit.
- When items 1 to 5 all pass, tick "Owner's checks passed" and run the milestone gate.

---

## Milestone gate

1. Run the wave gate on the finished work, reviewing the whole branch (`git diff main...HEAD`).
2. From a clean start, `npm ci`, `npm test`, `npm run lint` and `npm run build` all exit with 0. The
   packed game opens with `npx vite preview`, starts and mops, with no console errors.
3. Check every item under "Done when" in the spec, saying how each was checked:
   - All tests pass with 100% coverage, and lint finds no problems.
   - The packed game opens in a browser.
   - Every message has been seen in a browser.
   - The builder's trial numbers are reported for both speed settings.
   - The owner has passed checks 1 to 5 above.
4. The public link stays **not checked yet** until after the merge and push. So does a real laptop
   about five years old, which waits for phase 6.
5. Tick the milestone and commit. Then use `superpowers:finishing-a-development-branch`. The owner
   decides when to merge, and only the owner pushes. Give the prompt for phase 3 from
   `docs/roadmap.md`, with the public link check above it.

**If mopping is dull or slow, do not start phase 3.**
