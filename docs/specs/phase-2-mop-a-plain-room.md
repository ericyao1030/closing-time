# Phase 2 spec: mop a plain room

This is the design for phase 2 of `docs/roadmap.md`. It turns the tested rules
from phase 1 into a rough 3D arcade that you can walk around and mop using only
a trackpad.

**Why this matters:** mopping fills most of the night. This phase finds out
whether it feels good before a raccoon or a story is built on top. If it is dull
or slow, we fix it here and do not start phase 3.

What the game must do is in `docs/requirements.md`, how its parts connect is in
`docs/architecture.md`, and the words for each mess are in `GLOSSARY.md`. The
room, the mop and the floor squares are in
`docs/specs/phase-1-setup-and-mopping.md`. This file changes a few of its
numbers and leaves the rest alone.

Decisions marked **(owner)** were chosen by the owner. Those marked **(ours)**
were suggested in this design and can be changed more freely.

## What this phase delivers

- The arcade in 3D: plain boxes, dim light and a grimy floor.
- Walking, looking and mopping with the keyboard and trackpad.
- A mop you can see, and a clean, wet streak with blurry reflections.
- A start message, pausing, and a look speed slider.
- A clear message if something cannot load or breaks.
- A hidden speed readout, and a way to imitate a slower computer.

**Left for later:** sound, the raccoon, every mess except Old Grime, the crash,
hints, the arrow, the title, teaching the controls, click labels, volume, song
credits, the message for phones and tablets, detailed machines and the radio. Do
not add empty places for them.

**This phase would fail if** mopping worked but was dull, if clean and dirty
floor were hard to tell apart, or if the floor looked clean while the game still
counted it as dirty.

## The look

Only the darkness and the streak are settled here. The rest of the look waits for
phase 6, so keep it plain.

### How dark the room is

The room is **as dark as the newest mockup (owner)**, `arcade-3d-v10.html`, in
`backup/closing-time-mockups` next to the main project folder. Its saved picture
is `pictures/room.png`. The mockups are throwaway, so do not reuse their code.

These numbers were measured from that picture, where 0% is black and 100% is
white. Use them as a guide and trust the eye over the number.

| Part of the picture | Brightness |
|---|---|
| Whole picture | 18% |
| Wall | 26% |
| Clean floor, near and further away | 24 to 25% |
| Dirty floor in the light | 15 to 16% |
| Dirty floor in shadow | 8 to 12% |

- One tired ceiling light over the middle of the room, slightly warm. Corners and
  the floor beside machines fall into shadow. **(ours)**
- It does not flicker. **(ours)** Flicker would spoil the speed check, and phase
  6 can decide on it.
- The owner turned down making the darkest floor lighter. Look at this again only
  if the owner loses sight of dirty patches while playing.

### How a clean streak stands out

| | Old Grime | Clean floor |
|---|---|---|
| Colour | Murky brown, hiding most of the tiles | Paler, with the tiles clearly showing |
| Edge | | A thin dark line of pushed-up dirt around the streak |
| Shine | Almost none | Wet, with blurry reflections of machines and the sign |

- **Reflections are real**, meaning the room is drawn a second time as if in a
  mirror. **(owner)** They are blurred like damp vinyl, never a sharp mirror.
- **Clean floor stays wet all night.** It never dries. **(ours)** That way clean
  floor always looks the same.
- **A stain is darker than ordinary grime** and gets lighter with each pass: 3, 2,
  then 1, which looks like ordinary grime.
- **A newly mopped spot fades** to its new look over about 0.2 seconds. **(ours)**

### The room and the mop

- Walls 3.2 metres high, a ceiling, a tiled floor and a shut door, all in plain
  colours. **(ours)**
- Every machine is a dark box, exactly where the room layout puts it, about 1.9
  metres tall. **(ours)**
- A few boxes have a glowing coloured panel for a screen, and the back wall has
  one plain pink glowing strip where a sign will go. **(ours)** They give the wet
  floor something to reflect. There are no words or pictures on them.
- The mop is a handle and a plain head about as wide as the streak. The head sits
  exactly where the rules say the mop is.
- **Mop on:** the head presses on the floor and wiggles slightly while it moves.
  **Mop off:** it is lifted about 10 cm clear. **(ours)** There is no sound until
  phase 5, so this has to be obvious from the picture alone.

## Moving and looking

### Numbers

| Number | Phase 1 | Now | Chosen by |
|---|---|---|---|
| Walking speed | 1.5 metres a second | **2.0** | owner |
| Mop width | 0.6 metres | 0.6, unchanged | owner |
| Mop reach | 0.9 metres | **1.4** | ours |
| Eye height | none | 1.6 metres | ours |
| View height, top to bottom of the screen | none | 68 degrees | ours |
| View tilt at the start | none | 25 degrees down | ours |
| Furthest you can look down, and up | none | 75 and 60 degrees | ours |
| Look speed | none | 0.0022 radians for each pixel the pointer moves | owner, from the mockup |
| Look speed slider | none | from 0.25 to 3 times that speed | ours |
| Most the view can turn or tilt in one frame | none | 0.5 radians, about 30 degrees | ours |
| Longest time the rules handle in one frame | none | 0.1 seconds | ours |

They all go in `src/content/tuning.js`, except the starting tilt, which belongs
with the start position in `src/content/room.js`.

- **Walking is the same speed with the mop on or off.** The mop is on nearly all
  the time, so slowing down would mostly feel slow.
- **Why the reach changed:** at 0.9 metres the mop is almost at your feet, so you
  would have to look steeply down to see it. At 1.4 metres you see the mop, the
  streak and part of the room together. A check of every standing place and
  direction found that all 9,000 floor squares can still be reached.
- **Some phase 1 tests will fail** because the old numbers are written into them.
  The owner chose the new speed, so changing those numbers is not weakening the
  tests. The whole-arcade test needs a new route for the longer reach. It must
  still start with 9,000 dirty squares, use only player wishes and end with none.

### Controls

- **Walk** with W, A, S and D or the arrow keys. Left and right step sideways.
- **Look** by sliding one finger on the trackpad, or moving a mouse, without
  pressing. Right turns right and up looks up.
- **Click** anywhere to switch the mop on or off. Holding the space bar also mops.
  These rules exist already. Only the main button counts.
- The arrow keys and space bar must not scroll the page.
- **The browser holds the pointer** while you play (this is called pointer lock),
  so it is hidden and never stops at the screen edge.
- **When the finger stops, the view stops.** There is no smoothing or drifting,
  which can feel slow and make people queasy.
- **Turning swings the mop. Looking up or down only moves the view.**
- **Very fast swings are capped.** Movement above the limit in one frame is
  thrown away, not saved for the next frame, or the view would carry on turning by
  itself.
- After a long hitch, the rules handle at most 0.1 seconds. The rest is lost, so
  you never lurch forward.

## Starting, pausing and resuming

The game is always in one of these states. Time only passes in **playing**.

| State | What you see | What moves it on |
|---|---|---|
| **Waiting to start** | The dimmed room and "Click to start" | A click asks for the pointer |
| **Playing** | The room, with no text | Losing the pointer, the tab or the window pauses |
| **Paused** | The dimmed, frozen room, "Paused", "Click to carry on" and the look speed slider | A click outside the slider asks for the pointer |
| **Broken** | A plain message | Reloading the page |

- **What pauses it (owner):** Escape, another tab, another window, or anything
  else that makes the browser release the pointer. The browser may keep the Escape
  key press to itself, so pause when the pointer is lost and do not rely on
  seeing the key.
- **Playing starts only once the browser has handed over the pointer**, not when
  the click happens. If the tab is hidden or the window loses focus before then,
  stay paused and let the pointer go.
- **If the browser refuses,** stay where you are and show "Click again to carry
  on", or "Click again to start" if the night has not begun. Some browsers refuse
  for about a second after Escape. Some report it as an event and some as a failed
  promise (a request that reports back later), so handle both, and count it once.
- **The click that starts or resumes does nothing else.** It never switches the
  mop.
- **You carry on exactly as you were,** including whether a click had started the
  mop.
- **Held keys are forgotten on pause,** including the space bar. Pointer movement
  and clicks not yet used are forgotten too.
- **The slider** works straight away on the next look, and goes back to normal
  when the page reloads, because nothing is saved. **(owner accepted)** Phase 4
  finishes the pause screen, and phase 5 adds volume and credits.

## If something goes wrong

Show a plain message over the page, never a blank screen, and write the details to
the browser's console as well. **(ours)**

| Problem | Message |
|---|---|
| The browser cannot draw 3D | "This browser can't draw the arcade. Try an up-to-date Chrome, Edge, Safari or Firefox." |
| The browser cannot hold the pointer at all | "This browser can't hold the pointer, which the game needs. Try an up-to-date Chrome, Edge, Safari or Firefox on a laptop or desktop." |
| A file does not load, an error happens or the drawing is lost | "Something broke. Reload the page to try again." Then the error itself in small text. |

The message for a file that does not load must already be in `index.html`, because
the file that failed may be the game itself.

## Drawing the floor

**The picture is drawn from the squares in the rules, with softened edges.
(owner)** What you see therefore always matches what the game counts. For
example, if the last dirty square is by the door, you will see a dark spot by the
door.

- Each frame, the picture reads how many passes every square needs. It keeps a
  small picture of the floor with one dot per square, 120 by 90, and moves each dot
  towards its new value to make the fade.
- The floor's drawing code smooths between dots and adds a slightly ragged edge.
- **A single dirty square must still be easy to see.** One square of a stain can be
  all that is left, so softening must not hide it. Keep every edge within about 5 cm
  of the real one.
- **Take care beside machines.** The rules count squares under machines as clean,
  so plain smoothing would draw a false clean rim around every machine. Give each
  covered square the value of its nearest floor square before smoothing.

**Reflections** use `Reflector`, a mirror that comes with Three.js, with our own
floor drawing code. Draw the reflection at half the screen's width and height or
less, and blur it with a small number of samples. Leave the mop out of the
reflection if that looks better. Extra glow and other full-screen effects are not
needed in this phase.

**Sharpness:** draw at most 1.5 dots for each page pixel in each direction, even
on very sharp screens. **(ours)**

## Running smoothly

### The problem

Smooth means a new picture about 60 times a second, so each has about 16 ms. In
phase 1, a full spin in one frame over dirty floor took about 14 ms for the rules
alone. That is because every small part of the swing searches the whole floor for
tiny missed bits.

These times are for the rules only, on an Apple M2 Pro:

| Movement in one frame | Time |
|---|---|
| Normal walking and mopping | about 0.1 ms |
| Full spin | about 13.5 ms |
| Fastest swing with the new cap and reach | usually 1.2 ms, sometimes 2.2 ms |

The cap helps, but a computer four times slower could still take about 9 ms. So
this phase also does the following.

### Make the tiny-bit search cheaper

After each clean, only look for tiny patches where something just changed. **(ours)**
Start from the squares just cleaned and the squares that touch them along a side,
and give up on a patch as soon as it is bigger than 12 squares.

The very first clean of the night still searches the whole floor. **(ours)** It clears any
patch that was tiny before mopping began. After that, a patch can only become tiny next
to a square that was just cleaned, so the smaller search misses nothing. Without that
first search, three phase 1 tests would fail. Do not change those tests.

This must not change any result. A test compares it with a plain search of the
whole floor over many repeatable random mopping paths, square by square. The plain
search lives in the test. Finding larger missed patches still searches the whole
floor, and is not needed in every frame.

### The speed readout

Players never see this. Adding `?speed` to the web address shows a small box in the
corner with: **(ours)**

- frames counted, and seconds measured
- the share of frames that arrived within 20 ms
- the share that took more than 34 ms
- the longest time the rules took in one frame
- the size of the picture in dots, and the graphics chip if the browser says

It counts only while playing, and skips the first 5 seconds and the first frame
after a pause.

`?speed=hard` does the same but draws twice as many dots in each direction, so four
times as many in all.

### Passing

**This phase is judged on the owner's laptop, an Apple M2 Pro. (owner)** The check
on a real laptop about five years old moves to phase 6. The requirement itself does
not change. We rejected dropping it, because this laptop is much faster than an
ordinary older one and cannot show how the game runs there.

Do this check in Chrome, full screen, plugged in, with other programs closed. Play
for three minutes using the trackpad. Walk every aisle, mop, scrub a stain, look
across the longest wet stretch, and swing the view as fast as you can for ten
seconds while mopping dirty floor.

| Check | Limit |
|---|---|
| Frames on time | At least 95 in 100 arrive within 20 ms |
| Bad hitches | No more than 1 in 100 takes over 34 ms |
| Game rules in one frame | Never over 4 ms |
| Your eyes | You notice no stutter |

The owner does the official check, because it needs a real hand on the trackpad and
someone's eyes. **(ours)** Before that, the builder does a trial run with scripted
movement, fixes what it shows, and reports it only as an early warning.

Do the official check twice:

1. **Normal:** with `?speed`.
2. **Tougher:** with `?speed=hard`, and with Chrome's developer tools set to slow
   the processor down 4 times. The processor setting slows the rules, and the extra
   dots slow the drawing. This is a good warning, but does not prove that an older
   laptop will cope. Report it that way.

**If it is too slow,** first find out whether the rules or the drawing are to blame.
For the rules, make the tiny-bit search do less. For the drawing, go in this order
and stop when it passes:

1. Make the reflection smaller, and blur it with fewer samples.
2. Draw fewer dots on the whole screen.
3. Ask the owner about replacing real reflections with soft glints from the lamps.
   This changes an owner decision, so never do it without asking.

## Feeling good

Only the owner can judge this. Using only the trackpad, load the page afresh and mop
until the floor is clean or you have had enough. Write down how long it took, then
answer:

1. Did you keep mopping because you wanted to, not just to finish the test?
2. Could you always tell whether the mop was on?
3. Could you always tell clean floor from dirty floor, even in dark corners?
4. Did the mop go where you expected?
5. Was scrubbing a stubborn stain satisfying, not annoying?
6. Were your hand and eyes comfortable, with no queasiness?

**It passes only if all six answers are yes. (owner)** Play twice, on different days,
because almost anything is fun for two minutes. The owner later skipped the second go to
move faster. **(ours)** For any no, change one
thing at a time and play again.

A perfect player would need at least 75 seconds to cover the floor by walking alone.
Real players will take longer. The time you write down helps phase 4 fit the story
into ten minutes, but it is not part of passing.

## Files

These are our suggestion. The plan may adjust the names.

| File | Holds | Needs a browser |
|---|---|---|
| `index.html` | The page, its messages and its styles | Yes |
| `src/content/tuning.js`, `src/content/room.js` | The new numbers and starting tilt | No |
| `src/rules/player.js` | Looking up and down, with its limits | No |
| `src/rules/floor.js` | The cheaper search | No |
| `src/game/wishes.js` | Turns held keys, clicks and pointer movement into wishes. Applies look speed and the cap | No |
| `src/game/session.js` | Waiting, playing, paused and broken, and what moves between them | No |
| `src/game/speed.js` | The sums for the speed readout | No |
| `src/game/floor-picture.js` | The value of each floor dot: fading, and squares under machines | No |
| `src/browser/controls.js` | Listens to the keys and pointer, and asks for the pointer | Yes |
| `src/browser/picture.js` | The room, lights, mop and camera | Yes |
| `src/browser/floor-surface.js` | The floor's drawing code and reflections | Yes |
| `src/browser/screen-text.js` | Messages, slider and readout | Yes |
| `src/main.js` | The game loop, which joins the parts | Yes |

- **The Player gains a tilt.** It takes one new wish, how far to look up or down in
  this step. Tilt never affects the mop.
- **The loop, each frame while playing:** make the wishes, step the Player, pass every
  mop position to the Floor in order, then draw. While not playing, the rules do not
  run. Draw again only if the window changes size.
- **Coverage stays at 100%.** Leave out only `src/browser/*.js` and `src/main.js`,
  because they must touch the page, pointer or 3D. Name each one in the test command
  with `--test-coverage-exclude`, and record the reasons in `CLAUDE.md`, because
  `package.json` cannot hold comments. Keep these files thin: any decision belongs in
  `src/game/`.

## Tools

**Three.js** is the only new add-on, and it was approved in the architecture. Version
0.188 was current when this was written and includes `Reflector`. Players download it as
part of the packed game. Import only the parts we use.

## Approaches considered

The main choice was how to draw the floor. The owner chose the first.

1. **Draw from the rules' squares, with softened edges. Chosen.** What you see always
   matches what the game counts. Edges cannot show much detail finer than 10 cm.
2. **Paint the streak separately.** This gives the finest edges, but makes two records
   of the floor that can disagree. A spot could look clean while the game says it is
   dirty, leaving you hunting for grime you cannot see.
3. **Show the squares as they are.** Simplest, but blocky, and not like a wet mop.

Other choices:

| Decision | Rejected | Why |
|---|---|---|
| Real, blurry reflections | Soft glints from the lamps only | The owner chose real reflections, knowing they cost more to draw. Glints are the fallback. |
| 2.0 metres a second | 1.5 and 2.4 | 1.5 may drag. 2.4, the mockup's speed, could finish the floor too soon. |
| Mop 0.6 metres wide | 0.5 and 0.8 | 0.5 cannot cover a stain at once. 0.8 finishes the floor about a quarter sooner. |
| A fixed mop distance | Sliding the mop out as you look up, as in the mockup | Phase 1 settled that looking up or down does not move the mop. |
| Holding the pointer | Steering with the pointer near the screen edges | The view would keep turning by itself, which the requirements rule out. |
| Slider now | Waiting for phase 4 | Trackpads vary, and a wrong look speed could make good mopping feel bad. |
| A cap on fast swings | Leaving them alone | A full spin in one frame used nearly all the time available. |

## How we check it

Everything in the "No" rows of the file table is built test first. These matter most:

- **Looking:** right turns right, up looks up, tilt stops at both limits, and tilt never
  moves the mop.
- **Wishes:** each key, opposite keys cancelling, look speed, and the cap. Movement
  over the cap does not turn up in the next frame.
- **Session:** every row of the state table, a refused pointer, losing the window while
  waiting for the pointer, forgotten keys, and a resuming click that leaves the mop
  alone.
- **Time:** a one-second hitch moves you only 0.1 seconds' worth.
- **Tiny bits:** the comparison described above, and every phase 1 test for them.
- **Floor dots:** they fade, reach exactly the right value, and squares under machines
  copy their nearest floor square.
- **Speed sums:** made-up frame times give the right shares, and the skipped frames are
  not counted.
- **The big one:** the whole-arcade test passes with the new numbers.

Check by hand in a browser: the look, the mop, the reflections, the messages and the
slider. To see the messages, block the game's file from loading and turn off 3D drawing.

## Order of work

This is the rough order for the plan to refine. Tasks in one wave can be done at the
same time, because they change different files.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | Three.js, the new numbers, the starting tilt and the phase 1 tests they affect | Nothing |
| 2 | Looking up and down; the cheaper search; wishes; session; speed sums; floor dots | Wave 1 |
| 3 | Controls; room, lights and mop; floor surface; page and screen text | Wave 2 |
| 4 | The game loop, which joins everything; coverage settings; docs | Wave 3 |
| 5 | First fixes to the look and speed, from the builder's trial run in a browser | Wave 4 |

After wave 5, stop and give the owner step-by-step instructions for the "Owner only" checks
below. Fix what they find, one change at a time, and ask them to check again.

The coverage check counts every file in `src/`, so wave 3 must add its files to the
left-out list. The main session does that when it joins the wave, so no two tasks change
`package.json`.

**Docs to update in wave 4:**

- `docs/roadmap.md`: in phase 2, replace the older laptop "Done when" item with the check
  on the owner's laptop. In the side jobs table, the laptop is needed by the end of
  phase 6. Phase 6 already lists the check. Its "still runs smoothly" wording should say
  this is the first time on an older laptop.
- `docs/architecture.md`: the build order row for phase 2, and the risk "Too slow on a
  five-year-old laptop".
- `docs/specs/phase-1-setup-and-mopping.md`: note beside walking speed and mop reach that
  phase 2 changed them.
- `CLAUDE.md`: the left-out files and reasons.

## Done when

- [ ] `npm test` passes every test with 100% coverage, and `npm run lint` finds no
      problems.
- [ ] `npm run build` works, and the packed game opens in a browser.
- [ ] Each message in "If something goes wrong" has been seen in a browser.
- [ ] The builder's trial run has been done in both speed settings, and its numbers are
      reported.

**Owner only.** Report these as "not checked yet" until the owner has done them:

- [ ] The normal and tougher speed checks pass on the owner's laptop.
- [ ] All six "feels good" answers are yes in one go, using only a trackpad.
- [ ] The room is as dark as the mockup, and a clean streak is obvious.
- [ ] Walking, looking, mopping, pausing and resuming work in Chrome and Safari.
- [ ] After the merge and push, the public link opens the game.

**Not checked in this phase:**

- A real laptop about five years old. That is checked in phase 6.
- Edge and Firefox. The owner left them out to move faster. Edge is built on the same base
  as Chrome, but Firefox is not, and nobody has tried the game in it. A problem in either
  could go unnoticed until the last check in phase 7.
- A second "feels good" go on another day. The owner skipped it after six yeses in the
  first, so we don't know whether mopping stays fun once it is no longer new.
