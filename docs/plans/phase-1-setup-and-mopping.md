# Phase 1: Setup and mopping rules, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to carry out this plan. Steps use
> checkbox (`- [ ]`) syntax for tracking. Where that skill and "How to run this
> plan" below differ, this plan wins, because it follows `CLAUDE.md`.

**Goal:** a simple page ready to publish on the real web link, and tested rules
for walking around the arcade and mopping it clean.

**Architecture:** the room and the tuning numbers are plain data. The Player
turns wishes such as "walk forward" into mop positions. The Floor receives those
positions and cleans its own squares. Neither knows about the browser.

**Tech stack:** plain JavaScript modules, Node 26 and its built-in test tool,
Vite, and ESLint with `@eslint/js`.

**Spec:** `docs/specs/phase-1-setup-and-mopping.md`. Read it with this plan. It
holds the reasons and what was rejected. Its decisions are settled.

## Global constraints

- Install only `vite`, `eslint` and `@eslint/js`, as development tools. No
  Three.js, and nothing else without asking the owner.
- Node version 26, on the owner's computer and on GitHub.
- Test-driven development: see each test fail for the right reason before writing
  the code that passes it. Never weaken, skip or delete a test to make it pass.
- 100% coverage of lines, branches and functions for everything in `src/`,
  including files no test loads. No file is left out in this phase.
- Rules never read a clock, pick a random number or touch the browser.
- All measurements are in metres and radians. `x` runs left to right. `y` runs
  from the back wall (0) to the front wall (9).
- Leave out 3D, real input, pausing, sound, the raccoon, other messes, the crash,
  hints and the arrow. Add no empty places for them.
- Use plain words in comments, which say why and not what. Use project-relative
  paths.
- **Never push.** Only the owner does that.

## Review focus

These are the situations most likely to catch a player out that the spec implies
but does not spell out. Each has a test in the task named.

1. You are pressed flat against a machine and try to slide or back away. You must
   not stick to it. (Task 5)
2. You click during a step in which no time passes. The click must still count,
   and the mop must still be reported. (Task 5)
3. You walk into a corner of the room for a long time. You stop there and stay
   inside. (Task 5)
4. You stand pressed against a wall with the mop on. It stays at the wall and
   does not poke through. (Task 5)
5. You move the mop slightly while scrubbing. Squares it never left must not
   count a second pass. (Task 6)

## Progress

The main session ticks a wave here, in that wave's last commit. **The first
unticked line is where to resume.**

- [x] Wave 1: project setup
- [x] Wave 2: room, page, publishing
- [x] Wave 3: Player, Floor
- [x] Wave 4: full walk, commands
- [x] Milestone gate (the web link is not checked yet: only the owner can do that)

## Files

| File | Holds | Task |
|---|---|---|
| `package.json`, `package-lock.json` | Commands and the three tools | 1 |
| `eslint.config.js` | Lint settings | 1 |
| `src/content/tuning.js`, `test/tuning.test.js` | Tuning numbers | 1 |
| `src/content/room.js`, `test/room.test.js` | Room layout | 2 |
| `index.html`, `vite.config.js` | The page and how it is packed | 3 |
| `.github/workflows/deploy.yml` | GitHub's checking and publishing steps | 4 |
| `src/rules/player.js`, `test/player.test.js` | Walking, turning, mop position | 5 |
| `src/rules/floor.js`, `test/floor.test.js` | Squares, passes, patches | 6 |
| `test/walk-and-mop.test.js` | Player and Floor working together | 7 |
| `CLAUDE.md` | The working commands | 8 |

## Tasks and waves

A wave is a group of tasks done at the same time. No two tasks in a wave change
the same file.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | 1 Project setup | Nothing |
| 2 | 2 Room layout, 3 Page, 4 Publishing | 1 |
| 3 | 5 Player rules, 6 Floor rules | 1 and 2 |
| 4 | 7 Full walk, 8 Commands | 7 needs 5 and 6. 8 needs 1 and 3 |

```text
1 --> 2 --> 5 --> 7
 \     \--> 6 --/
  \-> 3 --------> 8
  \-> 4
```

Tasks 5 and 6 can share a wave because the Floor's tests supply mop positions
directly. Task 8 could run earlier, but waits so that it lists commands proven
on the real rules.

## How to run this plan

- Work in the existing worktree `.claude/worktrees/phase-1-setup-and-mopping`, on
  branch `worktree-phase-1-setup-and-mopping`.
- The main session gives each task to one subagent and writes no code itself. It
  starts all tasks in a wave together, using
  `superpowers:dispatching-parallel-agents`.
- Give each subagent its task, the global constraints, and the spec's path. Tell
  it to use `superpowers:test-driven-development`, change only its own files, not
  commit, and report the failing and passing output it saw.
- In a shared wave, a subagent runs only its own test file, because a neighbour's
  half-written code would break the full run.
- After the wave gate passes, the main session commits each task separately,
  using the message given in the task.

### The wave gate

The main session runs this once, after every task in the wave is in.

1. `npm test` exits with 0. Every test passes, and the coverage table shows
   100.00 for lines, branches and functions, with every file in `src/` listed.
2. `npm run lint` exits with 0 and prints no problems.
3. The extra checks listed for that wave pass.
4. Run `git add --intent-to-add .` so new files show in the diff. Then use
   `superpowers:requesting-code-review` on the whole wave, which is
   `git diff HEAD`. Give the reviewer the spec, this plan and the tasks covered.
   Report only real, verified problems.
5. If there were real problems, have a subagent fix them, starting with a failing
   test, and run the whole gate again.

If a step fails, do not start the next wave. Find the cause with
`superpowers:systematic-debugging`. If the gate passes, commit and go straight on.

**Stop and ask the owner only for:** a change to the spec or scope, a test that
looks wrong, a new add-on, a blocked permission, or anything that cannot be
undone.

---

## Wave 1

### Task 1: Project setup, proven on the tuning numbers

**Result:** one command tests the project, and it fails when coverage drops.

**Files:** create `package.json`, `package-lock.json`, `eslint.config.js`,
`src/content/tuning.js` and `test/tuning.test.js`. `.gitignore` already covers
`node_modules/`, `dist/` and `coverage/`.

**Needs first:** nothing.

**Produces:** `export const tuning`, a frozen object with the names in step 3.

- [ ] **Step 1: Create `package.json`, then install.** Check that
  `node --version` starts with `v26`. If not, stop and tell the owner.

  ```json
  {
    "name": "closing-time",
    "private": true,
    "type": "module",
    "scripts": {
      "dev": "vite",
      "build": "vite build",
      "lint": "eslint .",
      "test": "node --test --experimental-test-coverage --test-coverage-include-all --test-coverage-include='src/**' --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 'test/**/*.test.js'"
    }
  }
  ```

  Run `npm install --save-dev vite eslint @eslint/js`. When this plan was written
  that gave Vite 8.4, ESLint 10.17 and `@eslint/js` 10.0.

  The test path is spelled out so that a run from the main project folder does
  not pick up copies in `.claude/worktrees/`.

- [ ] **Step 2: Write the failing test** in `test/tuning.test.js`. Use
  `node:test` and `node:assert/strict`, as in every test file here.

  ```js
  test('tuning numbers match the spec', () => {
    assert.deepEqual(tuning, {
      walkSpeed: 1.5,
      bodyWidth: 0.5,
      mopWidth: 0.6,
      mopReach: 0.9,
      squareSize: 0.1,
      ordinaryPasses: 1,
      stainPasses: 3,
      tinyPatchSquares: 12,
      longestWalkPart: 0.05,
      largestTurnPart: 0.05,
    });
  });
  test('nothing can change the tuning numbers by accident', () => {
    assert.ok(Object.isFrozen(tuning));
  });
  ```

  Run `npm test`. Expected: it fails because `src/content/tuning.js` is missing.

- [ ] **Step 3: Write `src/content/tuning.js`** with those ten numbers. Add the
  unit of each in a comment, and note that walking speed is a guess until phase 2.
  Run `npm test`. Expected: 2 tests pass, coverage 100%, exit code 0.

- [ ] **Step 4: Add lint** in `eslint.config.js`:

  ```js
  import js from '@eslint/js';
  import { defineConfig, globalIgnores } from 'eslint/config';

  export default defineConfig([
    globalIgnores(['dist/', 'coverage/', '.claude/']),
    js.configs.recommended,
  ]);
  ```

  Run `npm run lint`. Expected: no problems, exit code 0.

- [ ] **Step 5: Prove that both checks can fail.** Create `src/unused.js`
  containing `export const unused = () => missing;`, and load it nowhere.
  - `npm test` must exit with 1 and list `unused.js` below 100%.
  - `npm run lint` must exit with 1 and report that `missing` is not defined.

  Delete the file, and run both again. Both must pass.

**Done when:** both commands pass, and both were seen to fail in step 5.

**Commit:** `build: add project setup and tuning numbers`

### Wave 1 gate

Run the wave gate. Extra checks:

- `package.json` lists only the three allowed tools.
- `package-lock.json` contains `@rolldown/binding-linux-x64-gnu`. Vite needs it on
  GitHub's computers, which run Linux.

There is no page yet, so there is nothing to build or open in a browser.

---

## Wave 2

### Task 2: Room layout

**Result:** the arcade written down as data, matching the spec's table.

**Files:** create `src/content/room.js` and `test/room.test.js`.

**Needs first:** Task 1.

**Uses:** `tuning.squareSize` and `tuning.bodyWidth`, in the tests only.

**Produces:** `export const room`, in this shape:

```js
{
  width: 12, depth: 9,
  machines: [{ name, left, top, width, depth }],  // six, in the spec's order
  start: { x: 6, y: 8.2, heading: 0 },            // 0 faces the back wall
  door: { left: 5.5, width: 1 },                  // on the front wall
  stainWidth: 0.6,
  stains: [{ x, y }],                             // eight, in the spec's order
}
```

The machine names are `back wall machines`, `slush machine`,
`back left aisle machines`, `back right aisle machines`,
`front left aisle machines` and `front right aisle machines`.

- [ ] **Step 1: Write the failing tests.** Compare measurements in whole squares,
  using `Math.round(value / tuning.squareSize)`, because decimals such as 2.8 / 0.1
  do not come out exact.

  | Test name | What it checks |
  |---|---|
  | `the room matches the spec` | Exact values: size, start, door, all six machines and all eight stains, copied from the spec |
  | `every machine is inside the room` | No edge is below 0 or past the width or depth |
  | `every machine lands on whole squares` | Each edge is within 1e-9 of a whole number of squares |
  | `there are 9000 floor squares` | Of 120 × 90 squares, those whose middle is in no machine total 9000 |
  | `you start on open floor` | A 0.5 m body at the start overlaps no wall or machine |
  | `every stain is on open floor` | Each stain covers exactly 32 squares, all of them floor |

  Run `node --test test/room.test.js`. Expected: it fails because
  `src/content/room.js` is missing.

- [ ] **Step 2: Write `src/content/room.js`.** Run the same command. Expected: 6
  tests pass.

- [ ] **Step 3: See each check work.** The checks share one data file, so they all
  went green together. For each of the last five tests, change one number
  briefly so that it fails, see it fail, and put the number back. For example,
  moving a stain to (2.0, 3.3) puts it under a machine.

**Done when:** all six tests pass, and step 3 was seen for each.

**Commit:** `feat: add the room layout`

### Task 3: The page

**Result:** a simple page that opens in a browser and can be packed.

**Files:** create `index.html` and `vite.config.js`.

**Needs first:** Task 1.

**Produces:** `npm run dev` and `npm run build` work. The packed page goes to
`dist/index.html`.

The page has no logic, so it has no automatic test. The checks below replace it.

- [ ] **Step 1: See it fail.** Run `npm run build`. Expected: exit code 1, because
  there is no `index.html`.

- [ ] **Step 2: Write `vite.config.js`:** `export default { base: './' };`, with a
  comment saying that relative links let the page work under `/closing-time/` or on
  another host.

- [ ] **Step 3: Write `index.html`.** It needs `lang="en"`, the character set, a
  viewport setting and the title `Closing Time`. Its body has one `<h1>` reading
  `Closing Time` and one `<p>` reading `The night shift hasn't started yet.` Put a
  few lines of style in the page: dark background, light text, centred. Add
  `<link rel="icon" href="data:," />`, which stops the browser reporting a missing
  icon. Use no JavaScript.

- [ ] **Step 4: Build.** Run `npm run build`. Expected: exit code 0, and
  `dist/index.html` contains both pieces of text.

The page links to no other files yet, so the `base` setting has nothing to act on.
It was tried with a script file while writing this plan, and gave a relative link
(`./assets/...`). Phase 2 will be its first real use.

**Done when:** the build passes. The wave gate checks it in a browser.

**Commit:** `feat: add the first page`

### Task 4: Publishing instructions

**Result:** GitHub checks each push to `main` and publishes only if all is well.

**Files:** create `.github/workflows/deploy.yml`.

**Needs first:** Task 1, for the command names.

- [ ] **Step 1: Write the file.** These settings come from Vite's guide to GitHub
  Pages, with our test and lint steps added. GitHub stops at the first failing
  step, so a broken version is never published.

  ```yaml
  name: Check and publish

  on:
    push:
      branches: [main]
    workflow_dispatch:

  permissions:
    contents: read
    pages: write
    id-token: write

  concurrency:
    group: pages
    cancel-in-progress: true

  jobs:
    publish:
      runs-on: ubuntu-latest
      environment:
        name: github-pages
        url: ${{ steps.deployment.outputs.page_url }}
      steps:
        - uses: actions/checkout@v7
        - uses: actions/setup-node@v7
          with:
            node-version: 26
            cache: npm
        - run: npm ci
        - run: npm test
        - run: npm run lint
        - run: npm run build
        - uses: actions/configure-pages@v6
        - uses: actions/upload-pages-artifact@v5
          with:
            path: dist
        - uses: actions/deploy-pages@v5
          id: deployment
  ```

- [ ] **Step 2: Check that it can be read.** Run
  `ruby -ryaml -e 'YAML.load_file(".github/workflows/deploy.yml"); puts "ok"'`.
  Expected: `ok`. This finds layout slips only. The real proof is the first run on
  GitHub, so report that as **not checked yet**.

**Done when:** the file can be read, and `npm ci`, `npm test`, `npm run lint` and
`npm run build` come before publishing, in that order.

**Commit:** `ci: check and publish the page from main`

### Wave 2 gate

Run the wave gate. Extra checks:

- Run the same commands as GitHub, in order: `npm ci`, `npm test`,
  `npm run lint`, `npm run build`. All must exit with 0.
- **In a browser:** start `npm run dev` and open the address it prints. Look at a
  screenshot. Both pieces of text show and are easy to read, and the browser
  console has no errors. Stop the server afterwards.

---

## Wave 3

### Task 5: Player rules

**Result:** wishes go in, and your position and the mop's path come out.

**Files:** create `src/rules/player.js` and `test/player.test.js`.

**Needs first:** Tasks 1 and 2.

**Uses:** `tuning` from Task 1, and the shape of `room` from Task 2.

**Produces:**

```js
createPlayer(room)
// -> { x, y, heading, clickedOn: false }

stepPlayer(player, room, seconds, wishes)
// wishes: { forward, sideways, turn, click, holdMop }
// Changes player. Returns [{ x, y, on }], the mop in every small part, in order.
```

`forward` and `sideways` run from -1 to 1. `turn` is in radians, positive to the
right. `click` and `holdMop` are true or false. At heading `h`, forward is
`(sin h, -cos h)` and right is `(cos h, sin h)`.

**How a step works.** The tests do not fix all of this, so follow it exactly:

1. Apply the click first. The mop is on if `clickedOn` or `holdMop` is true.
2. If the walking wish is longer than 1, shorten it to 1. Shorter wishes stay as
   they are, so half a push is half speed.
3. Split the step into equal parts, so that none walks more than
   `longestWalkPart` or turns more than `largestTurnPart`. Always use at least
   one part, even if nothing moves.
4. In each part, turn, then move along `x`, then along `y`, then record the mop.
   Moving along one direction at a time is what makes you slide.
5. To block, grow each machine by half a body on every side and treat you as a
   point. Stop exactly on the grown edge. Being on the edge counts as outside, or
   you would stick. Compare against the same grown number you stopped at, because
   recalculating it can differ by a tiny rounding error.
6. The mop is `mopReach` along the line in front of you, or where that line first
   meets a real wall or machine edge, not a grown one.

The tests use this small room unless they say otherwise:

```js
const testRoom = {
  width: 6, depth: 6,
  machines: [{ name: 'block', left: 2, top: 2, width: 2, depth: 1 }],
  start: { x: 3, y: 4, heading: 0 },
};
```

"From (3, 5)" means a copy of it with that start. Compare decimals to within
1e-9. Do each step below as its own round: write one test, see it fail, make it
pass, then write the next.

- [ ] **Step 1: Walking and turning**

  | Test name | Wishes | Result |
  |---|---|---|
  | `you start where the room says` | None | (3, 4), heading 0, `clickedOn` false |
  | `you walk at walking speed` | From (3, 5), forward 1 for 0.5 s | (3, 4.25) |
  | `a diagonal is no faster` | No machines, forward 1 and sideways 1 for 1 s | Moved 1.5 m in all |
  | `half a push is half speed` | No machines, forward 0.5 for 1 s | Moved 0.75 m |
  | `backward and left work` | No machines, forward -1 for 1 s, then sideways -1 for 1 s | (3, 5.5), then (1.5, 5.5) |
  | `you walk the way you face` | No machines, turn π/2 in 0 s, then forward 1 for 1 s | (4.5, 4) |

- [ ] **Step 2: Walls and machines**

  | Test name | Wishes | Result |
  |---|---|---|
  | `a machine stops you` | From (3, 5), forward 1 for 100 s in one step | (3, 3.25), on the near side |
  | `you slide along a machine` | From (3, 3.5), forward 1 and sideways 1 for 0.5 s | `y` is 3.25 and `x` is 3 + 0.75/√2 |
  | `you do not stick to a machine` | From (3, 3.25), sideways 1 for 0.2 s. Separately, forward -1 for 1 s | (3.3, 3.25), and (3, 4.75) |
  | `each side of a machine stops you` | Walk at it from the back, left and right as well | You stop 0.25 m from that side |
  | `a corner of the room holds you` | Forward -1 and sideways -1 for 100 s. Then the opposite corner, in a room with no machines | (0.25, 5.75), and (5.75, 0.25) |

- [ ] **Step 3: Switching the mop.** Check `on` in the last mop position returned.

  | Test name | Steps | `on` |
  |---|---|---|
  | `the mop starts off` | No wishes | false |
  | `a click starts it and another stops it` | Click, nothing, click | true, true, false |
  | `holding mops only while held` | Hold, let go | true, false |
  | `letting go leaves a clicked mop on` | Click, hold, let go | true, true, true |
  | `a click during a hold still switches` | Hold and click, then let go | true, true |
  | `a click works when no time passes` | Click with 0 seconds | One position, true |

- [ ] **Step 4: Where the mop is**

  | Test name | Situation | Result |
  |---|---|---|
  | `the mop is 0.9 m in front` | From (4.5, 3.2), no wishes | (4.5, 2.3) |
  | `the mop stops at a machine` | From (3, 3.25), no wishes | (3, 3) |
  | `the mop stops at a wall` | From (5.5, 4) facing right (π/2), with the mop on for several steps | Always (6, 4) |
  | `the mop stops on the side of a machine` | From (4.5, 3.2), turn -π/4 | Ends at (4, 2.7) |
  | `the mop passes a corner to open floor` | From (4.5, 3.2) facing -π/4, turn π/4 | Ends at (4.5, 2.3) |

- [ ] **Step 5: Fast movement**

  | Test name | Wishes | Result |
  |---|---|---|
  | `a long walk is split up` | No machines, forward 1 for 1 s | At least 30 positions, each no more than 0.05 m from the last |
  | `a quick turn is split up` | No machines, turn 2π in 0 s | At least 126 positions, each no more than 0.045 m from the last |

- [ ] **Step 6: Check coverage of this file**

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/rules/player.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/player.test.js
  ```

  Expected: every test passes, with 100% in all three columns. If a branch is not
  covered, either a rule has no test or the code is not needed. Fix that, and
  never leave the line out.

**Done when:** every test above was seen failing first, all pass, and coverage of
`src/rules/player.js` is 100%.

**Commit:** `feat: add player rules for walking and aiming the mop`

### Task 6: Floor rules

**Result:** mop positions go in, and grime comes off by the spec's rules.

**Files:** create `src/rules/floor.js` and `test/floor.test.js`.

**Needs first:** Tasks 1 and 2.

**Uses:** `tuning` from Task 1, and the shape of `room` from Task 2. It does not
use the Player.

**Produces:**

```js
createFloor(room)                  // -> floor. Others read it through the functions below
mopFloor(floor, mop)               // mop: { x, y, on }. Changes floor
passesLeft(floor, column, row)     // -> 0 to 3. Machine squares are always 0
grimeLeft(floor)                   // -> how many squares are dirty. 0 means all clean
missedPatches(floor)               // -> [{ squares, pointAt: { column, row } }]
```

Column 0, row 0 is the back left square. A square's middle is at
`((column + 0.5) * squareSize, (row + 0.5) * squareSize)`.

**How it works.** The tests do not fix all of this, so follow it exactly:

- Turn measurements into squares with `Math.round`.
- A square is in a circle if its middle is no further from the centre than half
  the circle's width plus 1e-9. That tiny extra makes "on the edge" reliable.
- Remember which squares have been cleaned during the current visit. Whenever the
  mop moves, on or off, forget those it no longer covers. When it is on, take one
  pass off each covered square that is not remembered, then remember it. So a tap
  does not count twice, and switching on over a new square does count.
- After any call that takes a pass off, look at every patch on the floor, not only
  those near the mop, and clear the tiny ones.
- A patch's middle is the average column and row of its squares. `pointAt` is the
  dirty square nearest to it. If several are equally near, choose the first,
  reading rows from the back and each row from the left.

**Test rooms.** Two helpers inside the test file keep the tests short:

- `openRoom`: 2 m × 2 m, no machines, one stain at (1, 1) with `stainWidth` 0.6.
- `roomFromMap(rows)`: builds a room from text, one character to a square. `.` is
  floor, `#` is a machine of one square, and `s` is a stain of one square
  (`stainWidth` 0.1, centred on it).

Do each step as its own rounds: one test, see it fail, make it pass, then the next.

- [ ] **Step 1: The starting floor**

  | Test name | Result |
  |---|---|
  | `the whole arcade starts grimy` | With the real room, `grimeLeft` is 9000 |
  | `stains need three passes and the rest one` | With the real room, 256 squares need 3 (8 stains × 32), 8744 need 1 and 1800 need 0 |

- [ ] **Step 2: What the mop covers.** Use `openRoom` without its stain, which has
  400 squares.

  | Test name | Mop | Dirty squares left |
  |---|---|---|
  | `the mop cleans a circle` | On at (1, 1) | 368 |
  | `a square on the edge counts` | On at (1.05, 1.05) | 371 |
  | `a mop that is off cleans nothing` | Off at (1, 1), then off at (1.7, 1) | 400 |
  | `the mop can overlap a wall` | On at (0, 0) | 392 |

- [ ] **Step 3: What counts as a pass.** Use `openRoom` and read
  `passesLeft(floor, 10, 10)`. `S` is the mop on at (1, 1), `A` is on and away at
  (1.7, 1), and `off` means the mop is off at that place.

  | Test name | Moves | Passes left |
  |---|---|---|
  | `waiting does nothing more` | S, S, S | 2 |
  | `tapping does nothing more` | S, S off, S | 2 |
  | `moving over it with the mop off does not count` | S off | 3 |
  | `switching on over a square counts` | S off, S | 2 |
  | `coming back counts` | S, A, S | 1 |
  | `three passes clean a stain` | S, A, S, A, S | 0 |
  | `leaving with the mop off still counts as leaving` | S, A off, S | 1 |
  | `a small wobble does not count` | S, then on at (1.05, 1) | 2 |
  | `scrubbing half a stain cleans half` | On at (0.7, 1) only | (7, 10) is 2 and (12, 10) is 3 |

- [ ] **Step 4: Tiny missed bits.** The first square of the first three maps is
  cleaned to trigger the check. The machines keep the mop off the other patches.

  | Test name | Map | Moves | Dirty squares left |
  |---|---|---|---|
  | `12 ordinary squares clear themselves` | `.####............` | On at (0.05, 0.05) | 0 |
  | `13 ordinary squares stay` | `.####.............` | On at (0.05, 0.05) | 13 |
  | `touching at a corner does not join patches` | Two rows, below | On at (0.05, 0.05) | 0 |
  | `a bit that needs scrubbing stays` | `s....` | On at (-0.2, 0.05), which covers only the `s` | 5, and the `s` needs 2 |
  | `it clears once it is scrubbed` | `s....` | The same, then away at (-5, 0.05), then the same | 0 |

  ```text
  .####.......#######
  ############.......
  ```

- [ ] **Step 5: Missed patches**

  | Test name | Situation | Result |
  |---|---|---|
  | `a missed patch is counted and pointed at` | The 13-square map after mopping its first square | One patch: 13 squares, pointing at column 11, row 0 |
  | `it points at dirt even if the middle is a machine` | A new floor, 5 × 5, with a 3 × 3 block of machines in the middle | One patch: 16 squares, pointing at column 2, row 0, where `passesLeft` is 1 |
  | `separate patches are listed separately` | A new floor from the map `...#..` | Two patches, of 3 and 2 squares |
  | `a clean floor has no missed patches` | The 12-square map after mopping its first square | An empty list |

- [ ] **Step 6: Check coverage of this file**

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/rules/floor.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/floor.test.js
  ```

  Expected: every test passes, with 100% in all three columns. Treat a gap as in
  Task 5, step 6.

**Done when:** every test above was seen failing first, all pass, and coverage of
`src/rules/floor.js` is 100%.

**Commit:** `feat: add floor rules for mopping and missed bits`

### Wave 3 gate

Run the wave gate. Extra check: neither file in `src/rules/` imports the other, or
uses `Date`, `performance`, `Math.random`, `window` or `document`. Nothing the
player sees has changed, so no browser check is needed.

---

## Wave 4

### Task 7: Walk around and mop the whole floor

**Result:** proof that a player can clean the whole arcade.

**Files:** create `test/walk-and-mop.test.js`. No game code should need to change.
If it does, the rules have a bug: stop, and report it to the main session.

**Needs first:** Tasks 5 and 6.

**Uses:** `room`, `createPlayer`, `stepPlayer`, `createFloor`, `mopFloor`,
`passesLeft`, `grimeLeft` and `missedPatches`, as defined above.

**The rule for this test:** everything goes through one helper,
`step(changedWishes)`. It calls `stepPlayer` for 1/60 of a second and passes each
mop position returned to `mopFloor`. The test may read the player and floor to
steer and to check. It must never set the player's position, call `mopFloor`
elsewhere, or change a square.

Build these small helpers on `step`:

- `faceTowards(x, y)`: turn the shorter way, no more than 0.05 radians a step.
- `walkTo(x, y)`: face the point and walk forward until within 0.03 m, facing it
  again before each step. Throw a clear error after 3000 steps, so that a blocked
  route fails and does not run for ever.
- `lookAround()`: 126 steps, each turning 0.05 radians, which is one full circle.
- `sweepLine(from, to)`: walk between two points and look around at both ends and
  at evenly spaced stops between. The number of gaps is the distance in metres,
  rounded, and at least 1.
- `scrub(stain)`: face it, make 16 steps of 0.05 to the right, then three times
  make 32 steps of -0.05 and 32 of 0.05.

- [ ] **Step 1: Write the full test and see it fail.** Name it
  `a player can mop the whole arcade`. Check that 9000 squares are dirty, click
  once to start the mop, then check that `grimeLeft` is 0 and `missedPatches` is
  empty. Leave out the route for now. Run
  `node --test test/walk-and-mop.test.js`. Expected: it fails, because nearly all
  of the floor is still dirty.

- [ ] **Step 2: Add the first lap.** Use `sweepLine` for each row in order:

  | From | To |
  |---|---|
  | (6, 7.9) | (1, 7.9) |
  | (1, 7.9) | (1, 1.8) |
  | (0.5, 0.6) | (0.5, 0.6) |
  | (1, 1.8) | (7.7, 1.8) |
  | (7.7, 0.6) | (8.8, 0.6) |
  | (8.8, 1.8) | (11, 1.8) |
  | (11.5, 0.6) | (11.5, 0.6) |
  | (11, 1.8) | (11, 7.9) |
  | (11, 7.9) | (6, 7.9) |
  | (6, 7.9) | (6, 1.8) |
  | (6, 4.8) | (1, 4.8) |
  | (1, 4.8) | (11, 4.8) |

  Then check that some grime is left, and that every dirty square is inside a
  stain. That shows ordinary grime is reachable everywhere, and that one lap is
  not enough for stains. Run it. Expected: those checks pass, and the final check
  still fails. The trial run for this plan had 170 squares left. Do not test for
  that number.

- [ ] **Step 3: Go back and scrub.** Visit the stains in this order. Walk through
  the points on the way, stand at the last one, then scrub.

  | Stain | On the way | Stand at |
  |---|---|---|
  | (7.2, 8.4) | | (6.3, 8.4) |
  | (3.2, 7.8) | (6, 7.9) | (4.1, 7.8) |
  | (1.0, 3.3) | (1, 7.8) | (1, 4.2) |
  | (3.5, 1.8) | (1, 1.8) | (2.6, 1.8) |
  | (6.0, 4.8) | (6, 1.8) | (6, 3.9) |
  | (8.4, 4.6) | (6, 4.6) | (7.5, 4.6) |
  | (10.2, 1.2) | (6, 4.6), (6, 2.1) | (10.2, 2.1) |
  | (11.0, 6.3) | (11, 2.1) | (11, 5.4) |

  Run it. Expected: it passes. Both laps worked in a trial, which took about 2
  seconds to run. If yours fails, find the cause before changing the route.

- [ ] **Step 4: Add `a fast swing leaves no gaps`.** Use a 4 m × 4 m room with no
  machines or stains, starting at (2, 2). In a single `stepPlayer` call, hold the
  mop and turn 2π. Pass every position to `mopFloor`. Every square whose middle is
  0.7 to 1.1 m from you must be clean. To see it fail first, pass only the last
  position, then pass them all.

- [ ] **Step 5: Add `moving with the mop off cleans nothing`.** In the real room,
  walk forward for 1 s and look around without clicking. `grimeLeft` stays 9000. To
  see it fail first, click before walking, then remove the click.

- [ ] **Step 6:** run `npm test` and `npm run lint`. Both pass.

**Done when:** all three tests pass, and each was seen failing first.

**Commit:** `test: walk around and mop the whole arcade`

### Task 8: List the commands

**Result:** `CLAUDE.md` says how to install, run, test, lint and pack the game.

**Files:** change only the "Commands" section of `CLAUDE.md`.

**Needs first:** Tasks 1 and 3.

- [ ] **Step 1: Run each command** and see it work: `npm install`,
  `npm run dev` (open the address, then stop it), `npm test`, `npm run lint` and
  `npm run build`. Task 7 shares this wave, so if `npm test` fails only in
  `test/walk-and-mop.test.js`, leave that to the wave gate.
- [ ] **Step 2: Replace "None yet..."** with a table of the five commands and what
  each does, in plain language. Say that Node 26 is needed, and that `npm test`
  fails below 100% coverage.

**Done when:** all five are listed exactly as they were run.

**Commit:** `docs: list the working commands`

### Wave 4 gate

Run the wave gate. Extra check: read `test/walk-and-mop.test.js`, and confirm that
the full walk calls `mopFloor` only inside `step` and never sets the player's
position. Nothing the player sees has changed, so the browser check waits for the
milestone gate.

---

## Milestone gate

Run this on the finished, committed work.

- [ ] `npm ci` succeeds, so a fresh copy can be installed.
- [ ] The whole wave gate passes again. For the review, use the full branch:
  `git diff main...HEAD`.
- [ ] `npm run build` exits with 0.
- [ ] **The packed page opens in a browser.** Run `npx vite preview` and open the
  address it prints. Both pieces of text show, and the console has no errors. Stop
  the server afterwards.
- [ ] Every "Done when" item is checked, using the table below.
- [ ] The Progress list above is ticked and committed, and `git status` is clean.

| "Done when" in the spec | How to check it |
|---|---|
| `npm test` runs every test, all pass, coverage is 100% | Read the output |
| `npm run lint` finds no problems | Read the output |
| A test walks around the room and mops the whole floor clean | `a player can mop the whole arcade` passes |
| `npm run build` works, and the packed page opens | The two checks above |
| `CLAUDE.md` lists the working commands | Read it, and compare with `package.json` |
| The web link opens and shows the page | **Not checked yet.** Only the owner can do this, after merging and pushing |

Then use `superpowers:finishing-a-development-branch`. The owner decides when to
merge. Do not push. Report the phase as **built, with the web link not checked
yet**. It is finished only when the owner has seen the page at the link.

End with the owner's steps below, followed by a prompt to start phase 2 once
phase 1 is merged. The prompt is in `docs/roadmap.md`.

## The owner's steps on GitHub

Only you can do these, signed in to GitHub as `ericyao1030`. Do them in order,
after the milestone gate.

1. Open `https://github.com/ericyao1030/closing-time`. Choose **Settings**, then
   **Pages**. Under **Build and deployment**, set **Source** to **GitHub
   Actions**. If this is not done first, publishing fails and must be run again.
2. Merge the branch into `main`, then push `main`. The session can help you merge,
   but the push is yours.
3. Open the **Actions** tab and wait for a green tick beside "Check and publish".
   If you see a red cross, open it and paste the error into a new session. A
   failed run does not replace a page that is already published.
4. Open `https://ericyao1030.github.io/closing-time/`. You should see "Closing
   Time" and "The night shift hasn't started yet."
5. If it appears, the last check is done and phase 1 is finished.

## Handoff prompts

### Execute every wave (medium effort)

```text
Use superpowers:subagent-driven-development to build phase 1 of Closing Time,
"Setup and mopping rules".

Work in the existing worktree .claude/worktrees/phase-1-setup-and-mopping, on
branch worktree-phase-1-setup-and-mopping. Don't create a new one. First read
CLAUDE.md, the plan docs/plans/phase-1-setup-and-mopping.md and its spec,
docs/specs/phase-1-setup-and-mopping.md.

Today's one goal is to finish every wave in the plan, 1 to 4, then its milestone
gate. Follow "How to run this plan". Give each task to a subagent, starting all
tasks in a wave together. Subagents use test-driven development and don't commit.
You commit each task once its wave gate passes, then go straight on.

Each wave gate is: all tests pass, 100% coverage of lines, branches and functions,
lint is clean, the wave's extra checks pass, and superpowers:requesting-code-review
finds no real problems left. The milestone gate also needs the packed page to
build and open in a browser, and every "Done when" item to be checked.

Stop and ask me only for a change to the spec or scope, a test that looks wrong,
an add-on beyond Vite, ESLint and @eslint/js, a blocked permission, or anything
that can't be undone. Never push.

I'm new to this, so use plain language. At the end, list my GitHub steps, report
the web link as "not checked yet", and give me the prompt for phase 2.
```

### Resume after a break (medium effort)

```text
Carry on building phase 1 of Closing Time, "Setup and mopping rules", using
superpowers:subagent-driven-development.

Work in the existing worktree .claude/worktrees/phase-1-setup-and-mopping, on
branch worktree-phase-1-setup-and-mopping. Don't create a new one. First read
CLAUDE.md, the plan docs/plans/phase-1-setup-and-mopping.md and its spec,
docs/specs/phase-1-setup-and-mopping.md.

Find the first unfinished wave: the first unticked line under "Progress" in the
plan. Check it against git log and git status, because work may be half done or
not committed. Don't throw away uncommitted work. Compare it with its task and
finish it. Before going on, run npm test and npm run lint if they exist, and tell
me where you are starting.

Today's one goal is to finish that wave, every wave after it, and then the
milestone gate. Follow "How to run this plan", including its wave gates: all
tests, 100% coverage, lint, the wave's extra checks and
superpowers:requesting-code-review.

Stop and ask me only for a change to the spec or scope, a test that looks wrong,
an add-on beyond Vite, ESLint and @eslint/js, a blocked permission, or anything
that can't be undone. Never push.

I'm new to this, so use plain language. At the end, list my GitHub steps, report
the web link as "not checked yet", and give me the prompt for phase 2.
```
