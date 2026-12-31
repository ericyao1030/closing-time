# Closing Time: version one requirements

What version one must do, and why. How it is built comes later, in a design.
The words for each kind of mess are defined in `GLOSSARY.md`.

## What it is

A small first-person browser game about one night shift in a run-down arcade.
You mop the floor while a raccoon undoes your work. He is lovably annoying, and
you can never beat him or get rid of him. The mood is a quiet, empty, slightly
strange late night: funny, never scary.

## Who it is for

Anyone who opens the link. It is a free game for public enjoyment.

- Some players will never have played a first-person game.
- Many will stay for only two minutes.

## What success looks like

- Someone opens the link, gets it without instructions, laughs at the raccoon
  and finishes a night.
- It is easy to keep adding to.

When a fancier feature and a simpler one compete, the simpler one wins.

## The night

1. The game opens on a view of the arcade with the title and "Click to start
   your shift".
2. You arrive at a dim, empty arcade with humming machines and a filthy floor.
   The radio is off. You can switch it on.
3. You mop up the Old Grime. Once mopped, it never comes back.
4. The raccoon keeps making small Raccoon Messes. You can shoo him, but he is
   soon up to something again.
5. When the last Old Grime goes, the janitor thinks he is done. Then there is a
   crash: the raccoon has got into the slush machine. Bright blue Slush spreads
   across the floor, and he sits in the middle, dyed blue and calm. The crash
   happens even if Raccoon Messes are still on the floor.
6. You mop up the Slush. When only the patch under him is left, he strolls off,
   leaving a few Blue Paw Prints, and climbs on top of a cabinet, still blue.
   You mop the last patch where he sat.
7. You switch off the lights while he watches. The radio goes off with them. His
   eyes are the last thing visible. They blink slowly, so it stays funny.
8. A short closing moment offers a way to play again. It does not promise a
   next night.

- A night takes about four minutes at a steady pace. Beginners can take longer.
- There is no timer and no way to lose.
- The first two minutes work on their own: by then a player has mopped a
  satisfying streak, heard the janitor and seen the raccoon do something funny.
- Nothing is saved. Closing the page starts the night again.
- "Clean" means nearly all of it. Tiny missed bits clear themselves, and the
  game points to any larger patch that is left.
- Only the Slush has to be gone before lights out. Raccoon Messes and Blue Paw
  Prints can be mopped, but do not have to be. The janitor may grumble about
  any that are left.
- If you try the light switch early, the lights stay on and the janitor says
  something like "Not yet. I'd still have to mop it in the dark."
- If the crash is out of view, its caption says where it was, such as "[CRASH,
  behind you]", and a small arrow stays at the screen edge until you look. The
  same arrow points to missed patches.

## The look

A dark, late-night 3D room, more realistic than cartoonish and not too shiny,
with a small, cute raccoon. The agreed design is in
`docs/specs/phase-6-final-look-and-real-raccoon.md`.

## Controls

- Walk with the arrow keys or WASD. Look around with a trackpad or mouse.
- The whole night is comfortable on a laptop trackpad. Nothing needs the button
  held down while moving.
- Click once to start mopping and again to stop.
- Up close, a click acts on what you are looking at instead: it shoos the
  raccoon, or uses the radio or light switch. A small label says what the click
  will do, such as "Turn on radio". The mop carries on as it was.
- Holding the space bar also mops. It never does anything else, and changes
  nothing if a click has already started the mop. The game teaches only the
  click.
- Players can always see whether the mop is on, and hear it while it moves.
- The game teaches one control at a time, on screen, when it is needed.
- The camera never moves fast or by itself.
- Escape pauses the night and shows the mouse sensitivity, the volume and the
  credits for songs and models. Switching to another tab pauses it too.
  Everything stops, including sound, and a click resumes.
- Players cannot get trapped. After about 20 seconds without progress towards
  the next step, a hint appears. It goes away once they make progress.

## Mopping

This fills most of the night, so it has to feel good. The mop wipes a clean, wet
streak through the grime, clearly different from the dirty floor. Stubborn
stains take a few passes.

## The raccoon

He is the star. He has three pranks:

- trots across a clean streak, leaving paw prints
- knocks over a drink or popcorn
- sits on the exact patch you are mopping and stares at you

He prefers spots you have just cleaned. When you shoo him he scurries off, looks
back, and is up to something again within about 30 seconds. He is never hurt or
frightened. When you are not looking, he can turn up somewhere silly.

- **His first prank is planned, not random.** It comes soon after the first good
  clean streak, and he waits until he is in view. If the player is slow, he
  appears anyway before two minutes are up.
- **There is a limit on how many Raccoon Messes can be on the floor at once.**
  At the limit he only sits and stares, until you mop some up.
- **His pranks stop for good at the crash.** If you shoo him while he sits in
  the Slush, he just stares and does not move.

## The janitor

You play him. He is in his early twenties, a burnt-out student type working this
shift on top of another job or classes, on energy drinks and no sleep.

- His lines are short, tired and deadpan: wordless mumbles with captions.
- He grumbles about sticky floors, being scheduled again and his manager's
  passive-aggressive sticky notes. The manager is never seen.
- He says he hates the arcade, but knows every machine and secretly likes the
  quiet.
- He calls the raccoon a pest but talks to him like a difficult coworker. His
  fondness shows, but he never admits it.
- There is no swearing.

## The radio

- Three stations. Two play music, and the third is a late-night talk show.
- The talk show's host is relentlessly cheerful, but thinks nobody is listening,
  and it slips. He rambles, reads adverts for businesses that have clearly
  closed and takes calls from no one. Sometimes a line is a little too close to
  your night.
- The host mumbles with captions, and the janitor occasionally answers back.
- The music stations play two songs each, in bossa nova, mellow lofi and old
  video game styles. All are free to use in a public game, and the artists are
  credited on the pause screen.
- You can switch it on and off at any time.
- Only one person speaks at a time. The janitor's reactions to the raccoon and
  the story win: the host breaks off and carries on afterwards. The janitor's
  optional comments wait for a gap.

## Things to notice

Walk up to a few things and look at them, and the janitor comments. There is no
button to learn, nothing interrupts mopping, and all of it is optional.

- A dish of crackers in the corner. "That's not mine."
- A few of the manager's sticky notes.
- One or two machines he knows too well.
- Three odd little details that are never explained: a claw machine, a high score
  table and a clock.

## Where it runs

- It opens straight from a link, with nothing to install and no account.
- It runs in current Chrome, Edge, Safari and Firefox on a laptop or desktop.
- It runs smoothly on an ordinary laptop about five years old. When looks and
  smoothness compete, smoothness wins.
- It loads in under ten seconds on ordinary home internet, and shows something
  straight away.
- The night still works with the sound off. Every joke has a caption.
- Phones and tablets are not supported. They get a short, friendly message
  instead. Laptops with a touchscreen work, using their trackpad or mouse.

## Easy to add to

New raccoon tricks, radio lines and janitor lines must be easy to add, because
the bigger game will mostly be made of them.

## If time runs short

Version one should take a few days. Cut in this order:

1. the odd little details
2. his comments about the machines
3. most of the sticky notes, keeping one or two
4. the raccoon turning up in silly places
5. the second song on each music station

Never cut: beginner-friendly controls taught on screen, a satisfying clean
streak, the three pranks and shooing, the full ending, and the captions. The
cracker dish stays too.

## Not in version one

More nights, progression, saving, phones, tablets, a mop bucket, a shop,
seasonal versions, new places, and leaving the raccoon a snack yourself. These
ideas are in `docs/ideas.md`, except phones and tablets.

## Still to decide, in the design

- **Where the game is hosted.**

## Done when

- Someone who has never played a first-person game finishes a night without
  help.
- Someone new laughs at the raccoon within the first two minutes.
- A full night can be finished using only a trackpad, and again with the sound
  off.
- It runs smoothly on a real laptop about five years old.
