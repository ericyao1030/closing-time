# Phase 4 spec: a full night

This is the design for phase 4 of `docs/roadmap.md`. It joins the mopping and the raccoon
into one story, from the title to the ending, and adds the words on screen that carry a
new player through it.

**Why this matters:** many players will never have played a first-person game, and nobody
will be there to help them. If they get lost, they never see the ending.

What the game must do is in `docs/requirements.md`, how its parts connect is in
`docs/architecture.md`, and the words for each mess are in `GLOSSARY.md`. The room, the
mop, the look and the raccoon are in the phase 1, 2 and 3 specs in `docs/specs/`.

Decisions marked **(owner)** were chosen or accepted by the owner in the design
conversation. Those marked **(ours)** were filled in while writing and can be changed more
freely. Distances are in metres. Every time counts only while playing, so pausing stops it.

## What this phase delivers

- A whole night: title, mopping, crash, Slush, lights out, ending, and playing again.
- Lessons that teach one control at a time.
- A planned first prank.
- Click labels, hints, an arrow and a few story captions.
- A finished pause screen, and a message for phones and tablets.
- 25 stubborn stains instead of 8, and a light switch.

**Left for later:** every sound, the volume, the radio, song credits, things to notice and
the rest of the janitor's lines (phase 5). The final look of the Slush, his blue dye, the
dark ending and the text (phase 6). Do not add empty places for them.

**This phase would fail if** a beginner got stuck, if the crash came after a dull hunt for
the last grime, or if someone switched off the lights and missed his eyes.

## The night, moment by moment

The night is always in one of these moments. They only ever go forwards.

| Moment | What happens | What moves it on |
|---|---|---|
| **Mopping** | Lessons, mopping, the first prank, then his usual pranks | The last Old Grime is gone |
| **Done** | He slips away. The janitor thinks he is finished | The caption is over and the raccoon is hidden |
| **Crash** | Slush spreads, and the raccoon comes out to sit in it | The Slush has stopped spreading |
| **Slush** | You mop it up around him | The only Slush left is under him |
| **Last patch** | He strolls to his cabinet. You mop where he sat | No Slush is left, and he is on the cabinet |
| **Lights** | You go to the switch | You click "Turn off lights" |
| **Dark** | Only his eyes are left, blinking | Two slow blinks after you have seen them, or 15 seconds |
| **Ended** | The shift report | A click starts a new night |

Raccoon Messes and Blue Paw Prints never hold anything up.

### Before the night

The page opens on the view from the door, dimmed, with "Closing Time" and "Click to start
your shift". If the browser refuses the pointer, it says "Click again to start your shift".

### How long it takes

The goal is **about four minutes (owner)**. It was about ten until the owner played the
finished night, which took under four, and chose to keep it that way. The owner mops the
whole floor in 2 minutes 10 to 30 seconds when hurrying, so the old room was too quick. The
owner had chosen **more stubborn stains, about 25 (owner)**, to lengthen it, and they stay.

The eight stains stay where they are. These 17 are new **(places: ours)**, and they were
checked to be on open floor and at least 1.5 metres apart:

(6.8, 1.3), (0.5, 6.6), (11.5, 3.6), (3.3, 5.1), (0.7, 0.7), (9.7, 8.4), (5.3, 6.9),
(1.3, 8.6), (8.5, 2.3), (5.3, 2.6), (11.6, 8.4), (1.5, 5.1), (4.9, 8.6), (8.5, 7.1),
(8.3, 0.5), (10.1, 4.8), (1.9, 2.0)

## Lessons

One lesson shows at a time, low on the screen: the first in this list that is not done yet.
**(owner)**

| Lesson | Done when |
|---|---|
| Move the mouse, or slide a finger, to look around | You have turned a quarter turn in total, adding left and right together |
| Walk with W A S D or the arrow keys | You have walked 2 metres in total |
| Click to start mopping | The mop has been on |
| Click again to stop | The mop is off again, or 5 seconds have passed |

- **Nothing is locked.** You can do anything from the start, and a lesson you have already
  done never shows. **(owner)**
- **Only "Click again to stop" times out. (owner)** It is skipped if the mop was started with
  the space bar. **(ours)**
- **Stubborn stain. Go over it a few times** shows the first time the mop leaves a stain with
  passes still needed, once the lessons above are done. It goes when any square of a stain has
  been scrubbed clean. **(ours)**
- The words are plain instructions, not jokes. **(owner)**
- **Playing again skips every lesson.** Reloading the page brings them back. **(owner)**

## The first prank

He ruins your first good streak, where you can see it. When you mop walking forwards the streak
is behind you, so he has to wait until you turn round.

1. **He starts looking** once 120 squares have been cleaned, which is about 2 metres of streak.
   Every second he looks for a place for the **trot (owner)**, using the phase 3 search. That
   search only finds clean lines that are in view.
2. **When he finds one,** he comes out and goes to one end of it, as in phase 3.
3. **He stares until you have had him in view for 1 second in all,** and for at least the usual 2
   seconds. Then he trots. If you have not looked after 15 seconds, he leaves without trotting and
   starts looking for a place again. **(ours)** That way he never wastes the joke behind your back.
4. **The backup is the sit (owner).** If you have not yet had him in view for 1 second after 90 seconds of
   play, he goes and sits where your mop is, straight from wherever he is. He does this even if the mop is off
   or nothing has been mopped. If the mop is closer than 0.8 metres to you, he tries both pranks again each second.
5. After that he follows the phase 3 rules.

- You can shoo him out of it as usual. It still counts as the first prank and is not repeated.
  **(owner)** It adds to his grudge like any other. **(ours)**
- This replaces phase 3's first visit, 20 seconds after the first clean.
- **The first prank is over** once he has been in view for 1 second during it and it has ended, once you shoo him
  out of it, or once the backup has ended. **(ours)**
- He must be in view for 1 second before two minutes are up. The only exception is a player who stands
  with their face to a wall or machine the whole time.

## Click labels

A small label near the middle of the screen, under what you are looking at, says what a click
will do:

| Label | When |
|---|---|
| Click to shoo him | A click would shoo him, and he is not already leaving |
| Turn off lights | You are within 2.5 metres of the switch and looking within 10 degrees of it, counting up and down, with nothing in between |

- The shoo label **replaces the lighter fur** from phase 3, which was only a stand-in. Remove the
  lighter shade and its test.
- If both fit, the raccoon wins. A click on the switch never touches the mop, just like a shoo.
- A machine in between blocks the switch. The switch itself is flat on the front wall, and that alone must not
  hide it.
- As in phase 3, the game judges a click on the picture you were looking at.
- The space bar never uses the switch.

## Hints and the arrow

### Progress

After **20 seconds without progress**, a hint shows. The next progress removes it. Shooing,
wandering and cleaning up other messes are not progress. **(owner)**

| Moment | Progress means | Hint |
|---|---|---|
| Mopping | Any square needs one pass fewer | "There's still grime this way", or "There's still grime in front of you" |
| Crash, Slush, last patch | Any Slush is wiped up | "There's still Slush this way", or "There's still Slush in front of you" |
| Lights | You are at least 1 metre nearer the switch than at your last progress | "The light switch is this way", or "The light switch is in front of you" |

- In the first two rows, if the mop is off, the hint is "Click to start mopping" instead, with no
  arrow.
- The 20 seconds start when the moment starts, and never before "Click to start mopping" is done.
  That lesson is a hint already.
- There are no hints in the other moments, because nothing is asked of you.
- A hint takes the place of a lesson while it shows. **(ours)**

### What the arrow points at

| When | Target |
|---|---|
| A hint with "this way" is showing | The nearest patch, or the switch |
| 270 squares or fewer of Old Grime are left, about 3% of the floor | The nearest patch, straight away **(owner)** |
| 270 squares or fewer of Slush are left, once it has stopped spreading | The nearest patch, straight away **(ours)** |
| The crash, until you have had it in view | The foot of the slush machine |
| 3 seconds into the dark, until you have seen his eyes | His eyes |

- **Choosing a patch:** use the Floor's missed patches and the square each one points at. Take the
  nearest to you in a straight line. Keep that square until it is clean, then choose again, so that
  the arrow does not flicker. **(owner)** Leave out Slush under the raccoon.
- **This search reads the whole floor,** so do it only when an arrow is wanted and has no target.
- If the crash and a patch both want it, the crash wins.

### Where the arrow sits

| The target is | The arrow |
|---|---|
| In view, as phase 3 defines it: within 35 degrees to either side, nothing in between, at any distance | Hidden |
| Further round than that | At the left or right edge, whichever is the shorter turn |
| Within 35 degrees, but behind a machine | At the top, pointing up, meaning "further on" |

"In front of you" hints show when the target is in view. In the dark, his eyes are in view when they
are within 30 degrees of the middle of your view, counting up and down. If you are facing him but
looking too low, the arrow is at the top. If you are looking too high, it is at the bottom.

## Done, and the crash

1. **The last Old Grime goes.** No new pranks start, for the rest of the night. If he is out, he drops
   what he is doing and leaves as if by himself, taking any standing cup. This is not a shoo.
2. **The caption** "Done. Actually done. I'm going home." shows for 4 seconds.
3. **The crash** comes when that is over and he is hidden. Its caption says where it was:

| Where the slush machine is | Caption |
|---|---|
| In view | [CRASH] |
| Ahead, but behind another machine | [CRASH, up ahead] **(ours)** |
| 35 to 120 degrees to one side | [CRASH, to your left] or [CRASH, to your right] |
| Further round | [CRASH, behind you] |

4. **The raccoon comes out** from under the slush machine, already blue. He trots to the middle of the
   Slush, at **(9.9, 1.9) (ours)**, and sits staring at you. He always arrives this way.

### How the Slush spreads

- It covers **a fifth of the floor (owner)**: 1,800 squares.
- It starts at the foot of the slush machine, at (10.25, 0.85), and creeps outwards over 6 seconds. It takes
  the squares nearest to that point **by walking distance**, so it flows round machines and never through them.
  In the real room it reaches about 4 metres, along the back wall and down to the aisles.
- Work out the order once. Each square gets Slush once only, so **a spot you mop stays clean**, even while the
  rest is spreading.
- **It covers any Raccoon Mess it reaches.** Those squares lose their Raccoon Mess. A mess lost entirely this
  way does not count as one you cleaned up. **(ours)**
- **One wipe cleans it.**
- You can walk, look and mop throughout. The view never moves by itself.

## Mopping up the Slush

- **He blocks the floor under him**, as when he sits in phase 3. The Slush there cannot be mopped yet.
- **You cannot walk through him** while he sits here. He is a square 0.4 metres across, like a small machine.
  He does not stop the mop. If you are standing where he sits down, he only becomes solid once you have moved
  clear. **(ours)** Walking into him does not shoo him.
- **You can try to shoo him once.** He just stares, and the mop is not touched. After that the label no longer
  shows, and clicks near him work the mop. **(owner)** Otherwise a beginner standing by him could never start the
  mop. This try counts in the shift report.
- **Tiny bits clear themselves.** Once it has stopped spreading, any separate patch of 12 squares or fewer
  goes when you wipe Slush. Ignore the squares under him when working out patches, so a thin rim round him
  clears too.

**When all the Slush left is under him**, and it has stopped spreading:

1. He gets up and strolls at his trot speed to the left end of the front right aisle machines.
2. He leaves **8 Blue Paw Prints**, spaced and placed like his muddy ones. They land only on clean floor. **(ours)**
3. He hops up, sits at (7.2, 6.3) on top of the cabinet, and stares at you for the rest of the night. If you
   are in his way, he passes through you.
4. You mop the last patch. If the mop is already there when he gets up, it cleans it straight away.

From here on he cannot be shooed.

**Blue Paw Prints** are their own kind of mess. One wipe cleans them. They never count as Raccoon Messes, in the
limit, the captions or the report.

## Lights out

- **The switch** is on the front wall, just beyond the door on the side with the handle. **(owner)** That is
  (6.8, 9.0), 1.3 metres up. **(ours)** It has a small steady glow, so that it can be found. Phase 6 says how it looks.
- **Why there:** it is where a real light switch would be. Until phase 6 it was on the left end of the front right aisle
  machines, right below where he sits. The owner saw the finished room and asked for it beside the door instead.
- **What it costs:** he still sits on those machines, so his eyes are behind you when the lights go out, and you
  turn round to find him. The dark waits for you, and after 3 seconds the arrow says which way to turn.
- **Too early:** in any moment before Lights, a click leaves the lights on and he says "Not yet. I'd still have to
  mop it in the dark." If that caption is already showing, another click does nothing.
- **In the Lights moment:** a click puts everything out at once: the lamp, the light that stands in for bounced
  light, the ceiling tube, the pink strip, the screens, the switch and the floor's own lighting. The mop switches
  off. Only his eyes can be seen. Labels, hints and captions are removed.
- You can look around, but not walk or mop.
- **His eyes** stay open until you have had them in view. Then they blink slowly twice, over 5 seconds in all, and
  the night ends. If you never look, it ends 15 seconds after the lights went out. They never blink at any other time
  before this. **(ours)**

## The ending

The words fade in over 1 second on the dark picture. His eyes stay, blinking slowly every few seconds.

```text
              o   o

            Shift over.

     Messes he made          14
     Messes you cleaned up   11
     Times you shooed him     9
     Times it worked          0

      Click to work it again
```

The owner chose this over a plain "Shift over". **(owner)**

| Line | Counts |
|---|---|
| Messes he made | Raccoon Messes that landed on the floor. One trail or spill is one |
| Messes you cleaned up | Raccoon Messes whose last square was cleaned by mopping |
| Times you shooed him | Every shoo that was not on his way home already, including walking into him and the try in the Slush |
| Times it worked | Always 0. It is a joke, not a score |

- **It never shows how long you took. (owner)** That would turn a slow night into a race.
- It does not promise a next night.
- The browser gets its pointer back. A click asks for it again, as at the start, and a refusal shows "Click again to
  work it again".
- **A new night starts from fresh:** the door, a filthy floor, the mop off, the lights on, and no raccoon, grudge or
  counts. Only the look speed and "lessons already done" are kept.
- If the window loses focus at the ending, nothing changes. Losing the pointer during the dark pauses as usual.

## Captions

| When | Words |
|---|---|
| Last Old Grime gone | "Done. Actually done. I'm going home." |
| The crash | See the table above |
| He is first in view, sitting in the Slush | "...You're blue." |
| The switch, too early | "Not yet. I'd still have to mop it in the dark." |
| The Lights moment starts | "Right. Lights off. Then home." |
| The same, with any Raccoon Mess left | "Right. Lights off. The rest is tomorrow's problem." |

- Each shows for 4 seconds. If two are due, the second waits. **The crash never waits**: it replaces whatever is
  showing.
- The second "Right" caption looks only at Raccoon Messes. Blue Paw Prints would nearly always set it off, because he
  has only just made them. **(ours)**
- Keep the captions in one list, so that phase 5 can reword them. Phase 5 decides who speaks when, so build only
  this simple waiting line now.

**Since phase 5:** one part called Talk (`src/rules/talk.js`) replaced this waiting line, and also decides when the
janitor's chatter and the radio host may speak. Story captions still take turns and the crash still never waits.
`docs/specs/phase-5-voices-radio-and-sound.md` has the full order.

## The words on screen

- **Captions** are at the bottom. **Lessons and hints** are just above them, so they never overlap. **Labels** are
  near the middle.
- Each has a dark, half see-through backing, so it can be read over clean floor. **(ours)** Its final style waits for phase 6.
- Everything is hidden while paused.

**The pause screen** keeps "Paused", "Click to carry on" and the look speed slider, and gains:

```text
   Walk        W A S D or arrow keys
   Look        mouse or trackpad
   Mop, shoo   click
```

**Phones and tablets** get this instead of the game: "The arcade needs a keyboard and a trackpad or mouse. Come back on
a laptop." Show it when the browser says that no mouse-like pointer is attached (`any-pointer: fine` does not match). Check
this first, before 3D and holding the pointer. Laptops with touchscreens pass, because they have a trackpad. **(ours)** Some
tablets with a pen or trackpad will get past it. They either work or see one of the existing messages, and that is good enough.

## Tuning numbers

These go in `src/content/tuning.js`. The test that lists every number needs them too. That is not weakening it.

| Number | Value |
|---|---|
| Look lesson, walk lesson | A quarter turn, 2 metres |
| "Click again to stop" shows for | 5 seconds |
| First prank: squares cleaned before he looks | 120 |
| First prank: seen for, or leaves and tries again | 1 second, 15 seconds |
| First prank: backup after | 90 seconds of play |
| Hint after | 20 seconds |
| Nearer the switch, to count as progress | 1 metre |
| Arrow helps from | 270 squares left |
| Caption length | 4 seconds |
| Slush: squares, time to spread | 1,800, 6 seconds |
| Sides of a crash: "to your left" up to | 120 degrees |
| Blue Paw Prints | 8 |
| Switch: reach, aim | 2.5 metres, 10 degrees |
| Dark: arrow after, blinks take, ends anyway after | 3, 5 and 15 seconds |
| Eyes in view | Within 30 degrees |

Remove `firstVisitDelay`. Places belong in `src/content/room.js`: the new stains, the foot of the slush machine, his spot in
the Slush, his perch and the switch.

## How it fits the code

These names are our suggestion. The plan may adjust them.

| File | Holds | Needs a browser |
|---|---|---|
| `src/content/room.js`, `src/content/tuning.js` | The new places and numbers | No |
| `src/content/words.js` (new) | Every lesson, hint, label, caption and ending line | No |
| `src/rules/night.js` (new) | The moments in order: what ends each, what counts as progress, and what the arrow wants | No |
| `src/rules/lessons.js` (new) | Which lesson shows | No |
| `src/rules/pointing.js` (new) | The arrow's target and where it sits | No |
| `src/rules/captions.js` (new) | The waiting line | No |
| `src/rules/floor.js` | Slush, Blue Paw Prints and the two mess counts. Split the Slush out if it gets long | No |
| `src/rules/raccoon.js`, `src/rules/choosing.js` | The planned first prank, and being told to go home, sit in the Slush and climb the cabinet | No |
| `src/rules/player.js` | Something extra that blocks walking but not the mop | No |
| `src/rules/sight.js` | Looking at the switch, and seeing his eyes | No |
| `src/game/frame.js` | Runs the parts in order, and decides who gets a click | No |
| `src/game/session.js` | The ended state, and starting again | No |
| `src/game/mess-picture.js`, `src/game/raccoon-look.js` | Slush and blue prints; blue fur, and blinking | No |
| `src/game/screen-words.js` (new) | What each piece of text says now, so the page only shows it | No |
| `src/browser/*.js`, `src/main.js`, `index.html` | Drawing it all, the lights going out, and starting a new night | Yes |

- **The Night tells, and the others do.** It never changes the floor or the raccoon itself. For example, it announces "crash".
  Then `frame.js` starts the Slush in the Floor and sends the raccoon to sit.
- **Each frame while playing:** decide who gets the click (raccoon, switch, then mop); step the Player and mop; step the raccoon
  and add his messes; spread the Slush; step the Night; draw. In the dark, walking and mopping wishes are dropped.
- **Slush needs its own record** in the Floor, beside Old Grime and Raccoon Mess, because only Slush holds up lights out. A square
  never has more than one kind of mess.
- **The mess picture** needs room for two more kinds of dot, for Slush and blue prints. The floor's drawing code reads the kinds in equal
  steps, so change both together. Slush is bright blue and shiny, and must be easy to tell from a drink, even in dark corners.
- **His blue** is a plain blue body for now.
- **Starting again** makes new rule parts, and reuses the 3D scene. Making a second scene each night would slowly use up memory.
- **Chance and time are handed in**, as before. A slow frame must not change what happens.
- **No new files are left out of coverage**, so every decision above is in a tested file. No new add-ons are needed.

### Earlier tests that will change

This design changes what these tests describe, so updating them is not weakening them:

| Test | Why |
|---|---|
| The room's list of stains, and the scrubbing route in the walk-and-mop test | 25 stains |
| In `test/raccoon-visits.test.js`: "his first visit is 20 seconds after it", "he waits for the first clean" and "he keeps trying until something fits". Also any helper in other tests that waits out the 20 seconds | The planned first prank |
| In `test/session.test.js`: the text before the night starts | The title and "Click to start your shift" |
| In `test/mess-picture.test.js`: the dot numbers for prints, popcorn and drinks | Two more kinds must fit |
| "He is lighter when a click would shoo him" | The label replaces it |
| The list of tuning numbers | New numbers |
| In `test/floor.test.js`: the two square counts in "stains need three passes and the rest one", now 8,200 and 800 **(owner, while planning)** | 25 stains |
| In `test/raccoon-visits.test.js`: the chance number in "one very long step is the same as many short ones" **(owner, while planning)** | It was picked because he never comes within a metre of the player that night. The planned first prank changes that night |

One more was allowed while executing: the first lap in the walk-and-mop test gets a stop at (1, 1.2) **(owner)**. Five
ordinary squares beside two new stains are no longer small enough to clear themselves on that lap.

Every other test must pass unchanged. If one does not, stop and ask.

## Approaches considered

**Where the story lives.** The owner chose the first.

1. **One Night part that holds the moments in order. Chosen.** The whole story can be read in one file, and a test can play it
   without a browser. The raccoon and floor need a few new instructions they can be given.
2. **Each part watches for its own cue.** The quickest start, but the story would be scattered over five files, and hints would have to
   guess where you are in the night.
3. **A general story player that reads a script.** Good for a game with many nights, but version one has one.

**Other choices the owner made:**

| Decision | Rejected | Why |
|---|---|---|
| 25 stains | A shorter night, or two wipes for all grime | The owner wants a longer night. Two wipes would lose the clean streak from the first wipe. |
| He trots first, with sitting as the backup | Sitting first | Ruining your streak is the better joke. |
| The arrow helps with the last 3% | Only after 20 seconds stuck | Hunting for one dark stain is dull, just before the best moment. |
| Slush on a fifth of the floor | A tenth, or two fifths | A tenth is hardly a disaster. Two fifths could feel like a punishment. |
| The switch on the wall by the door (changed in phase 6) | On the machines, right below him | It is where a real switch would be. You have your back to his eyes, so the arrow helps you turn round. |
| A shift report | A plain ending | One last laugh, and something to tell a friend. |

## How we check it

Everything in the "No" rows is built test first. These matter most:

- **Each moment** ends only on its own cue, and never goes back. Raccoon Messes left on the floor do not delay the crash or the lights.
- **Lessons:** order, skipping, the one that times out, and none on a second night.
- **The first prank:** he waits while the streak is behind you, stares until seen, leaves and tries again after 15 seconds unseen, and sits at 90 seconds with the mop
  off. A shoo ends it for good.
- **Hints:** 19.9 seconds shows nothing and 20 does. Each row of the progress table. Shooing does not reset it.
- **The arrow:** each row of both tables, turning past a full circle, and keeping its target.
- **The crash:** it waits for him to leave from every step of every prank and silly place. Each caption direction.
- **Slush:** exactly 1,800 squares in the real room, none under machines, no square twice, and the same result with large and small time steps.
- **The end of the Slush:** he leaves only when the rest is gone. A click near him starts the mop after one try. Standing on his spot never traps you.
- **The switch:** too early, in time, out of reach and looking away. A click on it never touches the mop.
- **The dark:** looking at him, never looking, and looking late.
- **The report:** every row, including a mess lost under the Slush.
- **The big one:** a test plays a whole night in the real room using only player wishes, from the first click to the ending, then plays again. Repeat it
  with many different chance numbers, and with a tidy player, one who ignores him and one who stops for a while. Every night must end, and the first prank
  must be in view within two minutes.

**By hand in a browser:** every piece of text, the Slush spreading, his blue, the dark, both blinks, playing again three times, and the phone message using the
browser's phone view. Repeat the phase 2 speed check with `?speed` during the crash, with the same limits. The builder does a trial run first and reports how
long the scripted night took.

## Order of work

This is the rough order for the plan to refine. Tasks in one wave change different files, so they can be done together.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | Tuning numbers and places, with the tests they affect; the words | Nothing |
| 2 | Slush, blue prints and counts in the Floor; lessons; captions; sight; the extra thing that blocks walking | Wave 1 |
| 3 | The raccoon's first prank and story instructions; pointing; mess dots | Wave 2 |
| 4 | The Night; his look; the session's ending | Wave 3 |
| 5 | The frame order; what each piece of text says | Wave 4 |
| 6 | Drawing: Slush, blue, lights and switch; the page's text and phone message | Wave 5 |
| 7 | Joining it in the game loop, starting again, docs | Wave 6 |
| 8 | The whole-night tests; fixes from the builder's trial run | Wave 7 |

After wave 8, stop and give the owner step-by-step instructions for the "Owner only" checks. Fix what they find, one change at a time.

**Docs to update in wave 7:** `docs/architecture.md`, if the parts differ from its map, and a note in the phase 1 and 3 specs beside the
stains, the first visit and the lighter fur, saying that phase 4 changed them.

## Done when

The phase is finished when a whole night plays from title to ending, in the tests and in a browser, and the owner is happy with it.

- [ ] `npm test` passes every test with 100% coverage, and `npm run lint` finds no problems.
- [ ] `npm run build` works, and the packed game opens in a browser.
- [ ] A test plays a whole night from start to finish, and then another.
- [ ] Tests show the first prank in view before two minutes, and a hint after 20 seconds without progress.
- [ ] The builder has played a night in a browser from title to ending, then started another, and reported its speed numbers.

**Owner only.** Report these as "not checked yet" until the owner has done them:

- [ ] You can finish a night from title to ending, then play again.
- [ ] A steady night takes about four minutes. Write down how long it took.
- [ ] The first prank is funny, and you saw it happen.
- [ ] The crash comes as a surprise, and you could always tell what to do next.
- [ ] You saw his eyes last, and it was funny, not scary.
- [ ] The normal speed check still passes on the owner's laptop.
- [ ] It works in Chrome and Safari.
- [ ] After the merge and push, the public link plays a full night.

**Worth doing, but not needed to finish:** let one new person play, without helping them.

**Not checked in this phase:** Edge and Firefox, which wait for phase 7, and a laptop about five years old, which waits for phase 6.
