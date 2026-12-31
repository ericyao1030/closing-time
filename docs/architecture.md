# Closing Time: version one architecture

This is the map of the game: its parts, what each one does, how they connect,
the order to build them and the main tools. What the game must do is in
`docs/requirements.md`. The words for each kind of mess are in `GLOSSARY.md`.

It is not a detailed design. The last section lists what is left for later.

## The main idea

The rules of the game are kept apart from what you see and hear.

**Rules** are decisions, such as how much Old Grime is left or what the raccoon
does next. They are plain JavaScript and know nothing about 3D, sound or the
browser. The picture, sound and on-screen text follow the rules and never change
them.

For example, you mop the last Old Grime. The rules announce "crash". The picture
draws blue Slush as the Floor spreads it, the sound plays the crash and the text
shows its caption. None of the three needs to know about the others.

This gives us two things:

- A whole night can be tested quickly without opening a browser.
- A new trick, line or raccoon model changes only a small part of the game.

## The map

```text
   Controls (keys, trackpad or mouse, clicks)
        |
        |  what the player wants to do
        v
   RULES                                      CONTENT
   Player | Floor | Raccoon | Night           room layout, tricks,
   Lessons | Arrow | Clicks              <--  lines, words, songs,
   Talk | Radio | Noticing | Chatter          tuning numbers
        |
        |  current state, and announcements
        v
   Picture  |  On-screen text  |  Sound plan
                                      |
                                      |  what should be heard now
                                      v
                                    Sound  <-->  Mumble
```

The **game loop** runs this from top to bottom many times a second.

## The parts

### Rules

| Part | What it does |
|---|---|
| **Player** | Tracks where you stand, what you are looking at and whether you are mopping. Stops you at walls and machines, and at the raccoon while he sits in the Slush. |
| **Floor** | Tracks every mess on the floor. Cleans where the mop passes, spreads the Slush, counts what is left, clears tiny missed bits and finds larger missed patches. |
| **Raccoon** | Chooses where he goes and which prank he does. Reacts to being shooed and keeps to the limit on Raccoon Messes. Plans his first prank so that you see it. |
| **Night** | Moves the story along: Old Grime, crash, Slush, lights out, ending. Decides when a hint is needed and what the arrow should point at. It only announces what happens next, and never changes the other parts itself. |
| **Lessons** | Teaches the controls one at a time: which lesson to show, and when you have done it. |
| **Arrow** | Works out which side the thing you need is on, or that it is already in view. |
| **Clicks** | Decides who gets a click (the raccoon, the light switch, the radio or the mop, in that order) and which label says so, together so they always agree. |
| **Talk** | Decides who speaks and when, so there are never two voices and only one caption shows. Story lines and the crash come first, and a host who is cut off says that caption again. |
| **Radio** | Keeps the station (off, or one of three), each music station's song and place in it, and what the host says next. A song that cannot load leaves its station playing static. |
| **Noticing** | Works out which of the things around the room you have stopped to look at, and takes one cracker from the dish after he has mentioned it. |
| **Chatter** | Chooses when the janitor grumbles, reacts to the raccoon or remarks on a station or a thing you noticed, and which line. Talk decides whether he gets to say it. |

**Where they live.** Most parts are in `src/rules/`, including
`src/rules/talk.js`, `radio.js`, `noticing.js` and `chatter.js`. Chatter and the
Radio share `src/rules/picking.js`, so that no line repeats until the others of
its kind have been said. The Arrow is `src/rules/pointing.js`. Clicks is
`src/game/clicks.js`, because it decides between the Raccoon, the light switch,
the radio and the mop. `src/game/shift.js` runs a whole night: it steps each part
in order and passes the Night's announcements on to the others. For example, when
the Night announces "crash", it starts the Slush spreading, brings the raccoon
out blue, shows the crash caption and gets the host ready to ask what that was.
It also passes on each frame what Chatter and the Radio offer to say, and tells
them which lines Talk started.

**How the Floor works.** The floor is a grid of small squares, like graph paper.
Each square records how much of each kind of mess is on it: Old Grime, Raccoon
Mess, Slush and Blue Paw Prints. The kinds are counted separately because only
Old Grime sets off the crash and only Slush holds up lights out. The mop cleans
every kind it touches.

### Content

Content is the material the rules use, kept in its own files so it is easy to
add to.

- **Room layout:** where the walls, machines, radio, light switch and things to
  notice are. The Player, Raccoon and Picture share it, so they always agree.
- **Machines:** which cabinet stands where and which game it is, in
  `src/content/machines.js`. The cabinets' drawing and the floor's coloured
  light both read it, so they always agree. The rules see only the room
  layout's plain blocks.
- **Models:** the ready-made 3D files and their credits, in
  `src/content/models.js`. Loading and the credits read the same list, so a
  model cannot be added without its credit.
- **Raccoon poses:** where his joints are and their angles in each pose, in
  `src/content/raccoon-poses.js`.
- **Raccoon tricks:** one entry for each trick, saying when he can do it and
  what happens.
- **Lines:** the janitor's chatter and the radio host's bits, each with when it
  can be said. The story captions, the tuning captions and the other words on
  screen are kept in `src/content/words.js`. Every caption stays up for the same
  time, which is a tuning number.
- **Songs:** each song's station, length and credit, in `src/content/songs.js`.
  The radio and the credits read the same list.
- **Tuning numbers:** mop speed, the Raccoon Mess limit, hint delay and so on,
  together in one file.

A new line is a new entry in a list. A new trick is a new entry, plus any new
movement or sound it needs.

### What you see and hear

| Part | What it does |
|---|---|
| **Picture** | Draws the room, the floor, the mop and the raccoon in 3D, including the dark ending and his eyes. `src/browser/machines.js` draws the cabinets, the claw machine and the slush machine, and `src/browser/room-details.js` adds the radio and the things to notice. |
| **Sound plan** | `src/game/sound-plan.js` works out what should be heard now: how loud, from which side, what is being said and which short sounds just happened. It needs no browser, so it can be tested. |
| **Mumble** | `src/game/mumble.js` turns a line into syllables, each with a time, length, pitch and mouth shape. |
| **Sound** | `src/browser/sound.js` plays what the sound plan and Mumble say, and decides nothing itself. The short sounds, hum and mumbles are made in code, and the songs are files. |
| **On-screen text** | Shows the title, captions, click labels, lessons, hints, arrow, pause screen and ending. What the words say during the night is decided in `src/game/screen-words.js`, so it can be tested. |

### Drawing the raccoon

A **model** is a ready-made 3D shape in a file. Ours is one solid piece, so the
code gives him a **skeleton** (joints inside him, which the shape bends around).
Every decision about how he looks is made in `src/game/`, where it can be tested
without a browser. Each picture goes through these steps:

| Step | What it decides |
|---|---|
| **His look**, `src/game/raccoon-look.js` | Where he is, which movement he is in, how far through it, where he looks, where his cups are and how far his eyelids are down. It remembers nothing. |
| **His moves**, `src/game/raccoon-moves.js` | The angle of every joint and where his pupils point, flowing from one movement to the next. It alone remembers the last picture, and is handed the seconds passed, so that with none he does not move. Each new night starts a new one. |
| **His skeleton**, `src/game/raccoon-skeleton.js` | Puts the joints at those angles. His moves use it too, to aim his head and eyes. |
| **His shape**, `src/browser/raccoon-shape.js` | Draws him, his eyes and his cups. It decides nothing about his behaviour. |

His **skin** (which joints each point of the shape follows, and how much) is
worked out once, by `src/game/raccoon-skin.js`, when his shape is first made.

### Lights out

One function, `lightRoom` in `src/browser/picture.js`, makes the room dark. It
goes through everything in the room, hides the lamps and paints every surface
black, except what is marked to stay lit: his eyes and pupils. A part added later
is therefore dark without being told. Black things still hide what is behind
them. The floor works out its own light, so it turns itself black.

### Connecting parts

- **Controls** turn keys, clicks and pointer movement into simple wishes, such
  as "walk forward" or "click". They know which keys were pressed, not what they
  mean for the story.
- **Loading** comes first. `src/main.js` checks that the browser can run the
  game, loads the models with `src/browser/models.js`, and only then starts it.
  A browser that cannot play fetches no model. A model that does not load stops
  the game with a message naming the file.
  Before the first click it also draws him and the dark once, unseen behind the
  title. A browser prepares each kind of drawing the first time it needs it,
  which would otherwise freeze the game for about a fifth of a second.
- **The game loop** passes time and wishes to the rules, then lets the picture,
  sound and text catch up. It also starts, pauses and restarts the night.
- **Sound** is set up in the first click that starts the shift, because browsers
  allow sound only after a click, and is kept for later nights. Each night gets a
  new sound plan. If the browser cannot make sound, the pause screen says so and
  the night plays silently.

## How the parts connect

- **Information flows one way.** Controls feed the rules, and the rules feed
  what you see and hear. The one thing sent back is news that a song will not
  load, which the game loop passes to the Radio.
- **There are two kinds of message.** *Current state* is what is true now, such
  as where the raccoon is. *Announcements* are things that just happened, such
  as "crash" or "raccoon shooed".
- **Rule parts can read each other, but each changes only its own facts.** The
  Raccoon announces a spill, and the Floor adds the mess.
- **Time and chance are handed in.** Rules never check a clock or pick a random
  number themselves. A test can supply both, so it gives the same result every
  time.
- **Pausing stops time.** The loop stops running the rules and silences the
  sound, so nothing can move on while paused. Each sound later carries on from
  where it was.
- **Captions set the timing, not sound.** A joke lasts as long as its caption,
  so the night works the same with sound off.
- **Errors are shown.** If something needed cannot load, such as the raccoon,
  the player sees a plain message, not a blank screen.

## Technology choices

We use as few outside tools as we can, so there is less to learn and less to
break.

| Choice | Why | What we rejected |
|---|---|---|
| **Plain JavaScript** | It is the project rule, and browsers run it directly. | Tools that export a game to the browser from another language. |
| **Three.js**, a library that draws 3D in a browser | It saves us writing 3D drawing code. It can load an animated model and redraw a changing floor. | Babylon.js, a fuller game engine. We would use little of it, and it does not solve mopping feel or the raccoon's character. |
| **WebGL**, the established way for browsers to draw 3D, through Three.js's standard WebGL drawing code | It suits older laptops, and Three.js can update just the changed parts of the floor picture this way. | WebGPU, its newer replacement. We do not need what it adds. |
| **Vite**, a tool that runs the game while we work and packs it for a website | It saves us writing our own packing and preview tools. Three.js recommends it. Players never download it. | No packing tool. That needs hand-kept links to library files. |
| **Node's built-in test tool**. Node runs JavaScript outside a browser | The rules need no browser, so this is enough and adds nothing to install. | A separate testing library. |
| **The browser's own sound and page text** | Both are built in, and page text stays sharp and easy to read. | A sound library, or text drawn in 3D. |
| **Our own wall blocking** | The room is flat and nothing falls, so simple shapes are enough. | A physics library. |
| **GitHub Pages**, free website hosting | It gives a direct link and needs no server of our own. | itch.io, which places the game inside its own page. |

Three.js, Vite and ESLint are the only add-ons. ESLint checks the code for common
mistakes while we work, and players never download it. Anything else needs the
owner's approval first.

With a free GitHub account, GitHub Pages needs the code to be public. The owner
has accepted this. The packed game is ordinary files, so it can be moved.

### The raccoon model

He is a free, ready-made model, credited on the pause screen.
`docs/raccoon-model.md` records which one and why. It came with no joints or
movements, so the code adds them. His behaviour stays in the rules, so another
model would not change them.

### Voices and songs

- **Mumbles** are made in code from short voice-like sounds. There are no actors
  or recordings.
- **Songs** are files that start loading after the first click, so they do not
  slow the start.

## Build order

We build from the bottom up: first the parts that need nothing else, then the
parts that rely on them.

| Phase | Build | Needs | Finished when |
|---|---|---|---|
| 1 | Project setup, a page on the real host, and the Floor, room layout and Player rules | Nothing | The link opens, and tests can walk about and mop a floor clean |
| 2 | Controls, game loop and a rough Picture | 1 | **You can mop a plain room, it feels good and it runs smoothly on the owner's laptop** |
| 3 | Raccoon rules, shown as a plain stand-in shape | 2 | All three pranks and shooing work |
| 4 | Night rules and on-screen text | 3 | A full night can be finished from title to ending |
| 5 | Talk, lines, radio and Sound | 4 | The jokes work with sound on and off |
| 6 | Final look and real raccoon | 5 and the raccoon search | The owner is happy with the look and it still runs smoothly |
| 7 | Testing with new players, and fixes | 6 | Every "Done when" check in the requirements passes |

`docs/roadmap.md` describes each phase in full, with a prompt to start it.

**What can happen side by side**

- The raccoon search can start straight away. It should end before phase 3, so a
  bad result is known early.
- Choosing songs and writing lines can happen at any time before phase 5.
- The phases otherwise go in order, because each uses the one before.

**Phase 2 is the most important check.** If mopping is dull or slow, we fix that
before building anything on top.

## Does it fit in a few days?

Yes, but it is tight. Most of the time goes on choosing the raccoon and songs,
tuning the mopping and watching new people play, not on writing code.

If time runs short, use the cut list in the requirements. It mostly saves lines
and polish, so it cannot rescue a late raccoon or poor mopping. That is why both
are checked early.

## Main risks

| Risk | What we do about it |
|---|---|
| Mopping does not feel good | Test it at phase 2, before the story exists. |
| No suitable raccoon model | Stop searching after half a day and build him from shapes. |
| Too slow on a five-year-old laptop | Phase 2 gives an early warning on a slowed-down modern laptop, and a real one is tried at phases 6 and 7. Simplify the look first. |
| Escape and resuming behave differently between browsers. A browser may briefly refuse to take back control of the pointer after Escape. | Check Chrome and Safari at phase 2, and Edge and Firefox at phase 7. If refused, stay paused and ask for another click. |

## How we check it

- **Rules:** automatic tests, written before the code. They include a full night
  played from start to finish.
- **Picture, sound and controls:** played by hand in Chrome, Edge, Safari and
  Firefox.
- **Fun:** watch people who have not seen the game, including someone who has
  never played a first-person game.

## Approaches considered

We compared three ways to build the game, and the owner chose the first.

1. **Three.js with separate rules. Chosen.** Easy to test and add to. We write a
   little ourselves, such as wall blocking.
2. **Babylon.js with separate rules.** Walking and wall blocking come built in,
   but there is more to learn and most of it would go unused.
3. **Three.js with each object running itself.** The raccoon, mop and radio
   would each hold their own rules, drawing and sound. It is the quickest start,
   but the objects soon tangle and the rules cannot be tested without a browser.

## Left for the detailed design

- Tuning numbers. `docs/specs/phase-1-setup-and-mopping.md` sets the size of the
  floor squares and the first mopping numbers.
