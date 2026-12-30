# Closing Time: version one roadmap

This splits version one into seven phases, built from the bottom up. Each phase
gets its own session, and each leaves something you can check yourself.

What the game must do is in `docs/requirements.md`. How its parts fit together
is in `docs/architecture.md`. This file only covers the order of the work.

## The phases at a glance

| Phase | What you have at the end | Depends on |
|---|---|---|
| 1. Setup and mopping rules | A web link that opens, and tested rules for walking and mopping | Nothing |
| 2. Mop a plain room | A room you can walk around and mop | 1 |
| 3. The raccoon | A plain shape that behaves like him | 2 and the raccoon search |
| 4. A full night | The whole story, from title to ending | 3 |
| 5. Voices, radio and sound | The jokes, the songs and the noises | 4 |
| 6. Final look and real raccoon | The game as players will see it | 5 and the raccoon search |
| 7. New players and fixes | Proof that strangers can finish it and enjoy it | 6 |

**Raccoon search** is a separate half-day job. It can happen any time before
phase 3.

## What can happen side by side

The seven phases go in order, because each uses the one before. These jobs can
overlap with them:

| Job | Can start | Must end before |
|---|---|---|
| Raccoon search | Now | Phase 3 |
| Find a laptop about five years old to borrow | Now | The end of phase 6 |
| Collect songs you like that are free to use in a public game | Now | Phase 5 |
| Jot down ideas for janitor and radio lines | Now | Phase 5 |
| Find people who have not seen the game, including one who has never played a first-person game | Now | Phase 7 |

## How to run a phase

1. Check that the phase before it is finished and merged into `main`.
2. Open a new session and paste the prompt for the phase.
3. Answer its questions. It ends with a **spec**: a short written design for
   that phase only.
4. When you approve the spec, the session gives you a prompt for the **plan**,
   which is the list of building steps. Building comes after that.
5. When it is built, go through the "Done when" list yourself. If something
   fails, fix it before starting the next phase.

If a phase teaches us something that changes a later one, update this file.

---

## Phase 1: Setup and mopping rules

**Goal:** get the project running and put a page on the real web host. Then
write the rules for walking around the room and cleaning the floor. There is no
3D yet.

**Depends on:** nothing.

**Includes:** the room layout, stopping at walls and machines, starting and
stopping the mop, stubborn stains, clearing tiny missed bits and finding larger
missed patches. Old Grime is the only mess for now. Later phases add the others
when they need them.

**Done when:**

- The web link opens and shows a simple page.
- One command runs the tests, and they all pass.
- A test walks around the room and mops the whole floor clean.
- `CLAUDE.md` lists the commands to install, run and test the game.

**You will need to:** make the GitHub project public, switch on GitHub Pages and
push the code. The session should walk you through it.

```text
Use superpowers:brainstorming to design phase 1 of docs/roadmap.md, "Setup and
mopping rules". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md and phase 1 of the roadmap.

Today's one goal is an approved spec for this phase in docs/specs/. No plan and
no code. Don't reopen settled decisions, and leave later phases alone. I'm new
to this, so use plain language and ask me one question at a time.

Settle at least: the size of the floor squares, how a stubborn stain differs
from ordinary Old Grime, what counts as a tiny missed bit, the rough room
layout, and which steps on GitHub only I can do.
```

## Phase 2: Mop a plain room

**Goal:** walk around a rough 3D room and mop it, and find out whether that
feels good. This is the most important check in the project.

**Depends on:** phase 1.

**Includes:** the 3D room, keyboard and trackpad controls, the mop, the clean
wet streak, pausing, and a clear message if something cannot load. Before
designing it, you choose a rough look: how dark the room is, and how a clean
streak stands out from the grime. Everything else about the look waits for
phase 6.

**Done when:**

- You can mop the room using only a trackpad, and you want to keep going.
- You can always see whether you are mopping, and a clean streak is obvious.
- It passes the speed check on the owner's laptop, an Apple M2 Pro.
- Walking, looking, mopping, pausing and resuming work in Chrome and Safari.
  Edge and Firefox wait for the last check in phase 7.

**If mopping is dull or slow, stop and fix it here.** Do not start phase 3.

```text
Use superpowers:brainstorming to design phase 2 of docs/roadmap.md, "Mop a plain
room". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md, phase 2 of the roadmap, the phase 1
spec in docs/specs/ and the code so far. Check that phase 1 is merged and its
tests pass. If not, stop and tell me.

Today's one goal is an approved spec for this phase in docs/specs/. No plan and
no game code. Don't reopen settled decisions, and leave later phases alone. I'm
new to this, so use plain language and ask me one question at a time.

Start with the rough look. Help me open arcade-3d-v10.html, the newest mockup.
The mockups are in backup/closing-time-mockups, next to the main project folder.
They are throwaway, so don't reuse their code. Agree only how dark the room is
and how a clean, wet streak stands out from grime.

Then settle at least: walking and mopping speed, how wide the mop cleans, how
the trackpad controls the view, how pausing works, and how we will judge "feels
good" and "runs smoothly".
```

## Raccoon search

**Goal:** find a free, ready-made 3D raccoon, or decide to build him from simple
shapes. Spend no more than half a day.

**Depends on:** nothing. Finish it before phase 3, so that a bad result is known
early.

**Done when:** `docs/raccoon-model.md` records your choice, where it comes from,
what its licence allows, any credit we must give, and which movements it has. Or
it records that nothing suited and we will build him ourselves.

This job needs no spec or plan.

```text
Help me find a 3D raccoon model for Closing Time. This is the "Raccoon search"
in docs/roadmap.md. Work in a new worktree. First read CLAUDE.md,
docs/requirements.md and "The raccoon model" in docs/architecture.md.

Today's one goal is a decision, saved in docs/raccoon-model.md. No game code.
Look for free models whose licence allows use in a public game. Check each
licence on its original page, and tell me if you can't. Show me up to three
candidates with links, and for each say what he looks like, which movements he
has, how big the file is, what credit is needed and which one you'd pick.

I make the final choice. If nothing suits, say so plainly, and we'll build him
from simple shapes. Use plain language and ask me one question at a time.
```

## Phase 3: The raccoon

**Goal:** make him annoying in the right way. He is still a plain shape, so we
judge his behaviour and not his looks.

**Depends on:** phase 2, because he needs a floor worth ruining. The raccoon
search should also be finished.

**Includes:** his three pranks, his taste for freshly cleaned spots, shooing,
the limit on Raccoon Messes, and turning up in silly places when you are not
looking. The planned first prank belongs to the story, so it waits for phase 4.

**Done when:**

- You have seen all three pranks while playing.
- When shooed, he scurries off, looks back and is up to something again within
  about 30 seconds.
- At the limit, he only sits and stares until you mop some up.
- Tests cover his choices and give the same result every time.
- He is funny even as a plain shape. If he is only irritating, fix it here.

```text
Use superpowers:brainstorming to design phase 3 of docs/roadmap.md, "The
raccoon". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md, phase 3 of the roadmap,
docs/raccoon-model.md, the earlier specs in docs/specs/ and the code so far.
Check that phase 2 is merged, its tests pass and I was happy with how mopping
feels. If not, stop and tell me.

Today's one goal is an approved spec for this phase in docs/specs/. No plan and
no code. Don't reopen settled decisions, and leave later phases alone. I'm new
to this, so use plain language and ask me one question at a time.

Settle at least: how he chooses his next prank and where to do it, how close I
must be to shoo him, how he gets around machines, the limit on Raccoon Messes,
and how a new trick gets added later. He stays a plain shape in this phase.
```

## Phase 4: A full night

**Goal:** join everything into one story you can play from title to ending.

**Depends on:** phase 3, because the raccoon causes the crash and stars in the
ending.

**Includes:** the title, teaching the controls, the planned first prank, the
crash, the Slush, the Blue Paw Prints, lights out, the ending and playing again.
It also adds the on-screen text: click labels, hints, the arrow, story captions,
the pause screen and the message for phones and tablets.

**Done when:**

- You can finish a night from title to ending, then play again.
- A steady night takes about four minutes.
- The first prank happens in view before two minutes are up.
- If you get stuck, a hint appears after about 20 seconds.
- A test plays a whole night from start to finish.

**Worth doing:** let one new person try it now. If they get lost, it is much
cheaper to fix here than in phase 7.

```text
Use superpowers:brainstorming to design phase 4 of docs/roadmap.md, "A full
night". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md, phase 4 of the roadmap, the earlier
specs in docs/specs/ and the code so far. Check that phase 3 is merged and its
tests pass. If not, stop and tell me.

Today's one goal is an approved spec for this phase in docs/specs/. No plan and
no code. Don't reopen settled decisions, and leave later phases alone. I'm new
to this, so use plain language and ask me one question at a time.

Walk me through the night moment by moment, and settle at least: what moves each
moment on to the next, how each control is taught, what counts as progress for
hints, when the arrow shows, how the Slush spreads and what the ending shows.
Sound, the radio and most of the jokes belong to phase 5.
```

## Phase 5: Voices, radio and sound

**Goal:** give the night its humour and mood.

**Depends on:** phase 4, because lines and sounds react to moments in the story.

**Includes:** the janitor's lines, a radio with three stations, its host, the
mumbled voices, the songs and their credits, and the machine hum, mopping, crash
and quiet raccoon sounds. It adds the volume setting and the things to notice,
drawn as rough shapes for now.

**Done when:**

- Only one person speaks at a time, and the janitor's important lines win.
- Every joke has a caption, and a full night works with the sound off.
- You can see whether the mop is on, and hear it while it moves.
- The radio switches on and off at any time, and pausing silences everything.
- Every song is free to use in a public game and credited on the pause screen.
- Adding a line means adding one entry to a list.

```text
Use superpowers:brainstorming to design phase 5 of docs/roadmap.md, "Voices,
radio and sound". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md, phase 5 of the roadmap, the earlier
specs in docs/specs/ and the code so far. Check that phase 4 is merged and its
tests pass. If not, stop and tell me.

Today's one goal is an approved spec for this phase in docs/specs/. No plan and
no code. Don't reopen settled decisions, and leave later phases alone. I'm new
to this, so use plain language and ask me one question at a time.

Ask me first for any songs and lines I have collected. Then settle at least: the
style of music and which songs, checking each licence on its original page, how
the mumbles sound, who gives way when two people want to speak, how many lines
we need, the things to notice and the odd little detail. Show me sample lines so
I can judge the humour.
```

## Phase 6: Final look and real raccoon

**Goal:** make it look like a quiet, slightly strange arcade late at night, with
a raccoon people love.

**Depends on:** phase 5, so that everything needing a final look already exists.
It also needs the result of the raccoon search.

**Includes:** the finished room, lighting, floor and machines, the real raccoon
and his movements, his blue dye, the dark ending with his blinking eyes, and the
finished on-screen text. The rules of the game should not change.

**Done when:**

- You are happy with the look, and the mood is funny and never scary.
- The raccoon's pranks, stare and blue ending are easy to read at a glance.
- Mopping still feels as good as it did in phase 2.
- It runs smoothly on a real laptop about five years old. This is the first
  check on one.
- It opens in under ten seconds on ordinary home internet.

```text
Use superpowers:brainstorming to design phase 6 of docs/roadmap.md, "Final look
and real raccoon". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md, phase 6 of the roadmap,
docs/raccoon-model.md, the earlier specs in docs/specs/ and the code so far.
Check that phase 5 is merged and its tests pass. If not, stop and tell me.

Today's one goal is an approved spec for this phase in docs/specs/. No plan and
no game code. Don't reopen settled decisions, including the rough look from
phase 2, and don't change the rules of the game. I'm new to this, so use plain
language and ask me one question at a time.

Show me pictures or mockups when we choose the look. Settle at least: the
lighting, the floor and machines, the style of the on-screen text, how the
raccoon moves in each prank, how the dark ending looks, and what we simplify
first if it runs slowly.
```

## Phase 7: New players and fixes

**Goal:** find out whether strangers enjoy it, and fix what gets in their way.
This phase adds no new features.

**Depends on:** phase 6, and on people who have not seen the game.

**Includes:** watching people play without helping them, fixing the problems
that matter, and a last check in all four browsers.

**Done when:** these are the final checks from the requirements.

- Someone who has never played a first-person game finishes a night without help.
- Someone new laughs at the raccoon within the first two minutes.
- A full night is finished using only a trackpad, and again with the sound off.
- It runs smoothly on a real laptop about five years old.
- The public link works in Chrome, Edge, Safari and Firefox.

```text
Use superpowers:brainstorming to design phase 7 of docs/roadmap.md, "New players
and fixes". Work in a new worktree. First read CLAUDE.md, GLOSSARY.md,
docs/requirements.md, docs/architecture.md, phase 7 of the roadmap and the
earlier specs in docs/specs/. Check that phase 6 is merged and its tests pass.
If not, stop and tell me.

Today's one goal is an approved, short spec in docs/specs/ for how we test with
new players. No plan and no code. Don't add features. I'm new to this, so use
plain language and ask me one question at a time.

Settle at least: who will play, what I say and don't say to them, what I write
down while watching, how we decide which problems to fix, and when we stop and
call version one finished.
```
