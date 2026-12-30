# Phase 5: Voices, radio and sound, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to carry out this plan. Steps use
> checkbox (`- [ ]`) syntax for tracking. Where that skill and "How to run this
> plan" below differ, this plan wins, because it follows `CLAUDE.md`.

**Goal:** a night that is funny with the sound on and with it off: a grumbling janitor, a radio with three stations,
mumbled voices, sounds and things to notice.

**Architecture:** one new rule part, Talk, decides who speaks. Other parts only offer it lines. `src/game/shift.js` joins them.
Two tested files, the mumble and the sound plan, work out everything that should be heard, and one thin browser file plays it.

**Tech stack:** plain JavaScript modules, Node 26 and its built-in test tool, Three.js 0.188, Vite, ESLint and the browser's own
sound. Nothing new is added to the project.

**Spec:** `docs/specs/phase-5-voices-radio-and-sound.md`. Read it with this plan. It holds the reasons, every line of
dialogue and what was rejected. Its decisions are settled.

## Global constraints

- No new add-ons. Only `src/browser/sound.js` and `src/browser/room-details.js` join the files left out of coverage.
- Test-driven development: see each test fail for the right reason before writing the code that passes it.
  Never weaken, skip or delete a test to make it pass.
- **Keep every existing test unchanged, except those named in "Earlier tests that may change" below.** If
  another one fails, stop and ask the owner.
- 100% coverage of lines, branches and functions.
- Files in `src/rules/`, `src/game/` and `src/content/` never read a clock, pick a random number or touch the
  browser. Time comes in as seconds, and chance as `chance()`.
- **Talk alone decides who speaks.** Nothing else may start, stop or delay a line.
- **Captions set the timing, not sound.** Every caption shows for 4 seconds. No rule ever waits for, or asks about, a sound.
- **Talk has its own source of chance,** so recorded nights do not change. Never use the raccoon's `chance` for a line.
- The raccoon's rules do not change. His reactions and sounds are read by comparing him before and after a frame.
- Every number is in `src/content/tuning.js`. Every new spoken line is in `src/content/lines.js`, copied letter for letter from the spec.
- Positions are in metres and angles in radians. "Within" a limit includes the limit. A slow frame must not lose time: what is left over goes to the next thing.
- Do not build support for recorded voices, and add no empty place for it. No final look for the radio or the things to notice.
- Never take a song from YouTube.
- Use plain words in comments, which say why and not what. Use project-relative paths.
- **Never push.** Only the owner does that.

## Review focus

These situations are likely to catch a player out, and the spec only hints at them. Each has a test in the task named.

1. You click the radio many times quickly. It must end where the clicks say, with one caption and no remark from the janitor. (Task 12)
2. You hold the space bar to mop and click the radio. The radio changes and the mop stays on. (Task 12)
3. A song fails to load while you are on another station. Nothing is said until you tune in to it. (Task 6)
4. You play for a very long time and the grumbles run out. They start again, never with the one you just heard. (Task 3)
5. You play again after the host has signed off. He, every line and the seventh cracker are all back. (Task 14)

## Progress

The main session ticks a wave here, in that wave's last commit. **The first unticked line is where to resume.**

- [x] Wave 1: numbers and places, lines, picking lines, songs, page words, aiming
- [x] Wave 2: Talk, radio, noticing, mumbles
- [x] Wave 3: captions move to Talk, chatter, the sound plan
- [x] Wave 4: using the radio, credits
- [x] Wave 5: chatter in the shift, playing sound, drawing the details, the page
- [x] Wave 6: game loop, whole-night tests, docs
- [x] Wave 7: fixes from the trial run
- [x] Owner's checks passed
- [x] Milestone gate

## Tasks and waves

A wave is a group of tasks done at the same time. No two tasks in a wave change the same file.

| Wave | Task | Main files | Needs |
|---|---|---|---|
| 1 | 1 Numbers and places | `src/content/tuning.js`, `src/content/room.js` | Nothing |
| 1 | 2 Lines | `src/content/lines.js` | Nothing |
| 1 | 3 Picking lines | `src/rules/picking.js` | Nothing |
| 1 | 4a Songs | `public/songs/`, `src/content/songs.js` | The owner's file, below |
| 1 | 4b Page words | `src/content/words.js` | Nothing |
| 1 | 4c Aiming | `src/rules/sight.js` | Nothing |
| 2 | 5 Talk | `src/rules/talk.js` | 1, 4b |
| 2 | 6 Radio | `src/rules/radio.js` | 1, 3 |
| 2 | 7 Noticing | `src/rules/noticing.js` | 1, 4c |
| 2 | 8 Mumbles | `src/game/mumble.js` | 1, 2 |
| 3 | 9 Captions move to Talk | `src/game/shift.js`, `src/game/screen-words.js` | 5 |
| 3 | 10 Chatter | `src/rules/chatter.js`, one export in `src/rules/raccoon.js` | 2, 3, 5, 6, 7 |
| 3 | 11 The sound plan | `src/game/sound-plan.js` | 1, 5, 6 |
| 4 | 12 Using the radio | `src/game/clicks.js`, `src/game/shift.js` | 4b, 4c, 6, 9 |
| 4 | 13 Credits | `src/game/screen-words.js` | 4a, 9 |
| 5 | 14 Chatter in the shift | `src/game/shift.js` | 7, 10, 12 |
| 5 | 15 Playing sound | `src/browser/sound.js`, `package.json`, `CLAUDE.md` | 8, 11 |
| 5 | 16 Drawing the details | `src/browser/room-details.js` | 1 |
| 5 | 17 The page | `index.html`, `src/browser/screen-text.js` | 4b, 13 |
| 6 | 18 Game loop | `src/main.js` | 14 to 17 |
| 6 | 19 Whole chatty nights | `test/chatty-night.test.js` | 14 |
| 6 | 20 Docs | Three documents | 14 |
| 7 | 21 Fixes from the trial run | Whatever the trial shows | 18, 19 |

```text
Wave 1            Wave 2          Wave 3             Wave 4         Wave 5              Wave 6         Wave 7
1 numbers ------> 5 Talk -------> 9 captions move -> 12 use radio -> 14 chatter in ---> 19 nights --+
          ------> 6 radio ------> 10 chatter ----------------------> 14             \-> 20 docs     |
3 picking ------> 6, 10                                                             \               |
4c aiming ------> 7 noticing ---> 10, 14             12                              +> 18 loop ----+-> 21 -> owner -> milestone
          5, 6 -----------------> 11 sound plan -------------------> 15 sound ------+
1 numbers ------> 8 mumbles ---------------------------------------> 15             |
1 numbers ---------------------------------------------------------> 16 details ----+
2 lines ------> 8 mumbles, 10                                                       |
4b words -----> 5 Talk                               12                             |
4a songs, 4b words ---------------------------------> 13 credits --> 17 page -------+
```

**Different from the spec's rough order:** picking lines has its own small file, because the chatter and the radio both need it. Aiming moves to wave 1,
because noticing needs it. The old captions move to Talk before anything new speaks, so an old test that breaks points at the move and nothing else.
`src/browser/picture.js` does not change, because `main.js` can add the details to the scene, as it does for the raccoon.

## Earlier tests that may change

Nothing else in an existing test may change. The spec has the reasons.

| Test | Allowed change | Task |
|---|---|---|
| `tuning numbers match the spec`, in `test/tuning.test.js` | New numbers | 1 |
| `the words match the spec`, in `test/words.test.js` | New words | 4b |
| `test/captions.test.js` | Goes. Its five tests live on in `test/talk.test.js`, with the same names and times. Task 5 copies them, and task 9 removes the old file | 5, 9 |
| `test/shift.test.js`, `test/screen-words.test.js` | Only where they read captions: `shift.captions` becomes `shift.talk`, and the helpers come from `talk.js` | 9 |

**These must pass untouched, and shape the design:**

- `test/whole-night.test.js` calls `createShift` without any lines. So `lines` defaults to an empty list, and with no lines nobody chatters. That is
  also how the shift tests "start with no chatter".
- `the story's places match the spec` compares all of `places`. So the radio and the things to notice are separate exports.
- `test/clicks.test.js` hands in a shift with no radio in it. So `clicks.js` reads the radio's place from `src/content/room.js`, and `shift.radio` only
  when you are aiming at it.
- `test/night-player.js` clicks only when `clickTarget` is `'mop'` or `'switch'`, so it should never touch the radio and need no change.

## Owner decisions made while planning

| Question | Decision |
|---|---|
| The Mod Archive refuses automatic downloads (error 403), and no other copy of Galaxy Guppy was found | **The owner downloads the `.it` file** in their own browser and leaves it in their Downloads folder. Do not try to get round the block |
| Songs must be converted, and this Mac has no tool for it | **The builder may run** `brew install libopenmpt lame`. Neither joins the project |

**The other three songs were checked while planning.** The pages open, the licences match the spec, and the files last 2:47, 3:43 and 2:03, as the spec says.

**The room was checked too.** From open floor, each of the nine things can be noticed, and the radio reached, only from its own side of its machine. The longest line is 63 letters.

## Small choices this plan makes

The spec leaves these open. All are **ours**.

| Question | Choice |
|---|---|
| When is a line used up? | When it starts. A dropped line was never said, so it can come back. One that is cut off counts as said. |
| What does "10 seconds between raccoon lines" run between? | From one start to the next event. An event inside that time is ignored, not saved up. |
| Several things happen to him in one frame | First sight, then shooed, cup, crossing, sitting, silly place. |
| He speaks before his first grumble | The first grumble is still at 10 seconds, or at the first gap after. From then on it is 25 seconds after his last words of any kind. |
| Grumbles start a second round | Never with the line he said last. "First" lines lead only the first round. |
| The janitor is answering inside a bit, and you change station | His answer goes with the bit, and the tuning caption shows. |
| Station remarks in Done and Crash | None, like his other comments. They may come in Lights. |
| A cue for the host's last two bits | "After the crash" or the sign-off waits for the bit he is on. Changing station loses it. If the sign-off comes first, it replaces the other. Once the sign-off has started he never speaks again that night. |
| Station 3 when he is not talking | A very quiet crackle, so you can hear that the radio is on. |
| A broken song | Its station plays static for the rest of the night. "[Radio: just static]" shows when you tune in, or at the moment static begins. |
| Who decides when a song ends? | The rules, from its length in `songs.js`. A late-loading song may lose its last moment, but the night never waits for it. |
| Does a caption in brackets turn songs down? | No, because nobody is speaking. |
| How is left and right worked out? | The sine of how far you would have to turn to face it: -1 is left, 1 is right, and behind you is in the middle. |
| How much quieter is further off? | Full loudness within 3 metres, then 3 divided by the distance. The radio stops at half. |
| When is the dish "out of view"? | When `isOutOfSight` says so, as for the raccoon's silly visits. The narrower `isInView` is only 35 degrees each side, and the cracker could vanish on screen. |
| A line that starts with "..." | The mumble begins with that half-second rest. |
| A colon or full stop inside "2:47" or "a.m." | A phrase ends at `,` `.` `!` `?` or `...`, or at a colon followed by a space. "a.m." is two short phrases, which sounds right. |

## Shared shapes of data

Tasks pass these to each other. Use exactly these names.

```js
// src/content/room.js, beside `room` and `places`
radioSpot = { x: 5.0, y: 6.3, height: 1.3 }
things = [{ name, x, y, height }, ...]   // the nine in the spec's order. height 0 is on the floor
// names: 'dish', 'feeding note', 'slush note', 'mop note', 'leaning machine', 'coin machine',
//        'claw machine', 'high scores', 'clock'

// src/content/lines.js
line = { when, says }                    // says is one string
line = { when: 'grumble', says, first: true }
line = { when: 'host', says: ['Is anybody out there?', { janitor: 'No.' }] }  // host bits: a list of captions
// when: 'grumble', 'sees him', 'shooed', 'cup', 'crosses', 'sits', 'silly',
//       'station 1', 'station 2', 'station 3', 'notice dish' (and so on, one for each thing),
//       'host', 'host after crash', 'host lights'

// src/content/songs.js
song = { file: 'songs/bossabossa.mp3', station: 1, length, title, by, site, licence: [] }
// length in seconds. site is null for none. licence is the lines printed under the credit

station  // 0 is off, or 1, 2 or 3
who      // 'janitor', 'host' or 'sound'. 'sound' is every caption in square brackets

// What Talk may choose from this frame. shift.js builds it, and the tests write it by hand.
offers = { reaction: line or null, comments: [line, ...], bit: line or null }  // comments: most important first

// What the sound plan gives. All volumes are 0 to 1. side is -1 (left) to 1 (right).
heard = {
  hum, swish,                                  // volumes
  song: { file, at, volume, side } or null,    // at: seconds into the song
  static: { volume, side },                    // a broken song, or station 3's crackle
  speech: { turn, who, words, volume, side } or null,   // a new turn number means a new mumble
  shorts: [{ name, volume, side }, ...],       // 'bleep', 'crash', 'dial', 'paw', 'cup', 'squeak', 'clunk'
}

shift = {
  ...everything it has now, except captions,
  talk, radio, noticing, chatter,              // radio from task 12, the last two from task 14
}
```

## How to run this plan

- Work in the existing worktree `.claude/worktrees/phase-5-voices-radio-and-sound`, on branch
  `worktree-phase-5-voices-radio-and-sound`. Don't make a new one. The spec and this plan are only there. Run `npm ci` first.
- **Before wave 1, look for one `.it` file for Galaxy Guppy in the owner's Downloads folder** (it may be in a zip). If it is missing, ask the owner for it. Start the other
  wave 1 tasks meanwhile.
- The main session gives each task to one subagent and writes no code itself. It starts all tasks in a wave together, using
  `superpowers:dispatching-parallel-agents`.
- Give each subagent its task, the global constraints, "Earlier tests that may change", "Small choices", "Shared shapes of data", and the paths of
  the spec and this plan. Tell it to use `superpowers:test-driven-development`, change only its own files, not commit, and report the failing and
  passing output it saw.
- In a shared wave, a subagent runs only its own tests and the older tests of its own files.
- Work through each table one row at a time: write a test, see it fail, make it pass. If a test passes at once, break the code briefly to prove that it can fail.
  Every test uses `node:test` and `node:assert/strict`. Compare decimals to within 1e-9. "Real room" means `src/content/room.js`. Reuse `near`, `always` and `numbersFrom` from `test/raccoon-help.js`.
- To check one file's coverage, swap in the names:

  ```bash
  node --test --experimental-test-coverage --test-coverage-include=src/rules/talk.js --test-coverage-lines=100 --test-coverage-branches=100 --test-coverage-functions=100 test/talk.test.js
  ```

- A task is done when every row of its table has a passing test that was seen to fail, its file has 100% coverage and `npx eslint` on its files finds nothing.
  Tasks 15 to 18 change files that need a browser. They are done when their checks in the wave gate pass.
- After the wave gate passes, the main session commits each task separately, in number order, with the message given in the task.

### The wave gate

The main session runs this once, after every task in the wave is in.

1. `npm test` exits with 0. It took over three minutes before this phase, so allow ten. Every test passes, and coverage shows 100.00 for lines, branches and functions. Every file in `src/` is
   listed, apart from those left out by name in `CLAUDE.md`: six until wave 5, then eight.
2. `npm run lint` exits with 0 and prints no problems.
3. `npm run build` exits with 0.
4. `git diff main -- test/` changes only new files and the tests in "Earlier tests that may change". Read it, rather than only listing the files.
5. The extra checks listed for that wave pass.
6. Run `git add --intent-to-add .` so new files show in the diff. Then use `superpowers:requesting-code-review` on the whole wave, which is `git diff HEAD`. Give the reviewer the spec, this plan and the tasks covered. Report only real, verified problems.
7. If there were real problems, have a subagent fix them, starting with a failing test where the code can be tested, and run the whole gate again.

If a step fails, do not start the next wave. Find the cause with `superpowers:systematic-debugging`. If the gate passes, commit and go straight on.

**Stop and ask the owner only for:** a missing or unusable song file, a licence that no longer matches the spec, a change to the spec or scope, an earlier test that fails and is not in the table, a test that looks wrong, a new
add-on, a blocked permission, anything that cannot be undone, and the planned stop after wave 7.

### Checking in a browser

Start `npm run dev` and use the address it prints. Bring the tab to the front before clicking, or Chrome may refuse the pointer. A scripted Escape key does not release the pointer, so
use `document.exitPointerLock()`. Afterwards, stop the server, close the browser and delete any files they leave.

**To reach a late moment quickly,** add the lines `window.shift = shift;` and, from wave 6, `window.sound = sound;` to `src/main.js` for the check. From the console you can then clear most of the grime with
`shift.floor.passes.fill(0, 0, 9000)`. **These lines are never committed.** Check with `git diff` that they are gone before the gate's review.

**A scripted browser cannot hear.** Check that sound is playing by reading levels and times, and say that is what you did. How it sounds is always the owner's check.

---

## Wave 1

### Task 1: Numbers and places

**Result:** every new number and place is in the content files.

**Files:** change `src/content/tuning.js`, `src/content/room.js`, `test/tuning.test.js`. Create `test/things.test.js`.

Add these to `tuning`. Freeze every object and list inside, as `darkBlinks` is.

```js
grumbleFirst: 10,          // seconds into the night
grumbleEvery: 25,          // seconds after his last words
reactionGap: 10,           // seconds between lines about the raccoon
reactionWaits: 2,          // seconds before such a line is dropped
hostRest: 6,               // seconds between bits
hostQuiet: 2,              // seconds of quiet he needs before he starts
remarkAfter: 5,            // seconds on one station
noticeReach: 2,            // metres
noticeAngle: 12 * Math.PI / 180, // radians
noticeTime: 0.5,           // seconds
noticeForget: 3,           // metres
crackers: 7,               // crackers on the dish
crackerGoesAfter: 20,      // seconds out of view
longestMumble: 3.6,        // seconds
startVolume: 0.7,          // share of full

// How they speak. Pitch is vibrations a second. Shares are of the pitch.
voices: {
  janitor: { pitch: 98, syllable: 0.19, wander: 0.05, fall: 0.18 },
  host: { pitch: 165, syllable: 0.14, wander: 0.22, fall: 0.04 },
},
stretch: 4,                // times as long, for a word like "Goooood"
lastSyllable: 1.5,         // times as long
rests: { comma: 0.12, dots: 0.5, other: 0.28 }, // seconds
questionRise: 0.45,        // share of the pitch
shoutJump: 0.25,           // share
shoutDrop: 0.15,           // share
stopFall: 0.18,            // share
mouths: [[600, 1000], [450, 1700], [350, 800], [550, 1500], [400, 1100]], // vibrations a second
syllableFade: 0.3,         // share of it, at each end
muffleAbove: 1300,         // vibrations a second
hostRange: [450, 2600],    // vibrations a second

// How loud each sound is, from 0 to 1.
loudness: {
  hum: 0.12, bleep: 0.05, swishMoving: 0.35, song: 0.4, static: 0.12, crackle: 0.03,
  janitor: 0.5, host: 0.45, crash: 0.9, dial: 0.3, paw: 0.15, cup: 0.3, squeak: 0.25, clunk: 0.7,
},
songsWhileSpeaking: 0.4,   // share
radioQuietest: 0.5,        // share
soundNear: 3,              // metres; full loudness within this
swishFullSpeed: 2,         // metres a second; no louder above this
swishSteadies: 0.05,       // seconds of the mop's movement that its speed is taken over
shortestBleepWait: 10,     // seconds
longestBleepWait: 30,      // seconds
pawGap: 0.3,               // metres between pats
lightsOutFade: 0.5,        // seconds
```

Export `radioSpot` and `things` from `room.js`, with the numbers from the spec's "The radio" and "Things to notice".

| Test name | Checked |
|---|---|
| `tuning numbers match the spec` (changed) | The new values |
| `nothing can change the lists of numbers by accident` | Every object and list inside `tuning` is frozen, at every depth |
| `the radio and the things to notice match the spec` | `deepEqual` on both |
| `each is on the edge of its machine, on a wall or in the open` | The radio, notes, machines, claw and scores are exactly on one edge of a machine. The clock is on the right wall. The dish is on open floor |

**Commit:** `feat: add the numbers and places for voices, radio and sound`

### Task 2: Lines

**Result:** every new line is one entry in one list.

**Files:** create `src/content/lines.js` and `test/lines.test.js`.

**Produces:** `export const lines`, a flat list in the spec's order, in the shape above. Copy every line of the spec's "The lines", and each "What he says" under "Things to notice". Mark the two "First" lines with `first: true`.
Leave out "Radio: " and "**J:**". `[Radio: ...]` captions are page words (task 4b).

| Test name | Checked |
|---|---|
| `every kind has its lines` | Counts for each `when`: grumble 15, sees him 1, shooed 4, cup 4, crosses 4, sits 4, silly 3, one for each station, one for each of the nine things, host 18, host after crash 1, host lights 1. No other `when` exists |
| `every line can be read in four seconds` | No caption is over 70 letters or empty |
| `host bits are one to three captions long` | And only host bits are lists |
| `one line leads the grumbles and one leads the host` | Their exact words |
| `nothing is written twice` | No two entries say the same |

The main session also reads the list against the spec, line by line, in the wave review.

**Commit:** `feat: write the lines for the janitor and the host`

### Task 3: Picking lines

**Result:** nothing repeats until every line of its kind has been said.

**Files:** create `src/rules/picking.js` and `test/picking.test.js`. The tests use made-up lines.

**Produces:**

```js
createBook(lines, chance)     // chance may be null when there are no lines
pickLine(book, when)          // a line, or null if there are none of that kind. Does not mark it as said
markSaid(book, line)
```

`pickLine` gives the same line again until it is marked as said, so asking every frame uses up no chance and cannot change the choice.

| Test name | Checked |
|---|---|
| `a kind with no lines gives nothing` | Null, even with `chance` null |
| `the first line leads` | Whatever chance says |
| `it keeps its choice until that is said` | 100 asks call chance once and give one line |
| `nothing repeats until all are said` | 1,000 seeds, five lines, two rounds: each round has all five |
| `a new round never starts with the last line` | The same 1,000 seeds |
| `a kind with one line can say it again` | It does not get stuck |
| `kinds do not mix` | Saying a grumble leaves the shoo lines alone |

**Commit:** `feat: pick lines without repeating them`

### Task 4a: Songs

**Result:** four songs we may use, each with its credit.

**Files:** create four files in `public/songs/`, `src/content/songs.js` and `test/songs.test.js`.

- [ ] Run `brew install libopenmpt lame`. The owner has agreed.
- [ ] Open each song's page from the spec and check that its licence is still what the spec says. If not, stop and ask.
- [ ] Download into a new empty folder in the scratchpad, never into the project:

  | Song | File |
  |---|---|
  | BossaBossa | `https://incompetech.com/music/royalty-free/mp3-royaltyfree/BossaBossa.mp3` |
  | Winter Blues | The `fileUrl` inside `data-track-info` in the page's own source. The page's download button needs an account |
  | Chill lofi inspired | `https://opengameart.org/sites/default/files/ChillLofiR.mp3` |
  | Galaxy Guppy | The owner's `.it` file in Downloads. Copy it and leave the original. Check that its title inside, shown by `openmpt123 --info`, is Galaxy Guppy |

- [ ] Turn Galaxy Guppy into a `.wav` with `openmpt123 --render`, playing it once through without repeating. It should last about 3:35. If it is more than 10 seconds off, or the tool fails, stop and ask.
- [ ] Save each with `lame --cbr -b 128` as `bossabossa.mp3`, `winter-blues.mp3`, `galaxy-guppy.mp3` and `chill-lofi-inspired.mp3`. Change nothing else about them.
- [ ] Read each length with `afinfo` and write it in `songs.js`, in the order of the spec's table.

`site` is `'incompetech.com'`, `null`, `'100kb.de'` and `'opengameart.org'`. BossaBossa's `licence` is the two lines in the spec's "Credits". The others have none.

| Test name | Checked |
|---|---|
| `two songs for each music station` | Stations 1, 1, 2, 2 |
| `every song has a file and a credit` | The file is in `public/`, and `title` and `by` are not empty |
| `each length matches its file` | File size in bytes times 8, divided by 128,000, is within 1 second of `length`. This works because the files have a fixed 128 kilobits a second |
| `the songs stay small` | Under 13 MB in all |
| `BossaBossa gives the credit its licence asks for` | Its two licence lines, letter for letter |

**Commit:** `feat: add the four songs and their credits`

### Task 4b: Page words

**Result:** the radio's labels and captions, and the pause screen's new words, are in the word list.

**Files:** change `src/content/words.js` and `test/words.test.js`.

```js
labels: { raccoon, switch, radioOn: 'Turn on radio', radioNext: 'Next station', radioOff: 'Turn off radio' },
radio: {
  prefix: 'Radio: ',
  tuning: { 1: '[Radio: slow, swaying music]', 2: '[Radio: bleepy game music]', 3: '[Radio: a man being very cheerful]' },
  static: '[Radio: just static]',
},
page: { volume: 'Volume', music: 'Music', noSound: "This browser can't play the sound." },
```

**Test:** `the words match the spec` (changed) has the new words, letter for letter.

**Commit:** `feat: write down the radio's words`

### Task 4c: Aiming

**Result:** one rule decides whether you are looking at the switch, the radio or a thing.

**Files:** change `src/rules/sight.js`. Create `test/aiming.test.js`. `test/sight.test.js` passes unchanged.

**Produces:** `isLookingAt(player, spot, machines, reach, angle)`. `isLookingAtSwitch(player, spot, machines)` keeps its name and calls it with `switchReach` and `switchAngle`. Task 12 uses that one for the radio too.

| Test name | Checked |
|---|---|
| `reach and aim are both limits` | With a reach of 2 and 12 degrees: 1.99 metres yes, 2.01 no; 11.9 degrees yes, 12.1 no, sideways and up and down |
| `its own machine hides it only from behind` | A spot on a machine's edge: seen from the front, not through the machine |
| `it finds something at your feet` | The dish, from 0.7 metres away, looking down |

**Commit:** `feat: aim at anything with one rule`

### Wave 1 gate

Run the wave gate. In a browser, `songs/bossabossa.mp3` after the dev address plays, and the game is as before. Check that `dist/songs/` holds all four files.

---

## Wave 2

### Task 5: Talk

**Result:** one part decides who speaks, and there are never two voices.

**Files:** create `src/rules/talk.js` and `test/talk.test.js`. It imports `tuning` and the prefix from `words`. Leave `captions.js` alone until task 9.

**Produces:**

```js
createTalk()
say(talk, words)              // a story line. Shows at once if it may, or waits its turn
interrupt(talk, words)        // the crash. Drops whatever is showing. Waiting story lines stay
tune(talk, words)             // the radio was clicked. Ends the host's bit for good. words may be null, for off
clearTalk(talk)               // lights out: nothing showing, nothing waiting
isSaying(talk, words)         // a story line, showing or waiting
captionNow(talk)              // words with "Radio: " where needed, or null
speechNow(talk)               // { turn, who, words } without the prefix. Null for nobody, and for captions in brackets
stepTalk(talk, offers, seconds)   // returns the lines from offers that started. A bit counts when its first caption starts
talk.quietFor                 // seconds since anyone's caption ended. 0 while one shows, Infinity before the first
talk.janitorQuietFor          // the same for his own words, his answers in a bit included. Null before he has spoken
```

`turn` goes up by one each time a caption starts, so a line said again gets a new number.

**The order.** What happens when a line on the left comes while one along the top is showing:

| Comes | Crash | Story | About the raccoon | Host's bit | Comment | Tuning caption |
|---|---|---|---|---|---|---|
| Crash | Takes over | Takes over | Takes over | Takes over | Takes over | Takes over |
| Story | Waits | Waits | Waits | Cuts off | Cuts off | Cuts off |
| About the raccoon | Waits up to 2 s | Waits up to 2 s | Waits up to 2 s | Cuts off | Cuts off | Cuts off |
| Host's bit | Waits | Waits | Waits | Waits | Waits | Waits |
| Comment | Waits | Waits | Waits | Waits | Waits | Waits |

**When nobody is speaking,** the first of these that can start does:

1. A waiting story line.
2. A waiting raccoon line. Exactly 2 seconds is still in time.
3. The rest of a cut-off bit, from the start of the caption he lost, once `quietFor` is 2.
4. The first comment offered, but only if no bit is half finished.
5. A new bit, once `quietFor` is 2 and it is 6 seconds since the last bit ended. `tune` forgets the 6 seconds, so a first bit comes 2 seconds after the tuning caption.

- Captions within a bit follow each other without a rest.
- `tune` cuts off a bit, the janitor's answer inside one, and an older tuning caption. If the janitor is saying anything else, or the crash is showing, `words` are skipped for good.
- Only a raccoon line is remembered from one step to the next. Comments and bits are offered afresh each step, so whoever offers them can take them back. A comment that started is not started twice in the same long step.
- In one long step, each change happens at its own moment, and leftover time goes to what comes next.

| Test name | Checked |
|---|---|
| The five from `test/captions.test.js`, same names and times | `stepTalk(talk, noOffers, seconds)` in place of `stepCaptions` |
| `each speaker gives way as the order says` | All 30 squares of the table: who shows straight after, and what shows once that ends |
| `a raccoon line waits two seconds and no longer` | Asked for with 2 seconds of a story line left: said. With 2.1 left: never said, and never returned |
| `a story line is never dropped` | Five in a row, with raccoon lines and a bit offered throughout: all five, in order |
| `the host picks up at the caption he lost` | The spec's Bev example. Cut off 1 second into the second caption: that caption starts again 2 seconds after the raccoon line, for a full 4 seconds. The first is not repeated |
| `the janitor's answer in a bit can be cut off too` | "No." comes back after 2 quiet seconds |
| `the host rests between bits` | 6 seconds. With a comment said in the gap from 0 to 4 seconds, still at 6. With one from 3 to 7, at 9 |
| `a comment waits for the whole bit` | Never between its captions, nor while a cut-off bit waits to go on. It starts the moment the bit ends |
| `the first comment offered goes first` | Of three |
| `a comment taken back is not said` | Offered while the host speaks, then not |
| `turning the radio off ends his bit for good` | Nothing is left to go on with, 60 seconds later |
| `a tuning caption takes the radio's place` | Over a bit, over an answer, and over another tuning caption |
| `a tuning caption never talks over the janitor` | Skipped, and not shown later |
| `his first bit comes two seconds after the tuning caption` | Also when that caption was skipped: 2 seconds after the janitor ends |
| `you can tell the radio from the janitor` | `captionNow` adds "Radio: " for the host only. `speechNow` never does, and is null for `[CRASH]` and tuning captions |
| `each start has its own number` | Including a caption said again |
| `large and small steps say the same at the same times` | Two minutes of the same offers in steps of 1/32 and 1/16. Same words, and each start within 0.1 seconds |

**Commit:** `feat: decide who speaks`

### Task 6: Radio

**Result:** three stations that remember their songs, and a host with something to say.

**Files:** create `src/rules/radio.js` and `test/radio.test.js`. It imports `tuning` and `picking.js`. The tests use made-up songs of 10 and 20 seconds.

**Produces:**

```js
createRadio(songs)
clickRadio(radio)               // 0, 1, 2, 3, 0
turnOffRadio(radio)
stepRadio(radio, seconds)       // moves the song on. True only when static has just begun on this station
songNow(radio)                  // { file, at }, or null when off, on station 3 or playing static
breakSong(radio, file)          // may be called every frame
isStatic(radio)
cueBit(radio, when)             // 'host after crash' or 'host lights'. Does nothing unless station 3 is on
nextBit(radio, book)            // the line he would say next, or null
bitStarted(radio, line)
radio.station, radio.onFor      // onFor: seconds on this station
```

The caller marks lines as said in the book. `bitStarted` only clears a cue, or signs him off.

| Test name | Checked |
|---|---|
| `it starts off and one click moves it on` | 0, 1, 2, 3, 0, 1 |
| `songs take turns` | On station 1: 0 to 10 seconds is the first song, to 30 the second, then the first again. One 35-second step gives the first at 5 |
| `a song carries on where it was` | 4 seconds of station 1, round all the others, and back: 4 |
| `nothing plays when it is off or on the talk show` | `songNow` is null, and no song moves on |
| `time on a station starts again at each click` | `onFor` |
| `static begins once` | Break the song now playing: the next step is true, and later ones false. `songNow` is null |
| `a song that fails elsewhere says nothing` | Break station 2's song on station 1: every step is false. Tune in: `isStatic` is true at once, and steps stay false |
| `a second song that fails brings static when its turn comes` | |
| `after the crash he asks if anyone heard that` | Cued on station 3: that is `nextBit`, once. Cued on 0, 1 or 2, or cued and then retuned: never |
| `he signs off and says no more` | After `bitStarted` with the lights bit, `nextBit` is null, even after tuning away and back |
| `signing off replaces the crash bit` | Both cued |
| `he has nothing to say on the other stations` | `nextBit` is null |

**Commit:** `feat: give the radio its stations`

### Task 7: Noticing

**Result:** the game knows what you have walked up to, and a cracker goes missing.

**Files:** create `src/rules/noticing.js` and `test/noticing.test.js`.

**Produces:**

```js
createNoticing(things)
stepNoticing(noticing, { player, machines, moment }, seconds)
toSay(noticing)                 // names of what was noticed and not yet said, oldest first
hasSaid(noticing, name)
noticing.crackers               // 7, then 6
```

- You notice in `mopping`, `slush`, `last patch` and `lights` only. In any other moment, what is waiting is forgotten and can be noticed again later.
- Half a second must be in one go, on one thing.
- Each step, whatever is waiting and more than 3 metres away is forgotten too.
- The 20 seconds run from `hasSaid(noticing, 'dish')`, using `isOutOfSight`, and start again each time the dish is seen. They run in every moment.

| Test name | Checked |
|---|---|
| `you notice what you look at for half a second` | 0.4 no, 0.5 yes. Looking away at 0.4 starts again |
| `every thing can be noticed in the real room` | All nine, from some spot where you can stand |
| `nothing can be noticed through its machine` | Check spots 0.1 metres apart over the whole floor. For each thing on a machine, every spot that works is on its own side of that machine |
| `walking away forgets it` | 2.9 metres: still waiting. 3.1: gone, and it can be noticed again |
| `each is said once a night` | After `hasSaid`, looking again adds nothing |
| `two can wait at once` | The dish, then the leaning machine: in that order |
| `nothing is noticed when it would spoil the story` | `done`, `crash`, `dark` and `ended`, and what was waiting is forgotten |
| `one cracker goes, once` | 19.9 seconds out of view: 7. 20: 6. Ten minutes later: 6. A glance at 15 seconds starts the 20 again |
| `no cracker goes before he has spoken of them` | |

**Commit:** `feat: notice things around the room`

### Task 8: Mumbles

**Result:** any line becomes a list of murmured syllables that fits its caption.

**Files:** create `src/game/mumble.js` and `test/mumble.test.js`.

**Produces:** `mumble(words, who, chance)`, which returns syllables in order. `at` and `lasts` are in seconds, and `from` and `to` are pitches: `{ at, lasts, from, to, mouth: [low, high] }`.

- Follow the spec's "The voices". A "stretched word" has the same vowel three or more times in a row. Then the *first* syllable of its phrase is 4 times as long.
- The pitch of a syllable is the voice's pitch, wandered up or down by chance, times a fall that runs evenly from none at the phrase's first syllable to the full share at its last. A phrase of one syllable does not fall.
- Endings act on the phrase's last syllable: `?` goes from the pitch to 1.45 times it. `!` starts at 1.25 times it and ends 15% below that. `.` ends 18% below. Any other ending, and every other syllable, is flat.
- The rest after the last phrase does not count. If the whole is over 3.6 seconds, multiply every `at` and `lasts` by the same number so that it ends at 3.6.

| Test name | Checked |
|---|---|
| `each run of vowels is a syllable` | "Tonight's sponsor" has 4. "Great. More beeping." has 1 in its first phrase and 4 in its second |
| `every phrase has at least one` | "C." in "R, A, C." |
| `it rests at punctuation` | 0.12, 0.5 and 0.28 seconds. "...Huh." starts at 0.5 |
| `the last syllable is longer` | One and a half times |
| `a stretched word drags` | "Goooood evening": the first is 0.56 seconds for the host |
| `the voice falls over a phrase` | With chance 0.5, which means no wander: the janitor's last starts at 82% of 98 |
| `questions, shouts and stops end differently` | The exact `from` and `to` for each |
| `the host is higher, quicker and bouncier` | His pitches spread over 22% either way, and the janitor's over 5% |
| `mouths come from the list` | All five turn up |
| `no line outlasts its caption` | Every caption in `src/content/lines.js` and every janitor line in `words.captions`, by both voices: ends by 3.6 seconds, and no two syllables overlap |

**Commit:** `feat: turn lines into mumbles`

### Wave 2 gate

Run the wave gate. Nothing uses these files yet, so no browser check is needed.

---

## Wave 3

### Task 9: Captions move to Talk

**Result:** the story's captions go through Talk, and the game plays exactly as before.

**Files:** change `src/game/shift.js`, `src/game/screen-words.js`, `test/shift.test.js` and `test/screen-words.test.js`. Remove `src/rules/captions.js` and `test/captions.test.js`.

`shift.captions` becomes `shift.talk`. `playShift` calls `stepTalk` with nothing on offer, at the same place in the frame, before the facts are built. Everything else stays.

- This is a move, so no new behaviour and no new tests. First run the changed tests and see them fail because `shift.talk` is missing.
- Where `the switch too early` counts waiting captions, count the lines equal to `tooEarly` among the one showing and those waiting. It must still be exactly one after three clicks.
- Check by name that each of the five old caption tests is in `test/talk.test.js` before removing the file.

**Commit:** `refactor: let Talk show the story's captions`

### Task 10: Chatter

**Result:** the janitor has something to say about the floor, the raccoon, the radio and the room.

**Files:** create `src/rules/chatter.js` and `test/chatter.test.js`. In `src/rules/raccoon.js`, only add the export `seesRaccoon(raccoon, player)`: he is out from under the machines, and `isInView` with `machinesInTheWay`. Test it in `test/chatter.test.js`.

**Produces:**

```js
createChatter(lines, chance)    // holds chatter.book, which the radio uses too
stepChatter(chatter, { moment, player, raccoon, station, onFor, noticed, janitorQuietFor }, seconds)
                                // returns { reaction, comments }, for Talk. noticed: names from toSay
chatterSaid(chatter, line)      // a line Talk has started. Marks it in the book. Host bits come here too
```

**Reactions.** Only in `mopping` and `done`. He must be in view, except for a shoo. In the order of "Small choices":

| Kind | What changed since the last frame |
|---|---|
| `sees him` | In view for the first time tonight |
| `shooed` | `shoos` went up |
| `cup` | `litter` got longer |
| `crosses` | `doing` became `'crossing'` |
| `sits` | `doing` became `'sitting'` |
| `silly` | He is in view while `doing` is `'silly'`, once for each visit |

**Comments,** in this order: what was noticed, the remark about the station, the grumble.

- Remarks: `onFor` is 5 or more, once a night for each station, in every moment but `done`, `crash`, `dark` and `ended`.
- Grumbles: only in `mopping`, `slush` and `last patch`. The first is due at 10 seconds of play, and later ones when `janitorQuietFor` is 25.

| Test name | Checked |
|---|---|
| `the first grumble comes at ten seconds` | 9.9 none, 10 yes, and it is the "Tuesday" line |
| `then one 25 seconds after his last words` | Of any kind: `janitorQuietFor` 24.9 none, 25 yes |
| `he grumbles only while there is mopping to do` | Each of the eight moments |
| `a grumble stays on offer until it is said` | The same line, 100 frames running |
| `each thing the raccoon does has its line` | All six kinds, through the real raccoon and `startVisit`, in steps of 1/30 and of 0.1 seconds. Each is offered in one frame only |
| `he does not mention what he cannot see` | Each kind with his back turned: only the shoo is offered |
| `he greets him once` | |
| `one joke for three quick shoos` | 9.9 seconds after a line started: nothing. 10: yes |
| `a line that was dropped does not hold up the next` | Offered but never said: the next event is offered at once |
| `a silly place is found once each visit` | Out of view at first, then seen, looked away from and seen again |
| `after the crash only the story is about him` | Nothing from `crash` on, including the try to shoo him in the Slush |
| `he remarks on each station once` | 4.9 seconds none, 5 yes. Tune away before it is said: taken back. Not in Done or Crash |
| `what he noticed goes first, then the station, then a grumble` | All three due |
| `with no lines he says nothing` | Every offer is empty through all of the above, and chance is never called |
| `a pause changes nothing` | 100 steps of 0 seconds |

**Commit:** `feat: give the janitor something to say`

### Task 11: The sound plan

**Result:** what should be heard, how loud and from which side is worked out in one tested place.

**Files:** create `src/game/sound-plan.js` and `test/sound-plan.test.js`. The tests build a small shift by hand with `createTalk` and `createRadio`.

**Produces:**

```js
createSoundPlan(chance)                  // chance is only for the bleeps
planSound(plan, shift, seconds)          // `heard`, in the shape above. Call it once a frame, after playShift
```

Pausing needs no rule here. No frame runs, and `main.js` passes `null` to the player (task 18).

- **Hum:** steady. **Bleep:** a short sound after 10 to 30 seconds by chance, each time.
- **Swish:** 0 with the mop off. On, it goes evenly from 0 to `swishMoving` as the mop's speed goes from 0 to `swishFullSpeed`. The speed is taken over the last `swishSteadies` seconds. A step of 0 seconds counts as still.
- **Radio:** `song`, `static` and the host's `speech` come from `radioSpot`, and never drop below half for distance. Songs are at 40% while `speechNow` is not null.
- **The janitor** is in the middle at full loudness.
- **Short sounds,** by comparing with the last frame: `crash` as that moment starts, from `places.slushFoot`; `dial` when the station changes, except at lights out; `cup` when `litter` grows; `squeak` when `doing` becomes `'squeezing in'`; `clunk` as `dark` starts, in the middle.
- **Paws:** one pat for each 0.3 metres he moves while `going`, `crossing`, `following`, `leaving` or `strolling`. Jumps in place, as when he turns up somewhere, do not count.
- **Lights out:** speech stops at once. The hum and whatever the radio last played fade evenly to 0 over the first half second of `night.darkFor`. After that, and at the ending, everything is 0, null or empty.

| Test name | Checked |
|---|---|
| `the machines always hum` | In every moment before `dark` |
| `a bleep now and then` | Waits of 10 and 30 seconds for chances of 0 and just under 1 |
| `the swish follows the mop` | Off 0, still 0, half speed halfway, full speed 0.35, faster no louder |
| `a mop moved in tiny jerks does not stutter` | Moved in every other frame at 120 a second: the same loudness in each |
| `the swish stops soon after the mop does` | Exactly 0 within 0.07 seconds, at 30, 60 and 120 frames a second |
| `sound comes from where it is` | Ahead 0, 90 degrees left -1, right 1, and after two full spins the same |
| `further off is quieter` | 1 and 3 metres full, 6 metres half, for the crash |
| `the radio never drops below half` | From the far corner |
| `songs drop while anyone speaks` | For the host and for the janitor. Not for `[CRASH]` or a tuning caption |
| `each station sounds right` | A song on 1 and 2, crackle on 3, static for a broken song, nothing when off |
| `the janitor is always in the middle` | Whatever he faces |
| `a line said again is a new mumble` | Its `turn` changes |
| `each short sound comes once` | All seven, and nothing in the next frame |
| `his paws keep time with his steps` | 3 metres gives 10 pats, in steps of 1/120 and 1/30. Turning up in a silly place gives none |
| `the dial is quiet when the lights go out` | Only the clunk |
| `everything dies within half a second` | Halfway at 0.25 seconds. All silent from 0.5 to the ending |

**Commit:** `feat: work out what should be heard`

### Wave 3 gate

Run the wave gate. In a browser, play from the title to the ending with the shortcut for late moments. Every story caption shows as before.

---

## Wave 4

### Task 12: Using the radio

**Result:** you can turn on the radio and change stations, with labels and captions, and the host talks once he has lines.

**Files:** change `src/game/clicks.js`, `src/game/shift.js` and `test/shift.test.js` (new tests only). Create `test/radio-clicks.test.js`.

**Produces:**

```js
clickTarget(shift)       // now also 'radio'. Order: raccoon, switch, radio, mop
clickLabel(shift)        // now also 'radioOn', 'radioNext' and 'radioOff', which are names in words.labels
songBroke(shift, file)   // exported from shift.js, for main.js to pass on
```

- `clicks.js` uses `isLookingAtSwitch(player, radioSpot, room.machines)`.
- `playShift` judges the click before anything moves, as for the switch. A click on the radio calls `clickRadio`, then `tune` with the tuning caption, the static caption if `isStatic`, or `null` for off. The mop never gets that click.
- `stepRadio` runs before `stepTalk`. When it returns true, `tune` with the static caption.
- Turning off the lights also calls `turnOffRadio`.
- `createShift` makes `radio: createRadio(songs)`, importing `songs`.

| Test name | Checked |
|---|---|
| `four clicks go round the stations` | Station, label before each click, and caption after each. Off has no caption |
| `the raccoon wins the click over the radio` | Both in reach: he is shooed, and the station stays |
| `the radio is out of reach through its machine` | From behind, and from 2.6 metres: `'mop'` |
| `the mop never notices` | With the mop on and off, and with the space bar held |
| `the space bar never uses the radio` | |
| `it works in every moment until lights out` | Six moments. In `dark` and `ended`, no label and no change |
| `quick clicks leave one caption` | Nine clicks in nine frames: station 1, its caption alone, and nothing waiting |
| `lights out turns it off` | Station 0, and nothing is said in the dark |
| `a broken song brings static` | `songBroke` while it plays: the caption shows, and the night still reaches its ending |
| `a new night starts with the radio off` | |

**Commit:** `feat: turn on the radio`

### Task 13: Credits

**Result:** the pause screen's credits come from the list of songs.

**Files:** change `src/game/screen-words.js` and `test/screen-words.test.js` (new tests only).

**Produces:** `credits(songs)`, which returns `[{ title: '"BossaBossa" by Kevin MacLeod (incompetech.com)', licence: [line, line] }, ...]`.

| Test name | Checked |
|---|---|
| `every song is credited` | With the real list, the exact text in the spec's "Credits" |
| `a song without a site has no brackets` | Winter Blues |

**Commit:** `feat: credit every song`

### Wave 4 gate

Run the wave gate. In a browser: aiming at the front left machines' right end shows "Turn on radio", four clicks show the right labels and captions, and the mop is untouched. The radio is not drawn yet.

---

## Wave 5

### Task 14: Chatter in the shift

**Result:** a whole night with every voice, without a browser.

**Files:** change `src/game/shift.js`. Create `test/chatty-shift.test.js`. `test/shift.test.js` passes unchanged.

**Produces:** `createShift({ room, places, routes, lists, chance, lessonsDone, lines = [], talkChance = null })`.

After `playNight`, `spreadSlush` and `stepLessons`, each frame goes in this order: `stepRadio`, `stepNoticing`, `stepChatter`, then `stepTalk` with the chatter's offers and `nextBit(radio, chatter.book)`. Pass each line that started to `chatterSaid`. A host bit also goes to `bitStarted`, and a
`notice` line to `hasSaid`. Then the facts and the Night, as now. In `dark` and `ended`, offer nothing. On the Night's `'crash'` call `cueBit` with `'host after crash'`, and on `'lights'` with `'host lights'`.

| Test name | Checked |
|---|---|
| `a quiet shift has no chatter` | No `lines`: ten minutes on each station with no caption but tuning |
| `his jokes never change what the raccoon does` | Same `chance` with and without lines, radio off, five minutes: he is in the same place, doing the same thing, every frame |
| `a new line is one new entry` | `lines: [{ when: 'grumble', says: 'Made up.' }]` is said at 10 seconds |
| `the raccoon cuts off the host, who picks up again` | The Bev example, through real clicks and a real spilled cup |
| `the story cuts off the host` | "Done. Actually done." shows in the frame of the last grime |
| `the crash waits for the last caption, even after a raccoon line` | A raccoon line with 3 seconds left when the last grime goes: "Done" shows next for its full 4 seconds, and only then the crash |
| `he asks if anyone heard that` | On station 3 at the crash. Not on station 1 |
| `lights out ends every voice` | In the middle of a bit, an answer, a comment and a raccoon line: no caption, and nothing later |
| `he mentions a note once` | Walk up to it, look, and look again later |
| `play again and everything is back` | After a night with the sign-off: radio off, seven crackers, the "Tuesday" line first, and the host has bits again |
| `a pause freezes every voice` | 100 steps of 0 seconds in a bit, a comment and a wait: nothing changes, and it carries on as an unpaused twin does |

**Commit:** `feat: fill the night with chatter`

### Task 15: Playing sound

**Result:** the browser plays what the mumble and the sound plan say.

**Files:** create `src/browser/sound.js`. In `package.json`, add `--test-coverage-exclude` for `src/browser/sound.js` and `src/browser/room-details.js` to `npm test`. In `CLAUDE.md`, change "Six files" to "Eight files" and add both to the table: "Needs real sound" and "Needs 3D". `src/main.js` now
joins seven.

**Produces:**

```js
createSound(songs)              // call it inside a click. Throws if the browser cannot make sound
playSound(sound, heard, volume) // once a frame. heard is null while paused. volume is the slider, 0 to 1
brokenSongs(sound)              // files that failed to load
```

Look up the Web Audio and media element documentation before writing. It makes no decisions, only plays:

- **One of everything for all nights:** one `AudioContext`, one main volume, and one `Audio` element for each song, never added to the page. Files begin loading in `createSound`.
- **Songs** go from their `Audio` element through a volume and a left-right control. When a song starts or comes back, set its time to `at`. While it plays, leave its time alone.
- **Only the element's `error` event makes a song broken.** Write the reason in the console. A refused or interrupted `play()` is caught and tried again on a later frame, not reported as broken. Uncaught, it would put "Something broke" on the page.
- **Safari** may only allow a song that was started inside a click, so `createSound` starts and at once pauses each one, silently.
- **Mumbles:** on a new `turn`, stop the old one at once and call `mumble(words, who, Math.random)`. Each syllable is a sawtooth through two narrow filters, plus a low hum, muffled above 1,300. It fades over its first and last 30%. The host also passes through the 450 to 2,600 range with a light crackle. When `speech` is null, stop.
- **Made in code:** the hum from two low tones, the swish and static from filtered noise, and the seven short sounds from the spec's table. Release each one when it ends, so that a long night does not use up memory.
- **Changes of volume** glide over about 0.05 seconds, or they click.
- **`null` freezes all of it:** suspend the context and pause the songs. The next frame that is not null carries on, mid-mumble and mid-song.

**Commit:** `feat: play the voices, songs and sounds`

### Task 16: Drawing the details

**Result:** the radio and all nine things can be seen, as rough shapes.

**Files:** create `src/browser/room-details.js`. Three.js is the only thing it needs.

**Produces:** `createRoomDetails(radioSpot, things)`, which returns `{ group, ... }`, and `drawDetails(details, { station, crackers, isLit })`.

- **Radio:** a small box with a glowing dial, facing right. The dial is brighter when it is on, and its needle has four places.
- **Dish:** on the floor with seven small crackers. `crackers` says how many show.
- **Notes:** pale yellow squares with a few scribbled lines. The words are in the captions.
- **Machines he knows:** one worn patch or sticker at the right spot, enough to catch the eye.
- **Claw machine:** a glass-fronted box, with bright lumps and one tiny figure holding a mop.
- **High scores:** ten rows of "RAC", drawn once onto a small picture. Readable from 2 metres.
- **Clock:** round, stopped at 2:47, facing left.
- Everything sits flat on its edge and faces the open side, as the light switch does. Nothing blocks walking.
- When `isLit` is false, hide all that glows or is unlit, as `lightRoom` does. No new lights, and change things only when a value changes.

**Commit:** `feat: draw the radio and the things to notice`

### Task 17: The page

**Result:** the pause screen has a volume slider and the credits.

**Files:** change `index.html` and `src/browser/screen-text.js`.

**Produces:** `volumeSlider()`, from 0 to 1; `showCredits(credits)`, called once; `showNoSound()`.

- The volume slider sits beside "Look speed" in the same box, so a click on it does not start play. It starts at `tuning.startVolume`, is not kept over a reload, and gives up the keyboard when play goes on, like the other.
- The words "Volume" and "Music" come from `words.page`. The credits are below the sliders, in small type. The licence address is plain text.
- `showNoSound` shows `words.page.noSound` in place of the slider.
- Everything fits a window of 1280 by 720 without scrolling.

**Commit:** `feat: add the volume and the song credits`

### Wave 5 gate

Run the wave gate. Coverage now lists all but eight files. The new browser files are not joined in yet, so they are checked in wave 6. In a browser, the game still opens and pauses with no console errors.

---

## Wave 6

### Task 18: Game loop

**Result:** you can hear and see all of it in the game.

**Files:** change `src/main.js`.

- Make the sound once, in the first click that asks for the pointer. If `createSound` throws, call `showNoSound()`, write the reason in the console and play on in silence.
- `newShift` passes `lines` and `talkChance: Math.random`. Each new night also gets a new `createSoundPlan(Math.random)`. The sound itself is kept.
- Each frame, after `playShift`: pass `brokenSongs` on with `songBroke`, then `playSound(sound, planSound(...), volumeSlider())`.
- When play stops, for a pause or because something broke, call `playSound(sound, null, ...)` straight away, because no more frames come. At the ending frames go on, so it stays silent by itself.
- Add the details to the scene and call `drawDetails` in `draw`. Call `showCredits` once.

**Commit:** `feat: hear and see the whole arcade`

### Task 19: Whole chatty nights

**Result:** proof that the talking works through whole nights.

**Files:** create `test/radio-player.js` and `test/chatty-night.test.js`. Change nothing in `src/`, and leave `test/night-player.js` and `test/whole-night.test.js` alone. If a night fails, report its player, station and chance number.

`radio-player.js` turns to the radio from where the night starts, which is within reach, clicks it 0 to 3 times, turns back and then hands over to `createNightPlayer`. Play the four kinds of player on each of the four settings, two chance numbers each: 32 nights in steps of 1/30, with the real lines. No sound is made in
any of them.

| Test name | Checked |
|---|---|
| `every chatty night reaches the ending` | Within 25 minutes, with the moments in order |
| `only one person ever speaks` | Every caption is one turn. It lasts 4 seconds, unless something that may cut it off started in its place, the radio was clicked or the lights went out |
| `the story is always told` | "Done", a crash caption and a "Right" caption in every night, each for its full time unless cut off by the crash or lights out |
| `he has spoken by thirty seconds` | The janitor, in all 32 |
| `nothing repeats before its kind runs out` | For every `when` |
| `he leaves some quiet` | With the radio off, nobody is speaking for at least half of the Mopping moment |
| `nobody speaks in the dark` | |
| `the raccoon does not care who is talking` | Radio off, with lines and without: the same place, every frame, until `done` |

If `he leaves some quiet` fails, do not change the number. Report the share of each night, as the owner chose how often he talks.

**Commit:** `test: play whole nights with every station`

### Task 20: Docs

**Result:** the documents describe what was built.

**Files:** change `docs/architecture.md`, `docs/specs/phase-4-a-full-night.md` and `docs/specs/phase-5-voices-radio-and-sound.md`.

- **Architecture:** Talk replaces Captions in the map and the table. Add Radio, Noticing and Chatter, where they live, and how the sound plan and mumble feed the sound. Remove "not built yet".
- **Phase 4 spec:** one note at "Captions", saying that Talk replaced the waiting line.
- **Phase 5 spec:** how Galaxy Guppy was fetched and converted, and that the songs' lengths are in `songs.js`.

**Commit:** `docs: record how the voices, radio and sound fit together`

### Wave 6 gate

Run the wave gate. Then in Chrome, with no console errors except where a file is missing on purpose:

1. All nine things and the radio can be seen, face the right way and sit on their machines. The scores can be read from 2 metres.
2. On each station, the song's time moves on and the sound's level is above zero. Coming back to a station carries on.
3. Pause in the middle of a song and of a mumble. The level drops to zero at once and both carry on afterwards.
4. The slider changes the level, and keeps its place in a second night.
5. Turn off the lights with the radio on. The level is zero within about a second, and stays so.
6. Rename one song file. Its station shows "[Radio: just static]", the reason is in the console, "Something broke" never shows and the night goes on. Put the name back.
7. Make `window.AudioContext` undefined before the game loads. The night plays, and the pause screen says that this browser can't play the sound.
8. Play two nights in a row. There is still one `AudioContext`.

---

## Wave 7

### Task 21: Fixes from the trial run

**Result:** the builder has played whole nights as a player would, and fixed what was wrong.

- [ ] Play a full night on each station, and one with the volume at zero, with no shortcuts. Read every caption.
- [ ] Repeat the speed check with `?speed` on station 3 during the crash, against the limits in `docs/specs/phase-2-mop-a-plain-room.md`. Write down the numbers.
- [ ] Build it and play from `npx vite preview`. The songs play there too.
- [ ] Fix each real problem test first, one commit each. Loudness numbers may be adjusted in `tuning.js` and its test. Lines, timings and anything else in the spec may not: list them for the owner.
- [ ] Record the numbers and what was checked under "Trial results" at the end of this plan.

### Wave 7 gate

Run the wave gate. Then **stop**, and give the owner these checks as step-by-step instructions. They are **not checked yet** until the owner has done them.

1. Play a night with the sound on. Did you find the radio without being told? Are the lines funny, and does he not talk too much?
2. Listen to both voices. Do they sound right, and can you tell them apart?
3. Put the mop down and move it, then hold it still. Can you see that it is on, and hear it only while it moves?
4. Try both music stations. Do the songs suit the arcade, and are they not too loud?
5. Play a night with the volume at zero. Is it still funny?
6. Open `?speed` and check that the numbers pass on your laptop.
7. Try it in Chrome and in Safari, with each station and a pause in each.

If the owner wants changes, treat them as wave 7 fixes and run the gate again.

---

## Milestone gate

After the owner's checks pass:

1. Run the wave gate on the finished work, reviewing the whole branch (`git diff main...HEAD`).
2. From a clean start, `npm ci`, `npm test`, `npm run lint` and `npm run build` all exit with 0. The packed game opens with `npx vite preview`, plays its songs, goes from title to ending and starts again, with no console errors.
3. Check every item under "Done when" in the spec and in phase 5 of `docs/roadmap.md`, saying how each was checked:
   - One speaker at a time, and the story always told (tasks 5 and 19).
   - Every spoken line has a caption, and full nights run without sound (tasks 5 and 19).
   - The radio changes until lights out (task 12), and pausing silences everything (wave 6 gate).
   - Every song is credited (tasks 4a and 13) and shown on the pause screen (wave 6 gate).
   - A line is added with one entry (task 14).
   - The builder played each station and reported the speed numbers (task 21).
   - The owner has passed the seven checks above.
4. These stay **not checked**: the songs on the public link, until after the merge and push. Edge and Firefox, until phase 7. A laptop about five years old, until phase 6.
5. Tick the milestone and commit. Then use `superpowers:finishing-a-development-branch`. The owner decides when to merge, and only the owner pushes. Give the prompt for phase 6 from `docs/roadmap.md`, with the public link check above it.

---

## Trial results

The builder's trial run for task 21. **Nobody listened to anything.** Sound was checked only by measuring it, and the player was a script, not a person.

### Whole nights

Eight full nights were played at normal speed, in real Chrome without a visible window. A pretend player walked, looked, mopped and clicked through the game's own input. Nothing was
cleared or moved by script. In all but the speed check night it also went to look at the things to notice. Every caption was written down with its time and read.

| Night | Length | Captions showing | Longest quiet |
|---|---|---|---|
| Station 1 | 5:39 | 39% of the time | 25 s |
| Station 2 | 5:39 | 36% | 25 s |
| Station 3 | 5:16 | 76% | 6 s |
| Station 3, volume at zero, a player who stops to rest | 7:13 | 72% | 6 s |
| Station 3, for the speed check | 6:08 | 72% | 6 s |
| After the fixes, full volume: stations 1, 2 and 3 | 5:55, 5:58, 6:31 | 37%, 36%, 72% | 25, 25 and 6 s |

- Every night reached its ending. There were no errors, two captions never overlapped, and the mumble always matched the caption.
- Volume at zero gave exactly no sound all night, and all the captions still showed. The slider was dragged there with the mouse.
- Songs stayed within 0.11 seconds of where the rules said they were. Both songs on each station played.
- The browser dropped some song requests that it had started early. We did not find out why. No song failed, and every station played.

### Speed

With `?speed`, on station 3, for a whole night, with ten seconds of fast swings from 4 seconds after the crash. This was before the fixes below, which add almost no work.

| Check | Limit | Whole night | First 10 s from the crash |
|---|---|---|---|
| On time (20 ms) | At least 95% | 99.9% | 99.8% |
| Hitches (over 34 ms) | No more than 1% | 0.1% | 0.2% |
| Longest rules | Never over 4 ms | 2.1 ms | 1.4 ms |

- **Conditions:** Apple M2 Pro, plugged in, its real graphics chip, a window of 1512 x 982 and a picture of 2268 x 1473. Chrome had no visible window, and
  another Chrome was open. The four frames over 34 ms, one of them just after the crash, came when the script took a screenshot.
- **This is an early warning only, not a pass.** Without a visible window the frames follow a steady timer and not a real screen, so the on-time and hitch numbers may be kinder than on
  the owner's screen. The time for the rules is more trustworthy.
- In one later night, played beside two others and the full tests, one frame's rules took 7.5 ms. The busy computer is the likely reason, but that was not proved.

### The packed game

`npm run build`, then `npx vite preview`, played for about half a minute with a real mouse and keyboard from the script. The first song on stations 1 and 2 played, station 3's host spoke, coming back to station 1 carried
on, the pause screen showed every credit, and the console was empty. A whole night was not played there.

### Fixed

1. **The claw machine's edges flickered.** Its back plate was as wide as its sides, so two faces lay in the same place. The plate is now narrower. Its glass also overlapped the bottom bar by a
   centimetre, and was moved up. Screenshots before and after show it. (`src/browser/room-details.js`)
2. **The mop drowned the voices and the music.** Now the voices are above it, and the songs are close to it. The hiss behind the swish is about a quarter as strong (`src/browser/sound.js`), songs went from 0.4 to 0.7, the
   janitor from 0.5 to 0.7 and the host from 0.45 to 0.7 (`src/content/tuning.js`, which replaces those numbers in task 1). The song files did not change.
3. **At full volume, loud moments could distort.** The review after the trial found this, and it came partly from fix 2. When you stand side-on to the radio, the browser adds a song's left and right together,
   so its peaks went over 1 and were cut off. Now everything is turned down together to 0.4 of the slider (`headroom` in `src/content/tuning.js`, used in `src/browser/sound.js`), which keeps the balance.
4. **The mop sounded like static, then like wind.** The owner heard both. First it was the same steady hiss as the radio's, then a slow swelling one. Now it is separate strokes with silence between them,
   about two a second. Each starts sharply and gets duller, with small drops in it and a squelch as the mop turns. (`mopStroke` in `src/browser/sound.js`) The radio's static did not change.
5. **A still mop could be heard.** The owner decided that it must be silent, which replaces the spec's "you can always hear that it is on". So `swishStill` is gone. The mop's speed is now taken over the last 0.05 seconds
   (`swishSteadies` in `src/content/tuning.js`), because a mouse does not report in every frame, and a steady swing would otherwise stutter. (`src/game/sound-plan.js`)

The two mop rows below are from before fixes 4 and 5. Moving, it is now about as loud as it was after fix 4's first try, and still, it is silent.

| Measured alone, in decibels weighted for the ear, volume at 70% | Before | After |
|---|---|---|
| Mop moving | -28 | -48 |
| Mop on but still | -41 | -61 |
| Janitor | -36 | -41 |
| Host, near and across the room | -35 and -41 | -39 and -46 |
| Songs, near the radio | -45 to -50 | -48 to -53 |

**How 0.4 was chosen.** An earlier reading of 0.86 was wrong as a highest level, because it looked only four times a second. This time every sample of the four songs was read, and every spoken line was made many times over. These are at full volume, before
`headroom`. Each total supposes that every part peaks at the same instant, in the same ear. 1 is where distortion starts.

| Worst case | Peak | With 0.4 |
|---|---|---|
| Loudest song alone, side-on ("Chill lofi inspired") | 1.35 | 0.54 |
| That song, the moving mop and the hum | 1.57 | 0.63 |
| Janitor over that song, the moving mop and the hum | 1.39 | 0.56 |
| Host, the moving mop and the hum | 1.35 | 0.54 |
| The crash, a bleep and a paw over that song, the moving mop and the hum, at the worst place to stand | 2.46 | 0.98 |

The crash decided it: at 0.6, about 9 in 100 crashes over a song would still have distorted at that spot. A recording of every sample from the game's own sound code, with the crash placed near each song's loudest moment and the slider at full, reached 0.59.

**The cost:** everything is 8 decibels quieter than it would be without `headroom`, so a player may need to turn the computer up. The three nights after the fixes were played before this one was made.

### For the owner to decide

The first eight are lines, timings or places from the spec, and were not changed. The last is decided.

1. **He repeats himself if you play long enough on station 3.** The host has 18 ordinary bits. In the slower night they ran out after about five and a half
   minutes, and he started again. In that night captions were showing about 72% of the time, and he was never quiet for more than 6 seconds.
2. **Most players may never hear the host sign off.** He waits for the janitor's last line and two seconds of quiet. In all three station 3 nights that went straight to the
   switch, the lights were off before he could start. When the pretend player waited, he signed off 16 seconds after the Lights moment began.
3. **"...Did anybody else hear that?" can come late.** It came 10 seconds after the crash in two nights, and 24 seconds after it in the other two, because he first finishes the bit
   that the crash cut off.
4. **An answer can lose its question.** "Is anybody out there?" "No." The raccoon is shooed: "Don't look at me like that." Then "No." again, on its own. This is
   the agreed rule, but it reads oddly when the line cut off is the janitor's.
5. **"Quiet tonight. ...Don't get used to it."** can be said with music playing. It was, on stations 1 and 2.
6. **On station 3 some comments on things you notice are lost.** The host is often still talking when you walk away, and then the comment is dropped, as the spec says.
7. **Shooing him a lot wears out four lines.** With 14 to 20 shoos a night, each was said two to four times. A real player will probably shoo him less.
8. **Seen earlier:** the raised mop hides the cracker dish from 1.4 to 1.8 metres away. "This is lift music" is still said when station 1 is only static.
9. **Is the still mop too quiet?** *Decided by the owner:* a mop that is down but not moving is silent. See fix 5.

### Not checked

- How anything sounds, and whether it is funny. Listen above all for the mop's new strokes, for whether the songs are too loud, and for whether the whole game is now too quiet.
- A person playing, a visible window, a real screen's timing, or the tougher `?speed=hard` run.
- Safari, Firefox, Edge, another laptop and the public link.

## Milestone gate results

- **Your checks:** you reported all of them as good. You did not send the speed numbers, so the only ones written down are the builder's, above.
- **After your first listen:** the mop was remade, and is now silent when held still (your decision, which changes the spec). The clock was given the numbers 1 to 12, at your request.
- **From a clean install:** 664 tests passed with 100% coverage, and lint and build passed.
- **The packed game:** opened with `npx vite preview`, played its songs, went from title to ending and started again, with no console errors. The night was shortened by script, and nothing was listened to.
- **Review of the whole phase:** nothing to fix before merging. One note: the worst peak in the table above is now about 0.996 where 1 distorts, so any louder mop, song or crash needs `headroom` checked again.
- **Still not checked:** the songs on the public link, until after the merge and push. Edge and Firefox, until phase 7. A laptop about five years old, until phase 6.
