# Phase 1 spec: setup and mopping rules

This is the design for phase 1 of `docs/roadmap.md`. It covers a page on the
real web link, and tested rules for walking around the arcade and mopping it.
There is no 3D, sound, raccoon or story yet.

**Why this comes first:** mopping fills most of the night. These rules let tests
prove that it works before anything is built on top.

What the game must do is in `docs/requirements.md`, how its parts connect is in
`docs/architecture.md`, and the words for each mess are in `GLOSSARY.md`.

Decisions marked **(owner)** were chosen by the owner. Those marked **(ours)**
were suggested in this design and can be changed more freely.

## What this phase delivers

- A public link that opens a simple page.
- The room layout, written as data that later phases share.
- Player rules: walking, turning, stopping at walls and machines, and switching
  the mop on and off.
- Floor rules: Old Grime, stubborn stains, tiny missed bits and missed patches.
- Commands to install, run, test, lint and pack the game.

**Left for later:** 3D, real keyboard and pointer input, pausing, sound, the
raccoon, every other mess, the crash, hints and the arrow. Do not add empty
places for them.

**This phase would fail if** the rules needed a browser to run, or if grime could
be left somewhere the mop cannot reach.

## The room

The room is 12 metres wide and 9 metres deep. **(size: ours)** It has aisles
between blocks of machines. **(owner)** Every gap you walk through is at least 2
metres wide, so nobody gets stuck and the raccoon can pass later. **(ours)**

Each character below is half a metre, so positions are rounded. The table has
the exact numbers.

```text
+------------------------+
|  MMMMMMMMMMMM     SSS  |   M  machines
|  MMMMMMMMMMMM     SSS  |   S  slush machine
|                    o   |   o  middle of a stubborn stain
|       o                |   ^  where you start, facing the back wall
|                        |
|                        |
|  o MMMMMM    MMMMMM    |
|    MMMMMM    MMMMMM    |
|                        |
|            o   o       |
|                        |
|                        |
|    MMMMMM    MMMMMM  o |
|    MMMMMM    MMMMMM    |
|                        |
|      o                 |
|            ^ o         |
|                        |
+----------DOOR----------+
```

All measurements are in metres. `x` runs from the left wall to the right. `y`
runs from the back wall, at the top of the sketch, to the front wall. **(ours)**

| Shape | Left | Top | Width | Depth |
|---|---|---|---|---|
| Back wall machines | 1.0 | 0.0 | 6.0 | 0.8 |
| Slush machine | 9.5 | 0.0 | 1.5 | 0.8 |
| Aisle machines, back left | 2.0 | 2.8 | 3.0 | 1.0 |
| Aisle machines, back right | 7.0 | 2.8 | 3.0 | 1.0 |
| Aisle machines, front left | 2.0 | 5.8 | 3.0 | 1.0 |
| Aisle machines, front right | 7.0 | 5.8 | 3.0 | 1.0 |

- **You start** at (6.0, 8.2), just inside the door, facing the back wall.
- **The door** stays shut and acts as wall. It is centred on the front wall, from
  x = 5.5 to 6.5. The layout records it so that phase 2 can draw it.
- **Eight stubborn stains** are in the same places every night. **(ours)** Phase 4
  raised them from 8 to 25; `src/content/room.js` lists where they all are. Each is
  a circle 0.6 metres across. Their middles are (10.2, 1.2), (3.5, 1.8),
  (1.0, 3.3), (6.0, 4.8), (8.4, 4.6), (11.0, 6.3), (3.2, 7.8) and (7.2, 8.4).

The layout is a list of named shapes with measurements. **(owner)** Machine edges
must land on whole floor squares, so that no square is half under a machine.

## Player rules

### What goes in

Each step, the rules are given the time that has passed and what the player
wants to do:

| Wish | Meaning |
|---|---|
| Forward | From 1 (forward) to -1 (backward) |
| Sideways | From 1 (right) to -1 (left) |
| Turn | How far to turn during this step. Positive is right |
| Click | Whether a click happened during this step |
| Hold mop | Whether the hold-to-mop key is down |

The rules do not know which key or pointer caused a wish. Phase 2 connects them.

### Walking

- Walking speed is the same in every direction, including diagonally. **(ours)**
  Phase 2 changed that speed from 1.5 to 2.0 metres a second.
- You cannot walk into a wall or machine. If you push against one at an angle,
  you slide along it. **(ours)**
- For blocking, your body is a square 0.5 metres across that never turns. Real
  corners would need more maths, and no player would notice. **(ours)**

### The mop

- Looking at grime never cleans it. The mop must be on. **(owner)**
- A click switches the mop on, and another switches it off. Holding the space bar
  also mops. Holding it changes nothing if a click has already started the mop,
  and letting go leaves a click-started mop on. This is already settled in the
  requirements, and the owner confirmed it.
- A click during a hold still switches the click setting.
- The mop cleans a circle 0.6 metres across. **(ours)**
- Its middle is 0.9 metres in front of you. **(ours)** Phase 2 changed this
  reach to 1.4 metres. If a wall or machine is in the way, it stops where it
  meets the edge. So it reaches every square beside a machine, but never works
  from the far side of one.
- Looking up or down does not move the mop. **(ours)**

### Fast movement

A slow computer or a quick swing must not leave gaps or let you walk through a
machine. **(ours)** Each step is split into small parts, in which you walk no
more than 5 cm and turn no more than 0.05 radians (about 3 degrees). The mop's
position in every part is passed to the Floor, in order.

When the mop swings past the corner of a machine, it can jump from the near edge
to the open floor beyond. That jump is correct, and is not filled in.

## Floor rules

### The squares

The floor is a grid of squares, each 10 cm across **(owner accepted)**: 120
across and 90 deep. Machines cover some, leaving 9,000 floor squares. The mop
covers about six side by side.

Each floor square records how many more passes it needs:

- **0:** clean
- **1:** ordinary Old Grime
- **2 or 3:** part of a stubborn stain

At the start the whole floor is grimy **(owner)**: squares inside a stain need 3
passes **(owner)** and all others need 1. A square belongs to a stain, or is
under the mop, when its middle is inside or on the edge of that circle. With the
numbers above, each stain covers 32 squares.

Nothing ever adds passes back, because Old Grime never returns.

### What counts as a pass

The mop has to leave a square and come back before it can clean it again.
**(owner)** So:

- When a mop that is on first covers a square, that square needs one pass fewer.
- Staying there does nothing more, however long you wait.
- Once the mop has moved off the square, covering it again counts as a new pass.
  Walking back over it or swinging your view both work.
- Switching the mop off and on while it stays in place does not count. **(ours)**
  Otherwise tapping would replace scrubbing.
- If the mop is off when it moves onto a square, and is then switched on, that
  counts as a first pass.

Each square is judged on its own, so scrubbing half a stain cleans only that half.
Phase 2 draws a stain lighter as it needs fewer passes.

### Tiny missed bits

After each clean, look at every separate patch of grime. A patch is a group of
dirty squares that touch along their sides. Touching only at a corner does not
join them. **(ours)**

A patch clears itself straight away when both of these are true:

- it has **12 squares or fewer** **(owner)**, about two sheets of paper
- none of its squares needs more than one more pass

The second rule means you cannot skip scrubbing a stain by mopping around it.
**(owner accepted)**

Examples:

| Patch | What happens |
|---|---|
| 12 ordinary squares | Clears itself |
| 13 ordinary squares | Stays until mopped |
| 5 squares, one of which needs 2 more passes | Stays until that one is scrubbed |
| 7 squares touching another 7 only at a corner | Two patches, and both clear |

### What comes out

The Floor can tell the rest of the game:

- how many passes any square still needs
- how many squares of Old Grime are left, where 0 means all clean
- every missed patch: how many squares it has, and one dirty square to point at,
  the one nearest the patch's middle

It must be a dirty square, because the middle of a curved patch could be clean
floor or a machine. Phase 4 decides when to show the arrow.

## Tuning numbers

These live together in one file. All of them can change after phase 2, when
someone has felt the mopping.

| Number | Starting value |
|---|---|
| Walking speed | 1.5 metres a second (a guess). Phase 2 changed it to 2.0 |
| Body width | 0.5 metres |
| Mop width | 0.6 metres |
| Mop reach | 0.9 metres. Phase 2 changed it to 1.4 |
| Floor square | 0.1 metres |
| Passes for ordinary grime | 1 |
| Passes for a stubborn stain | 3 |
| Largest patch that clears itself | 12 squares |
| Longest walk in one small part | 0.05 metres |
| Largest turn in one small part | 0.05 radians |

Positions, including the stains, belong to the room layout and not to this file.

## Files

These are our suggestion. The plan may adjust the names.

| File | Holds |
|---|---|
| `index.html` | The simple page |
| `src/content/room.js` | The room layout |
| `src/content/tuning.js` | The tuning numbers |
| `src/rules/player.js` | Walking, turning, blocking and the mop's position |
| `src/rules/floor.js` | Squares, passes, tiny bits and patches |
| `test/` | The tests |
| `.github/workflows/deploy.yml` | Instructions for GitHub to check and publish |

The Player works out where the mop is and whether it is on. The Floor receives
both, and changes only its own squares. The Floor is told the mop's position even
when the mop is off, because it needs that to judge passes.

## Tools

We install only two tools in this phase, and players download neither.

| Need | Choice | Why | Rejected |
|---|---|---|---|
| Run and pack the game | **Vite** | Already approved in the architecture. | |
| Tests and coverage | **Node's built-in test tool** | It does all we need with nothing to install. | A separate coverage tool. |
| Lint, meaning automatic checks for common code mistakes | **ESLint** with `@eslint/js`, recommended rules only **(owner)** | It saves writing our own checker, and is well known. | No lint tool, because simple slips would take longer to find. |

Three.js waits for phase 2.

- **Node version:** 26, the same on the owner's computer and on GitHub.
- **Coverage:** use Node's `--test-coverage-include-all` with
  `--test-coverage-include` set to `src/**`, and 100% for lines, branches and
  functions. This was tried on Node 26.10: it failed, as it should, when a file
  was never loaded by a test. No file in `src/` is left out in this phase.
- **Commands:** `npm install`, `npm run dev`, `npm test`, `npm run lint` and
  `npm run build`. List them in `CLAUDE.md` once they work.

## The page and the web link

The page shows "Closing Time" and "The night shift hasn't started yet."
**(wording: ours)** It needs no JavaScript yet.

- **Address:** `https://ericyao1030.github.io/closing-time/`
- **Publishing:** each push to `main` makes GitHub install, test, lint and pack
  the game. It publishes only if everything passes, so a broken version never
  replaces a working one. It can also be started by hand. We rejected saving
  packed files in the project, because they are easy to forget to update.
- **File links:** the packed page uses relative links (Vite's `base` set to
  `./`), so it works under `/closing-time/` and could move to another host.

### What only the owner can do on GitHub

The project is already public. The other steps need the owner to be signed in to
GitHub as `ericyao1030`:

1. Open the project's **Settings**, then **Pages**. Under **Build and
   deployment**, set **Source** to **GitHub Actions**. Do this before step 2, or
   publishing will fail and have to be run again.
2. When the phase is built and its checks pass, merge it into `main` and push.
3. Open the **Actions** tab and wait for a green tick.
4. Open the address above and check that the page appears.

## Approaches considered

The main open choice was how to write down the room. The owner chose the first.

1. **A list of shapes with measurements. Chosen.** Everything has a name and an
   exact size, which the picture, raccoon and radio will need. You cannot see the
   room by reading it, so the sketch above helps.
2. **A map drawn in text.** Easy to see and change, but everything must fit its
   steps, and letters cannot say which machine is which. It would end up needing a
   list as well.

A visual room editor is far too much work for one room.

Other choices the owner made:

| Decision | Rejected | Why |
|---|---|---|
| Aisles | One central block, or an open floor | The owner chose aisles. They feel most like an arcade and give the raccoon more places to hide. |
| 10 cm squares | 25 cm and 5 cm | 25 cm looks blocky. 5 cm means four times the squares for little gain. |
| A pass means leaving and coming back | Holding the mop still for a time | Scrubbing is more fun than waiting. |
| Click on and off, or hold space | Hold only, by button or space bar | Holding a trackpad button while looking around is tiring. |
| Tiny means 12 squares or fewer | 5 and 25 | 5 sends you back for scraps. 25 makes visible dirt vanish. |
| The whole floor is grimy | Dirty patches with cleaner floor between | Every streak shows, and it is clear where you have not been. |

## How we check it

Every rule above gets a test, written first. These matter most:

- **Room:** machines sit inside the room and on whole squares. The start and all
  stain squares are on open floor.
- **Walking:** a diagonal is no faster, you slide along a machine, and one very
  long step cannot pass through a machine.
- **Mop control:** each mix of clicking and holding. Moving with the mop off
  cleans nothing.
- **Mop reach:** it stops at a machine and does not clean beyond it. A fast swing
  over open floor leaves no gaps.
- **Passes:** waiting, tapping, scrubbing, and switching on over a square.
- **Tiny bits:** every example in the table.
- **Patches:** the square to point at is always dirty.
- **The big one:** using only player wishes, a test walks around the room and mops
  until no Old Grime is left. It also returns to scrub the stains. It must not
  change squares directly.

## Order of work

This is the rough order for the plan to refine. Tasks in one wave can be done at
the same time.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | Project setup, with the tuning numbers as the first tested file | Nothing |
| 2 | Room layout; the page; the publishing instructions | Wave 1 |
| 3 | Player rules; Floor rules | The room layout and tuning numbers |
| 4 | The full walk-and-mop test; the commands in `CLAUDE.md` | Wave 3 |

The page needs a check in a browser. Player and Floor can share a wave because
the Floor's own tests supply mop positions directly.

## Done when

The phase is finished when the mopping rules are proven by tests and anyone can
open the link.

- [ ] `npm test` runs every test, all pass, and coverage is 100%.
- [ ] `npm run lint` finds no problems.
- [ ] A test walks around the room and mops the whole floor clean.
- [ ] `npm run build` works, and the packed page opens in a browser.
- [ ] `CLAUDE.md` lists the working commands.
- [ ] The web link opens and shows the page. **Owner only:** this can be checked
      only after the merge and push, so report it as "not checked yet" until then.
