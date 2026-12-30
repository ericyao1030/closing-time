# Phase 3 spec: the raccoon

This is the design for phase 3 of `docs/roadmap.md`. It adds a raccoon who spoils your
clean floor, gets shooed and soon comes back. He is still a plain shape, so we judge how
he behaves and not how he looks.

**Why this matters:** he is the star. If he is only irritating, no story or
finished model will save him, so we find out here.

What the game must do is in `docs/requirements.md`, how its parts connect is in
`docs/architecture.md`, and the words for each mess are in `GLOSSARY.md`. The room, mop
and floor squares are in the phase 1 and 2 specs in `docs/specs/`.

Decisions marked **(owner)** were chosen by the owner. Those marked **(ours)** were
suggested in this design and can be changed more freely. All distances are in metres and
are measured from middle to middle, unless it says otherwise.

## What this phase delivers

- A raccoon who comes out, does one of three pranks, and leaves.
- Shooing, which can stop a prank in time.
- A grudge: he learns which pranks you shoo him out of, and does those more.
- Raccoon Messes you can mop up, with a limit of five.
- Turning up in silly places when you are not looking.
- A list of tricks that is easy to add to.

**Left for later:** the planned first prank, click labels, teaching you to shoo, captions,
the crash, Slush, Blue Paw Prints, hints and the arrow (phase 4), every sound and spoken line
(phase 5), and his real model and movements (phase 6). Do not add empty places for them.

**This phase would fail if** he felt unfair, if his messes could delay the end of the
mopping, if he looked frightened or hurt, or if he was only irritating.

## A visit from start to finish

He is either **hidden** or on a visit. While hidden, he is nowhere in the room.

| Step | What happens | How long |
|---|---|---|
| 1. Hidden | Under the machines **(owner)** | 8 to 15 seconds, by chance **(ours)** |
| 2. Choosing | Picks a prank and a place, or a silly place | At once |
| 3. Coming out | Squeezes out from under a machine and trots to the place | Usually under 4 seconds |
| 4. The prank | See below | Up to about 10 seconds |
| 5. Leaving | Goes to a machine, stops, looks back at you and squeezes under | 2 to 5 seconds |

- **He is up to something again within 30 seconds of being shooed.** This is in the
  requirements. With these numbers the longest gap is about 28 seconds, checked against
  the real room. It assumes he finds something to do, which step 2 makes nearly certain.
- **His first visit** is 20 seconds after the mop first cleans something, and it is a
  prank, not a silly place. **(ours)** Phase 4 replaced this with the planned first prank
  (`docs/specs/phase-4-a-full-night.md`, "The first prank").

## His three pranks

He gives himself away before he makes a mess, so that you have a chance to stop him.
**(owner)** The giveaway is a **2 second** stop, staring at you. **(ours)**

### Trot across a clean streak

1. He goes to one end of a straight line, 2 to 4 metres long, over mostly clean floor.
2. He stops and stares.
3. He trots along the line at 1.5 metres a second, leaving paw prints behind him.

If you shoo him on the way, the prints stop there.

### Spill a drink or popcorn

1. He carries in his own drink or popcorn **(owner)**, half the time each. **(ours)**
2. He puts it down on clean floor and stares at you.
3. He pushes it over slowly, in half a second, and it spills.

If you shoo him before it tips, he takes it with him and there is no mess. Once it has
spilled, the empty cup or tub lies there until that mess is gone.

### Sit on the patch you are mopping

1. He trots towards where your mop is. He keeps following it until he is within 1.5
   metres of it, then heads for the spot where it was at that moment. That way a
   swinging mop cannot keep him running round for ever.
2. He sits and stares at you. There is no warning stop, because there is no mess.
3. After 10 seconds he gets bored and leaves. **(owner)**

If he has not got there 8 seconds after coming out, he sits where he is.

**He blocks the floor under him. (owner)** Nothing within 0.3 metres of him can be mopped
while he sits. If the mop is still there when he goes, it cleans that floor straight away.
He always leaves by himself, so he can never hold up the last Old Grime for long. Tiny
missed bits may still clear themselves under him.

## How he chooses

### Silly place or prank

After the first visit, about one visit in five is a silly place **(owner)**, and never two in
a row. **(ours)** So after each prank there is a 1 in 4 chance that the next visit is a silly place.
That works out at one in five overall.

### Which prank

He follows these rules, in order:

1. **Only pranks that fit.** A prank fits when there is a good place for it now. See the next
   section.
2. **Never the same prank twice running,** unless it is the only one that fits.
3. **The grudge. (owner)** Each time you shoo him out of a prank, he becomes more likely to
   pick it again. Each prank starts with one share of the chance and gains one for each
   time you shoo him out of it, up to four shares. **(ours)**

For example, you have shooed him off your mop three times and never bothered about the
other two. His last prank was a spill, so that is out. Sitting has four shares and trotting has
one, so he sits four times out of five.

- Shooing him at any time after he comes out counts against the prank he was planning.
- The grudge never fades during a night, and a new night starts without one.
- Shooing him out of a silly place does not count.

If no prank fits, he tries a silly place, even if his last visit was one too. **(owner)** It is still
never the same place twice running. Without this backup, a trial found that he could vanish for 55 seconds
after being shooed. If that does not fit either, he waits a second and chooses again. On his first visit he skips the silly places, and keeps trying each second until a
prank fits.

### Where

**He usually does it where you can see him. (owner)** "In view" means within 35 degrees to
either side of where you face, 2 to 6 metres away, with no machine in between.

To find a place, he tries 40 spots picked by chance in that area. He keeps those that suit
the prank, and takes **the one whose middle was cleaned most recently**. **(ours)** If none
suit, the prank does not fit.

| Prank | A spot suits when |
|---|---|
| Trot | A line through it, in a direction picked by chance, is 2 to 4 metres long and at least three quarters clean. The whole line must be open floor he can walk along. |
| Spill | Every floor square within 0.3 metres is clean and free of Raccoon Mess. He also needs room to stand 0.4 metres behind it, as you see it, so he faces you over the cup. |
| Sit | No search is needed. The place is the mop's spot. The mop must be on, and at least 0.8 metres from you. |

If you turn away after he has chosen, he carries on. So a few pranks happen unseen.

### At the limit

**There can be five Raccoon Messes on the floor. (owner)** One trail counts as one mess,
and so does one spill. While five are on the floor:

- The two pranks that make a mess do not fit.
- Sitting fits even when the mop is off. It still needs the mop's spot to be 0.8 metres
  from you.
- Silly places still happen, because they make no mess.

As soon as one mess is gone, everything is back to normal.

## Silly places

You look back and he is somewhere he has no business being, staring. All four were accepted
by the owner:

| Place | Where exactly **(ours)** |
|---|---|
| On top of a machine | The middle of the edge nearest you, 0.2 metres in |
| In a corner, facing the wall | 0.5 metres from both walls. The only time he does not stare at you |
| At the shut door | 0.4 metres in front of its middle |
| Right behind you | 1.2 metres behind you, on open floor with no machine in between |

- **He never appears where you could see it.** The place must be more than 75 degrees from the
  middle of your view, counting looking up and down as well as sideways. A floor place also counts
  as unseen if a machine hides it. The corner of a very wide screen is about 60 degrees from the
  middle, so 75 leaves room for his size.
- He picks by chance from the places that fit, and never the same one twice running. For the
  machines and corners, he first picks by chance which one.
- **He stays until you have had him in view for 3 seconds**, which need not be all at once. Here
  "in view" has no distance limit. Then he leaves as usual.
- **From the top of a machine he first hops down**, whether he was shooed or not. He lands beside the edge he sat
  at, which takes half a second.
- If you have not found him after 15 seconds, he leaves anyway.
- He never moves towards you, so it stays funny and not scary.

## Shooing

**You can shoo him when all of these are true:**

- he is out from under the machines
- he is within **2.5 metres** **(owner)**
- he is within 25 degrees to either side of where you face **(ours)**
- no machine is in between, not counting one he is sitting on

Looking up or down makes no difference, so you need not aim carefully.

- **A click then shoos him and does not touch the mop.** Otherwise a click switches the mop
  as before. The game judges this on the picture you were looking at when you clicked, before
  anything moves in the new frame.
- **His shape turns lighter while a click would shoo him. (owner)** It is a stand-in for the
  "Shoo" label that comes in phase 4. Phase 4 replaced the lighter shade with the click
  label "Click to shoo him".
- **The space bar never shoos him.**
- **Walking right into him shoos him too**, at 0.5 metres. **(owner accepted)** It saves
  walking through him, and helps players who have not found the click. It does not apply when
  he is on top of a machine.
- **Once he is already leaving,** a click on him still does not touch the mop. If he was strolling
  off, he starts to run. It adds nothing to the grudge. Without this, a second click in
  excitement would switch your mop.

**When shooed**, he drops what he is doing and runs at 3.5 metres a second. You walk at 2.0, so you
can never catch him.

**He looks back before he goes under. (owner accepted)** He looks for 1 second after the first
shoo of the night, and half a second longer each time after that, up to 3 seconds. If he leaves by
himself, he looks back for 1 second. He is never hurt or frightened: he leaves like someone
who has been asked to move, not like someone running for his life.

## Getting around

### Machine gaps

He goes in and out at the middle of any machine's side that has open floor next to it. There are 22
of these gaps. **(ours)** Squeezing in or out takes half a second.

- **Coming out:** he picks by chance from the gaps that are at least 1.5 metres from you, no more
  than 6 metres' walk from the place, and whose route stays 1 metre clear of you. If there are none, he
  takes the shortest route from any gap at least 1.5 metres from you.
- **Leaving:** he takes the gap with the shortest walk, leaving out those within 60 degrees of
  the direction towards you. If that walk is over 4 metres, or nothing is left, he takes the
  nearest gap of all, even if it is past you. This happens if you trap him in a corner.

### Routes

If the way is clear, he goes straight there. Otherwise he takes the shortest route around the
machines' corners. **(owner)**

- For blocking, he is a square 0.4 metres across that never turns, like your own body in phase 1. So
  he passes each corner 0.2 metres out.
- The corners come from the room layout. The way between each pair is worked out once, at the start.
- A check of the real room found that every spot can be reached from every gap. The longest route is
  14.7 metres.
- He does not go round you. If he runs into you while leaving, he passes through.

## Raccoon Messes

The Floor gains a second record for each square: which Raccoon Mess is on it, if any. Old Grime keeps
its own record, so **a Raccoon Mess never counts as Old Grime** and can never delay the crash.

| | Paw prints | Spill |
|---|---|---|
| Shape | One print every 0.3 metres, by turns 0.1 metres left and right of his path | A circle 0.6 metres across |
| Squares | A block of 2 by 2 for each print | About 30 |

- **Mess lands only on clean floor** with no other mess on it. So prints skip grimy squares.
- **One pass of the mop cleans it. (ours)** The mop cleans Old Grime and Raccoon Mess alike, and no
  square ever has both.
- **Small leftovers clear themselves.** When you mop part of a mess and 12 squares or fewer of it are left,
  the rest goes too. Count the whole mess, not each print. A mess that starts smaller than that, because
  you shooed him early, stays until the mop touches it.
- **The Floor remembers the order in which squares were last cleaned**, so he can find the freshest. Removing
  a Raccoon Mess counts as cleaning.
- A trail counts towards the limit from its first print, and until its last square is gone.
- Existing ways to ask about Old Grime and missed patches do not change.

## How he looks

Only enough to read what he is doing. **(ours)**

- A plain grey-brown body about 0.5 metres long and 0.35 tall, with a smaller block for a head. He has two pale
  eyes, because without them nobody can tell that he is staring.
- **Going:** he is long and low, and bobs a little. **Sitting or staring:** he is upright, with his head
  turned to you. **Squeezing under:** he flattens and slides in.
- **A dark strip** along the bottom of each machine shows the gap. It is only drawn. The floor to mop does not
  change.
- **A drink** is a small upright cup and **popcorn** is a wider tub, in different colours. They tip over
  as he pushes, then lie on their side.
- **Prints** are rows of muddy smudges, and spills are flat coloured patches. Both must be easy to tell from Old
  Grime and from clean floor, even in dark corners. They are drawn from the Floor's squares, so what you see
  is always what the game counts.
- He appears in the wet floor's reflections like everything else.

Proper paw shapes, fur and animation wait for phase 6.

## How a trick gets added

**Each trick is a short recipe: one entry in a list. (owner)** The entry is plain data, for example:

```js
{
  name: 'spill',
  makesMess: true,
  place: 'clean spot',
  steps: ['carry something in', 'put it down', 'stare', 'push it over'],
}
```

- **`place`** names a way of finding a good spot. If it finds none, the trick does not fit. The
  three ways to begin with are the three rows of the table under "Where".
- **`steps`** are done in order. Each names one small thing he can do. The plan settles the exact
  names, and how a step carries a number such as its length.
- **Everything else works by itself for every trick:** coming out, shooing, the grudge, the limit, not repeating,
  looking back and leaving.

So a new trick that mixes existing steps and places is one new entry and its test. A trick that needs
a new movement, such as climbing, also needs that one new step. Silly places are a similar list.

A test proves this: it hands the rules a made-up fourth trick, built from existing steps, and
checks that he does it, can be shooed out of it and holds a grudge about it. So the list is
handed in to the rules, like the room.

## Tuning numbers

All of these go in `src/content/tuning.js`. The existing test that lists every number needs the new
ones added. That is not weakening it.

| Number | Value | Chosen by |
|---|---|---|
| Most Raccoon Messes at once | 5 | owner |
| Shoo distance | 2.5 metres | owner |
| Shoo angle, each side | 25 degrees | ours |
| Walking into him | 0.5 metres | ours |
| Time hidden | 8 to 15 seconds | ours |
| First visit | 20 seconds after the first clean (phase 4 replaced it with the planned first prank) | ours |
| Giveaway stare | 2 seconds | ours |
| Pushing something over | 0.5 seconds | ours |
| Longest sit | 10 seconds | owner |
| Longest he follows the mop before sitting | 8 seconds | ours |
| Looking back | 1 second, plus 0.5 for each earlier shoo, up to 3 | owner accepted |
| Squeezing in or out, or hopping down | 0.5 seconds | ours |
| Trot, coming, or leaving by himself | 2.5 metres a second | ours |
| Trot across a streak | 1.5 metres a second | ours |
| Run, when shooed | 3.5 metres a second | ours |
| Chance of a silly place, after a prank | 1 in 4, so 1 visit in 5 overall | owner |
| Silly place: seen for, or gives up after | 3 seconds, 15 seconds | ours |
| Most a grudge can add | 4 shares in all | ours |
| Spots tried when looking for a place | 40 | ours |
| In view: angle each side, nearest, furthest | 35 degrees, 2 and 6 metres | ours |
| Out of view | More than 75 degrees | ours |
| Trail length | 2 to 4 metres | ours |
| Body width, for blocking | 0.4 metres | ours |

## How it fits the code

These names are our suggestion. The plan may adjust them.

| File | Holds | Needs a browser |
|---|---|---|
| `src/content/tricks.js` (new) | The three pranks and four silly places | No |
| `src/content/tuning.js` | The new numbers | No |
| `src/rules/boxes.js` (new) | The sums about lines and machine boxes, moved out of `player.js` so both can use them | No |
| `src/rules/routes.js` (new) | Machine gaps, and the shortest route round corners | No |
| `src/rules/sight.js` (new) | In view, out of view, and within reach of a shoo | No |
| `src/rules/raccoon.js` (new) | His visits, choices, steps, grudge and shooing. Split out the choosing if it gets long | No |
| `src/rules/floor.js` | Raccoon Mess, blocked floor and the order of cleaning | No |
| `src/game/frame.js` | Runs the parts in order | No |
| `src/game/floor-picture.js` | A second set of dots, for Raccoon Mess | No |
| `src/browser/floor-surface.js` | Draws the mess dots | Yes |
| `src/browser/raccoon-shape.js` (new) | His shape, and the cups and tubs | Yes |
| `src/browser/picture.js` | The dark strips | Yes |
| `src/main.js` | Hands in chance, and joins the new parts | Yes |

**Each frame while playing:**

1. Decide whether a click now would shoo him. If there was a click and it would, he takes it, and the
   Player is told there was no click.
2. Move the Player, and mop along the path as today. If he is sitting, the Floor is told which circle he blocks.
3. Move the Raccoon. He reads the Player and the Floor but changes neither.
4. He announces each new print or spill, and the Floor adds it.
5. Draw.

- **Chance is handed in** as a function that returns a number from 0 up to 1. The game gives it
  the browser's own. Tests give it a repeatable one.
- **Time is handed in** as seconds, as now. Pausing already stops the rules, so he freezes
  too.
- **A slow frame must not change what he does.** If one step ends partway through a frame, the
  time left goes to the next one, and prints are placed by distance walked, not by frame.
- **Coverage stays at 100%.** `src/browser/raccoon-shape.js` is the only new file left out, because it
  needs 3D. Name it in the test command in `package.json`, and in the table in `CLAUDE.md`. Any
  decision, such as which pose he is in, belongs in the rules.

No new add-ons are needed.

## Approaches considered

**Getting around machines.** The owner chose the first.

1. **Corner to corner. Chosen.** Paths look natural and come from the room layout by themselves.
2. **Square by square**, like solving a maze. It always works, but he moves in stiff zigzags unless more
   code smooths them, and there are thousands of squares to check.
3. **Points marked by hand.** Simple, but he would always use the same few lines, and the points must
   be redone whenever the room changes.

**Adding a trick.** The owner chose the first.

1. **A recipe of shared steps. Chosen.** Shooing, the grudge and the limit are written once.
2. **Each trick as its own small program.** It allows anything, but each one must handle
   shooing and the limit itself, and it is easy to forget one.

**Other choices:**

| Decision | Rejected | Why |
|---|---|---|
| Pranks usually in view | Behind your back, or an even mix | You would miss the joke and only find more work. |
| Shooing can stop a mess | Never, or only sometimes | Shooing would feel pointless or unfair. |
| Shoo from 2.5 metres | 1.5 and 4 | 1.5 gets tiring. 4 stops most pranks without moving. |
| Sitting blocks, then he gets bored | Blocks until shooed, or never blocks | The first could leave a new player stuck. The second is hardly a prank. |
| Limit of 5 | 3 and 8 | 3 soon leaves him one prank. 8 feels hopeless. |
| A grudge | Picking evenly from what fits, or pure chance | The owner wanted him to hold one. |
| He learns what annoys you | A fixed order of most annoying pranks | Each player gets a slightly different raccoon, and new tricks need no place in an order. |
| He brings his own drinks | Drinks already standing around, or both | They would run out and often be out of sight. |
| He hides under machines | Running out of sight, or staying to be found | He can always leave, even while watched, and it is less work. |

## How we check it

Everything in the "No" rows of the file table is built test first. These matter most:

- **Choosing:** each prank fits only when it should, no repeats, the shares in the example above,
  the cap of four, and the freshest spot wins.
- **Same every time:** the same chance numbers and wishes give exactly the same night. Large
  and small time steps give the same choices.
- **Shooing:** at 2.4 metres and not at 2.6, too far to the side, behind a machine, during each step
  of each prank, and while leaving. The mop is untouched when a click shoos him, and switches otherwise.
- **Stopping a mess:** a shoo during the stare leaves nothing. One halfway along a trail keeps only
  the prints so far.
- **Sitting:** floor under him stays dirty, is cleaned when he goes, and he leaves after 10
  seconds. So a player who ignores him can still clean the last Old Grime.
- **Messes:** each rule in that section. Old Grime left is the same before and after a prank.
- **The limit:** a sixth mess never appears. At five he only sits or visits silly places, and he
  goes back to normal after one is mopped.
- **Routes:** he never overlaps a machine or wall, except in a gap or on top of a machine. Every
  open spot can be reached from every gap.
- **Silly places:** he never appears in view, for many directions, including looking steeply down.
- **The big one:** many different ten-minute nights are played, each with its own chance numbers, using
  only player wishes. In every one the limit holds. After every shoo he is staring, sitting or in a silly place within
  30 seconds, while there is clean floor in view or the mop is on. Across them, all three pranks and all four silly
  places happen.
- **Mopping still works:** the whole-arcade tests from phases 1 and 2 pass unchanged.

**By hand in a browser:** his shape, the lighter shade, the cups, prints and spills in light and dark places, and
squeezing under machines. Repeat the phase 2 speed check with `?speed` while he is about, with the same
limits. The builder does a trial run first.

## Is he funny?

Only the owner can judge this. Play from a fresh page for ten minutes with the trackpad. The room may be clean
before that, so carry on mopping up after him. Then answer:

1. Did he make you smile at least once?
2. Did you see all three pranks?
3. Could you tell what he was up to, even as a plain shape?
4. When you failed to stop him, did it feel fair?
5. Did he come back often enough to be a nuisance, but not so often that he spoiled the mopping?
6. Would you miss him if he were gone?

**It passes only if all six answers are yes. (ours)** For any no, change one thing at a time, usually a tuning
number, and play again. Also note whether you noticed his grudge. That is not part of passing, but if
nobody can notice it, we should make it plainer or remove it.

## Order of work

This is the rough order for the plan to refine. Tasks in one wave can be done at the same time, because they
change different files.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | Tuning numbers; the list of tricks and silly places; the box sums moved into their own file | Nothing |
| 2 | Routes and gaps; sight; the Floor's Raccoon Mess, blocked floor and order of cleaning | Wave 1 |
| 3 | Raccoon: visits, steps, leaving and shooing. Mess dots for the picture | Wave 2 |
| 4 | Raccoon: choosing, the grudge, the limit and silly places. His shape and the cups. Drawing mess on the floor, and the dark strips | Wave 3 |
| 5 | The frame order and the game loop; coverage settings; docs | Wave 4 |
| 6 | The many-nights test; first fixes from the builder's trial run | Wave 5 |

After wave 6, stop and give the owner step-by-step instructions for the "Owner only" checks below. Fix what
they find, one change at a time.

**Docs to update in wave 5:**

- `docs/architecture.md`: remove "Exactly how the raccoon chooses his next prank" from what is left to design.
- `GLOSSARY.md`: one trail or one spill counts as one Raccoon Mess.
- `CLAUDE.md`: the new left-out file and its reason.

## Done when

The phase is finished when he is a proven nuisance: the tests hold him to his rules, and the owner finds him funny.

- [ ] `npm test` passes every test with 100% coverage, and `npm run lint` finds no problems.
- [ ] `npm run build` works, and the packed game opens in a browser.
- [ ] Tests cover his choices and give the same result every time.
- [ ] A made-up fourth trick works by adding one entry.
- [ ] The builder's trial run is done and its speed numbers are reported.

**Owner only.** Report these as "not checked yet" until the owner has done them:

- [ ] All six "Is he funny?" answers are yes.
- [ ] When shooed he scurries off, looks back, and is up to something again within about 30 seconds.
- [ ] With five messes down, he only sits and stares until you mop one up.
- [ ] The normal speed check still passes on the owner's laptop.
- [ ] It works in Chrome and Safari.
- [ ] After the merge and push, the public link opens the game with him in it.

**Not checked in this phase:** Edge and Firefox, which wait for phase 7, and a laptop about five years
old, which waits for phase 6.

**What the owner reported:** they "more or less tested everything". He is fun, and he works in Safari. Their
normal speed check passes: 189 seconds, 100% on time, 0% hitches and longest rules 2.9 ms, with a picture of
1720 x 946 on an Apple M2 Pro. The window was not full screen, and they did not say whether they saw any stutter.

**The builder's trial**, on an Apple M2 Pro in a window that was not full height:

| Run | On time | Hitches | Longest rules | Picture |
|---|---|---|---|---|
| Normal | 100% | 0% | 1.2 ms | 2268 x 771 |
| Tougher, with the processor slowed 4 times | 100% | 0% | 5.0 ms | 4536 x 1542 |

The limits apply to the normal run only.

**Small things the final review found, and we left:**

- Two clicks within one frame cancel out, so they don't shoo him. It takes a very fast double click or a stutter.
  Clicking again works. The cause is in `src/game/wishes.js`.
- He can run into you while following the mop. That counts as a shoo, although you stood still. It happened about
  twice in ten minutes when a pretend player never moved. If he seems to leave for no reason, start here.

**Not finished yet:** the raccoon search. `docs/raccoon-model.md` did not exist when this was written. Nothing here
depends on its result, but the roadmap wants it done before this phase is built, so that a bad result is known early.
