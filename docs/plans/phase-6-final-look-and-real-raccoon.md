# Phase 6: Final look and real raccoon, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to carry out this plan. Steps use
> checkbox (`- [ ]`) syntax for tracking. Where that skill and "How to run this
> plan" below differ, this plan wins, because it follows `CLAUDE.md`.

**Goal:** the plain boxes become a finished arcade, and the raccoon gets a real body, real movements and an innocent face.

**Architecture:** the rules do not change. Tested files in `src/game/` decide which movement he is in, where he looks and the angle of every joint.
Thin files in `src/browser/` load the ready-made models and draw what they are told. The game loads its models first, then starts.

**Tech stack:** plain JavaScript modules, Node 26 and its built-in test tool, Three.js 0.188 (including its own `GLTFLoader`), Vite and ESLint. Nothing new is added to the project.

**Spec:** `docs/specs/phase-6-final-look-and-real-raccoon.md`. Read it with this plan, and look at the pictures in `docs/specs/phase-6-pictures/`. The spec holds the
reasons, the colours, his table of poses and what was rejected. Its decisions are settled.

## Global constraints

- **Change nothing in `src/rules/`,** and none of the game's rules, timings or spoken lines. `src/content/room.js`, `tricks.js` and `lines.js` do not change either,
  except for the light switch: see "Owner decision made at check 1".
- No new add-ons. Nothing is downloaded while playing except the project's own files.
- Test-driven development: see each test fail for the right reason before writing the code that passes it. Never weaken, skip or delete a test to make it pass.
- **Keep every existing test unchanged, except those named in "Earlier tests that may change".** If another one fails or looks wrong, stop and ask the owner.
- 100% coverage of lines, branches and functions. Only `src/browser/models.js` and `src/browser/machines.js` join the files left out.
- Files in `src/rules/`, `src/game/` and `src/content/` never read a clock, pick a random number or touch the browser.
- **Decisions about him belong in `src/game/`.** The drawing only sets joints.
- `raccoonLook` changes nothing. Only `raccoon-moves.js` remembers anything between pictures.
- Distances are in metres and angles in radians, except inside the raccoon's file, which has its own units (0.145 metres each).
- He is never hurt, frightened or limp, and never blinks before the lights go out. Nothing may look scary.
- Clean floor must stay easy to tell from dirty, everywhere.
- Model addresses have no leading slash, for example `models/raccoon.glb`, so they work on the public link.
- Do not reuse mockup code. Do not use the game names that came with the cabinets.
- Use plain words in comments, which say why and not what. Use project-relative paths.
- **Subagents never commit.** The main session commits after the wave's gate passes. **Never push.** Only the owner does that.

## Review focus

These situations are likely to catch a player out, and the spec only hints at them. Each has a test in the task named.

1. You walk round behind him while he stares over a cup. He must keep looking at you, then still reach the cup in time. (Task 14)
2. You resize the window while he moves. The game draws again with no time passed, so he must not twitch. (Task 14)
3. He sits on top of a machine as a joke. He must sit on it, not float in front of it. (Task 8)
4. You finish a night and play again. He must not slide in from where he sat last night, or stay blue or half asleep. (Task 14)
5. A model's file arrives but its picture is broken. The page must say so, not show a grey raccoon. (Task 12, checked by hand, because it needs a browser)

## Progress

The main session ticks a wave here, in that wave's last commit. **The first unticked line is where to resume.**

- [x] Wave 1: model files, lists, words, poses and numbers
- [x] Wave 2: his look, skin and skeleton, who is speaking, loading, the room
- [x] Wave 3: his moves, drawing the machines, the floor's light
- [x] Wave 4: drawing the raccoon, the things to notice
- [x] Wave 5: the style of the words, whole-night tests, docs
- [x] Wave 6: matching by eye, the speed check and fixes
- [ ] Owner's checks passed. **Checks 1 to 5 passed. Check 6, speed, has not,** and the owner chose to move on without running it again
- [ ] Milestone gate. **Everything the builder can check has passed.** It stays unticked because of check 6. See "Milestone results"

## Tasks and waves

A wave is a group of tasks done at the same time. No two tasks in a wave change the same file.

| Wave | Task | Main files | Needs |
|---|---|---|---|
| 1 | 1 Cabinet files | `public/models/cabinet-*.glb` | Nothing |
| 1 | 2 Raccoon file | `public/models/raccoon.glb` | Nothing |
| 1 | 3 List of machines | `src/content/machines.js` | Nothing |
| 1 | 4 List of models | `src/content/models.js` | Nothing |
| 1 | 5 Page words | `src/content/words.js` | Nothing |
| 1 | 6 Poses | `src/content/raccoon-poses.js` | Nothing |
| 1 | 7 Numbers | `src/content/tuning.js` | Nothing |
| 2 | 8 His look | `src/game/raccoon-look.js` | 7 |
| 2 | 9 His skin | `src/game/raccoon-skin.js` | 2, 6 |
| 2 | 10 His skeleton | `src/game/raccoon-skeleton.js` | 6, 7 |
| 2 | 11 Who is speaking, and credits | `src/game/screen-words.js` | 4 |
| 2 | 12 Loading | `src/browser/models.js`, `src/main.js`, `index.html`, `package.json`, `CLAUDE.md` | 1, 2, 4, 5 |
| 2 | 13 The room | `src/browser/picture.js`, a line or two in `raccoon-shape.js` and `room-details.js` | 3 |
| 3 | 14 His moves | `src/game/raccoon-moves.js`, angles in `src/content/raccoon-poses.js` | 8, 9, 10 |
| 3 | 15 Drawing the machines | `src/browser/machines.js`, `src/main.js`, `package.json`, `CLAUDE.md` | 3, 12, 13 |
| 3 | 16 The floor's light | `src/browser/floor-surface.js` | 3, 13 |
| 4 | 17 Drawing the raccoon | `src/browser/raccoon-shape.js`, `src/main.js` | 12, 14 |
| 4 | 18 Things to notice | `src/browser/room-details.js` | 3, 15 |
| 5 | 19 The style of the words | `index.html`, `src/browser/screen-text.js`, `src/main.js` | 5, 11, 17 |
| 5 | 20 Whole nights | `test/raccoon-night.test.js` | 14 |
| 5 | 21 Docs | Five documents | 17, 18 |
| 6 | 22 Matching, speed and fixes | Whatever the trial shows | All |

```text
Wave 1             Wave 2              Wave 3            Wave 4             Wave 5            Wave 6
2 raccoon file --> 9 skin ----------+
6 poses ---------> 9, 10 skeleton --+-> 14 moves ------> 17 draw raccoon -> 19 word style --+
7 numbers -------> 8 look, 10 ------+            \------------------------> 20 nights ------+
1 cabinet files -> 12 loading ---------> 15 machines --> 18 details ------> 21 docs --------+-> 22 -> owner -> milestone
4 models --------> 12, 11 speaking ---------------------------------------> 19              |
5 words ---------> 12 ----------------------------------------------------> 19              |
3 machines ------> 13 room ------------> 15, 16 floor light --------------------------------+
```

**Different from the spec's rough order:**

- **The game works at the end of every wave.** The spec joined everything in wave 5, which would leave the game broken from wave 2 on, with nothing to check in a browser. Instead, one task in each
  wave from 2 to 5 changes `src/main.js` and joins that wave's work. So loading is joined in wave 2, and the word style moves to wave 5.
- **His skeleton has its own small file.** The game and the tests then pose him with the same code, so a test of his paw is a test of what you see.
- **After wave 2 the arcade has no machines to look at,** only invisible walls where they stand. That is expected, and wave 3 brings them back.

## Earlier tests that may change

Nothing else in an existing test may change. The spec has the reasons. `test/raccoon-story.test.js` and `test/first-prank.test.js` are named in the spec, but planning found that they only
check where he is, so they must pass untouched.

| Test | Allowed change | Task |
|---|---|---|
| `he stares at you`, in `test/raccoon-look.test.js` | Its pushing and sitting cases move to new tests about looking away. The other cases also ask `eyesOn`. For looking back, the exact `heading` check becomes "within 80 degrees of you". Every check of `x`, `y`, `height` and `pose` stays | 8 |
| `only the arrow shows in the dark` and `the report comes at the ending`, in `test/screen-words.test.js` | `speaker` is added to what they expect | 11 |
| `the words match the spec`, in `test/words.test.js` | Two new words | 5 |
| `tuning numbers match the spec`, in `test/tuning.test.js` | New numbers. No old number changes | 7 |
| Tests that stand you at the light switch, in `test/shift.test.js`, `chatty-shift.test.js`, `clicks.test.js`, `screen-words.test.js`, `sight.test.js` and `room.test.js`, and the helper `test/night-player.js` | Only the set-up moves to the switch's new place, with the turns and floor square that follow from it. In `sight.test.js`, "works only from its own end" becomes two tests that a machine in between blocks it. In `room.test.js`, the new place, and its checks move to their own test. No check is loosened | 23 |

## Owner decision made at check 1

The owner looked at the finished room and wanted the light switch beside the door, as a detailed model, not on a machine. So `places.lightSwitch` in
`src/content/room.js` moved to the front wall (task 23). This is the only exception to the rule that the file does not change. Nothing in `src/rules/` changed.

## Owner decision made while planning

| Question | Decision |
|---|---|
| The rules sit him 0.2 from a machine's front edge when he turns up on top as a joke. The chosen cabinets' flat tops only start 0.35 back, so he would float in front of the name sign | **Draw him 0.3 further back,** in the middle of the top. The cabinets keep the look the owner chose, and no rule or test changes. Rejected: stretching every sign forward, or adding a ledge along every row |

**Checked while planning,** in a throwaway folder: both downloads work, and the poses in the spec work on the real raccoon. Sitting, his eyes are at 0.458. His body gets under 0.12 only if it is also squashed, to about a third of its height. The three
cabinets come out at 11 to 13 KB each. The fur picture is 46 KB at 512 dots across, saved as a JPEG. The game's own code is 171 KB as sent, so 1.5 MB leaves plenty of room.

## Small choices this plan makes

The spec leaves these open. All are **ours**.

| Question | Choice |
|---|---|
| How does his head point at you exactly, when his body leans? | An extra joint, the neck, at the same place as the head. It cancels the lean of the hips and chest, so the head only has to turn and nod. No skin follows it. It replaces the 56 and 5 in the spec's row for the head |
| Which moves first, his eyes or his head? | They look at two spots, `headTo` and `eyesOn`, nearly always the same one. On your patch, only `eyesOn` slides to you. Pupils turn at most 35 degrees, and the head does the rest |
| Where does he look on your patch? | At spots 40 degrees to one side of you and then the other, so that his eyes can reach you while his head hardly moves |
| How far away is "looking away"? | At least 70 degrees round from you, or 45 for the ceiling. If he is already facing that far away, he looks straight ahead |
| Which way does his body face while he stares? | Over a cup, at the cup, unless you are more than 80 degrees round. Then it turns just enough. Without a cup, and in the Slush, on a cabinet and by the door, at you, as now |
| How does he stop to look back? | Standing on four legs, not sitting |
| When is "leaving after a prank"? | He is leaving, was not shooed, and came out for a trick |
| How are things kept black in the dark? | One function goes through the whole scene and gives everything the same black, except what is marked to stay lit. A new part can then never be forgotten |
| The wide cabinet's shelf bulges 0.08 in the middle | It is pushed back level, or the cabinet would not fit its block |
| A note at 1.5 high would poke into the sign above the screen | Notes on cabinets are drawn up to 0.08 lower, flat on the glass |
| What colour is `[CRASH]`? | Green. Only the host, and captions that start `[Radio:`, are amber |
| How often does INSERT COIN blink? | On for 1 second, off for 1 |

## Shared shapes of data

Tasks pass these to each other. Use exactly these names.

```js
// src/content/machines.js
games = { 'Star Mop': { main: '#8a2c55', lettering: '#ffd23a' }, ... }        // the spec's six
cabinet = { block, side, shape, x, game, isDead, blinks, showsScores }
//   block: a machine's name in room.js. side: 'front' faces the front wall, 'back' faces the back wall
//   shape: 'standardDeep', 'standard' or 'wide'. x: its middle, in room metres
grabby = { block, side, x, width }
rows = [{ block, side, x }]            // one for each 3 metres of screens. x: the middle of those 3 metres
glass = { low: { height: 0.97, back: 0.405 }, high: { height: 1.52, back: 0.48 } }
//   how far the screen is behind the block's edge. It leans, so there are two ends

// src/content/models.js
model = { files: { raccoon: 'models/raccoon.glb' }, title, by, site, note: 'changed for this game', licence: [] }
//   the arcade pack's files: standardDeep, standard, wide. Its keys match cabinet.shape

// src/content/raccoon-poses.js, all in the raccoon's own units, where he faces plus z
joints = [{ name, from, at: [x, y, z] }]   // from: the joint it hangs from, or null. Parents come first
// names: hips, chest, neck, head, frontLeftUpper, frontLeftLower, frontRightUpper, frontRightLower,
//        backLeftUpper, backLeftLower, backRightUpper, backRightLower, tail1, tail2, tail3. Left is plus x
eyePlaces = [[0.27, 2.63, 2.02], [-0.27, 2.63, 2.02]]
pawPlaces = { left: [0.5, 0.15, 1], right: [-0.5, 0.15, 1] }
cups = { drink: { rim: 0.05, base: 0.036, height: 0.17 }, popcorn: { rim: 0.11, base: 0.08, height: 0.14 } } // metres
poses = { trot, run, sit, stand, flat, hop }   // each { hipsAt: [x, y, z], squash: [x, y, z], angles: { hips: [x, y, z], ... } }
reach = { drink: { angles }, popcorn: { angles } }  // added to sitting as the paw goes to that cup
nose = { usual, up }                           // how far the head nods when he looks ahead

// What raccoonLook gives as `raccoon`. Null when he is hidden
look = {
  x, y, height, pose, blue, eyes,    // as now. pose: 'going', 'upright' or 'flat'. eyes: 0 shut to 1 open
  heading,                           // which way his body faces
  move,                              // 'trot', 'carry', 'cross', 'strut', 'run', 'stare', 'push', 'sit', 'look back', 'squeeze', 'hop'
  part,                              // 0 to 1, how far through a push, squeeze or hop. Otherwise 0
  looking,                           // 'ahead', 'you', 'wall', 'round left', 'round right', 'away left', 'away right', 'report'
  headTo, eyesOn,                    // spots { x, y, height }, or null for ahead
  paw, reaching,                     // 0 to 1, how far the paw is to the cup, and 'drink', 'popcorn' or null
  setBack: { x, y },                 // metres to add when he is drawn on top of a machine
  lids,                              // 0 to 0.45, how much the upper lids cover
  bigEyes,                           // true once the lights are out
}

// What stepMoves gives, and what the skeleton and the drawing take
body = {
  x, y, height, heading, blue,       // x and y already include setBack
  hipsAt, squash, angles,            // as in a pose, with every joint named. Radians
  pupils: { turn, nod },             // from straight ahead of his head
  eyes, lids, eyeWidth,              // eyeWidth in metres
}
```

A joint's three angles turn it about x, y and z, applied in Three.js's `'YXZ'` order. Plus about x is nose down. The poses may be written in degrees for easy reading, but are exported in radians.

## How to run this plan

- Work in the existing worktree `.claude/worktrees/phase-6-final-look`, on branch `worktree-phase-6-final-look`. Don't make a new one. The spec and this plan are only there. Run `npm ci` first.
- The main session gives each task to one subagent and writes no code itself. It starts all tasks in a wave together, using `superpowers:dispatching-parallel-agents`.
- Give each subagent its task, the global constraints, "Earlier tests that may change", "Small choices", "Shared shapes of data", and the paths of the spec and this plan. Tell it to use
  `superpowers:test-driven-development`, change only its own files, not commit, and report the failing and passing output it saw. Tasks that draw also get the paths of the pictures.
- In a shared wave, a subagent runs only its own tests and the older tests of its own files.
- Work through each table one row at a time: write a test, see it fail, make it pass. If a test passes at once, break the code briefly to prove that it can fail. Every test uses `node:test` and
  `node:assert/strict`. Compare decimals to within 1e-9 unless the table says otherwise. Reuse `near`, `always` and `numbersFrom` from `test/raccoon-help.js`.
- Look up Three.js in Context7 (`/mrdoob/three.js`) before using a part of it that the project does not use yet.
- To check one file's coverage, swap in the names:

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/game/raccoon-look.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/raccoon-look.test.js
  ```

- A task is done when every row of its table has a passing test that was seen to fail, its file has 100% coverage and `npx eslint` on its files finds nothing. Tasks 12, 13, 15 to 19 and 22 change files that need
  a browser. Those parts are done when their checks in the wave gate pass.
- After the wave gate passes, the main session commits each task separately, in number order, with the message given in the task.

### The wave gate

The main session runs this once, after every task in the wave is in.

1. `npm test` exits with 0. It took four and a half minutes before this phase, with 664 tests, so run it in the background and allow fifteen. Every test passes, and coverage shows 100.00 for lines, branches and functions. Every file in
   `src/` is listed, apart from those left out by name in `CLAUDE.md`: eight until wave 2, then nine, and ten from wave 3.
2. `npm run lint` exits with 0 and prints no problems.
3. `npm run build` exits with 0.
4. `git diff main --stat -- src/rules src/content/room.js src/content/tricks.js src/content/lines.js` prints nothing. Since the owner's check 1 it lists `src/content/room.js` only, and the full diff of that
   file may show exactly this: the place in `places.lightSwitch`, and the comments on it and on `perch`.
5. `git diff main -- test/` changes only new files and the tests in "Earlier tests that may change". Read it, rather than only listing the files.
6. The extra checks listed for that wave pass. If the player would notice a change, that includes a browser check.
7. Run `git add --intent-to-add .` so new files show in the diff. Then use `superpowers:requesting-code-review` on the whole wave, which is `git diff HEAD`. Give the reviewer the spec, this plan and the tasks covered. Report only real,
   verified problems.
8. If there were real problems, have a subagent fix them, starting with a failing test where the code can be tested, and run the whole gate again.

If a step fails, do not start the next wave. Find the cause with `superpowers:systematic-debugging`. If the gate passes, commit and go straight on.

**Stop and ask the owner only for:** a model that has gone or whose licence no longer matches the spec, a change to the spec or scope, an earlier test that fails and is not in the table, a test that looks wrong, a new add-on, reaching the end of the "If it runs
slowly" list, a blocked permission, anything that cannot be undone, and the planned stop after wave 6.

### Checking in a browser

Start `npm run dev` and use the address it prints. Bring the tab to the front before clicking, or Chrome may refuse the pointer. A scripted Escape key does not release the pointer, so use `document.exitPointerLock()`. Afterwards, stop the server, close the
browser and delete any files they leave. Keep pictures for the owner in the session's scratch folder, not in the project.

**To reach a moment quickly,** add `window.shift = shift;` to `src/main.js` for the check. From the console, `shift.floor.passes.fill(0, 0, 9000)` clears most of the grime, and `startVisit` from `src/rules/raccoon.js` starts a chosen prank, as `test/raccoon-look.test.js` does. **These lines are never committed.**
Check with `git diff` that they are gone before the gate's review.

---

## Wave 1

### Task 1: Cabinet files

**Result:** three small cabinet files that fit the blocks in the rules.

**Files:** create `public/models/cabinet-standard-deep.glb`, `cabinet-standard.glb`, `cabinet-wide.glb`, and `test/cabinet-files.test.js`. Add a short "What was done to the files" under "Preparing the model files" in the spec, for the cabinets only.

- [ ] Open `https://opengameart.org/content/arcade-machine-pack` and check that it still says CC0. If not, stop and ask.
- [ ] Download the zip named in the spec into a new empty folder in the scratchpad, never into the project. Use only `ArcadeStandardFBX.fbx` and `WideStandardFBX.fbx`.
- [ ] Convert them with a throwaway script in a different scratch folder. Node can run Three.js's `FBXLoader` and `GLTFExporter` if the script first supplies a tiny `FileReader`, which only needs `readAsArrayBuffer` and `onloadend`. This was tried while planning.

Work on the shape's own points, before the file's turn to "up is minus z". There, up is plus y and the front is plus z.

| Step | Numbers, in the file's units |
|---|---|
| Scale | Height and depth by 1.9 / 4.1066. Width so that a standard one is exactly 1.0 and a wide one 1.5 |
| Shorten from the back | Every point behind z = -1 moves to 0.8 metres (deep) or 0.5 (the others) behind the shelf's front, at z = 1.466. Nothing else is that far back. At 0.5 it just clears the back of the screen |
| Flatten the top | The back edge of the top, at 3.6, and the point below it at 3.22 both move up by the same amount, so that the top is level at exactly 1.9 metres |
| Level the wide shelf | Any z over 1.466 becomes 1.466 |
| Place it | The middle of the front edge, on the floor, is at (0, 0, 0). It faces plus z |

Work out the normals (which way each face points) again afterwards, and keep them flat. Keep the UVs, which say where each face is on the picture. Leave the pictures out: the game paints its own.

| Test name | Checked |
|---|---|
| `each cabinet fits its block` | Read from the file: widths 1, 1 and 1.5, depths 0.8, 0.5 and 0.5, highest point 1.9, all within 0.005 and never over by more than a rounding error, and lowest point from 0 to 0.01 |
| `the tops are flat` | Every point above 1.65 at the back is at the same height as the top's front edge |
| `they stay small` | Each under 30 KB |

The test reads the points from the file's binary part. Task 2 needs the same reader, so each task writes its own few lines, and task 9 puts them in one helper.

**Commit:** `feat: add the arcade cabinets`

### Task 2: Raccoon file

**Result:** the raccoon, unchanged in shape, with a small picture.

**Files:** create `public/models/raccoon.glb` and `test/raccoon-file.test.js`.

- [ ] Open the page in `docs/raccoon-model.md` and check that the licence is still Creative Commons Attribution 3.0. If not, stop and ask.
- [ ] Download the file into a new empty scratch folder.
- [ ] Shrink its picture to 512 dots across and save it as a JPEG, for example with `sips -Z 512 -s format jpeg -s formatOptions 85`. Compare it with the original by eye: his mask and tail rings must stay clear.
- [ ] Write the `.glb` again with the new picture, its type set to `image/jpeg` and its lengths corrected. Everything else in the file stays the same.

| Test name | Checked |
|---|---|
| `his shape is the one we chose` | 1,172 triangles, 2,392 points, from (-0.913, 0, -2.529) to (0.913, 3.286, 2.504), to within 0.001 |
| `his picture is small` | It is inside the file, and under 200 KB |

**Commit:** `feat: add the raccoon model`

### Task 3: List of machines

**Result:** one list says which cabinet stands where and which game it is.

**Files:** create `src/content/machines.js` and `test/machines.test.js`.

**Produces:** `games`, `cabinets`, `grabby`, `rows` and `glass`, in the shapes above. The games' colours are in the spec. In order of growing x:

| Block | Side | Games | Notes |
|---|---|---|---|
| back wall machines | front | Star Mop, Turbo Eel, Lunar Dad, Ham Quest, Void Golf, Crab Law | `standardDeep`. Void Golf is dead. Lunar Dad blinks |
| back left aisle machines | back | Ham Quest, Star Mop, Turbo Eel | Star Mop shows the scores |
| back left aisle machines | front | Void Golf, Crab Law, Lunar Dad | |
| back right aisle machines | back | Crab Law, Void Golf | `wide` |
| back right aisle machines | front | Star Mop, Turbo Eel, Ham Quest | |
| front left aisle machines | back | Crab Law, Void Golf, Ham Quest | Ham Quest is dead |
| front left aisle machines | front | Star Mop, Turbo Eel, Lunar Dad | Star Mop is dead |
| front right aisle machines | back | Lunar Dad, Turbo Eel, Crab Law | Turbo Eel is dead |
| front right aisle machines | front | Star Mop, then Grabby from 8.5 to 10 | `wide`, and it blinks |

| Test name | Checked |
|---|---|
| `every row is filled exactly` | On each side, cabinets and Grabby run from one end of the block to the other with no gap or overlap |
| `every cabinet is inside its block` | Using each shape's width and depth. Two sides back to back fit in 1.0 |
| `no two neighbours are the same game` | Along each row |
| `only the six games are used` | Each has both colours |
| `about one in seven is dead` | 4 of 27. The one with the scores is not |
| `one or two blink` | And they are not dead |
| `each thing to notice is on one cabinet` | Every entry of `things` on the front or back of a row lands on one cabinet or Grabby, at least 0.1 from its edges. The scores land on the one that shows them, and the claw machine on Grabby |
| `each three metres of screens has a light` | Ten rows |

**Commit:** `feat: list the arcade's machines`

### Task 4: List of models

**Result:** a model cannot be added without its credit.

**Files:** create `src/content/models.js` and `test/models.test.js`.

**Produces:** `models`, the raccoon first. The words are in the spec's "Credits".

| Test name | Checked |
|---|---|
| `every model has a credit` | `title`, `by` and `site` are not empty, and `note` says it was changed |
| `the raccoon gives the credit his licence asks for` | His title, maker and two licence lines, letter for letter |
| `their addresses work on the public link` | Each starts with `models/`, with no leading slash |

**Commit:** `feat: list the models and their credits`

### Task 5: Page words

**Result:** the page's new words are in the word list.

**Files:** change `src/content/words.js` and `test/words.test.js`.

`page` gains `opening: 'Opening up...'` and `models: 'Models'`. Correct the comment at the top so that it also names this spec.

**Test:** `the words match the spec` (changed).

**Commit:** `feat: write down the new page words`

### Task 6: Poses

**Result:** his joints, and a first try at every pose, are data.

**Files:** create `src/content/raccoon-poses.js` and `test/raccoon-poses.test.js`.

**Produces:** everything listed for that file in "Shared shapes". Copy the joints' places and the starting angles from the spec's two tables. The neck hangs from the chest at (0, 2.5, 1.15), and the head hangs from the neck at the same place. `cups` copies the sizes now in `src/browser/raccoon-shape.js`.
`run` starts as the trotting pose with the hips 0.35 units lower. `stand` has every angle at 0. `hop` reaches forward with the front legs and back with the back legs, about 50 degrees each. `flat` starts with a squash of (1, 0.33, 0.6). Task 14 adjusts the angles against the real shape.

| Test name | Checked |
|---|---|
| `every joint hangs from an earlier one` | Only the hips hang from nothing. No name comes twice |
| `his two sides match` | Each left joint is its right joint with x turned round |
| `every pose names only real joints` | `poses` and `reach` |
| `nothing can change the poses by accident` | Frozen at every depth |

**Commit:** `feat: write down his joints and poses`

### Task 7: Numbers

**Result:** every new number is in the tuning file.

**Files:** change `src/content/tuning.js` and `test/tuning.test.js`. Add these and change no old one:

```js
moveBlend: 0.15,                       // seconds for one movement to flow into the next
bodyTurnTime: 0.05,                    // seconds; his body closes about two thirds of a turn in this
headTurnLimit: 80 * Math.PI / 180,     // radians, each side
headNodLimit: 60 * Math.PI / 180,      // radians, up and down
pupilLimit: 35 * Math.PI / 180,        // radians, any way
pawCreeps: 0.6,                        // seconds before the push
pawCatchesUp: 0.2,                     // seconds into the push, if he had to turn round
looksRound: 2,                         // seconds
looksAtYou: 1.3,                       // seconds
roundAngle: 40 * Math.PI / 180,        // radians to one side of you
awayAngle: 70 * Math.PI / 180,         // radians from you
ceilingAngle: 45 * Math.PI / 180,      // radians from you
noseUpFor: 1,                          // metres after a prank
trotStride: 0.5,                       // metres for each whole step of his legs
runStride: 0.7,                        // metres
glanceFrom: 0.3,                       // seconds after the ending starts
glanceUntil: 2.3,                      // seconds
lidsDropAt: 3,                         // seconds
lidsDropTake: 0.7,                     // seconds
lidsDropBy: 0.45,                      // share of his eyes
eyeWidth: 0.04,                        // metres
darkEyeWidth: 0.065,                   // metres
perchSetBack: 0.3,                     // metres further back than the rules sit him, or he would float
raccoonScale: 0.145,                   // metres for each unit in his file
coinBlink: 1,                          // seconds
```

**Test:** `tuning numbers match the spec` (changed).

**Commit:** `feat: add the numbers for his movements and eyes`

### Wave 1 gate

Run the wave gate. Nothing uses these files yet, so the game must look and play exactly as before. Check that `dist/models/` holds all four files.

---

## Wave 2

### Task 8: His look

**Result:** the game knows which movement he is in and where he looks at any moment.

**Files:** change `src/game/raccoon-look.js` and `test/raccoon-look.test.js`.

**Produces:** `raccoonLook(raccoon, player, floor, eyes = 1, night = null)`. `night` only matters once its moment is `'dark'` or `'ended'`. The items do not change. "You" means the spot at your eyes, `tuning.eyeHeight` up.

| `doing` | `move` | `looking` | `heading` |
|---|---|---|---|
| going | `carry` with a cup, otherwise `trot` | ahead | As now |
| following, strolling | `trot` | ahead | As now |
| crossing | `cross` | away, and a little up. 70 degrees | As now |
| leaving | `run` if `isRunning`, `strut` if he has a trick, otherwise `trot` | ahead | As now |
| staring | `stare` | you | At the cup, but turned just enough to keep you within 80 degrees. With no cup, at you |
| pushing, drink | `push` | away and up, as if at the ceiling. 45 degrees | At the cup |
| pushing, popcorn | `push` | away, level. 70 degrees | At the cup |
| sitting on your patch | `sit` | you for 1.3 s, round left for 2, you for 1.3, round right for 2, and again. While `looking` is `'you'`, `headTo` stays on the last spot in the room, or on the first one to come | At you |
| sitting in the Slush, perched, silly | `sit` | you. In a corner, the wall, with both spots null | As now |
| looking back | `look back` | you | The way he was going, turned just enough to keep you within 80 degrees |
| squeezing in or out | `squeeze` | ahead | As now |
| hopping up or down | `hop` | ahead | As now |

- **Away:** if you are already that far round from his heading, he looks ahead. Otherwise he looks that far round from you, on the side away from you. If you are dead ahead, he picks the right.
- **The time on your patch** is `tuning.longestSit - timeLeft`.
- **`paw`** is `1 - timeLeft / pawCreeps`, from 0 to 1, while he stares over a cup and faces it. It is 0 when he has had to turn, and 1 through a push.
- **`setBack`** is `perchSetBack` away from the open side, times his drawn height over the machine's height. It applies when he is silly on a machine or hopping down from one, and only on the long sides (`outY` is not 0). Everywhere else it is 0. The look's own `x` and `y` stay as the rules have them.
- **At the ending,** by `night.endedFor`: `eyesOn` drops to your feet and `looking` is `'report'` from 0.3 to 2.3, while `headTo` stays on you. `lids` goes evenly from 0 at 3.0 to 0.45 at 3.7, and stays.

| Test name | Checked |
|---|---|
| `he stares at you` (changed) | As allowed above. `eyesOn` is your eyes |
| `he watches you for the whole warning stare` | Both kinds of prank and his first prank of the night, with you walking right round him: `eyesOn` is you in every frame of `staring` and `looking back` |
| `he faces his cup unless you are too far round` | You at 0, 79, 81 and 180 degrees from it. The turn is never more than it needs |
| `one paw creeps to the cup` | 0 at 0.6 seconds left, half at 0.3, 1 at the end. Always 0 with you behind him, and with no cup |
| `he looks away while he does it` | Through a whole crossing and both pushes, from 12 places round him: his eyes are at least 45 degrees from you |
| `on your patch his eyes keep coming back` | `looking` at 0, 1.2, 1.4, 3.2, 3.4, 4.5 and 4.7 seconds. The spots are 40 degrees either side of you |
| `he leaves with his nose in the air, unless shooed` | `strut`, `run`, and `trot` after a silly visit |
| `each thing he does has its movement` | Every row of the table, with `part` going from 0 to 1 in a push, squeeze and hop |
| `he sits on the machine, not in front of it` | Silly on every machine top, with you in the open on each side: `x` and `y` plus `setBack` are over the flat top, at most 0.16 from the middle line of an aisle row. Halfway through the hop down, `setBack` is halved. On his perch it is 0 |
| `he glances at the report, then looks unimpressed` | At 0, 0.3, 2.2, 2.4, 3, 3.35, 3.7 and 60 seconds |
| `his eyes are big only in the dark` | |

The snapshot in the old tests, which checks that looking changes nothing, covers the new tests too.

**Commit:** `feat: decide where he looks and how he moves`

### Task 9: His skin

**Result:** each point of his skin knows which joints it follows.

**Files:** create `src/game/raccoon-skin.js`, `test/raccoon-skin.test.js` and `test/model-file.js`. The last one is a helper that reads the points and triangles of a `.glb`. Tests in tasks 1 and 2 may then use it in place of their own lines, without changing what they check.

**Produces:** `skinShares(points, joints)`. `points` is a flat list of x, y, z in his file's units. It returns `{ indexes, shares }`, two flat lists with four numbers for each point, ready for Three.js's `skinIndex` and `skinWeight`.

Give each joint a stretch from its place to the next joint's, or to the paw, nose or tail tip. A point follows the stretches nearest to it, and its share falls off steeply with distance (one over distance to the fourth power worked while planning). Rules that kept him in one piece: a leg
never pulls on the other side of him, a leg fades out above 1.7 units, only the tail's joints pull behind z = -2, and none of them pull ahead of z = -1.6.

| Test name | Checked |
|---|---|
| `every point follows one to four joints` | On the real file. Shares are never below 0 and add up to 1 within 1e-6 |
| `points in the same place move together` | The file repeats points along its edges. They get equal shares, or he would split open |
| `his two sides match` | A mirrored point has mirrored shares, within 0.01 |
| `his parts follow the right joints` | The paws follow the lower legs by at least 0.9, his nose and ears follow the head by at least 0.9, and the tail's tip follows its last joint by at least 0.7 |
| `the neck pulls on nothing` | |

**Commit:** `feat: tie his skin to his joints`

### Task 10: His skeleton

**Result:** one tested place turns joint angles into a posed raccoon, for the game and the tests.

**Files:** create `src/game/raccoon-skeleton.js` and `test/raccoon-skeleton.test.js`. It uses Three.js only for its sums, which work in Node.

**Produces:**

```js
createSkeleton()                // { root, bones: { hips, ... }, list: [bones in the order of joints], eyes: [left, right] }
poseSkeleton(skeleton, body)    // sets the root's place, turn and size, and each bone's angles
```

`root` has room coordinates (the room's y is Three.js's z) and `raccoonScale` times `squash`. It turns him from facing plus z in his file to facing `heading`, where 0 is minus z. `eyes` are empty `Object3D`s hanging from the head at `eyePlaces`.

| Test name | Checked |
|---|---|
| `standing still, every joint is where the file has it` | Times 0.145 |
| `he faces his heading` | His nose is ahead of him at 0, 90, 180 and 270 degrees, in the room's directions |
| `plus is nose down` | Chest and head |
| `a joint carries what hangs from it` | Turning a front leg moves its paw and no other |
| `the neck can undo a lean` | Hips at -50, chest at -8 and neck at 58 degrees: his head is level |
| `posing twice gives the same as once` | |

**Commit:** `feat: give him a skeleton`

### Task 11: Who is speaking, and the credits

**Result:** the page can be told whose words a caption is, and what to say about each model.

**Files:** change `src/game/screen-words.js` and `test/screen-words.test.js`.

- `screenWords` gains `speaker`: `'radio'` when the host is speaking or the caption is one of `words.radio`'s bracketed ones, `'janitor'` for any other caption, and null for none.
- `credits` also takes models. A `note` goes after the brackets: `"Raccoon" by Poly by Google (poly.pizza), changed for this game`. Songs have no note and come out as before.

| Test name | Checked |
|---|---|
| `only the arrow shows in the dark`, `the report comes at the ending` (changed) | `speaker` |
| `you can tell whose caption it is` | A janitor line, a host line, the janitor's answer inside a host's bit, a tuning caption, `[Radio: just static]` and `[CRASH]` |
| `every model is credited` | With the real list, the exact text in the spec's "Credits" |

**Commit:** `feat: say who is speaking and credit the models`

### Task 12: Loading

**Result:** the title shows at once, and the shift can start when every model is ready.

**Files:** create `src/browser/models.js`, `test/model-files.test.js` and `test/page.test.js`. Change `src/main.js`, `index.html`, `package.json` and `CLAUDE.md`.

**Produces:** `loadModels(models)`, a promise of `{ raccoon, standardDeep, standard, wide }`, each a Three.js mesh from its file.

- All files are fetched together with `GLTFLoader`. Look up its documentation first.
- If one fails, reject with an `Error` that says `Could not load models/raccoon.glb`. The loader only logs a broken picture and carries on, so also reject if the raccoon has no picture.
- `main.js` first checks for a mouse, a pointer and 3D as now, then loads, then calls `startGame(models)`. Nothing listens for clicks before that, so clicking early does nothing. Do not catch a failed load: the page's own script shows it.
- The words in `index.html` change from "Loading..." to "Opening up...". They must be in the page itself, to show before any file arrives.
- Add `--test-coverage-exclude='src/browser/models.js'` to `npm test`. In `CLAUDE.md`, "Eight files" becomes "Nine files", with "Needs to fetch and unpack 3D files", and `src/main.js` now joins eight.

| Test name | Checked |
|---|---|
| `every model file is there` | Each file in the list is in `public/`, and nothing else is in `public/models/` |
| `the models stay small` | Under 400 KB in all |
| `the page opens with the right words` | `index.html` has `words.page.opening` in its prompt |

**Commit:** `feat: load the models before the shift starts`

### Task 13: The room

**Result:** finished walls, ceiling, sign, door and lights, and a dark that reaches everything.

**Files:** change `src/browser/picture.js`. In `src/browser/raccoon-shape.js`, only mark his eyes with `userData.staysLit = true`. In
`src/browser/room-details.js`, only make the radio's dial keep hold of its own material and recolour that.

- **Lights:** the spec's table. One light for each entry in `rows`, 0.45 metres in front of its block.
- **Walls, ceiling, sign and door:** the spec's "Walls, ceiling and sign". Paint the plaster, tiles, damp patch and sign on canvases made once. The sign's letters glow, the second A is dark, and its glow never shows through a wall.
- **Remove the old machines,** their dark strips and their screens from this file. The light switch and the mop stay.
- **Lights out:** `lightRoom(picture, isLit)` keeps its name. When `isLit` changes, it goes through the whole scene, remembers each mesh's material and swaps in one shared unlit black, except where `userData.staysLit` is true. It turns off every light. Lights on puts everything back. Black must still hide
  what is behind it. The radio's dial changes colour as the lights go out, so it must recolour its own material, or it would turn the shared black, and so the whole room, amber.
- `lightRaccoon`, and `isLit` in `drawDetails`, still work beside this and go in wave 4.

Compare with `room-from-the-door.jpg` and `neon-and-back-wall.jpg`. Nothing important may be lost in the colour.

**Commit:** `feat: finish the walls, sign and lights`

### Wave 2 gate

Run the wave gate. Coverage now leaves out nine files. Then in a browser:

1. The title shows with "Opening up...", then "Click to start your shift". Slow the connection to 10 megabits a second to see it, and click early: nothing happens.
2. Rename `raccoon.glb`: "Something broke. Reload the page to try again." with the file's name. Put it back. Swap in a copy with a damaged picture: the same. Put it back.
3. In a phone-sized window with touch only, the friendly message shows and no model is fetched.
4. The room matches the pictures, apart from the missing machines. Turn the lights off: everything is black but his eyes. Play again: everything is back.

---

## Wave 3

### Task 14: His moves

**Result:** a look and the time passed become joint angles, smoothly.

**Files:** create `src/game/raccoon-moves.js`, `test/raccoon-moves.test.js` and `test/raccoon-body.js`. Adjust the angles in `src/content/raccoon-poses.js`.

**Produces:**

```js
createMoves()
stepMoves(moves, look, seconds)   // `body`, or null for a null look. A null look also clears what is remembered
```

`test/raccoon-body.js` is a helper: `posed(body)` returns his real skin points, each eye's place and the way its pupil points, and both paws, all in room metres. It uses the real file, `skinShares` and `poseSkeleton`.

**How the angles are made:**

1. Start from the pose for `move`. `stare`, `push` and `sit` use `sit`. `look back` uses `stand`. `cross`, `strut` and `carry` use `trot`. `strut` holds his nose up for its first metre, then is a trot.
2. Add `reach[reaching]`, times `paw`. In a push it follows the cup as `part` grows.
3. When `move` or `looking` changes, everything but the legs' swing and his heading flows from where it was to the new target. The part of the way covered in a frame is `seconds` over what is left of `moveBlend`, and all of it once that has run out. After that, he follows the target exactly.
4. His heading closes on its target by `1 - exp(-seconds / bodyTurnTime)` each frame, the short way round.
5. The neck cancels the lean of the hips and chest. From where his eyes then are, work out the turn and nod that point his head at `headTo`, within the limits. Pupils point at `eyesOn`, and if they cannot reach, the head goes further.
6. Legs swing by the distance he has covered, with front and back opposite on each side. The swing fades in and out over `moveBlend`, and he bobs with it.

Adjust the poses until the tests pass and he still looks like the middle column of `pranks.jpg`. Keep his front paws on the floor when he sits: with the spec's starting angles they hang about 0.09 above it. To reach a cup he will need to lean forward a little as well.

| Test name | Checked |
|---|---|
| `he looks straight at you` | Every `stare` and `look back`, with you at 16 places round him from 0.6 to 6 metres, standing and walking, and the cup on any side: from 0.15 seconds on, each eye's pupil points within 3 degrees of the line from between his eyes to yours |
| `he looks well away from you` | Through a crossing and both pushes, from 0.15 seconds on: at least 40 degrees |
| `only his eyes slide back to you` | On your patch: the head turns under 10 degrees when `looking` changes to `'you'` |
| `his head never turns too far` | At most 80 degrees |
| `his paw is on the cup before it tips` | Both cups: at the start of the push, and until it is a third over, his paw is within 0.03 of the cup's near side |
| `if you were behind him he still reaches it` | At 180 degrees: on the cup from 0.2 seconds into the push. No paw creeps before |
| `sitting, his eyes are where the rules think` | Within 0.05 of 0.45 above his seat, for `sit` and `stare` |
| `sitting and standing, he touches the floor` | His lowest point is within 0.02 of it, and both front paws within 0.04 |
| `flat, he fits the gap` | From 0.15 seconds into a squeeze until it ends: no point of him or his eyes above 0.12 |
| `under a machine none of him shows` | At the end of a squeeze in, and the start of a squeeze out: every point within 0.3 of his middle |
| `his legs keep time with the ground` | The same way walked in steps of 1/120 and 1/30 gives the same swing. Standing still, no leg moves |
| `one movement flows into the next` | Every pair of movements in his pranks: after 1/60 of a second no joint has jumped to its new angle, and after 0.15 it is there |
| `a step of no time changes nothing` | Called 100 times in the middle of each movement: the same `body` |
| `he starts afresh when he comes out` | After a null look, the first `body` is at its target at once. A new `createMoves` knows nothing of last night |
| `his eyes follow the lights` | `eyes`, `lids`, `blue` and `eyeWidth` pass through. The width changes at once |
| `he is drawn on top of the machine` | `x` and `y` include `setBack` |

**Commit:** `feat: make him move`

### Task 15: Drawing the machines

**Result:** the arcade has its cabinets, Grabby and the slush machine.

**Files:** create `src/browser/machines.js`. Change `src/main.js`, `package.json` and `CLAUDE.md`.

**Produces:** `createMachines(room, models)`, which returns `{ group, ... }`, and `drawMachines(machines, seconds)`, called once a frame, which only blinks INSERT COIN.

- **One shape in memory for each kind of cabinet,** and one picture for each game and layout. Paint the pictures as the game starts, 1024 dots across. The dead ones have a dark screen and an unlit name. The one with `showsScores` shows ten rows of RAC in place of its game's name.
- **Where each face is on the picture,** as shares from the left and from the bottom:

  | Face | Standard | Wide |
  |---|---|---|
  | Name sign | 0.503 to 0.844, 0.861 to 0.987 | 0.256 to 0.719, 0.050 to 0.151 |
  | Screen | 0.420 to 0.754, 0.552 to 0.804 | 0.183 to 0.579, 0.204 to 0.375 |
  | Front door | 0.027 to 0.247, 0.559 to 0.747 | 0.704 to 0.973, 0.386 to 0.523 |
  | Sides | 0.007 to 0.312 and 0.326 to 0.630, 0.007 to 0.505 | 0.271 to 0.525 and 0.006 to 0.260, 0.415 to 0.867 |

  Three.js turns canvases upside down unless told otherwise, and models loaded from `.glb` expect them not to be. If a name comes out upside down, that is why.
- **Look:** black bodies with edges in the game's main colour, as in `machines-up-close.jpg`. The name and screen glow. Sticks and buttons are simple shapes in code, four buttons and one stick, sharing one shape each.
- **Grabby:** a full-size claw machine, 1.5 wide, 0.5 deep and 1.9 high, with its name on top, toys, a claw, and the tiny janitor with his mop. Move the toys and the janitor over from `src/browser/room-details.js`, bigger. Task 18 removes the old one.
- **The slush machine:** the spec's words, filling its whole block up to a flat top at 1.9, because he may sit there. Its left side is solid.
- **The dark strip** along the bottom of every block, 0.12 high, as it was in `picture.js`.
- `main.js` adds the group to the scene and calls `drawMachines` in `frame`.
- Add `src/browser/machines.js` to the files left out in `package.json`, and to the table in `CLAUDE.md`: "Ten files", "Needs 3D", and `src/main.js` joins nine.

**Commit:** `feat: fill the arcade with machines`

### Task 16: The floor's light

**Result:** the neon and the screens colour the floor, and every mess still shows.

**Files:** change `src/browser/floor-surface.js`.

In `lightAt`, add pink that fades out over 7 metres from the sign, 0.22 at its strongest, and the two screen colours close to each side of the blocks in `rows`, 0.10 at their strongest. Lower the lamp and the light from everywhere in step with task 13: 22/25 and 0.28/0.3. The tiles, grime, mess colours, wet shine and
dark edge do not change. If a mess is hard to tell from another, turn down the pink here first.

**Commit:** `feat: let the neon light the floor`

### Wave 3 gate

Run the wave gate. Coverage now leaves out ten files. In a browser, with the old box raccoon still in place:

1. Compare each view in `room-from-the-door.jpg`, `machines-up-close.jpg` and `neon-and-back-wall.jpg`.
2. Every row is filled, names are the right way round and readable, no faces flicker, and nothing sticks out where you can walk.
3. Clean floor, grime, a stubborn stain, prints, drink, popcorn, Slush and blue prints, in the middle, in both back corners, under the neon and by the front wall: all easy to tell apart. Keep a picture of each place.
4. Turn the lights off facing the back wall: no screen, name, tank or neon shows. Play again: all are back.
5. `?speed` in the busiest view. If it is already over a limit, write it down now for wave 6.

---

## Wave 4

### Task 17: Drawing the raccoon

**Result:** the real raccoon plays every part.

**Files:** change `src/browser/raccoon-shape.js` and `src/main.js`.

**Produces:** `createRaccoonShape(model)` and `drawRaccoon(shape, body, items)`.

- **Body:** a Three.js `SkinnedMesh` made from the loaded shape, `skinShares` and `createSkeleton`. Each frame, only `poseSkeleton`. Turn off its frustum culling (skipping things out of view), because that is judged on his standing shape and he would vanish at the screen's edge.
- **Eyes:** a glowing cream ball for each, `#fff1c4`, with a dark pupil on its surface and an upper and lower lid in his fur's colour. A blink closes both lids, and `lids` lowers only the upper one. The balls and pupils are marked `staysLit`, and the lids are not, so they turn black in the dark. The eyes shrink with him when he is squashed.
- **Blue:** the spec's tint and faint glow. His mask and tail rings must still show.
- **Cups:** as now, but with sizes from `cups` in `raccoon-poses.js`. When he carries one, its rim must meet his teeth. If it does not, adjust his head in the `carry` movement, not the cup.
- **Remove** `lightRaccoon` and the old boxes. The dark is now `lightRoom`'s job, and the cups go black with everything else.
- **`main.js`:** stop passing `isLit` to `drawDetails`. Make the moves with `createMoves()` once for each night, in `startAgain` too. In `draw(seconds)`, call `raccoonLook` with `eyesOpen(night)` and `night`, then `stepMoves`, then `drawRaccoon`. `frame` passes its seconds, and `resize` passes 0.

**Commit:** `feat: bring the real raccoon in`

### Task 18: Things to notice

**Result:** everything he comments on touches the new machines.

**Files:** change `src/browser/room-details.js`.

- Take `isLit` and the list of glowing parts out of `createRoomDetails` and `drawDetails`. Task 17 stops `main.js` passing it.
- **On a cabinet's front** (both notes there, the worn patch and the sticker): move the drawing back to the glass and lean it to match, using `glass`. Notes are lowered by up to 0.08, to stay clear of the sign.
- **On the slush machine, the radio's end and the wall:** already flush, but check.
- **The claw machine and the high scores** are drawn by `machines.js` now, so skip both here and remove their code.
- **Notes must look yellow** under the coloured screens. Give them enough glow of their own.
- The radio's dial must be easy to find from across the room.

**Commit:** `feat: fix the notes and radio to the new machines`

### Wave 4 gate

Run the wave gate. Then in a browser:

1. **Every row of "How he behaves" in the spec,** from in front and from the side, with a picture of each for the owner. Compare the pranks with the middle column of `pranks.jpg`. Watch for split skin, sliding feet and paws through the floor.
2. He sits on machine tops and on his perch without floating or sinking. Compare with `blue-on-the-cabinet.jpg`.
3. He carries both kinds of cup in his teeth, and his paw pushes both.
4. While he squeezes under a machine, nothing of him pokes through. Once hidden, nothing shows.
5. All nine things, the radio and the switch touch their surface, are easy to see and still work.
6. **The dark, from three places:** read the picture's dots, and count those that are not black. All of them are his eyes. Then walk round so that a machine is between you: no eyes. Compare with both dark pictures.
7. Resize the window in the middle of a prank. He does not twitch.
8. Two nights in a row. He starts the second one brown, wide awake and hidden.

---

## Wave 5

### Task 19: The style of the words

**Result:** all text looks like an old computer game, and both models are credited.

**Files:** change `index.html`, `src/browser/screen-text.js` and `src/main.js`.

- Follow the spec's "The words on screen". The page makes the capitals, with CSS. `#broken` keeps its plain style and its own letters.
- The caption's colour and border come from `speaker`.
- `showCredits(music, models)` shows "Music" and "Models". Two columns are allowed if they are needed to fit.
- `main.js` calls `showCredits(credits(songs), credits(models))`.

**Commit:** `feat: give the words an old computer look`

### Task 20: Whole nights

**Result:** proof that he moves well through whole nights, and that the night itself is untouched.

**Files:** create `test/raccoon-night.test.js`. Change nothing in `src/`, and leave `test/night-player.js` alone. If a night fails, report its player and chance number.

Play the four kinds of player on two chance numbers each, in steps of 1/30, and one of them again in steps of 1/120. Each frame, call `raccoonLook` and `stepMoves` as `main.js` does. Skip the real skin here, as it would be slow: `poseSkeleton` is enough.

| Test name | Checked |
|---|---|
| `watching him changes nothing` | The same night with and without the look and moves: the same moments, messes and places, at the same times |
| `he looks at you for every whole warning stare` | Every `staring` and `looking back` of the night, from 0.15 seconds in to the end: within 3 degrees |
| `nothing jumps` | No joint turns faster than 1,500 degrees a second between two frames. The head may reach 3,500, because it makes up for his body turning under it. He never moves faster than his running speed plus 1 metre a second, except when he appears |
| `every number is a real one` | No joint is ever NaN or endless |
| `he is hidden when the rules say so` | `stepMoves` gives null exactly then |
| `the ending plays out` | The two blinks in the dark, the glance, then the half-closed eyes, still blinking every 4 seconds |

**Commit:** `test: watch him through whole nights`

### Task 21: Docs

**Result:** the documents describe what was built.

**Files:** change `docs/architecture.md`, `docs/requirements.md`, `docs/raccoon-model.md`, `GLOSSARY.md` only if a word needs it, and the spec.

- **Architecture:** how loading, his look, moves, skeleton and skin connect; the machine and model lists; one function for the dark. Remove "The look of the room" from what is left, and "We look for" and "If nothing suits" from the raccoon model's section.
- **Requirements:** "The look" is decided. Move it out of "Still to decide", in one or two lines that point to the spec.
- **Raccoon model:** the finished file's size, and that joints, movements and eyes were added.
- **Spec:** what was done to the raccoon's file, the neck joint, the wide shelf, the lowered notes, and the owner's decision about sitting further back.
- Check that the table in `CLAUDE.md` matches `package.json`.

**Commit:** `docs: record how the final look fits together`

### Wave 5 gate

Run the wave gate. Then in a browser:

1. Every text screen at 1,280 by 700 and in a large window, compared with `words.jpg`. The pause screen shows every credit without scrolling.
2. The longest caption, 70 letters after "Radio: ", on one line in a window 1,000 wide.
3. A host's bit with an answer: the host is amber and the answer green.
4. The error message keeps its plain style.
5. A whole night from title to ending, and a second one started from it.

---

## Wave 6

### Task 22: Matching, speed and fixes

**Result:** the builder has played whole nights as a player would, and fixed what was wrong.

- [ ] Put the game beside each picture in `docs/specs/phase-6-pictures/` and adjust colours, light and angles by eye. Ignore what the spec's table says to ignore.
- [ ] Play two full nights with no shortcuts. Watch every prank. Ask of each: is it funny, is it readable at a glance, and could it be scary?
- [ ] **Speed:** `?speed`, then `?speed=hard`, mopping towards the neon with him in view, and during the crash. The limits: at least 95% of frames within 20 milliseconds, at most 1% over 34, and the rules never over 4. Write down the numbers, the window's size and the graphics chip.
- [ ] If the normal check fails, first find out whether the rules or the drawing are to blame. For the drawing, go down the list in the spec's "If it runs slowly", one cut at a time, and stop as soon as it passes. If the list runs out, stop and ask. `?speed=hard` is only a warning.
- [ ] Build it, open it with `npx vite preview`, and play from title to ending. Add up what is sent before the first click, without the songs: under 1.5 MB.
- [ ] Time the opening at 10 megabits a second.
- [ ] Fix each real problem, test first where it can be tested, one commit each. Lines, rules and anything else settled in the spec may not change: list those for the owner.
- [ ] Record all of this under "Trial results" at the end of this plan.

### Wave 6 gate

Run the wave gate. Then **stop**, and give the owner "Checks for the owner" below, with the pictures from wave 4. They are **not checked yet** until the owner has done them.

If the owner wants changes, treat them as wave 6 fixes and run the gate again.

---

## Checks for the owner

**Status: 1 to 5 passed, 6 has not passed, 7 and 8 not checked yet.** Only the owner can tick these. Close other programs and plug the laptop in first.

**To start:** open Terminal, go to the worktree folder, run `npm run build` and then `npx vite preview`. Open the address it prints in Chrome. Press Ctrl+C in Terminal when you have finished.

- [x] **1. The look.** Click to start and walk one slow lap of the room. Are you happy with the light, the walls, the machines and the sign? Press Escape: are you happy with the words, and can you see a credit for the raccoon and for the arcade machines?
- [x] **2. The raccoon.** Play a whole night. Is he funny and lovable? Was anything scary, above all the dark at the end?
- [x] **3. At a glance.** In the same night, could you tell straight away: when he was warning you with his stare, when he crossed your clean streak, when he pushed a cup, when he sat on your patch, and that he was blue at the end?
- [x] **4. Mopping.** Mop for two minutes in the middle, then under the neon at the back. Does it feel as good as before? Can you always tell clean floor from dirty?
- [x] **5. Reading.** Turn the radio to the talk show. Can you read every caption in time, even in capitals?
- [ ] **6. Speed.** Add `?speed` to the end of the address and press Enter. Play for three minutes in a full-screen window, swinging the view fast for ten seconds of it. The box in the corner should show at least 95% of frames on time, at most 1% late, and rules never over 4. Send me the numbers. Do it in Chrome, then
  in Safari.

**After you have merged and pushed:**

- [ ] **7. The public link.** Open it in a private window at home and count. It should be ready to click in under ten seconds.
- [ ] **8. An older laptop.** Do check 6 on a real laptop about five years old, on the public link. If it fails, send me the numbers. The cuts in the spec's "If it runs slowly" are then a small follow-up.

---

## Milestone gate

After the owner's checks 1 to 6 pass:

1. Run the wave gate on the finished work, reviewing the whole branch (`git diff main...HEAD`).
2. From a clean start, `npm ci`, `npm test`, `npm run lint` and `npm run build` all exit with 0. The packed game opens with `npx vite preview`, shows its models, goes from title to ending and starts again, with no console errors.
3. Check every item under "Done when" in the spec, saying how each was checked:

   | Item | Checked by |
   |---|---|
   | All tests, 100% coverage and lint | Step 2 |
   | The packed game opens with its models | Step 2 |
   | No file in `src/rules/` has changed | Step 4 of the wave gate |
   | He looks at you for every whole warning stare | Tasks 8, 14 and 20 |
   | In the dark, only his eyes can be seen | Wave 4 gate, repeated on the packed game |
   | Everything to notice, the radio and the switch work and touch their surface | Wave 4 gate |
   | The pause screen credits both models | Wave 5 gate |
   | Under 1.5 MB before the first click | Task 22 |
   | Two full nights played, and the speed numbers reported | Task 22 |
   | The owner's items | Checks 1 to 6 |

4. These stay **not checked**: checks 7 and 8, until after the merge and push. Edge and Firefox, and people who have never seen the game, until phase 7.
5. Tick the milestone and commit. Then use `superpowers:finishing-a-development-branch`. The owner decides when to merge, and only the owner pushes. Give the prompt for phase 7 from `docs/roadmap.md`, with checks 7 and 8 above it.

---

## Trial results

**In short: the game looks like the pictures, whole nights play through without an error, and it runs smoothly on this Mac. Four
problems a player would see were found and fixed. An older laptop, Safari and a real person's opinion are still to come.**

### Looking and playing

- **The look is very close to the pictures.** Three views were put beside them: the room from the door, the machines up close, and
  the neon with the back wall. No colour, light or angle of the room had to change. The words, pranks, blue and dark pictures were
  only compared by eye with pictures taken during the nights.
- **Two whole nights were played in the development copy by a pretend player**, before the fixes below: a tidy one, then a
  bystander's started from "Click to work it again". Both reached the ending with no page errors.
- **The packed game was played once from title to ending**, with all the fixes in, by a pretend player that sees only what is drawn.
  It took 439 seconds, had no page errors, and a second night started from the ending. Two earlier tries stopped in the Slush after
  9 and 14 minutes: that player kept mopping where he was sitting instead of shooing him. The game was telling it where to go.

| Moment | Funny? | Readable at a glance? | Could it scare? |
|---|---|---|---|
| Pushing a drink | Yes, the best one: he stares, his paw creeps, then he looks at the ceiling | Yes | No |
| Pushing popcorn | Yes, he walks off with his back to you | Yes, but close up "Click to shoo him" covers the bucket | No |
| Crossing the clean floor | Yes | Yes, orange prints follow him | No |
| Sitting on your patch | Yes, he looks away, then slides his eyes back | Yes | No |
| Silly sittings (top, door, corner) | Mildly | Yes, though the corner is dim | No |
| Blue, then up on the cabinet | Yes | Yes, his mask and rings still show | No |
| The dark ending | Yes: he blinks, glances at your report and looks unimpressed | Yes | Not to the builder. The owner decides |

The tidy player shooed him before any prank was finished. The bystander's night had two drinks, one crossing and two patch sittings.
The popcorn push and the corner were **not seen in a whole night**: they were set up on purpose in the real page.

### Speed

All in Chrome without a visible window, on an Apple M2 Pro, plugged in. The window was 1512 by 982. The limits are at least 95% on
time, at most 1% late, and rules never over 4 milliseconds.

| What was played | Dots drawn | On time | Late | Longest rules |
|---|---|---|---|---|
| A whole bystander night, 334 s | 2268 x 1473 | 100.0% | 0.0% | 1.7 ms |
| Mopping towards the neon with him in view, 60 s | 2268 x 1473 | 100.0% | 0.0% | 0.9 ms |
| The same, then the crash, 80 s | 2268 x 1473 | 99.9% | 0.1% | 0.9 ms |
| `?speed=hard`, towards the neon | 4536 x 2946 | 100.0% | 0.0% | 0.9 ms |
| `?speed=hard`, then the crash | 4536 x 2946 | 99.9% | 0.1% | 0.9 ms |
| After all the fixes: first 55 s of a night | 2268 x 1473 | 100.0% | 0.0% | 1.2 ms |
| After all the fixes: the same, `?speed=hard` | 4536 x 2946 | 99.9% | 0.0% | 1.1 ms |

The first five rows were measured before the fixes. Nothing had to be cut from "If it runs slowly".
The hop was changed once more after all of these, in its numbers only, and neither the speed nor the packed game was tried again.

**Opening** the finished packed game at 10 megabits a second took 0.8 seconds, three times out of three. The very first try, on
an earlier build, took 2.7. It sends 375,033 bytes before the first click, about 0.38 MB of the 1.5 MB allowed, without the songs.

### Fixed

1. **He hopped flat through the cabinets.** Now he climbs up and dives down, nose first. **Some of him still passes through:**

   | Hop | Inside on average, before and now | Inside at most, before and now |
   |---|---|---|
   | Down the front | 28%, now 15% | 41%, now 34%, just after take-off |
   | Down the end of a row | 31%, now 29% | 41%, now 49%, about halfway |
   | Up to his cabinet | 32%, now 21% | 51%, now 47%, at take-off and over the top edge |

   A first version kept him almost clear of the machine, but he came through your face if you stood close. So the limit is now your
   face: standing still 0.25, 0.4 or 0.5 metres away, he comes no nearer than he did before the change, to within 2 centimetres.
   Down the front that is 0.19, 0.33 and 0.43 metres. At a row's end, or as he climbs, he always did brush past someone right beside
   the machine, and still does. If you shoo him and keep walking at him, he comes within 0.31 metres, where it was 0.47, because
   you are nearer the machine by the time he dives.
2. **The worn patch looked like a grey note, and the out-of-order sticker looked pink.** The patch is now a scratched oval and the
   sticker is cream.
3. **The game froze the first time he appeared and when the lights went out**, for about 0.16 and 0.22 seconds on a computer that
   had never run it. Both are now drawn once behind the title, and took 17 milliseconds each. In that test the opening took about 0.4 seconds longer.
4. **His drink looked brown, like the floor, in the middle of the room.** Both cups now glow a little, so the drink looks pink.

### Looked at and left alone

- **Walk round him as he looks back and he turns to his other shoulder once,** up to about 45 degrees in one picture. It looks natural.
- **In the dark his eyes can be mostly hidden behind a machine from a few spots.** An arrow comes after 3 seconds and the night ends
  after 15 anyway, so nobody gets stuck. Those few spots were not looked at one by one.
- **Coming out from under a machine, his popcorn once hung in front of him** for about a tenth of a second.

### Not checked

- An older laptop, Safari, a visible or full-screen window, and the public link.
- Sound by ear. All four songs start in the packed game, with the sound off.
- The gap between his teeth and the popcorn was looked at but not measured.
- Whether it is funny, lovable or scary to a real person, and how mopping feels in the hand.

---

## Milestone results

**In short: everything the builder can check passed, and the owner is happy with the look, the raccoon, the mopping and the
words. The owner's own speed check has not passed: its one run was held to 30 pictures a second, probably by the browser.**

- **From a clean copy,** `npm ci`, `npm test`, `npm run lint` and `npm run build` all exited with 0: 780 tests, 100% coverage.
- **The review of the whole branch** found no problems. Nothing in `src/rules/` changed.
- **The packed game** went from title to ending in 600 seconds with a pretend player, then started a second night, with no console
  or page errors. All four models showed. Holding the pointer was faked, because Chrome without a window refuses it.
- **In the dark,** no dot was lit facing the switch or the door. Facing him, only his two eyes were.
- **The light switch** did not flicker in 4,275 pictures taken on nine slow walks past it.

**Speed on this Mac (M2 Pro), plugged in, 1512x982 at twice the dots, ten seconds of fast turning in each run:**

| Run | Pictures a second | On time | Late | Longest rules |
|---|---|---|---|---|
| Chrome without a window | 60 | 100.0% | 0.0% | 2.8 ms |
| Chrome in its own window, probably covered by another | 120 | 100.0% | 0.0% | 1.3 ms |
| **The owner's run:** on battery at about 10%, window not full screen | 30 | 0.0% | 3.0% | 3.6 ms |

The likely reason for the owner's 30 is Chrome's Energy Saver, which can slow pages when the battery is low. Turning it on for a test
gave the same 30 a second and 0.0%. That it was on in the owner's run is a guess. A rerun plugged in would settle it.

**Not checked:** the owner's check 6 in Chrome while plugged in, and in Safari, checks 7 and 8, sound by ear, and Edge and Firefox.
