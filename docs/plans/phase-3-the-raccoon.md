# Phase 3: The raccoon, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to carry out this plan. Steps use
> checkbox (`- [ ]`) syntax for tracking. Where that skill and "How to run this
> plan" below differ, this plan wins, because it follows `CLAUDE.md`.

**Goal:** a plain-shaped raccoon who spoils your clean floor, gets shooed and soon
comes back, ready for the owner to judge whether he is funny.

**Architecture:** all his decisions are tested rules in `src/rules/`, split into small
files: getting around, seeing, finding places, choosing and doing. The Floor gains a
second record for Raccoon Mess. `src/game/` runs the rules in order and works out what to
draw. Thin files in `src/browser/` draw it.

**Tech stack:** plain JavaScript modules, Node 26 and its built-in test tool, Three.js
0.188, Vite and ESLint. Nothing new is installed.

**Spec:** `docs/specs/phase-3-the-raccoon.md`. Read it with this plan. It holds the
reasons and what was rejected. Its decisions are settled.

## Global constraints

- No new add-ons.
- Test-driven development: see each test fail for the right reason before writing the
  code that passes it. Never weaken, skip or delete a test to make it pass.
- **Keep every existing test unchanged.** The one exception is
  `tuning numbers match the spec` in `test/tuning.test.js`, which gains the new numbers.
- 100% coverage of lines, branches and functions. The only new file left out is
  `src/browser/raccoon-shape.js`. Keep it thin: decisions belong in the rules.
- Files in `src/rules/`, `src/game/` and `src/content/` never read a clock, pick a random
  number or touch the browser. Time comes in as seconds. Chance comes in as `chance()`,
  which returns a number from 0 up to, but not including, 1.
- **A Raccoon Mess never counts as Old Grime.** It has its own record and never changes
  `passes`, `grimeLeft`, `missedPatches` or the tiny-bit search.
- The Raccoon reads the Player and the Floor but changes neither. He announces a mess, and
  the Floor adds it.
- Positions are in metres and angles in radians. Heading 0 faces the back wall, and right is
  positive, so a step along heading `h` is `(sin h, -cos h)`. "Within" a limit includes the
  limit.
- Every number that changes how he behaves comes from `src/content/tuning.js`.
- Leave out the planned first prank, click labels, teaching, captions, the crash, Slush, Blue
  Paw Prints, hints, every sound and his real model. Add no empty places for them.
- Use plain words in comments, which say why and not what. Use project-relative paths.
- **Never push.** Only the owner does that.

## Review focus

These situations are likely to catch a player out, and the spec implies them without spelling
them out. Each has a test in the task named.

1. You click three times in excitement. The first click shoos him and the others must not switch
   the mop or grow the grudge. (Task 14)
2. You press Escape while he is pushing a cup over. Nothing may move, and he carries on from the
   same moment. (Task 15)
3. Your mop is resting where he drops a print. The print must be wiped, not stuck under the mop
   until you leave and come back. (Task 6)
4. Your mop is touching a machine when he comes to sit on it. He must sit beside the machine, not
   half inside it. (Tasks 7 and 11)
5. The computer stutters just as he starts to trot. The prints must still be evenly spaced, with
   none missing. (Task 11)

## Progress

The main session ticks a wave here, in that wave's last commit. **The first unticked line is
where to resume.**

- [x] Wave 1: new numbers, box sums
- [x] Wave 2: list of tricks, routes, sight, floor
- [x] Wave 3: finding places, ways in and out, mess dots, his shape, dark strips
- [x] Wave 4: choosing, doing a prank, drawing mess
- [x] Wave 5: a whole night of visits
- [x] Wave 6: shooing
- [x] Wave 7: one frame, what to draw, the made-up fourth trick
- [x] Wave 8: game loop, many nights, docs
- [x] Wave 9: first fixes from the trial run
- [x] Owner's checks passed. The owner "more or less tested everything": he is fun, and he works in Safari.
  They gave no numbers for the full-screen speed check, so that one has **no recorded result**
- [x] Milestone gate

## Tasks and waves

A wave is a group of tasks done at the same time. No two tasks in a wave change the same file.

| Wave | Task | Main files | Needs |
|---|---|---|---|
| 1 | 1 New numbers | `src/content/tuning.js` | Nothing |
| 1 | 2 Box sums | `src/rules/boxes.js`, `src/rules/player.js` | Nothing |
| 2 | 3 List of tricks | `src/content/tricks.js` | 1 |
| 2 | 4 Routes | `src/rules/routes.js` | 1, 2 |
| 2 | 5 Sight | `src/rules/sight.js` | 1, 2 |
| 2 | 6 Raccoon Mess on the Floor | `src/rules/floor.js`, `test/raccoon-help.js` | 1 |
| 3 | 7 Finding places | `src/rules/places.js` | 4, 5, 6 |
| 3 | 8 Ways in and out | `src/rules/ways.js` | 4 |
| 3 | 9 Mess dots | `src/game/mess-picture.js` | 6 |
| 3 | 10a His shape | `src/browser/raccoon-shape.js` | 1 |
| 3 | 10b Dark strips | `src/browser/picture.js` | Nothing |
| 4 | 11 Doing a prank | `src/rules/raccoon.js` | 3, 6, 8 |
| 4 | 12a Choosing | `src/rules/choosing.js` | 3, 7 |
| 4 | 12b Drawing mess | `src/browser/floor-surface.js`, `src/main.js` | 9 |
| 5 | 13 A whole night of visits | `src/rules/raccoon.js` | 11, 12a |
| 6 | 14 Shooing | `src/rules/raccoon.js` | 13 |
| 7 | 15 One frame | `src/game/frame.js` | 14 |
| 7 | 16 What to draw | `src/game/raccoon-look.js` | 14 |
| 7 | 17 Made-up fourth trick | `test/new-trick.test.js` | 14 |
| 8 | 18 Game loop | `src/main.js` | 10a, 12b, 15, 16 |
| 8 | 19 Many nights | `test/many-nights.test.js` | 15 |
| 8 | 20 Docs | Two documents | 14 |
| 9 | 21 Fixes from the trial run | Whatever the trial shows | 18, 19 |

```text
1 numbers --+--> 3 tricks -------------------> 11 --> 13 --> 14 --+--> 15 frame --+--> 18 loop --> 21 --> owner
            +--> 4 routes --+--> 8 ways ------/      /            +--> 16 look ---/        \
2 boxes ----+--> 5 sight ---+--> 7 places --> 12a --/             +--> 17 fourth trick      milestone
            \--> 6 floor ---+--> 9 dots --> 12b ----------------------> 18
10a shape, 10b strips ----------------------------------------------> 18      15 --> 19 many nights, 20 docs
```

This refines the spec's file list. His rules are split into six small files instead of three, so
each can be tested alone. Mess dots get their own file, because they work differently from the grime
dots.

## Small choices this plan makes

The spec leaves these open. All are **ours**, except the first.

| Question | Choice |
|---|---|
| Two silly places in a row? | Only as a backup when no prank fits, and never the same one twice running. **(owner, while planning)** |
| How does he get to a silly place? | He is simply there when you look. He does not walk. The spec says he must never appear in view, and he cannot climb. |
| Can he be shooed while squeezing in or out? | No. He is not yet, or no longer, out from under the machine. A click then goes to the mop. |
| Is a leaving raccoon shown lighter? | Yes, if in reach, because the click would still go to him. |
| When does a silly visit end? | After 3 seconds in view in total, or 15 seconds after he appeared, whichever comes first. |
| Can he appear right on top of you, such as when you stand by the door? | No. A floor silly place must be more than 0.5 metres from you, or he would be shooed at once. |
| The mop touches a machine. Where does he sit? | At the nearest spot where his body fits. |
| Does squeezing past you while leaving count as a shoo? | No. |
| Does a click on him while he strolls off lengthen his look back? | No. Only real shoos do. |

**A trial run says this can work.** We tried the rules in a rough throwaway program, over 21 nights of ten
minutes. All three pranks and all four silly places happened. Seven nights reached five messes, and none passed
it. He was always up to something within 22 seconds of a shoo. One visit in five was a silly place.

## Shared shapes of data

Tasks pass these to each other. Use exactly these names.

```js
spot     // { x, y }
world    // { player, floor, mop }. player: { x, y, heading, tilt }. mop: { x, y, on }
gap      // { machine, x, y, outX, outY }. x, y is where he stands, 0.2 m out from the middle
         // of that side. outX, outY point away from the machine, such as 0, 1
place    // where a visit happens. Always { x, y }, plus what that place needs:
         //   'clean line'   to: spot        he crosses from x, y to here
         //   'clean spot'   cup: spot       he stands at x, y with the cup here
         //   silly places   height, and maybe heading (the corner) or gap (a machine's top)
visit    // { trick, place } or { silly, place }. trick and silly are entries from tricks.js
event    // an announcement: { id, kind, x, y }. kind: 'print', 'drink' or 'popcorn'. id: one number
         // for each trail or spill, counting from 1
```

## How to run this plan

- **Before wave 1,** check whether `docs/raccoon-model.md` exists. If not, remind the owner in one line that the
  raccoon search is still to do, and carry on. Nothing here depends on it.
- Work in the existing worktree `.claude/worktrees/phase-3-the-raccoon`, on branch
  `worktree-phase-3-the-raccoon`. Don't make a new one.
- The main session gives each task to one subagent and writes no code itself. It starts all tasks in a wave
  together, using `superpowers:dispatching-parallel-agents`.
- Give each subagent its task, the global constraints, "Small choices", "Shared shapes of data", and the paths of
  the spec and this plan. Tell it to use `superpowers:test-driven-development`, change only its own files, not
  commit, and report the failing and passing output it saw.
- In a shared wave, a subagent runs only its own tests.
- Work through each table one row at a time: write a test, see it fail, make it pass. If a test passes at once,
  break the code briefly to prove that the test can fail. Every test uses `node:test` and `node:assert/strict`.
  Compare decimals to within 1e-9. "Real room" means `src/content/room.js`.
- To check one file's coverage, swap in the names:

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/rules/routes.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/routes.test.js
  ```

- A task is done when every row of its table has a passing test that was seen to fail, its file has 100% coverage
  and `npx eslint` on its files finds nothing.
- After the wave gate passes, the main session commits each task separately with the message given in the task.

### The wave gate

The main session runs this once, after every task in the wave is in.

1. `npm test` exits with 0. Every test passes, and coverage shows 100.00 for lines, branches and functions. Every
   file in `src/` is listed, apart from those left out by name.
2. `npm run lint` exits with 0 and prints no problems.
3. `npm run build` exits with 0.
4. `git diff main --stat -- test/` lists only new files and `test/tuning.test.js`.
5. The extra checks listed for that wave pass.
6. Run `git add --intent-to-add .` so new files show in the diff. Then use
   `superpowers:requesting-code-review` on the whole wave, which is `git diff HEAD`. Give the reviewer the spec, this
   plan and the tasks covered. Report only real, verified problems.
7. If there were real problems, have a subagent fix them, starting with a failing test where the code can be tested,
   and run the whole gate again.

If a step fails, do not start the next wave. Find the cause with `superpowers:systematic-debugging`. If the gate
passes, commit and go straight on.

**Stop and ask the owner only for:** a change to the spec or scope, a test that looks wrong, a new add-on, a blocked
permission, anything that cannot be undone, and the planned stop after wave 9.

### Checking in a browser

Start `npm run dev` and use the address it prints. Bring the tab to the front before clicking, or Chrome may refuse the
pointer. A scripted Escape key does not release the pointer, so use `document.exitPointerLock()`. Afterwards, stop the
server, close the browser and delete any files they leave.

---

## Wave 1

### Task 1: New numbers

**Result:** every number the raccoon needs is in one place.

**Files:** change `src/content/tuning.js` and `test/tuning.test.js`.

**Produces:** these are new in `tuning`, each with a comment giving its unit:

```js
mostMesses: 5,
shooDistance: 2.5,                     // metres
shooAngle: 25 * Math.PI / 180,         // each side
bumpDistance: 0.5,                     // metres; walking this close shoos him
shortestHide: 8, longestHide: 15,      // seconds
firstVisitDelay: 20,                   // seconds after the first clean
retryTime: 1,                          // seconds, when nothing fits
stareTime: 2, pushTime: 0.5,           // seconds
longestSit: 10, longestFollow: 8,      // seconds
followUntil: 1.5,                      // metres from the mop
followPart: 0.02,                      // seconds; small, so slow frames change nothing
firstLookBack: 1, lookBackGrowth: 0.5, longestLookBack: 3, // seconds
squeezeTime: 0.5,                      // seconds; hopping down takes the same
squeezeDepth: 0.5,                     // metres he slides under, so none of him shows
trotSpeed: 2.5, crossSpeed: 1.5, runSpeed: 3.5, // metres a second
sillyChance: 0.25,                     // after a prank
sillySeenTime: 3, sillyGiveUp: 15,     // seconds
mostShares: 4,
spotsTried: 40,
viewAngle: 35 * Math.PI / 180,         // each side
nearestPrank: 2, furthestPrank: 6,     // metres
outOfSightAngle: 75 * Math.PI / 180,   // from the middle of the view
shortestTrail: 2, longestTrail: 4,     // metres
cleanShare: 0.75,                      // of a trail
raccoonWidth: 0.4,                     // metres
sitWidth: 0.6, spillWidth: 0.6,        // metres across
printGap: 0.3, printOffset: 0.1,       // metres
leftoverSquares: 12,                   // squares
standBehind: 0.4,                      // metres behind the cup
mopFromPlayer: 0.8,                    // metres, for sitting to fit
gapFromPlayer: 1.5, clearOfPlayer: 1, longestWayIn: 6, // metres
towardsPlayerAngle: 60 * Math.PI / 180, longestWayOut: 4, // metres
perchInset: 0.2, cornerInset: 0.5, doorInset: 0.4, behindDistance: 1.2, // metres
```

- [ ] **Step 1:** add them to `tuning numbers match the spec`. Run it and see it fail.
- [ ] **Step 2:** add them to `tuning.js`, one on each line. It passes.

**Commit:** `feat: add the raccoon's tuning numbers`

### Task 2: Box sums

**Result:** the sums about lines and machine boxes are shared, and the Player behaves exactly as before.

**Files:** create `src/rules/boxes.js` and `test/boxes.test.js`. Change `src/rules/player.js`.

**Produces:** the first two move from `player.js` unchanged, with their helper `span`:

```js
grown(shape, margin)                     // shape: { left, top, width, depth } -> { x: [low, high], y: [low, high] }
crossing(x, y, stepX, stepY, box)        // -> { enter, leave }
isInside(spot, box)                      // strictly inside: the edge counts as outside. player.js uses it too
lineHits(from, to, box)                  // does the straight line between two spots go strictly inside?
```

Test box: `{ left: 2, top: 2, width: 2, depth: 1 }`.

| Test name | What happens | Result |
|---|---|---|
| `a margin widens a box on every side` | Grown by 0.5 | x 1.5 to 4.5, y 1.5 to 3.5 |
| `the edge of a box is outside` | (3, 2.5), then (2, 2.5) | true, false |
| `a line through a box hits it` | (1, 2.5) to (5, 2.5), and (1, 1) to (5, 4) | true, true |
| `a line that stops short misses` | (1, 2.5) to (1.9, 2.5), and (5, 2.5) to (6, 2.5) | false, false |
| `sliding along an edge misses` | (1, 2) to (5, 2), and (2, 1) to (2, 5) | false, false |
| `touching a corner misses` | (1, 3) to (3, 1) | false |
| `a line that goes nowhere is judged where it stands` | (3, 2.5) to itself, then (1, 1) to itself | true, false |

**Done when:** `test/player.test.js` passes with no change to it.

**Commit:** `refactor: share the sums about machine boxes`

### Wave 1 gate

Run the wave gate. Nothing visible changed, so no browser check is needed.

---

## Wave 2

### Task 3: List of tricks

**Result:** each prank and silly place is one entry of plain data.

**Files:** create `src/content/tricks.js` and `test/tricks.test.js`.

**Produces:** this, with `seconds` taken from `tuning`. Test it with `deepEqual`, writing the seconds as numbers:

```js
export const tricks = [
  { name: 'trot', makesMess: true, place: 'clean line',
    steps: [{ do: 'go there' }, { do: 'stare', seconds: 2 }, { do: 'cross' }] },
  { name: 'spill', makesMess: true, place: 'clean spot',
    steps: [{ do: 'carry there' }, { do: 'put down' }, { do: 'stare', seconds: 2 }, { do: 'push over', seconds: 0.5 }] },
  { name: 'sit', makesMess: false, place: 'mop spot',
    steps: [{ do: 'follow mop' }, { do: 'sit', seconds: 10 }] },
];
export const sillyPlaces = [
  { name: 'machine', place: 'machine top' }, { name: 'corner', place: 'corner' },
  { name: 'door', place: 'door' }, { name: 'behind', place: 'behind you' },
];
```

**Commit:** `feat: list the raccoon's tricks`

### Task 4: Routes

**Result:** he can find the shortest way from any gap to any spot without touching a machine.

**Files:** create `src/rules/routes.js` and `test/routes.test.js`.

**Uses:** `grown`, `isInside` and `lineHits` from Task 2.

**Produces:**

```js
createRoutes(room)              // -> routes, with routes.room and routes.gaps
canStand(routes, spot)          // his body fits: 0.2 m from walls and machines, or more
canWalk(routes, from, to)       // the straight line is clear for his body
nearestStanding(routes, spot)   // -> the nearest spot where he fits
routesTo(routes, goal)          // -> a function: from => { length, points }. points end with goal
pathLength(from, points)        // -> metres
```

- He is a square `raccoonWidth` across that never turns, so grow each machine by half of that and treat him as a point.
  Shrink the grown box by 1e-9 when testing lines, or rounding would block him from sliding along an edge.
- Only corners where he can stand are used. Work out which pairs see each other once, in `createRoutes`. `routesTo` finds the
  distance from every corner to the goal once (Dijkstra's method: always settle the nearest corner next), so asking about all 22
  gaps is cheap.
- `gaps` go machine by machine in room order, and within one: top, bottom, left, right.

| Test name | What happens | Result |
|---|---|---|
| `there are 22 gaps` | Real room | 22, and he can stand at every one |
| `a gap is just outside its side` | The top gap of `back left aisle machines` | x 3.5, y 2.6, outX 0, outY -1 |
| `he goes straight when he can` | (4.5, 4.2) to (7.5, 4.2) | One point, length 3 |
| `he goes round the nearer end` | (3, 2.6) to (3, 4) | (1.8, 2.6), (1.8, 4), (3, 4). Length 3.8 |
| `his body needs room` | `canStand` at (3.5, 4), (3.5, 3.9) and (0.1, 4) | true, false, false |
| `beside a machine he moves to where he fits` | `nearestStanding` for (3.5, 3.8), (0, 4) and (6, 4) | (3.5, 4), (0.2, 4), unchanged |
| `every spot can be reached from every gap` | Every standing spot on a 0.25 m grid from each gap, real room | The longest is between 14.6 and 14.8 m, and every leg passes `canWalk` |

**Commit:** `feat: find the raccoon's way round the machines`

### Task 5: Sight

**Result:** one place decides what you can see and reach.

**Files:** create `src/rules/sight.js` and `test/sight.test.js`.

**Uses:** `grown` and `lineHits` from Task 2.

**Produces:**

```js
nothingBetween(from, to, machines)         // no machine blocks the line
isInView(player, spot, machines)           // within viewAngle sideways, nothing between. No distance limit
isOutOfSight(player, spot, machines)       // spot: { x, y, height }
isInReach(player, spot, machines)          // near enough and straight enough ahead to shoo
headingTo(from, to)                        // -> the heading that faces it
```

- For a raccoon on a machine, the caller passes the list of machines without that one.
- `isOutOfSight` measures the real angle in 3D from your eyes at `eyeHeight`, along your heading and tilt, to the spot at its height.
  More than `outOfSightAngle` is out of sight. A floor spot (height 0) is also out of sight when a machine hides it.

Use an empty list of machines and a player at (6, 4.8), heading 0, tilt 0, unless it says otherwise.

| Test name | What happens | Result |
|---|---|---|
| `you see what is ahead` | 34° and 36° to each side, 10 m away | true, false |
| `a machine hides him` | Real room, from (3.5, 4.5) to (3.5, 2.3), then again without that machine | false, true |
| `turning past a full circle changes nothing` | Heading 2π + 0.1 and -2π + 0.1, spot straight ahead | In view and in reach |
| `you can shoo at 2.4 metres but not at 2.6` | Straight ahead | true, false |
| `you must roughly face him to shoo` | 24° and 26° to each side, 2 m away | true, false |
| `you cannot shoo through a machine` | Real room, from (3.5, 4.5) to (3.5, 2.3), 2.2 m apart | false |
| `looking up or down does not change your reach` | Tilt -75° and 60° | Still true |
| `he is out of sight more than 75 degrees away` | 74° and 76° to the side at eye height | false, true |
| `behind you is out of sight` | (6, 6), height 0 | true |
| `looking steeply down brings your heels into view` | The same, with tilt -75° | false |
| `a machine hides a floor place but not its top` | Real room, from (3.5, 4.5) to (3.5, 2.3) at height 0, then to (3.5, 3.6) at height 1.9 | true, false |

**Commit:** `feat: work out what the player can see and reach`

### Task 6: Raccoon Mess on the Floor

**Result:** the Floor can hold, count and clean Raccoon Mess without it ever counting as Old Grime.

**Files:** change `src/rules/floor.js`. Create `test/mess.test.js` and `test/raccoon-help.js`. Do not touch any existing test file.

**Produces:**

```js
addMess(floor, event)                    // event: { id, kind, x, y }
messCount(floor)                         // how many separate messes
messLeft(floor, id)                      // squares left of one mess, 0 when gone
messKind(floor, column, row)             // 'print', 'drink', 'popcorn' or null
isClean(floor, spot)                     // the square there is clean floor, with no grime, mess or machine
isCircleClean(floor, spot, across)       // no grime and no mess on any floor square in the circle
cleanedAt(floor, spot)                   // the order it was last cleaned: 0 for never, and higher is fresher
anythingCleaned(floor)                   // true once the mop has cleaned a square tonight
blockFloor(floor, spot)                  // spot, or null: nothing within sitWidth / 2 can be mopped
```

- `mopFloor`, `passesLeft`, `grimeLeft` and `missedPatches` keep their meaning and arguments.
- Machine squares also need 0 passes. Tell them from clean floor by `cleanedAt`: they were never cleaned.
- A print marks a block of 2 by 2 squares round the grid corner nearest its spot. A spill is a circle `spillWidth` across. Both mark
  only squares that are clean now.
- Blocked squares are left exactly as they are, and are not marked as visited. A square already visited stays visited.
- Cleaning any square, by mop, as a tiny bit or as a leftover, gives it the next number in the order.
- When the mop cleans part of a mess and `leftoverSquares` or fewer are left, clean the rest, even under the raccoon.
- When mess lands on a square, forget that the mop visited it, so a resting mop wipes it.
- `test/raccoon-help.js` holds what later tests share. It has no `.test.js` ending, so it is not run as a test:

  ```js
  near(actual, expected)       // within 1e-9
  numbersFrom(seed)            // the repeatable chance in test/tiny-bits.test.js, copied
  cleanAll(floor, room)        // sweeps the whole room three times with mopFloor, back row first
  always(...numbers)           // a chance that repeats these numbers for ever
  ```

Use an empty 4 × 4 m room, all clean, unless it says otherwise.

| Test name | What happens | Result |
|---|---|---|
| `a print covers four squares` | Print at (2, 2) | 4 left, kind `print` at (19, 19) and (20, 20), none at (21, 20) |
| `a spill covers a circle` | Drink at (2, 2) | 32 left |
| `mess lands only on clean floor` | A new grimy room, cleaned only on the left half. Drink on the line between | Mess on clean squares only. `grimeLeft` unchanged |
| `mess never lands under a machine` | Real room, clean. Drink at (3.5, 4) | No mess in rows 28 to 37 |
| `one mess never covers another` | Drink 1, then popcorn 2 overlapping | The shared squares stay drink |
| `mess is never Old Grime` | Real room, half clean. Add a print and a spill, then mop them | `grimeLeft` and `missedPatches` are the same at every point |
| `prints with one number are one mess` | Three prints with id 1, one with id 2 | `messCount` 2 |
| `one pass cleans it` | Drink, then the mop over it | 0 left, and `messCount` 0 |
| `a mop that is off leaves it` | The same, off | 32 left |
| `small leftovers clear themselves` | Prints of id 1 far enough apart. Mop until 12 squares are left, and in another run 16 | 0, and 16 |
| `a small mess stays until it is touched` | One print. Mop elsewhere | 4 left |
| `a mess landing under a resting mop is wiped` | Mop on at (2, 2), print there, same mop again | 0 left |
| `he blocks the floor under him` | Grimy room, blocked at (2, 2), mop on at (2, 2) | Squares within 0.3 m stay dirty. Mess there stays too |
| `it is cleaned when he goes` | Then `blockFloor(floor, null)` and the same mop | Clean |
| `sitting down does not add a pass` | A stain. Mop on it, block, mop, unblock, mop, never moving | Still needs 2 |
| `tiny bits still clear under him` | Blocked over a patch, mopped down to 12 squares around him | `grimeLeft` 0 |
| `the freshest floor has the highest order` | Mop (1, 1), then (3, 3) | (3, 3) is above (1, 1). A grimy spot and a machine are 0 |
| `cleaning a mess makes the floor fresh` | Print at (1, 1), mopped last | (1, 1) is now the highest |
| `clean floor beside a machine counts as a clean circle` | Real room, clean, `isCircleClean` at (3.5, 4) | true. False once a print is in it |
| `the night knows when mopping began` | New floor, mop off, then on | false, false, true |

**Done when:** `test/floor.test.js`, `test/tiny-bits.test.js` and `test/first-search.test.js` also pass unchanged.

**Commit:** `feat: keep Raccoon Mess apart from Old Grime`

### Wave 2 gate

Run the wave gate. Nothing visible changed, so no browser check is needed.

---

## Wave 3

### Task 7: Finding places

**Result:** he can find a good, freshly mopped spot for each prank, and silly places you cannot see.

**Files:** create `src/rules/places.js` and `test/places.test.js`.

**Uses:** Tasks 4, 5 and 6.

**Produces:**

```js
findPlace(name, world, routes, chance)   // 'clean line', 'clean spot' or 'mop spot' -> place or null
sillySpots(name, world, routes)          // 'machine top', 'corner', 'door' or 'behind you' -> list of places that fit
isPlaceName(name)                        // true for the first three
isSillyPlaceName(name)                   // true for the other four
```

**Prank places** follow the table under "Where" in the spec.

- Each of the `spotsTried` tries takes its chance numbers in this order: angle, distance, and for a line also direction and length.
  A number `c` gives heading + (2c - 1) × `viewAngle`, then a distance from `nearestPrank` to `furthestPrank`, a direction from 0 to 2π, and a
  length from `shortestTrail` to `longestTrail`. Take all of a try's numbers even if it fails early.
- The spot is the line's middle. He starts at the end that the direction points away from.
- A line's clean share is measured every 0.1 metres along it, using `isClean`.
- For a spill he must be able to stand on both the cup's spot and his own, and to walk between them.
- `'mop spot'` is `nearestStanding` for the mop. It fits when the mop is on, or `mostMesses` are down, and the mop is at least
  `mopFromPlayer` from you.

**Silly places:**

- `machine top`: for each machine, take the side nearest you, measuring to the whole side. If two are equally near, take the one whose
  middle is nearer. The place is `perchInset` in from that gap's side, at height `machineHeight`, with `gap` set. Sight ignores no machine here,
  because height decides.
- `corner`: up to four places, with `heading` facing into the corner. `door`: one. `behind you`: one, only if he can stand there and
  no machine is between. All have height 0.
- Every place must pass `isOutOfSight`. Floor places must also be more than `bumpDistance` from you.

Real room, all clean, player at (6, 8.2) with heading 0, unless it says otherwise.

| Test name | What happens | Result |
|---|---|---|
| `a spill goes on clean floor with room behind it` | `always(0.5)` | Cup at (6, 4.2), him at (6, 3.8) |
| `a trail runs along open floor` | `always(0.5, 0.5, 0.25, 0.5)` | From (4.5, 4.2) to (7.5, 4.2) |
| `a trail needs three quarters clean` | The same line, 0.8 clean, then 0.7 | A place, then null |
| `a trail never crosses a machine` | `always(0.5, 0.5, 0.125, 0.99)`, which ends inside a machine | null |
| `a spill needs its whole circle clean` | One print inside the circle | null |
| `the freshest spot wins` | Two spots offered by turns, one mopped later | The later one, whichever is offered first |
| `grimy floor gives no place` | A new floor, both mess pranks | null, null |
| `every place he finds is in view` | 200 seeds and player spots | The middle is within 35° and 2 to 6 m, nothing between |
| `he sits where the mop is` | Mop on at (6, 6.8) | (6, 6.8) |
| `he sits beside a machine, not in it` | Mop on at (3.5, 3.8) | (3.5, 4) |
| `sitting needs the mop on and away from you` | Off, then on but 0.7 m from you | null, null |
| `at the limit he sits even if the mop is off` | Five messes, mop off | A place. Still null at 0.7 m |
| `silly places are where the spec says` | Player at (6, 8.2), facing left | The corners (0.5, 0.5), (11.5, 0.5) and (11.5, 8.5), each facing into the corner. (0.5, 8.5) is in view, so it is left out |
| `he can be at the door` | Player at (6, 4.8), heading 0 | (6, 8.6) |
| `he never appears on top of you` | Player at (6, 8.2) | No `door` place |
| `he sits on the edge nearest you` | Player at (3.5, 8), facing the front wall | On `front left aisle machines`, at (3.5, 6.6), height 1.9 |
| `behind you needs open floor` | Player at (6, 4.8), then with a machine 1 m behind | (6, 6), then none |
| `he never appears in view` | Every silly place, player spots 1 m apart, 16 headings, and tilts from -75° to 60° | `isOutOfSight` is true for all |

**Commit:** `feat: find places for pranks and silly visits`

### Task 8: Ways in and out

**Result:** he comes out from a sensible gap and leaves by one that is not past you.

**Files:** create `src/rules/ways.js` and `test/ways.test.js`.

**Uses:** Task 4.

**Produces:**

```js
wayIn(place, player, routes, chance)   // -> { gap, points }, following "Machine gaps" in the spec
wayOut(from, player, routes)           // -> { gap, points }. points end at the gap
```

`wayIn` takes one chance number, only when at least one gap suits. If gaps tie for shortest, take the first in the list.

| Test name | What happens | Result |
|---|---|---|
| `he comes out away from you` | 300 seeds, spots around the real room | The gap is at least 1.5 m from you |
| `he prefers a short way that keeps clear of you` | The same, when any gap suits | No more than 6 m, and at least 1 m from you all along |
| `chance picks the gap` | One place, chance 0 and 0.999 | The first and the last that suit |
| `with no good way he takes the shortest` | Player (6, 4.8), place (6, 3.9), which is always within 1 m of you | The gap at (5.2, 3.3) |
| `he leaves by the nearest gap that is not towards you` | From (6, 4.8), player (6, 6.8) | (5.2, 3.3) |
| `if that is too far he slips past you` | From (0.5, 4.5), player (1.5, 4.5). The best gap away from you is 4.1 m off | (1.8, 3.3) |
| `cornered, he takes the nearest gap of all` | From (0.5, 0.5), player (1.2, 0.9) | (0.8, 0.4) |

**Commit:** `feat: choose which machine the raccoon uses`

### Task 9: Mess dots

**Result:** a small picture of the Raccoon Mess, one dot per square.

**Files:** create `src/game/mess-picture.js` and `test/mess-picture.test.js`.

**Uses:** `messKind(floor, column, row)`.

**Produces:**

```js
createMessPicture(floor)             // -> { columns, rows, dots }. dots: a Uint8Array, row by row from the back
updateMessPicture(picture, floor)    // -> true if any dot changed
```

A dot is 0 for none, 85 for prints, 170 for popcorn and 255 for a drink. There is no fading.

| Test name | What happens | Result |
|---|---|---|
| `a new floor has no mess dots` | Real room | 10,800 dots, all 0 |
| `each kind has its own value` | One of each | 85, 170 and 255 |
| `it says whether anything changed` | Nothing new, a print, nothing new, the print mopped | false, true, false, true |

**Commit:** `feat: add a picture of the Raccoon Mess`

### Task 10a: His shape

**Result:** a plain raccoon you can read at a glance, with cups and tubs.

**Files:** create `src/browser/raccoon-shape.js`, and temporarily `try-raccoon.html`.

**Produces:**

```js
createRaccoonShape()              // -> shape, with shape.group to add to the scene
drawRaccoon(shape, look)
```

`look` is made by Task 16 and has exactly this shape:

```js
{
  raccoon: null,     // hidden, or { x, y, height, heading, pose, lighter }
                     // pose: 'going' (long and low), 'upright' or 'flat' (squeezing)
  items: [],         // { kind: 'drink' or 'popcorn', x, y, height, tip, heading }. tip: 0 upright to 1 on its side,
}                    // falling along heading
```

- Follow "How he looks" in the spec. The front of him, with two pale eyes, points along `heading`.
- He bobs by distance moved, not by time, so he stops when he stops. See how `picture.js` moves the mop.
- `lighter` lightens his whole body clearly.
- Everything stays on layer 0, so the wet floor reflects it. At most six items show at once.

**Try page:** him in all three poses, normal and lighter, in bright and dim light, with each item upright, half tipped and
on its side.

**Commit:** `feat: draw a plain raccoon with his cups`

### Task 10b: Dark strips

**Result:** a dark strip along the bottom of each machine shows the gap he uses.

**Files:** change `createMachine` in `src/browser/picture.js`.

Draw a near-black band 0.12 metres high round the foot of each machine, 5 mm proud of its sides so the two do not flicker. Don't change
`room.js` or anything the rules use.

**Commit:** `feat: show the gap under each machine`

### Wave 3 gate

Before the checks, the main session adds `--test-coverage-exclude='src/browser/raccoon-shape.js'` beside the others in `package.json`, and a
row for it in the table in `CLAUDE.md`: "Needs 3D". That table says five files are left out, so it becomes six, and the row for
`src/main.js` says it joins the five above. This goes in Task 10a's commit.

Run the wave gate. Extra checks:

- A throwaway `src/browser/extra.js` that no test loads must still make `npm test` fail. Delete it.
- Open `try-raccoon.html`. The poses, the lighter shade and the two items are easy to tell apart. The console has no errors. Delete it.
- Open the game. Each machine has its strip, with no flicker as you walk, and mopping works as before.
- Read `raccoon-shape.js` for decisions that belong in the rules.

---

## Wave 4

### Task 11: Doing a prank

**Result:** given a prank and a place, he comes out, does it step by step and leaves.

**Files:** create `src/rules/raccoon.js` and `test/raccoon-pranks.test.js`.

**Uses:** Tasks 4 and 8, and the step names in Task 3.

**Produces:**

```js
createRaccoon(routes, { tricks, sillyPlaces }, chance)   // -> raccoon
startVisit(raccoon, visit, world)                        // from waiting or hidden, begin this visit now
stepRaccoon(raccoon, world, seconds)                     // -> list of events
sittingOn(raccoon)                                       // -> spot while he sits, otherwise null
```

Others may read these fields and nothing else:

| Field | Holds |
|---|---|
| `x`, `y`, `height`, `heading` | Where he is, and the way he last moved |
| `doing` | `'waiting'` (how he starts), `'hidden'`, `'squeezing out'`, `'going'`, `'staring'`, `'crossing'`, `'pushing'`, `'following'`, `'sitting'`, `'leaving'`, `'looking back'` or `'squeezing in'` |
| `timeLeft` | Seconds left of what he is doing, when it has a length |
| `gap`, `place` | The gap he is using, and where the visit happens |
| `carrying` | `'drink'`, `'popcorn'` or null |
| `cup` | `{ kind, x, y, heading }` while it stands on the floor, or null |
| `litter` | Fallen items: `{ id, kind, x, y, heading }`. `heading` points from him to the cup |

What each step does:

| Step | What happens | It ends |
|---|---|---|
| `go there` | Trots along the way in | At the place |
| `carry there` | The same, carrying a drink if `chance() < 0.5`, otherwise popcorn | At the place |
| `put down` | What he carries becomes `cup`, at `place.cup` | At once |
| `stare` | Stands still | After its `seconds` |
| `push over` | Stands still while it tips | After its `seconds`: one spill event of that kind, and the cup becomes litter |
| `cross` | Goes straight to `place.to` at `crossSpeed`, with a print event every `printGap`, first at 0.3 m, left of his path first | At `place.to` |
| `follow mop` | See "Sit" in the spec. Heads for `nearestStanding` of the mop, worked out again every `followPart` | There, or after `longestFollow` |
| `sit` | Sits | After its `seconds` |

- A visit starts at the gap from `wayIn`, with `'squeezing out'` for `squeezeTime`. After the last step he leaves by `wayOut` at `trotSpeed`,
  looks back for `firstLookBack`, squeezes in and is hidden.
- **Time left over from one step goes to the next**, however many end in one frame. Work out print positions from the start of the line and the
  number of the print, never from the frame.
- Make a new `id` when a visit makes its first event, so ids count messes and not visits.
- `createRaccoon` throws a plain error for a step it does not know, such as `The trick "climb up" has an unknown step: "climb"`. A typo would
  otherwise break the game in the middle of a night.

Give each test its own visit. Use the real room, clean, and the player at (6, 8.2).

| Test name | What happens | Result |
|---|---|---|
| `he squeezes out, then goes` | 0.4 s, then 0.2 s more | `squeezing out` at the gap, then `going` |
| `he stares for two seconds first` | Trot, up to the end of the stare | No event until it ends |
| `a trail has a print every 0.3 metres` | A line of 3 m | 10 events with one id, 0.1 m left and right by turns |
| `a spill comes after the push` | Spill, just before 0.5 s of pushing and just after | None, then one event at the cup's spot. The cup is litter |
| `he brings a drink or popcorn` | Chance 0.4, then 0.6 at that step | `drink`, `popcorn`. The event is the same kind |
| `he sits on the mop's spot` | Mop still at (6, 6.8) | Sits there, `sittingOn` gives it, for 10 s |
| `a swinging mop does not lead him round for ever` | The mop moves away once he is within 1.5 m | He sits where it was then |
| `he sits down after eight seconds of chasing` | The mop keeps moving away | Sits 8 s after coming out |
| `he sits beside a machine, not in it` | The mop moves to (3.5, 3.8) while he follows | He sits at (3.5, 4) |
| `he leaves, looks back and squeezes under` | After any prank | `leaving`, 1 s of `looking back`, 0.5 s of `squeezing in`, then `hidden` |
| `a slow frame changes nothing` | Each prank in steps of 0.001, 1/60, 0.1 and one step of 60 s, everything else still | The same events, positions and end |
| `no time means no change` | A step of 0 s during each thing he does | Nothing changes, no events |
| `he never touches a machine` | 100 seeds of visits | `canStand` whenever he is out |
| `an unknown step is an error` | A trick with `climb` | Throws, naming the trick and the step |

**Commit:** `feat: let the raccoon carry out a prank`

### Task 12a: Choosing

**Result:** he picks his next visit by the spec's rules, and holds a grudge.

**Files:** create `src/rules/choosing.js` and `test/choosing.test.js`.

**Uses:** Task 7 and `messCount`.

**Produces:**

```js
createMemory()                                   // a new night: no grudge, no last visit
pickTrick(fits, memory, chance)                  // fits: list of { trick, place }, not empty -> one of them
chooseVisit(memory, lists, world, routes, chance)  // lists: { tricks, sillyPlaces } -> visit, or null if nothing fits
holdGrudge(memory, trick)                        // one more share, up to mostShares
```

`chooseVisit` remembers what it chose. In order:

1. If the last visit was a prank, take one chance number. Below `sillyChance` means try a silly place, and carry on to 2 if none fits.
2. Collect the tricks that fit, in list order, leaving out those with `makesMess` when `mostMesses` are down. If any fit, `pickTrick`.
3. **The backup:** if none fits and this is not the first visit, try a silly place, even if the last visit was one.
4. Otherwise return null. The first visit is still to come if it has not happened.

`pickTrick` leaves out the last trick unless it is the only one, then takes one chance number and shares it out in list order. A silly place takes
two chance numbers: which kind, leaving out the last kind, and which spot. Shares are kept by trick name, so any new trick gets them too.

| Test name | What happens | Result |
|---|---|---|
| `the grudge changes his choice` | All fit, last was `spill`, `sit` has 4 shares. Chance 0.19, then 0.21 | `trot`, `sit` |
| `a grudge stops at four shares` | `holdGrudge` ten times | The same as three times |
| `he never repeats a prank` | Last was `sit`, all fit, 200 seeds | Never `sit` |
| `he repeats the only one that fits` | Only `sit` fits | `sit` |
| `his first visit is a prank` | 200 seeds | Never silly |
| `no prank fits at first` | Grimy floor, mop off | null, and the next choice is still a first visit |
| `one visit in five is silly` | 2,000 choices, everything fits | 17% to 23% |
| `a prank follows a silly place` | The same run | Never two silly in a row |
| `silly places are the backup` | Last was silly, then no prank fits | A different silly place |
| `nothing fits at all` | An empty list of silly places, no prank fits | null |
| `if no silly place fits he does a prank` | Chance 0, an empty list of silly places | A prank |
| `never the same silly place twice running` | The same 2,000 | True, even with pranks between |
| `at the limit he only sits` | Five messes | Never `trot` or `spill`. Both come back after one is mopped |

**Commit:** `feat: choose the next prank, with a grudge`

### Task 12b: Drawing mess

**Result:** prints and spills show on the floor, exactly where the rules say.

**Files:** change `src/browser/floor-surface.js` and `src/main.js`. Temporarily `try-mess.html`.

**Uses:** Task 9.

**Produces:** `createFloorSurface(room, picture, messPicture, camera)`. `updateFloorSurface(surface)` now refreshes both sets of dots.

- Send the mess dots as a second `DataTexture`. Read single dots with `texelFetch`, because smoothing would turn one kind into another. As with the grime
  dots, set the texture on `mesh.material.uniforms` after making the `Reflector`, which copies what it is given.
- Prints are dull mud brown smudges, drinks one flat bright colour and popcorn another. All must differ from Old Grime, which is dark and hides the tiles, even in
  dark corners. They take the room's light like the rest of the floor. Soften edges by no more than 3 cm.
- `main.js` makes the mess picture, passes it in and calls `updateMessPicture` each frame. Nothing makes mess yet.

**Try page:** prints, a drink and popcorn, each in the light, in a dark corner and beside grime.

**Commit:** `feat: draw paw prints and spills`

### Wave 4 gate

Run the wave gate. Extra checks:

- Open `try-mess.html`. All three kinds are easy to tell from grime and clean floor, in light and dark. Then delete it.
- Open the game. Mopping looks as it did, and the console has no errors.

---

## Wave 5

### Task 13: A whole night of visits

**Result:** left alone, he hides, chooses, visits and hides again all night, silly places included.

**Files:** change `src/rules/raccoon.js`. Create `test/raccoon-visits.test.js`.

**Uses:** `chooseVisit` from Task 12a, `isInView` from Task 5 and `anythingCleaned` from Task 6.

**Produces:** `stepRaccoon` now starts visits by itself. `doing` can also be `'silly'` and `'hopping down'`.

- Waiting ends when `anythingCleaned` is true. He is then hidden for `firstVisitDelay`. After every visit he hides for a time from `shortestHide` to
  `longestHide`, using one chance number. When nothing fits, he hides for `retryTime` and chooses again.
- For a silly visit he appears at the place at once. Measure how long he is in view in parts of `followPart`. On a machine, leave that machine out of the list
  given to `isInView`.
- From a machine's top he spends `squeezeTime` hopping down to `place.gap`, then leaves as usual.

| Test name | What happens | Result |
|---|---|---|
| `he waits for the first clean` | Ten minutes, nothing mopped | Still `waiting` |
| `his first visit is 20 seconds after it` | One clean, then 19.9 s and 0.2 s. Mop on, away from you | `hidden`, then `squeezing out`, for a prank |
| `he keeps trying until something fits` | Mop off and floor grimy at 20 s. Mop on at 25.5 s | He comes out at 26 s |
| `he hides for 8 to 15 seconds` | Chance 0, 0.5 | 8 s, 11.5 s |
| `a silly visit starts out of view` | 100 silly visits | `isOutOfSight` on the frame he appears |
| `he leaves once you have seen him` | In view 2 s, away 1 s, in view 1.1 s | `leaving` after the last |
| `he gives up if you never look` | 15 s | `leaving` |
| `he hops down from a machine` | Seen for 3 s on top | `hopping down` for 0.5 s, then at the gap, height 0, `leaving` |
| `he never comes nearer while silly` | Each kind, the player still | He does not move until he leaves |
| `the same chance gives the same night` | Seed 5 twice, ten minutes, mop on and still | Equal lists of events and visits |
| `slow and fast frames give the same night` | The same, in steps of 1/60 and 0.1 | The same choices and the same events |

**Commit:** `feat: send the raccoon out all night`

### Wave 5 gate

Run the wave gate. He is not in the game yet, so no browser check is needed.

---

## Wave 6

### Task 14: Shooing

**Result:** a click or walking into him stops what he is doing, and he remembers.

**Files:** change `src/rules/raccoon.js`. Create `test/raccoon-shooing.test.js`.

**Uses:** `isInReach` from Task 5 and `holdGrudge` from Task 12a.

**Produces:**

```js
canShoo(raccoon, player)       // true if a click now would go to him, also while he is leaving
shooRaccoon(raccoon, player)   // call only when canShoo is true
```

- He is out except while `waiting`, `hidden`, `squeezing out` or `squeezing in`. When he is on a machine's top or hopping down, leave that machine out of the list given
  to `isInReach`.
- A shoo ends the visit's steps: no more events, `sittingOn` is null, and what he carries or has put down goes with him. Litter stays. He runs to `wayOut` at
  `runSpeed`, or hops down first and then runs.
- He looks back for `firstLookBack`, plus `lookBackGrowth` for each earlier shoo tonight, up to `longestLookBack`.
- If he was doing a trick, `holdGrudge` for it. A silly place adds nothing.
- While he strolls off, a shoo only makes him run. While he runs, looks back or hops after a shoo, it changes nothing.
- After moving, `stepRaccoon` shoos him if you are within `bumpDistance`, unless he is leaving, looking back, hopping or on a machine.

| Test name | What happens | Result |
|---|---|---|
| `you can shoo him only when he is out` | Everything he can be doing, 2 m ahead of you | False for the four above, otherwise true |
| `you can shoo him off a machine` | On top, 2 m ahead | true |
| `a shoo during the stare leaves no mess` | Trot, and spill | No events. The cup is gone |
| `a shoo before it tips leaves no mess` | 0.4 s into pushing | No event, no litter |
| `a shoo halfway keeps the prints so far` | 1.6 m along a line of 3 m | 5 prints and no more |
| `a shoo frees the floor` | While sitting | `sittingOn` is null at once |
| `he runs` | Half a second after, with further to go | 1.75 m along his way |
| `he looks back longer each time` | Shoos 1 to 7 | 1, 1.5, 2, 2.5, 3, 3, 3 s |
| `leaving by himself he looks back for a second` | After four shoos | 1 s |
| `each prank remembers its own shoos` | During every step of every prank | One more share for that prank only |
| `silly places add no grudge` | Shoo from each | Shares unchanged |
| `excited clicks do nothing more` | Shoo, then three more while leaving and looking back | One share, one shoo counted, `canShoo` still true in reach |
| `a shoo makes a strolling raccoon run` | Leaving by himself | Faster. No grudge, and no longer look |
| `shooed off a machine he hops down first` | From the top | `hopping down`, then runs |
| `walking into him shoos him` | 0.51 m, then 0.49 m away, while going, staring and sitting | No, then yes, with the grudge |
| `you cannot walk into him on a machine` | 0.3 m from his spot | Nothing |
| `he passes through you when leaving` | You stand in his way | He keeps going, and nothing is counted |

**Commit:** `feat: shoo the raccoon`

### Wave 6 gate

Run the wave gate. He is not in the game yet, so no browser check is needed.

---

## Wave 7

### Task 15: One frame

**Result:** the rules run in the spec's order, and one click does one thing.

**Files:** change `src/game/frame.js`. Create `test/raccoon-frame.test.js`. Do not touch `test/frame.test.js`.

**Uses:** Tasks 6 and 14.

**Produces:**

```js
playNight(night, seconds, wishes)   // night: { player, floor, room, raccoon } -> the last mop position
```

`playFrame` stays as it is, and `playNight` calls it. The existing tests call `playFrame` without a raccoon. In order:

1. If there is a click and `canShoo`, shoo him and pass on the wishes with `click` false.
2. `blockFloor(floor, sittingOn(raccoon))`, then `playFrame`.
3. `stepRaccoon` with the moved Player, the Floor and the mop.
4. `addMess` for each event.

| Test name | What happens | Result |
|---|---|---|
| `a click shoos him and leaves the mop alone` | In reach, mop on, then mop off | He leaves. The mop is as it was |
| `otherwise a click switches the mop` | 2.6 m away | The mop switches. He carries on |
| `the click is judged before you move` | In reach now, but this frame's turn faces away | He is shooed |
| `the space bar never shoos him` | `holdMop`, in reach | The mop is on. He carries on |
| `extra clicks never switch the mop` | Three frames with clicks as he runs off, still in reach | The mop is as it was |
| `his mess lands on the floor` | A whole trot and a whole spill | `messCount` 1 each, `grimeLeft` unchanged |
| `a pause freezes him` | Frames of 0 s during a push, then carry on | The spill comes at the same total time |
| `the last Old Grime can always be cleaned` | One dirty patch of 20 squares under him. Once he sits, rest the mop on it with the space bar. No shooing | `grimeLeft` is above 0 while he sits, and 0 within 11 s |

**Commit:** `feat: run the raccoon in each frame`

### Task 16: What to draw

**Result:** tested code decides his pose, so the drawing file decides nothing.

**Files:** create `src/game/raccoon-look.js` and `test/raccoon-look.test.js`.

**Uses:** the readable fields in Tasks 11 and 13, `canShoo`, `messLeft` and `headingTo`.

**Produces:** `raccoonLook(raccoon, player, floor)`, which returns the `look` described in Task 10a.

| Test name | What he is doing | Result |
|---|---|---|
| `hidden means not drawn` | `waiting`, `hidden` | `raccoon` is null |
| `he goes low and faces his way` | `going`, `crossing`, `following`, `leaving` | `going`, with his own heading |
| `he stares at you` | `staring`, `pushing`, `sitting`, `looking back`, `silly` | `upright`, facing you |
| `in the corner he faces the wall` | `silly` in a corner | The place's heading |
| `he slides out from under` | `squeezing out` at the start, halfway and at the end | `flat`, 0.5, 0.25 and 0 m in from the gap, facing out |
| `he slides back under` | `squeezing in`, the same | 0, 0.25 and 0.5 m in, facing in |
| `he hops down smoothly` | `hopping down`, halfway | Halfway between the top and the gap, at half the height |
| `he is lighter when a click would shoo him` | In reach and out of reach | true, false |
| `he carries his drink in front` | Carrying | An item 0.3 m ahead of him, 0.2 m up, tip 0 |
| `the cup tips as he pushes` | `pushing`, halfway | tip 0.5 |
| `a fallen cup lies there until its mess is gone` | Litter, then mopped | tip 1, then no item |

**Commit:** `feat: work out how the raccoon looks`

### Task 17: The made-up fourth trick

**Result:** proof that a new trick is one new entry in a list.

**Files:** create `test/new-trick.test.js`. Change nothing in `src/`. If the test needs a change there, stop and report it, because the design has failed its promise.

```js
const picnic = {
  name: 'picnic', makesMess: true, place: 'clean spot',
  steps: [{ do: 'carry there' }, { do: 'put down' }, { do: 'sit', seconds: 1 }, { do: 'push over', seconds: 0.5 }],
};
```

Hand the rules `tricks: [...tricks, picnic]` and play through `playNight`.

| Test name | What happens | Result |
|---|---|---|
| `he does a trick he has never seen` | Seeds until he picks it | He sits for 1 s, then one mess lands |
| `he can be shooed out of it` | Shoo while he sits | No mess |
| `he holds a grudge about it` | Then, with all four fitting and `spill` last, 2,000 calls to `pickTrick` | `picnic` comes up 45% to 55% of the time: 2 shares in 4 |
| `it stops at the limit` | Five messes | He never picks it |

These pass at once, so prove each can fail: for example, make the grudge ignore unknown names, and undo it.

**Commit:** `test: prove that a new trick is one new entry`

### Wave 7 gate

Run the wave gate. He is not in the game yet, so no browser check is needed.

---

## Wave 8

### Task 18: The game loop

**Result:** he is in the game.

**Files:** change `src/main.js`.

- Make the routes and the raccoon from the room and `src/content/tricks.js`, with `Math.random` as chance.
- Call `playNight` in place of `playFrame` in each frame, inside the part that is timed. The call before play starts stays `playFrame`.
- After the rules: update both floor pictures and refresh the floor surface if either changed. Then `drawRaccoon` with `raccoonLook`, just before `drawPicture`.
- Add the shape's group to the scene.

**Commit:** `feat: let the raccoon into the arcade`

### Task 19: Many nights

**Result:** he keeps to his rules over hours of play.

**Files:** create `test/many-nights.test.js`.

**Uses:** only `playNight` and wishes. It reads the raccoon and Floor, but never changes them.

Play 21 nights of ten minutes in steps of 1/30 s, in the real room. Each has its own seed for chance and another for the player. Every player clicks the mop on at the start, and
walks between random points in the aisles, such as (6, 7.9), (1, 4.8) and (11, 1.8), swinging the view a little. Use `routesTo` to plan the walk, and pick a new point after
8 seconds without arriving. There are seven nights of each player:

- **Tidy:** turns to him when he is within 5 metres, and clicks when `canShoo`.
- **Bystander:** ignores him.
- **Messy:** after four minutes clicks the mop off, walks to (6, 4.8) and stands there, turning slowly.

| Test name | Checked |
|---|---|
| `there are never more than five messes` | In every frame. At least one night reaches five |
| `he is up to something within 30 seconds of a shoo` | From each shoo to the next `staring`, `sitting` or `silly`. A new shoo, or the end of the night, starts afresh. There are over 100 shoos |
| `everything he can do happens` | All three pranks and all four silly places |
| `he never touches a machine` | `canStand` whenever he is out, except on or hopping off a machine |
| `Old Grime never comes back` | `grimeLeft` never rises |

Play the nights once and let every test read the results. The spec lets the 30 seconds slip when nothing fits, but our trial never needed that, so check it with no exception.
If it does slip, stop and find out why. It took about 6 seconds in our trial. If it takes over 20, report it.

**Commit:** `test: play many nights with the raccoon`

### Task 20: Docs

**Result:** the documents match what was built.

**Files:** change `docs/architecture.md` and `GLOSSARY.md`. `CLAUDE.md` was changed in wave 3.

- [ ] `docs/architecture.md`: remove "Exactly how the raccoon chooses his next prank" from "Left for the detailed design".
- [ ] `GLOSSARY.md`, under **Raccoon Mess**: add that one trail or one spill counts as one Raccoon Mess, however many squares it covers.

**Commit:** `docs: record how Raccoon Messes are counted`

### Wave 8 gate

Run the wave gate. Extra checks, in scripted Chrome:

- The packed game opens with `npx vite preview`, starts and mops, with no console errors.
- Mop, then wait. He comes out about 20 seconds after the first clean. Keep playing until you have seen all three pranks and a silly place, with a screenshot of each.
- Click on him when he is lighter: he runs, looks back and squeezes under, and the mop does not switch. Click when he is not: the mop switches.
- Release the pointer in the middle of a prank. He freezes. Click, and he carries on.
- Walk into him. He runs.

---

## Wave 9

### Task 21: First fixes from the trial run

**Result:** he reads clearly, and the trial run meets the speed limits.

**Files:** `src/browser/raccoon-shape.js`, `src/browser/floor-surface.js` and `src/browser/picture.js`, and others only if the trial shows the need. Any change to a rule or to
`src/game/` starts with a failing test.

This is one task, because its fixes touch the same files and each depends on the last. Change one thing at a time, and look again.

- [ ] **Step 1: The look.** In still pictures, in light and dark places: his stare, which way he faces, the lighter shade, both cups, prints and spills. Check that he slides under machines
  without poking out, and shows in the wet floor.
- [ ] **Step 2: Trial run, normal.** In a visible Chrome window, open `?speed` and script about three minutes of play with him about, including two pranks, a shoo and ten seconds of fast swings
  over dirty floor. Write down the readout.
- [ ] **Step 3: Trial run, tougher.** The same with `?speed=hard` and the processor slowed 4 times, using Chrome's `Emulation.setCPUThrottlingRate`.
- [ ] **Step 4: Fix what missed the limits** in the normal run: at least 95% on time, no more than 1% hitches, and rules never over 4 ms. First find out whether the rules or the drawing are to
  blame. In our trial the slowest rules were choosing a place, at 1.9 ms, so test the cheapest conditions first there. For drawing, follow "If it is too slow" in the phase 2 spec. **Never replace the real reflections or change an
  owner's number without asking.**

**Commits:** one for each fix, such as `fix: make his eyes easier to see`.

### Wave 9 gate

Run the wave gate and the wave 8 extra checks again. Report both sets of trial numbers as **an early warning only**, never as a pass.

**Then stop.** Tick wave 9, commit, and give the owner the next section in full, with the trial numbers above it. Every item is **not checked yet**.

---

## Stop: the owner's checks

*The main session copies this to the owner after wave 9.*

**Everything here is "not checked yet" until you have done it.** If something is wrong, write down what you saw and where. You don't need to know why.

**Open the game.** In a terminal, from the main project folder:

```bash
cd .claude/worktrees/phase-3-the-raccoon
npm run dev
```

Open the address it prints. Press Ctrl+C in the terminal when you have finished.

**1. Is he funny?** Use Chrome and the trackpad. Load the page afresh and play for ten minutes. If the room is clean before then, carry on mopping up after him. It passes only if all six answers are yes:

- [ ] Did he make you smile at least once?
- [ ] Did you see all three pranks: paw prints, a spill, and sitting on your patch?
- [ ] Could you tell what he was up to, even as a plain shape?
- [ ] When you failed to stop him, did it feel fair?
- [ ] Did he come back often enough to be a nuisance, but not so often that he spoiled the mopping?
- [ ] Would you miss him if he were gone?

Also write down whether you noticed his grudge: he does the prank you shoo him out of more often. This is not part of passing.

**2. Shooing**

- [ ] Walk up to him until he turns lighter, then click. He runs, stops, looks back and squeezes under a machine. Your mop stays as it was.
- [ ] Count the seconds after that. He is up to something again within about 30.
- [ ] Walk right into him without clicking. He runs too.

**3. The limit**

- [ ] Mop a large area for three or four minutes. Then click the mop off, stand in the middle of the clean floor and let him make a mess. Turn slowly, and don't shoo him. This can take five minutes.
- [ ] Count one trail or one spill as one mess. It stops at five. After that he only sits and stares, or turns up in silly places.
- [ ] Mop up one mess and keep the mop on. Within a few visits he makes a new one.

**4. Normal speed check, in Chrome**

- [ ] Plug in the laptop and close other programs. Add `?speed` to the end of the address and press Enter. Make the window full screen with Control + Command + F.
- [ ] Play for three minutes: walk every aisle, mop, scrub a dark stain, shoo him twice and look across the longest wet stretch. For ten seconds, swing the view as fast as you can while mopping dirty floor.
- [ ] Press Escape and copy down the numbers. They pass if **On time** is at least 95%, **Hitches** is no more than 1%, and **Longest rules** is no more than 4 ms.
- [ ] Did you notice any stutter? Any is a fail, whatever the numbers say.

**5. Chrome and Safari.** Do this in each:

- [ ] Click to start, mop, wait for him and shoo him.
- [ ] Press Escape while he is doing something. He freezes. Click, and he carries on.

**6. After the merge and push only:**

- [ ] Open `https://ericyao1030.github.io/closing-time/`. The game starts, and he turns up.

Paste your results and numbers into the session.

### After the owner reports

- Fix one thing at a time through a subagent, using the rules in Task 21. For any no in check 1, usually change one tuning number. Run the wave 9 gate, commit, and ask the owner to repeat **only** the
  checks the fix could affect.
- Changing a number marked **owner** in the spec's table needs the owner's yes. Update the spec, `tuning.js` and its test in the same commit.
- When items 1 to 5 all pass, tick "Owner's checks passed" and run the milestone gate.

---

## Milestone gate

1. Run the wave gate on the finished work, reviewing the whole branch (`git diff main...HEAD`).
2. From a clean start, `npm ci`, `npm test`, `npm run lint` and `npm run build` all exit with 0. The packed game opens with `npx vite preview`, starts, mops and shows him, with no console errors.
3. Check every item under "Done when" in the spec and in phase 3 of `docs/roadmap.md`, saying how each was checked:
   - All tests pass with 100% coverage, and lint finds no problems.
   - The packed game opens in a browser.
   - Tests cover his choices and give the same result every time (Tasks 12a, 13 and 19).
   - The made-up fourth trick works by adding one entry (Task 17).
   - The trial numbers are reported for both speed settings.
   - The owner has passed checks 1 to 5 above.
4. These stay **not checked**: the public link, until after the merge and push. Edge and Firefox, until phase 7. A laptop about five years old, until phase 6.
5. Tick the milestone and commit. Then use `superpowers:finishing-a-development-branch`. The owner decides when to merge, and only the owner pushes. Give the prompt for phase 4 from `docs/roadmap.md`, with
   the public link check above it.

**If he is only irritating, do not start phase 4.** Fix it here.
