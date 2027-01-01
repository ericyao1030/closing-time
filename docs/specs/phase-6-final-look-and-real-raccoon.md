# Phase 6 spec: final look and real raccoon

**Status:** approved by the owner.

This is the design for phase 6 of `docs/roadmap.md`. It swaps the rough boxes for a finished
arcade, and gives the raccoon a real body, real movements and an innocent face.

**Why this matters:** the game plays well but looks like a test. The raccoon is the star, and today
he is two boxes. A stranger should love him on sight and get each joke at a glance.

What the game must do is in `docs/requirements.md`, how its parts connect is in
`docs/architecture.md`, and which raccoon we use is in `docs/raccoon-model.md`. Earlier designs are
in `docs/specs/`.

Decisions marked **(owner)** were chosen or accepted by the owner in the design conversation, nearly
all from mockups. Those marked **(ours)** were filled in while writing and can be changed more
freely. Distances are in metres, as (x, y) on the floor plan and then height.

## What this phase delivers

- A finished room: walls, ceiling, neon sign, lighting, and machines with names.
- The ready-made raccoon, with joints and movements added in code.
- How he moves in each prank, and his blue fur.
- The dark ending, with eyes that react.
- On-screen text in the style of an old computer game.
- Credits for the models, and a proper wait while they load.

**The rules do not change.** Nothing in `src/rules/` changes. Neither does where you can walk, how
the mop works, any timing of his pranks, or any spoken line.

**Left for later:** trying the game with new players, and Edge and Firefox (phase 7).

**This phase would fail if** the room became scary, if a prettier floor made it harder to tell clean
from dirty, if you could not see his warning stare, or if it no longer ran smoothly.

## The pictures to match

These are pictures of the mockups the owner chose from. The mockups themselves were thrown away, and none of their code
may be reused.

| Picture | Shows | Ignore |
|---|---|---|
| [room-from-the-door](phase-6-pictures/room-from-the-door.jpg) | Light, floor, machines and sign from where you start | The mop is missing |
| [machines-up-close](phase-6-pictures/machines-up-close.jpg) | Cabinets, Grabby, clock, walls | The green note, which should be yellow |
| [neon-and-back-wall](phase-6-pictures/neon-and-back-wall.jpg) | Neon light on the wall and ceiling | The sloping tops, which we flatten |
| [pranks](phase-6-pictures/pranks.jpg) | The middle column, "Acts innocent" | The other two columns, and the plain floor |
| [blue-on-the-cabinet](phase-6-pictures/blue-on-the-cabinet.jpg) | Blue fur | The plain cabinet, from an older mockup, and the switch below him, which is now by the door |
| [dark-glancing-down](phase-6-pictures/dark-glancing-down.jpg), [dark-half-closed](phase-6-pictures/dark-half-closed.jpg) | The dark ending | |
| [words](phase-6-pictures/words.jpg) | Every text screen | The older cabinets, and the plain eyes at the ending |

## The room

### Light

**A warm lamp and pink neon together. (owner)** The lamp in the middle is still the main light. The
neon sign adds pink at the back, and the screens add a little colour near each row.

These numbers come from the mockup the owner chose. They are a starting point to match by eye.

| Light | Colour | Strength |
|---|---|---|
| Lamp | `#ffe2bd`, as now | 22, down from 25 |
| Light from everywhere | `#ffe9d2`, as now | 0.28, down from 0.3 |
| Neon sign, at (6.0, 0.7), 2.6 | `#ff4a90` | 11, reaching 7 metres |
| Each 3-metre row of screens, 1.3 up and 0.45 in front | `#48b8d0` facing the front wall, `#c060c0` facing the back | 1.1, reaching 3.2 metres |

- **The floor needs the same colours added separately,** because it works out its own light
  (`src/browser/floor-surface.js`). In the mockup, pink was 0.22 near the sign and the screen glow
  0.10 beside the machines.
- **The lamp stays steady. (ours)** Phase 2 left a flicker for this phase to decide. It would distract
  from mopping and lean towards scary.
- **Nothing important may be lost in the colour.** Clean floor, grime, stubborn stains, paw prints,
  drink, popcorn, Slush and blue prints must all be easy to tell apart everywhere, even under the neon.
  If one is not, turn down the neon on the floor before changing the mess.

### Walls, ceiling and sign

All of these were in the mockups the owner chose from. **(ours)**

- **Walls:** stained plaster, darker below 1 metre, with a thin brown rail between.
- **Ceiling:** square tiles, and one damp patch.
- **Sign:** ARCADE in pink neon on the back wall, 3.3 wide, centred at (6.0, 0), 2.62. The second A is dead.
- **Door:** stays where it is, finished to match.

### Floor

**Plain vinyl tiles, as now. (owner)** The grime, the wet shine and the dark edge of a streak do not
change. Only the light on the floor does.

### Machines

**Ready-made cabinets, each game in its own colour with a silly name. (owner)** We recommended
building them in code. The owner preferred ready-made ones, and this set turned out to suit the room.

| | |
|---|---|
| Set | "Arcade Machine Pack" by BenjaTheMaker |
| Page | `https://opengameart.org/content/arcade-machine-pack` |
| File | `https://opengameart.org/sites/default/files/ArcadeAssets.zip`, 4.9 MB. We use only a small part |
| Licence | CC0, which means no conditions, checked on that page. The maker says credit would be nice, so we give it |
| Shapes we use | `ArcadeStandardFBX.fbx` (102 triangles) and `WideStandardFBX.fbx` (126 triangles) |
| Sticks and buttons | `ControlStickfbx.fbx` and `ControlButtonFbx.fbx`, or simple shapes in code |

**The six games (owner):** Star Mop, Turbo Eel, Lunar Dad, Ham Quest, Void Golf and Crab Law. Each has one
main colour and one lettering colour. Do not use the names that came with the set. These are the mockup's colours:

| Game | Main | Lettering |
|---|---|---|
| Star Mop | `#8a2c55` | `#ffd23a` |
| Turbo Eel | `#17706c` | `#c6ff5a` |
| Lunar Dad | `#a86c1c` | `#fff0c8` |
| Ham Quest | `#94305f` | `#ffc0a0` |
| Void Golf | `#26407e` | `#9ce0ff` |
| Crab Law | `#9c3222` | `#ffe08a` |

- **Two machines side by side are never the same game. (ours)**
- **A few are dead,** with a dark screen and an unlit name: about one in seven. **(ours)**
- **Screens hardly move. (ours)** Each shows its game's name and INSERT COIN. On one or two, INSERT COIN
  blinks slowly. Nothing else moves, so that he is what catches your eye.

**How they are placed.** Every cabinet stays inside the block the rules already use. Aisle machines
stand back to back, each 0.5 deep. Those on the back wall are 0.8 deep.

| Block | Side | Cabinets, left to right |
|---|---|---|
| Back wall, x 1 to 7 | Front | Six standard, 1.0 wide |
| Back left aisle, x 2 to 5 | Both | Three standard, 1.0 wide |
| Back right aisle, x 7 to 10 | Towards the back wall | Two wide, 1.5 wide |
| Back right aisle | Towards the front wall | Three standard, 1.0 wide |
| Front left aisle, x 2 to 5 | Both | Three standard, 1.0 wide |
| Front right aisle, x 7 to 10 | Towards the back wall | Three standard, 1.0 wide |
| Front right aisle | Towards the front wall | One wide (x 7 to 8.5), then Grabby (x 8.5 to 10) |

- **The two wide ones matter.** The "eats coins" sticker is at x = 8.0. With 1-metre cabinets it would
  sit on the gap between two.
- **Shorten them from the back,** where nobody sees, and keep the front in proportion. Squashing the whole
  cabinet looks wrong.
- **Make the tops flat at 1.9.** The set's tops slope down towards the back. The raccoon sits on top at
  1.9, so he would float.
- **Keep the dark strip along the bottom,** 0.12 high, where the raccoon squeezes in and out.

**Built in code, because the set has neither (ours):**

- **Grabby,** the claw machine, now full size, with the same tiny janitor and mop inside among the toys.
- **The slush machine,** a counter with a blue tank and a red tank, and SLUSH on the front. Its left side is
  solid, because a sticky note is on it.

### Radio and things to notice

They keep their places and their meaning. Only how they are drawn changes.

- **Everything must touch what it is fixed to.** The new screens sit further back than the old flat fronts, so
  move the drawing to the surface. Do not change the positions in `src/content/room.js`, which the rules use. Only the light switch moves, as below.
- **The high scores are now that machine's own screen,** still ten rows of RAC and readable from 2 metres.
- **Sticky notes must look yellow.** In the mockup, light from the screens turned them green.
- **The two notes on cabinets are drawn 0.08 lower** than their height in `src/content/room.js`, flat on the glass. At 1.5 high, a note would poke into the
  sign above the screen. Only the drawing moves. **(ours)**
- **The radio stands on a small shelf. (ours)** The cabinet's side is only about 0.1 wide at that height and the radio is 0.36, so without one it seems to float.
- **The radio** stays on the end of its row, and must still be easy to find.
- **The light switch moves to the wall by the door, as a detailed model. (owner)** It was on the end of a row, right below
  where he sits. The owner saw the finished room and wanted it where a real switch would be. The cost is that his eyes
  are behind you when the lights go out. You turn round to find him, and after 3 seconds the arrow helps.
- **What the switch looks like:** an old metal box with a worn cream plate, a brown lever tilted up for on, two screws,
  ON and OFF, and a pipe clamped to the wall up to the ceiling. Hands have left the plate and the wall grubby. The
  plate is 0.115 wide and 0.18 high. The lever never moves, because the room is black the moment you use it. **(ours)**

## The raccoon

### His body

He is the model in `docs/raccoon-model.md` **(owner)**. It is one solid piece, so the code gives him a
skeleton: joints inside him, with each point of his skin following the nearest ones.

- **Size:** 0.145 metres for each unit in the file, about 0.48 tall on four legs. **(ours)**
- **Shrink the picture painted on him** from about 1.9 MB to under 200 KB, for example to 512 dots across.
- **These joints worked in the mockup.** Places are in the file's own units, where he faces plus z:

| Joint | Hangs from | Place (x, y, z) |
|---|---|---|
| Hips | nothing | 0, 1.9, -1 |
| Chest | Hips | 0, 2, 0.3 |
| Head | Chest | 0, 2.5, 1.15 |
| Front legs, upper | Chest | ±0.5, 1.5, 0.75 |
| Front legs, lower | Upper | ±0.5, 0.6, 0.72 |
| Back legs, upper | Hips | ±0.5, 1.5, -1 |
| Back legs, lower | Upper | ±0.5, 0.55, -1.15 |
| Tail, three parts | Hips, then each other | (0, 2.2, -1.75), (0, 1.5, -2.05), (0, 0.9, -2.25) |

**One more joint, the neck,** hangs from the chest at the same place as the head, and the head hangs from it. **(ours)** It cancels the lean of the hips and chest,
so the head only has to turn and nod, and can point at you however his body leans. No skin follows it.
The head's 5 and 56 degrees in the table below are therefore not used.

**Starting angles, from the mockup.** In degrees, about the side-to-side line unless it says otherwise. They are a guide to match by eye.

| Joint | Trotting | Sitting | Flat |
|---|---|---|---|
| Hips | 0, bobbing 0.12 units | -50, and moved to (0, 0.95, -0.6) | 0 |
| Chest | 0 | -8 | 0 |
| Head | 5 | 56 | 0 |
| Front legs, upper | Swing 26 each way | 56 | -35 |
| Front legs, lower | Up to 30 as the leg swings forward | 2 | 0 |
| Back legs, upper | Swing 26, opposite the front leg on that side | -28, and 12 outwards | 35 |
| Back legs, lower | Up to 30 as the leg swings forward | 76 | 0 |
| Tail | 35, 12, 0, swaying | 95, 5, 0, curling sideways by 50, 28 and 28 | 70, 0, 0 |

To push, one front leg goes from its sitting angle to about 75 degrees further forward. The mockup's paw did not quite reach the cup, so
yours needs to go further. Its flat pose was 0.17 tall, which is too high.

**His eyes are bright and slightly too big. (owner)** His own are too small and dark to show a stare. Add two
glowing cream balls, `#fff1c4`, about 4 cm across, with dark pupils that can move. They start at (±0.27, 2.63,
2.02) in the file's units.

- **They are always fully bright,** so his stare shows in a dark corner.
- **When he sits, they must be within 5 cm of 0.45 above his seat.** The rules use that height to know whether you
  can see them in the dark.
- **On top of a machine, he sits up taller when you are close below. (ours)** Bending his head down to you drops his eyes, so he stretches upwards to keep them
  at 0.45: up to 40% taller if you were straight below him, and hardly at all from across the room.

### How he behaves

**He stares first, then acts innocent. (owner)** The full 2-second stare is your warning, and it does not change.
Then he looks away while he does it, as if it has nothing to do with him.

| What he is doing | Body | Where he looks |
|---|---|---|
| Going somewhere | Trots, legs in step with the distance covered | Ahead |
| Carrying a cup | Trots with the rim in his teeth | Ahead |
| Warning stare | Sits upright, still | **At you, all the time** |
| Crossing your streak | Trots with his nose up | Away from you, all the way across |
| Pushing a drink | Sits facing the cup. One paw pushes | Up at the ceiling |
| Pushing popcorn | The same | Off to the side, away from you |
| Leaving after a prank | Trots with his nose up for the first metre | Ahead, then as usual |
| Sitting on your patch | Sits, tail curled round | Round the room, but his eyes keep sliding back to you |
| Shooed | Runs low and flat | Ahead |
| Looking back | Stops. His body turns only as far as it must for his head to reach you | Over his shoulder, at you |
| Squeezing in or out | Flattened to at most 0.12 high | Ahead |
| Hopping up or down | Stretched out, front paws first | Where he will land |
| Somewhere silly | Sits | At you. In a corner, at the wall |
| In the Slush | Sits | At you, whatever you do |
| On the cabinet | Sits, head tilted down to you | At you, for the rest of the night |

**On top of a machine as a joke, he is drawn 0.3 further back,** in the middle of the top. **(owner)** The rules sit him 0.2 from the front edge, but the
cabinets' flat tops only start 0.35 back, so he would float in front of the name sign. No rule or test changes. Rejected: stretching every sign forward, or adding a
ledge along every row.

**His popcorn is carried further ahead than his drink,** 0.445 in front of his middle instead of 0.3, so that the bucket's rim meets his teeth. **(ours)** The bucket
is so wide that, held where the drink is, it sat under his chin, and no nod of his head could bring the rim to his mouth.

**Hopping, he goes nearly straight up or down,** 84 or 75 degrees nose first in the middle of the hop, and on the way down he first leaps over the edge, about half a metre higher. **(ours)** His path in the
rules cuts through the machine's edge, so some of him always passes through it. Going down the front, that is now 15% of him on average and 34% at most, just after take-off, instead of 28% and 41%. Going up, it is
21% on average and 47% at most, instead of 32% and 51%. Down the end of a row it hardly helps: 29% and 49%, instead of 31% and 41%. We rejected keeping him further out, which clears the machine but brings him
through your face if you stand close. Not coming at your face matters more.

**The push is only half a second,** and we do not make it longer, because that would change a rule. So the joke is
spread over the moments around it: **(ours)**

1. In the last 0.6 seconds of the stare, one paw creeps to the cup. His eyes stay on you.
2. As the push starts, his head snaps away, in about 0.15 seconds.
3. The paw follows the cup until it is over.
4. He trots off with his nose in the air.

**While the cup is standing,** his body faces the cup and his head turns to you. If you are too far round for his head
to reach, his body turns as well. Seeing the stare matters more than facing the cup. **(ours)**

**If you walk round behind him during the stare,** he cannot watch you and reach the cup. The stare wins. He skips the creeping paw, then swings
back and reaches the cup in the first 0.2 seconds of the push. **(ours)**

**Squeezing under a machine:** none of him may show once he is hidden. He is about 0.73 long, longer than the old boxes, and the rules slide his middle only
0.3 inside. So he pulls in his tail and shortens as he flattens, until he reaches at most 0.3 in any direction from his middle. The slide itself does not change. **(ours)**

**On your patch (ours):** he looks at something in the room for 2 seconds, then his eyes slide to you for 1.3 seconds
while his head hardly moves. This repeats until he goes. He starts with his eyes on you, so you know he means it.

- **His head turns at most 80 degrees** to either side. **(ours)**
- **One movement flows into the next** in about 0.15 seconds, so nothing jumps. **(ours)** Turning his eyes to you for a warning
  stare must not take longer than that.
- **He never blinks before the lights go out,** as phase 4 decided.
- **He looks sturdy and sure of himself.** He is never hurt, frightened or limp.

### His blue fur

In the Slush and for the rest of the night, his fur is bright blue. His mask and the rings on his tail must still show, so
that he is plainly the same raccoon. **(ours)** The mockup tinted his own colours with `#3f86ff` and added a faint glow of `#0a2a80`.

The game keeps that tint, but its glow is `#2a60ff`, shone through the picture painted on him. **(ours)** The mockup's flat glow lit dark and pale fur alike, and washed out
his mask and rings.

## The dark ending

**Black except for his eyes, and his eyes react. (owner)**

1. You click the switch. Everything goes black at once, as now.
2. He stares at you, and blinks slowly twice, with the phase 4 timing.
3. The report fades in. He glances down at it.
4. He looks back up at you, then half closes his eyes, unimpressed.
5. He stays like that, still blinking every 4 seconds.

| At the ending, in seconds after the report starts to show (ours) | |
|---|---|
| He glances down | 0.3 to 2.3 |
| His eyes start to half close | 3.0 |
| They are 55% open | 3.7 onwards |

- **The pupils show in the dark.** Without them he cannot glance at anything.
- **His eyes are bigger in the dark,** about 6.5 cm across. In the mockup, his normal eyes looked like two specks.
- **In the dark, his eyes also sit a little further forward and apart. (ours)** Each moves 2.9 cm forward, 1.5 cm up and 1.5 cm outwards. Where they are in the
  light, his muzzle and brow cut off their lower inner corners, which made them an angry shape. Black on black, nobody can see that they have left his face.
- **His head tilts down to you.** He sits above you, and without this his own face hides half of each eye.
- **When his eyes narrow, the lids come mostly from above,** which looks unimpressed. **(ours)** The upper lid does two thirds and the lower lid one third, which
  matches [dark-half-closed](phase-6-pictures/dark-half-closed.jpg). With the upper lid alone, it cut off the top of his pupil, and each eye looked like a "u".
- **Everything else is truly black:** screens, neon, tanks, radio, machine names and floor. Each still hides what is behind it, so his eyes never show
  through a wall or the back of his head.
- **The rules decide when he blinks,** as now. The glance and the half-closed eyes are only drawn, and change nothing about when the night ends.

## The words on screen

**Green capitals in boxes, like an old computer game. (owner)**

| | |
|---|---|
| Letters | Fixed-width. Use what the computer has: `ui-monospace, Menlo, Consolas, monospace`. Nothing is downloaded |
| Colour | `#7dffa0` on black |
| Boxes | The label, the lesson or hint, and the caption each get a black box with a 2-dot green border |
| Radio captions | Amber, `#ffcf5a`, with an amber border. They still start with "Radio: " |
| Title | Large and heavy, with a darker green shadow, `#0a5a2a` |
| Arrow | Green, with its dark edge |
| Report | Green on black, with no box |

- **The janitor's words are green and the radio's are amber,** as in the mockup the owner chose. When the janitor answers the host, that
  caption is green. **(ours)**
- **The page makes the letters capitals.** The words in `src/content/` stay as they are.
- **The longest caption, 70 letters after "Radio: ", must fit on one line** in a window 1,000 dots wide. Letters of 1rem do.
- **The pause screen must fit without scrolling** in a window 1,280 by 700, with every credit showing. Make the credits smaller or use two columns if needed.
- **The error message keeps its plain style,** because it must work when everything else has failed.

### Credits

The pause screen gains "Models" below "Music". The raccoon's credit is required by his licence.

```text
   Models
   "Raccoon" by Poly by Google (poly.pizza), changed for this game
      Licensed under Creative Commons: By Attribution 3.0
      https://creativecommons.org/licenses/by/3.0/
   "Arcade Machine Pack" by BenjaTheMaker (opengameart.org), changed for this game
```

As with the songs, the credits come from the same list as the files, so a model cannot be added without one.

## Opening the game

- **The title shows straight away,** with "Opening up..." below it. It changes to "Click to start your shift" when everything is ready. **(ours)**
- **Clicking early does nothing.**
- **If a model does not load,** the page says "Something broke. Reload the page to try again." with the name of the file. There is no stand-in raccoon,
  because it would hide the problem.
- **Phones, and browsers that cannot play,** get their message before any model is fetched.
- **Everything needed before the first click must be under 1.5 MB** as sent, not counting songs. That is about a second at 10 megabits a second.

## If it runs slowly

**Lose sharpness first, and keep the lights and details. (owner)** We recommended the opposite order. This order keeps the phase 2 order and adds the new
things after it. Go down the list and stop as soon as the speed check passes:

1. Make the reflection rougher: smaller, with fewer blur samples.
2. Draw the whole picture with fewer dots.
3. Swap the light cast by the screens for painted glow.
4. Leave small details, such as buttons and sticks, out of the reflection.
5. **Stop and ask the owner.**

- **Never cut without asking:** how the mop feels, his movements and eyes, and the real reflections.
- **A cut applies to everyone.** The game does not change quality by itself, which would be more to build and test. **(owner accepted)**
- **First check that the rules are not to blame,** as phase 2 says.
- **The limits are the phase 2 ones:** with `?speed`, at least 95% of frames within 20 milliseconds, at most 1% over 34, and the rules never over 4.

## How it fits the code

These names are our suggestion. The plan may adjust them.

| File | Holds | Needs a browser |
|---|---|---|
| `src/content/machines.js` (new) | The six games with their colours, and which cabinet stands where | No |
| `src/content/models.js` (new) | The model files and their credits | No |
| `src/content/raccoon-poses.js` (new) | His joints, and the angles for each pose | No |
| `src/content/words.js`, `tuning.js` | "Opening up..." and "Models"; the new numbers | No |
| `src/game/raccoon-look.js` | As now, plus which movement he is in, how far through it, and where he looks | No |
| `src/game/raccoon-skin.js` (new) | Which joints each point of his skin follows | No |
| `src/game/raccoon-moves.js` (new) | Turns a look and the time passed into joint angles, smoothly. Counts his steps | No |
| `src/game/screen-words.js` | As now, plus who is speaking, and the model credits | No |
| `src/browser/models.js` (new) | Loads the model files | **Yes** |
| `src/browser/machines.js` (new) | Draws the cabinets, Grabby and the slush machine | **Yes** |
| `src/browser/raccoon-shape.js` | Sets the joints it is given, and draws his eyes and cups | Yes |
| `src/browser/picture.js`, `floor-surface.js`, `room-details.js` | Lights, walls, sign; the floor's light; the things to notice | Yes |
| `src/browser/screen-text.js`, `index.html`, `src/main.js` | Text style, caption colour, credits; loading before starting | Yes |
| `public/models/` (new) | The finished model files | - |

- **Two more files are left out of coverage:** `src/browser/models.js`, because it needs to fetch and unpack 3D files, and `src/browser/machines.js`, because it
  needs 3D. Add both to `npm test` and to the table in `CLAUDE.md`. They make no decisions.
- **Decisions about him belong in `src/game/`.** The drawing only sets joints. So where he looks at any moment can be tested without a browser.
- **`raccoonLook` still changes nothing.** Only `raccoon-moves.js` remembers anything between pictures: his last angles and how far he has walked. Clear both
  when he is hidden, and on a new night.
- **`raccoon-moves.js` is handed the seconds passed.** Resizing the window draws again with none, so he must not move.
- **Load first, then start:** `src/main.js` checks the browser, loads the models, then calls `startGame`. The page's own script already reports a failed load.
- **Use addresses such as `models/raccoon.glb`,** without a leading slash, as the songs do, so they work on the public link.
- **Lights out must reach everything new.** Anything that glows by itself still shows with every lamp off. The current code hides such parts. A cabinet must
  stay in place and turn black.
- **Cabinets of the same shape share one shape in memory,** and each game has one picture. The floor's reflection draws the room again, so everything costs twice.
- **The mop stays out of the reflection,** as now.
- **The 3D objects are kept from night to night,** as now.
- **No new add-ons are needed.** Three.js already includes the loader for `.glb` files, `GLTFLoader`.

### Preparing the model files

This is done once, and the finished files are committed. The tools are not part of the project.

- **Cabinets:** turn the two shapes from `.fbx` into `.glb`. Three.js can read one (`FBXLoader`) and write the other (`GLTFExporter`) in a throwaway page.
  In these files, up is minus z. Trim and flatten them at the same time, giving three files: standard 0.8 deep, standard 0.5 deep and wide 0.5 deep.
- **Cabinet pictures:** the set's pictures are flat colours with the name on top. Recolour them and paint our names over theirs. This may be done in the game as it
  starts, as the mockup did, so that a name stays a one-line change.
- **Raccoon:** keep the shape and shrink the picture.
- **Write what was done in this spec,** as phase 5 did for the songs.

#### What was done to the files: raccoon

`public/models/raccoon.glb` is the download in `docs/raccoon-model.md` with only its picture changed. Its page still said Creative Commons Attribution when we
downloaded it.

- **Picture:** shrunk from 2,048 dots across to 512 and saved as a JPEG at quality 85, 46 KB instead of 1.8 MB. His mask, face stripes and tail rings stay clear.
  Some faint pale lines no longer show.
- **File:** 128 KB instead of 1.9 MB.
- **Shape:** unchanged, 1,172 triangles, with no joints or movements inside. The game adds those as it runs, and draws the eyes.

#### What was done to the files: cabinets

The three cabinets are the set's own shapes, made to fit the blocks. The set's page still said CC0 when we downloaded them. A throwaway script did this with Three.js 0.188.

| File in `public/models/` | Made from | Wide, deep, high, in metres | Size |
|---|---|---|---|
| `cabinet-standard-deep.glb` | `ArcadeStandardFBX.fbx` | 1.0, 0.8, 1.9 | 11 KB |
| `cabinet-standard.glb` | `ArcadeStandardFBX.fbx` | 1.0, 0.5, 1.9 | 11 KB |
| `cabinet-wide.glb` | `WideStandardFBX.fbx` | 1.5, 0.5, 1.9 | 13 KB |

- **Sized** to 1.9 high, with the depth in proportion. The wide one came 0.0008 of its own units shorter than the other, so each is measured by its own height.
- **Shortened from the back.** Only the points at the very back moved, so the front keeps its shape.
- **Top made level.** The back edge of the top moved up to 1.9. The seam below it, on the sides, moved up as much.
- **Wide shelf made level.** Its middle bulged 0.08 forward and would have poked out of the block.
- **Placed** with the middle of the front edge, on the floor, at zero, facing plus z.
- **Tidied.** A few triangles with no area were left out: 100 triangles remain in a standard one and 122 in the wide one. Every face is flat, with one direction.
- **No picture inside.** Where each face sits on the picture is unchanged, and is still measured from the bottom, as in the set. `.glb` files normally measure from the top, so the game's painted
  pictures must keep Three.js's usual upside-down turn (`flipY` left on).

### Earlier tests that will change

This design changes what these tests describe, so updating them is not weakening them:

| Test | Why |
|---|---|
| `test/raccoon-look.test.js` | Where he looks is now separate from the way his body faces. "He stares at you" must live on, asked of where he looks, except for its pushing and sitting cases: the owner chose that he looks away as he pushes, and only keeps glancing at you as he sits. Every test of where he is and where the cups are must live on too |
| `test/raccoon-story.test.js`, `test/first-prank.test.js`, only where they read his heading | The same |
| `test/screen-words.test.js` | Who is speaking, and the model credits |
| `test/words.test.js`, `test/tuning.test.js` | New words and numbers |

Every other test must pass unchanged. If one does not, stop and ask.

## Approaches considered

**How it is built. (owner)**

1. **Raccoon moved by our code, with ready-made machines. Chosen.** His paw and the cup can move exactly together, and he can look at you wherever you stand. The machines
   have a real cabinet's shape for no licence trouble.
2. **Everything in code.** We recommended this before finding the cabinets, because it needs no files or credits. The owner preferred ready-made machines.
3. **Animating him first in a 3D drawing program.** The smoothest movement, but it means a new program to learn, and code would still be needed for his gaze and for matching the
   game's timing.

**Other choices the owner made:**

| Decision | Rejected | Why |
|---|---|---|
| Lamp and neon together | Mostly the lamp, or mostly neon | Compared in the real room |
| Each game its own colour | All cabinets dark, or worn and taped up | Compared in the real room |
| Classic cabinets | "Mini Arcade" by Kenney, `https://kenney.nl/assets/mini-arcade`, CC0 | Looks like toys, with no place for a name |
| | "Lowpoly Arcades", `https://opengameart.org/content/lowpoly-arcades`, CC0 | Ruled out by us. Only four designs, and they loaded jumbled |
| Plain vinyl | Two more decorated floors | Compared in the real room |
| Old computer text | Quiet neon, or the manager's sticky notes | Compared on five screens. Capitals are a little slower to read, which we accept |
| He acts innocent | Stares you out, or a bouncy cartoon | Compared moving |
| He stares first | Innocent all through his sit | Keeps the warning and "stares at you" in the requirements |
| Eyes that react in the dark | Two plain dots, or glowing animal eyes | The last joke is his, and it is the least scary |

## How we check it

Everything in the "No" rows is built test first. These matter most:

- **The stare:** in every warning stare and every look back, wherever you stand and wherever the cup is, he looks straight at you, from within 0.15 seconds of its start until its end.
- **Innocence:** he looks away from you throughout a crossing and a push. On your patch, his eyes come back to you again and again.
- **The rules are untouched:** the same recorded nights give the same events at the same times as before.
- **Smooth movement:** no joint jumps between two pictures, in whole nights with small and large time steps. His steps depend on distance, not time.
- **The push:** the paw is on the cup before it starts to tip. Only when you have walked round behind him may it arrive up to 0.2 seconds late.
- **Low enough and short enough:** flattened, no point of him is above 0.12. At the end of the squeeze, none is outside the machine.
- **Eye height:** sitting, his eyes are within 5 cm of 0.45.
- **His skin:** every point follows one to four joints, and its shares add up to one.
- **The ending:** the glance, the half-closed eyes and the blinks at their times.
- **The machines:** each row is filled exactly, every cabinet is inside its block, no two neighbours match, and each thing to notice lands on one cabinet and at least 0.1 from its edge.
- **Credits:** every model file has one, and the raccoon's has his licence and address.
- **Captions:** each is marked as the janitor's or the radio's, including answers inside a host's bit.

**By hand in a browser:**

- Every row of the table in "How he behaves", from in front and from the side, with a picture of each for the owner.
- Each mess, clean floor and grime in five places: the middle, each back corner, under the neon and by the front wall.
- Each thing to notice, the radio and the switch: touching their surface and easy to see.
- The raccoon on top of a cabinet, not floating or sunk in.
- **The dark:** a picture of the screen in which every dot is black except his eyes, from three places.
- Every text screen at 1,280 by 700 and in a large window, and the longest caption at 1,000 wide.
- A missing model file, a slow connection of 10 megabits a second, and two nights in a row.
- The packed game from `npm run build`, not only the one from `npm run dev`.
- The speed check with `?speed` and `?speed=hard`: mopping towards the neon with him in view, and during the crash.

## Order of work

This is the rough order for the plan to refine. Tasks in one wave change different files, so they can be done together.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | Cabinet files; raccoon file; list of machines; list of models and new words; poses and new numbers | Nothing |
| 2 | Raccoon's look; his skin; who is speaking and the credits; loading the models; the room's walls, sign and lights | Wave 1 |
| 3 | His moves; drawing the machines; the floor's light; the text style | Wave 2 |
| 4 | Drawing the raccoon; the things to notice on their new surfaces | Wave 3 |
| 5 | Joining it all: loading, time for his moves, lights out; docs | Wave 4 |
| 6 | Whole-night tests; matching the mockups by eye; the speed check, and any cuts from the list | Wave 5 |

`src/browser/picture.js` holds the old machines as well as the room. The wave 2 task that changes it also removes them, so the wave 3 task needs only its new file.

After wave 6, stop and give the owner step-by-step instructions for the "Owner only" checks.

**Docs to update in wave 5:** `docs/architecture.md`; `CLAUDE.md`'s table of left-out files; `docs/requirements.md`, where "The look" is no longer undecided; and `docs/raccoon-model.md`,
with the size of the finished file.

## Done when

The phase is finished when the owner is happy with the look, he is funny and never scary, and it still runs smoothly.

- [x] `npm test` passes every test with 100% coverage, and `npm run lint` finds no problems.
- [x] `npm run build` works, and the packed game opens in a browser with its models.
- [x] No file in `src/rules/` has changed.
- [x] Tests show that he looks at you for every whole warning stare.
- [x] In the dark, only his eyes can be seen.
- [x] Every thing to notice, the radio and the switch still work and touch their surface.
- [x] The pause screen credits both models.
- [x] Everything needed before the first click is under 1.5 MB, not counting songs.
- [x] The builder has played two full nights and reported the speed numbers.

**Owner only.** Report these as "not checked yet" until the owner has done them. The speed check was tried once and has not passed: see "Milestone results" in the plan.

- [x] You are happy with the look of the room, the machines and the words.
- [x] The raccoon is funny and lovable, and nothing is scary.
- [x] You can tell each prank, the stare and the blue ending at a glance.
- [x] Mopping still feels as good as before, and clean floor is easy to tell from dirty.
- [x] The words are easy to read in time, even in capitals.
- [ ] The normal speed check still passes on your own laptop, in Chrome and Safari.
- [ ] After the merge and push, it opens in under ten seconds from the public link.
- [ ] After the merge and push, the speed check passes on a real laptop about five years old. If not, the cuts in "If it runs slowly" are a small follow-up.

**Not checked in this phase:** Edge and Firefox, and people who have never seen the game. Both wait for phase 7.
