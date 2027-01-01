# Phase 5 spec: voices, radio and sound

This is the design for phase 5 of `docs/roadmap.md`. It gives the night its humour and mood: a
janitor who grumbles, a radio with three stations, mumbled voices, sounds, and odd things to
notice around the room.

**Why this matters:** the game is silent today. A stranger should laugh early, and the arcade
should feel lonely in a cosy way, never creepy.

What the game must do is in `docs/requirements.md`, how its parts connect is in
`docs/architecture.md`, and the words for each mess are in `GLOSSARY.md`. Earlier designs are in
`docs/specs/`.

Decisions marked **(owner)** were chosen or accepted by the owner in the design conversation. Those
marked **(ours)** were filled in while writing and can be changed more freely. Distances are in
metres. Every time counts only while playing, so pausing stops it.

## What this phase delivers

- The janitor's lines, and a cheerful radio host who thinks nobody is listening.
- Mumbled voices made in code, with a caption for every line.
- A radio with three stations and four songs, credited on the pause screen.
- A machine hum, mopping, the crash, the lights going out and a few quiet raccoon sounds.
- A volume setting.
- Nine things to notice, drawn as rough shapes.

**Left for later:** the final look of the radio and the things to notice (phase 6), and recorded
voices, which the owner may want one day. Do not add empty places for them.

**This phase would fail if** the jokes needed sound, if two people talked at once, or if the talking
never stopped and wore out the quiet.

## The radio

- **It is off when the night starts. (owner)** Until you turn it on, there is only the hum.
- **It is easy to find. (owner)** It sits on the right end of the front left machines, at (5.0, 6.3) and
  1.3 metres up, with a small glowing dial. **(ours)** That is about 2 metres from where you start, and in view
  straight away. The light switch is behind you then, on the wall by the door. The radio is on the machines' side, because the raccoon sometimes
  sits on top.
- **There are three stations. (owner)** The requirements first said one. The owner changed it.

| Station | What it plays | Caption when you tune in |
|---|---|---|
| 1 | Bossa nova and mellow lofi | [Radio: slow, swaying music] |
| 2 | Chiptune, which is old video game music, and jazzy lofi | [Radio: bleepy game music] |
| 3 | A forced-upbeat late-night talk show | [Radio: a man being very cheerful] |

- **One click moves it on:** off, 1, 2, 3, off. The label says what the click does: "Turn on radio", "Next
  station" twice, then "Turn off radio". So there is no new control to teach.
- **Reach and aim are the light switch's rules:** within 2.5 metres, looking within 10 degrees, nothing in between.
  Its own machine does not hide it. If the raccoon can be shooed, he wins the click. The mop is never touched, and
  the space bar never uses the radio.
- **It works at any time until lights out,** when it goes off with everything else. It is off again when a new night
  starts.
- **Tuning in shows the caption straight away,** in place of anything the radio was saying. If the janitor is
  speaking, it is skipped. **(ours)**
- **Songs carry on from where they were** when you come back to a station. Each station plays its two songs in turn.
  **(ours)**
- **Songs drop to 40% while anyone speaks. (ours)**

### The songs

The owner's own list was mostly "free for YouTube videos", which does not cover a game. These four suit the same
styles and may be used. Each licence was checked on the song's own page or the artist's site.

| Station | Song | Licence | Where from |
|---|---|---|---|
| 1 | BossaBossa, Kevin MacLeod, 2:47 | Creative Commons By Attribution 4.0. Credit is required | `https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600055` |
| 1 | Winter Blues, HoliznaCC0, 3:43 | CC0, which means no conditions | `https://freemusicarchive.org/music/holiznacc0/winter-lofi/winter-blues` |
| 2 | Galaxy Guppy, ko0x, about 3:35 | His site, `https://100kb.de/`, says: "if you just want to put my song of mine in something, you don't have to ask" | `https://modarchive.org/index.php?request=view_by_moduleid&query=186490` |
| 2 | Chill lofi inspired, omfgdude, 2:03 | CC0 | `https://opengameart.org/content/chill-lofi-inspired` |

- **Galaxy Guppy** comes as an `.it` file, which browsers cannot play. Convert it once to MP3 with a free tool such as
  OpenMPT. The tool is not part of the project. If that fails, stop and ask the owner. Do not take the audio from YouTube.
- **Save them as MP3** at about 128 kilobits a second, in `public/songs/`. That is about 12 MB in all. Do not cut or
  change them otherwise.
- **Spares, all checked and liked by the owner:** Bossa Antigua, Lobby Time and Backbay Lounge (Kevin MacLeod, same licence
  as BossaBossa); Snow Drift and April Showers (HoliznaCC0, CC0).
- **Turned down for their licences:** 1960s Vintage Bossa Nova (a game needs a 25 euro licence), until then by
  massobeats, The Elevator Bossa Nova by Bensound, Blossom by SEBZO, and five songs from Tama's Little Music Shop.
- **They start loading after the first click,** so the page opens as fast as before.
- **If a song cannot load,** the station plays soft static, shows "[Radio: just static]" and writes the reason in the browser's
  console. The night carries on, because no song is needed to finish it. **(ours)**

### How the files were made

Galaxy Guppy was converted with VLC, a free media player already installed on the computer used, and not with the
OpenMPT and LAME tools the plan expected: those were to come from Homebrew, a Mac tool installer, which could not
install anything on that account.

- **Fetched:** the owner downloaded the `.it` file by hand. The title inside it is "Galaxy Guppy".
- **Converted:** VLC 3.0.24 played it once through into an MP3 at a constant 128 kilobits a second, two channels,
  44.1 kHz. It reads `.it` files with a library called libmodplug. Noise reduction, reverb, bass boost and surround
  were off.
- **The other three** were downloaded from the pages above and re-encoded with VLC at 128 kilobits a second too.
  They came out about 0.4 dB quieter than the downloads, a very small difference.
- **Lengths:** each finished file's length in seconds is in `src/content/songs.js`, and a test checks it against the
  file. The game ends a song by that number and never asks the sound.
- **Galaxy Guppy is noticeably quieter than the other three,** by roughly 6 to 11 dB. It was not turned up, because the
  songs are not to be changed. libmodplug may also sound a little different from OpenMPT. Listening to station 2 is
  part of the owner's check.

### Credits

The pause screen lists every song, even where credit is optional **(owner)**:

```text
   Music
   "BossaBossa" by Kevin MacLeod (incompetech.com)
      Licensed under Creative Commons: By Attribution 4.0
      https://creativecommons.org/licenses/by/4.0/
   "Winter Blues" by HoliznaCC0
   "Galaxy Guppy" by ko0x (100kb.de)
   "Chill lofi inspired" by omfgdude (opengameart.org)
```

The credits come from the same list as the songs, so a song cannot be added without one.

## Who speaks

One part, **Talk**, decides who has the turn. The caption and the mumble both follow it. The highest wins **(owner)**:

| Order | Who | What happens |
|---|---|---|
| 1 | The crash | Takes over from anyone, as now |
| 2 | The janitor's story lines, which are the phase 4 captions | Cut off the host and any comment. Wait for a raccoon line to finish. Always said, in order |
| 3 | The janitor, about the raccoon | Cut off the host and any comment. Dropped if they cannot start within 2 seconds |
| 4 | The host | Is cut off by all of the above |
| 5 | The janitor's comments: grumbles, stations and things to notice | Wait for a gap, and never cut anyone off |

- **Every caption shows for 4 seconds,** as now, whether or not there is sound.
- **A gap** is when nobody is speaking, no host bit is half finished, and nothing higher is waiting.
- **The host's bits** are one to three captions long. The next one starts 6 seconds after the last ended, and never within
  2 seconds of anyone speaking. **(ours)** So a comment always finds a gap.
- **When the host is cut off,** his caption goes at once. After 2 seconds of quiet he starts that caption again, then finishes the
  bit. **(owner)** The same goes for the janitor's answer inside a bit.
- **Radio captions begin with "Radio: ",** so you can tell who is speaking with the sound off. The game adds this, so it is not
  written in each line. Tuning captions in brackets do not get it. **(ours)**
- **Turning the radio off or changing station** ends the host's bit for good. His first bit starts 2 seconds after the tuning caption.
- **If several comments are waiting for a gap,** something noticed goes first, then the station, then a grumble. **(ours)**

For example: "Tonight's sponsor is Bev's Video Rental!" "...Bev? Are we st..." The raccoon tips a drink over. "You brought that from
home?" says the janitor. Two seconds later: "...Bev? Are we still doing this, Bev?"

### How often

- **The janitor grumbles about every 25 seconds (owner),** counted from the end of his last words of any kind. The first is 10 seconds into
  the night. **(ours)**
- **He grumbles only while there is mopping to do:** the Mopping, Slush and Last patch moments. He is quiet in Done and Crash, so nothing
  spoils the surprise. **(ours)**
- **At most one raccoon line every 10 seconds. (ours)** Shooing him three times quickly should not mean three jokes.
- **Nothing repeats** until every line of its kind has been said that night. The order is by chance, apart from the lines marked "first".

## The lines

The owner saw and liked samples of these. Every one is at most 70 letters, so it can be read in 4 seconds.

### Grumbles

| | Line |
|---|---|
| First | I asked for Tuesday off. It's Tuesday. |
| | This floor has layers. Like a cake. A bad cake. |
| | Eight a.m. class. That's in... no. Don't do the maths. |
| | Energy drink number three. I can hear colours. They're tired. |
| | What is this? No. I don't want to know. |
| | They put me on Saturday too. I found out from a sticky note. |
| | My shoes don't lift off this bit. They peel. |
| | It's nice when it's empty. ...I mean boring. It's boring. |
| | I have an essay due. On time management. |
| | Employee of the month is a photo of the old vacuum. |
| | Somebody ate nachos here. Somebody lost. |
| | Four hours' sleep. Since Sunday. |
| | I hate this place. That light just needs a tap on the left. |
| | This mop's older than me. It's had more days off. |
| | Quiet tonight. ...Don't get used to it. |

### About the raccoon

He must be in view, except when you shoo him.

| When | Lines |
|---|---|
| The first time he is in view | Oh good. My coworker's here. |
| He starts across your streak | I just did that bit. You watched me do that bit. / Wipe your feet. We've talked about this. / Right across the middle. Of course. / That was clean for nine seconds. A record. |
| His cup goes over | You brought that from home? / Look me in the eye and... okay. You did. / That's going in the report. There is no report. / Don't push it. Don't... and you pushed it. |
| He sits on your patch | You're on my bit. / I can wait. I'm paid by the hour. Barely. / Is this your break? Did they give you a break? / Fine. I'll mop around you. Everyone does. |
| You shoo him | Go on. Clock out. / Shift's over, mate. Not mine. Yours. / Don't look at me like that. / Yes, I know. See you in thirty seconds. |
| You find him somewhere silly | How did you... never mind. / That's not your station. / You're not on the rota. I checked. |

From the crash on, only the phase 4 captions are about him. Trying to shoo him in the Slush says nothing: his stare is the joke. **(ours)**

### About the radio

Said once each, after 5 seconds on that station, so that clicking through sets off nothing. **(ours)**

| Station | Line |
|---|---|
| 1 | This is lift music. We don't have a lift. |
| 2 | Great. More beeping. |
| 3 | Oh no. He's cheerful. |

### The host

He is relentlessly cheerful, and it slips. "/" starts a new caption. **J:** is the janitor answering.

| | Bit |
|---|---|
| First | Goooood evening, night owls! All... some of you! |
| | Line one is flashing! / ...No. That's the smoke alarm. |
| | Tonight's sponsor is Bev's Video Rental! / ...Bev? Are we still doing this, Bev? |
| | Caller, you're on the air! / ...Wow. Powerful silence. |
| | Big hello to whoever's mopping right now! Just a hunch! |
| | Is anybody out there? / **J:** No. |
| | It's the middle of the night and I feel GREAT! / My doctor has questions. |
| | Quick poll! Who's having a good night? / **J:** Don't. / One vote for "don't"! It's a landslide! |
| | Weather! It's dark. It's been dark since earlier. / Back to you, me! |
| | Visit Captain Ray's Roller Disco! Now with a floor! / ...I'm being told it no longer has a floor. |
| | Traffic is clear on all roads! / I can see the road from here. It's just the one. |
| | What's the wildest thing you've seen tonight? / **J:** You wouldn't believe me. |
| | Competition time! First caller wins a mug! / ...Any caller wins a mug. / It's my mug. |
| | My producer says I'm doing great! / I'm my producer. |
| | Remember to smile! People can hear it! / **J:** I'm not smiling. / That's better! |
| | Pet corner! Raccoons: are they up to something? / Experts say yes. |
| | Give yourselves a pat on the back, night owls! / **J:** My hands are full. |
| | Dale's Fax Repair! If your fax is broken, fax us! / ...I see the problem, Dale. |
| After the crash | ...Did anybody else hear that? / No? Great! On with the show! |
| When the Lights moment starts | That's all from me, night owls! Drive safe! / And mind that floor. It's wet. |

The last two are his next bit if the radio is on station 3 at that moment, and are never said otherwise. He says nothing more after the
last one.

## Things to notice

Walk up and look, and the janitor comments, once a night each. **(owner)** There is no label and no click.

- **You notice something** when you are within 2 metres, looking within 12 degrees of it, with nothing in between, for half a second.
  **(ours)** Its own machine does not hide it.
- **The comment waits for a gap.** If you have walked more than 3 metres away by then, it is dropped, and you can notice it again later.
  **(ours)**
- Nothing is noticed in Done, Crash or the dark.

| Thing | Where: (x, y), height | What he says |
|---|---|---|
| Dish of seven crackers | (0.2, 0.2), on the floor in the back left corner | That's not mine. |
| Sticky note | (3.5, 6.8), 1.5. Front of the front left machines | "Someone is feeding the raccoon. We all know who." ...We don't. |
| Sticky note | (9.5, 0.4), 1.5. Left side of the slush machine | "Keep animals AWAY from the slush :)" ...Weirdly specific. |
| Sticky note | (8.5, 3.8), 1.5. Front of the back right machines | "Mop like you mean it! :)" ...I don't. |
| Machine he knows | (2.5, 0.8), 1.4. Back wall machines | You have to lean left on this one. Not that I play it. |
| Machine he knows | (8.0, 2.8), 1.4. Back of the back right machines | This one eats coins. Kick it twice. Low, on the side. |
| Claw machine, with a tiny janitor and mop among the toys | (9.2, 6.8), 1.3. Front of the front right machines | ...Huh. |
| High scores: ten rows, all RAC | (3.5, 2.8), 1.4. Back of the back left machines | R, A, C. All ten. Somebody's good. |
| Wall clock, stopped at 2:47 | (12.0, 5.0), 2.2. Right wall | It was 2:47 when I got here. |

- **The last three are never explained. (owner)** The requirements first said one odd detail. The owner chose three. They are far
  apart, so finding one does not give away the others.
- **One cracker goes missing. (owner accepted)** It happens once a night: after his comment, as soon as the dish has been out of view for 20
  seconds. He never mentions it. **(ours)**
- **The crackers sit where the raccoon faces** when he turns up in that corner. That is on purpose.
- **They are only drawn.** None of them blocks walking or the mop, and the floor to mop does not change.
- **The notes' words are in the caption,** so nobody has to read tiny writing. The scores must be readable from 2 metres.

## The voices

**A murmur, like someone talking through a wall. (owner)** The owner heard three styles and chose this over video game blips and a comic
trombone. These numbers come from the sample the owner chose, which was thrown away.

- **Split the line into syllables:** each run of the letters a, e, i, o, u and y is one, and every phrase has at least one. A stretched word such as
  "Goooood" makes its phrase start with one four times as long.
- **Rest at punctuation:** 0.12 seconds at a comma, 0.5 at "...", and 0.28 otherwise.

| | Janitor: low, slow, flat | Host: high, quick, bouncy |
|---|---|---|
| Pitch | 98 vibrations a second | 165 |
| Syllable length | 0.19 seconds | 0.14 |
| Up and down, by chance | 5% either way | 22% |
| Falls over a phrase by | 18% | 4% |
| Last syllable of a phrase | One and a half times as long | The same |

- **The ending of a phrase:** "?" slides up by 45%, "!" jumps up 25% and then drops 15%, and "." slides down by 18%.
- **The sound of a syllable:** a buzzy sawtooth tone through two narrow filters that act as a mouth, plus a low hum, all muffled above 1,300
  vibrations a second. It fades in and out over the first and last 30%. The mouth shapes, picked by chance, are (600, 1000), (450, 1700), (350, 800),
  (550, 1500) and (400, 1100).
- **The host comes through a small radio:** nothing below 450 or above 2,600 vibrations a second, with a light crackle.
- **A mumble never outlasts its caption.** If it would be longer than 3.6 seconds, speed it up to fit. If the line is cut off, it stops at once.
- **Lines in square brackets are not spoken.**

**Recording real voices later** will need one more fact on a line, naming a sound file to play instead of the mumble. A recording has to fit its
caption's 4 seconds. Do not build any of this now.

## The sounds

All are made in code. **(ours)** Nothing is downloaded and there are no licences.

| Sound | When |
|---|---|
| **Machine hum** | Always, low and quiet, with a faint far-off bleep every 10 to 30 seconds |
| **Mopping** | Separate wet strokes while the mop is on and moving, louder as it moves faster. They start and stop with it. Held still, it is silent **(owner)** |
| **Crash** | A clatter, then a gloopy splat |
| **Radio dial** | A click and a scrap of static at each change |
| **Paws** | A soft patter while he walks or runs |
| **Cup** | A small knock as it goes over |
| **Squeak** | As he squeezes back under a machine |
| **Lights out** | A heavy clunk. Then the hum and the radio die within half a second |

- **The raccoon's three sounds are an extra the owner chose. (owner)** You can sometimes hear him ruining something behind you.
- **Direction:** the crash, the raccoon and the radio's songs and host come from the left or right, and are quieter further off. The radio
  never drops below half, so you can enjoy it anywhere. **(ours)**
- **After the clunk there is silence,** through the dark and the ending, so his eyes have the room to themselves. **(ours)**
- **The janitor's voice is in the middle** and does not change with place.
- **No sound carries anything you need.** Only the crash is captioned, as now.

### Volume and pausing

- **The pause screen gains one volume slider,** from silent to full, starting at 70%. **(ours)** It covers everything, keeps its setting when you play
  again and is not saved.
- **Pausing silences everything at once,** and each sound carries on from where it was.
- **Browsers allow sound only after a click.** The click that starts the shift does this.
- **If the browser cannot make sound at all,** the night plays silently and the pause screen says "This browser can't play the sound."
  **(ours)**

## Tuning numbers

These go in `src/content/tuning.js`, and the test that lists every number needs them too.

| Number | Value |
|---|---|
| Grumbles: first, then every | 10 and 25 seconds |
| Raccoon lines: at most one every, and dropped after waiting | 10 and 2 seconds |
| Host: between bits, and after anyone speaks | 6 and 2 seconds |
| Station comment after | 5 seconds |
| Noticing: distance, aim, time | 2 metres, 12 degrees, 0.5 seconds |
| Noticing is dropped beyond | 3 metres |
| A cracker goes after | 20 seconds out of view |
| Longest mumble | 3.6 seconds |
| Songs while someone speaks | 40% |
| Radio, at its quietest | 50% |
| Starting volume | 70% |

The radio uses `switchReach` and `switchAngle`. The voice numbers go in the same file. How loud each sound is goes there too, and the plan picks
the first values.

## How it fits the code

These names are our suggestion. The plan may adjust them.

| File | Holds | Needs a browser |
|---|---|---|
| `src/content/lines.js` (new) | Every new line, one entry each, with when it can be said | No |
| `src/content/songs.js` (new) | The songs, their stations and their credits | No |
| `src/content/room.js`, `tuning.js`, `words.js` | The radio and things to notice; numbers; labels, tuning captions and page text | No |
| `src/rules/talk.js` (new, replaces `captions.js`) | Whose turn it is, what waits and what is dropped | No |
| `src/rules/radio.js` (new) | Off or which station, each station's song and place in it, and the host's next bit | No |
| `src/rules/noticing.js` (new) | What you have noticed, and the cracker | No |
| `src/rules/chatter.js` (new) | When he grumbles or reacts, and which line | No |
| `src/rules/sight.js` | One rule for aiming at the switch, the radio or a thing to notice | No |
| `src/game/clicks.js`, `shift.js`, `screen-words.js` | The radio's click and label; joining it all; the caption and credits | No |
| `src/game/mumble.js` (new) | Turns a line into syllables with times, lengths and pitches | No |
| `src/game/sound-plan.js` (new) | What should be heard now: how loud, from which side, and which short sounds just happened | No |
| `src/browser/sound.js` (new) | Plays what those two say | **Yes** |
| `src/browser/room-details.js` (new) | Draws the radio and the things to notice | **Yes** |
| `src/browser/screen-text.js`, `src/browser/picture.js`, `src/main.js`, `index.html` | The slider, credits and joining up | Yes |

- **Two more files are left out of coverage:** `src/browser/sound.js`, because it needs real sound, and `src/browser/room-details.js`, because it needs 3D.
  Add both to `npm test` and to the table in `CLAUDE.md`. They make no decisions.
- **Talk gets its own source of chance,** handed in beside the raccoon's. If they shared one, every line would change what he does next, and the
  tests of recorded nights would all break for no reason.
- **His reactions and sounds are read from what he is doing,** by comparing before and after each frame. Each of those steps lasts longer than the
  longest frame, so none is missed. The raccoon's own rules do not change.
- **Songs play through the browser's audio player, not from memory.** Unpacked, four songs would fill hundreds of megabytes. A song that fails to load must not
  reach the page's "Something broke" message.
- **`sound.js` never holds up the rules.** If a sound starts late, the night does not wait.
- **The crash must still wait for "Done. Actually done."** to finish, as it does now.
- **Use one sound system for all nights,** as with the 3D scene, so playing again does not use up memory.
- **No new add-ons are needed.**

### Earlier tests that will change

This design changes what these tests describe, so updating them is not weakening them:

| Test | Why |
|---|---|
| `test/captions.test.js` | Talk replaces the caption queue. Each of its five tests must live on in Talk's tests, with the same times |
| `test/shift.test.js` and `test/screen-words.test.js`, only where they read captions | The same facts are now asked of Talk. Where a test expects no caption, or a story caption at once, it starts with no chatter |
| `test/words.test.js`, `test/tuning.test.js` | New words and numbers |
| `test/night-player.js`, only if a pretend player clicks the radio by accident | There is one more thing to click |

Every other test must pass unchanged. If one does not, stop and ask.

## Approaches considered

**How turns are taken.** We recommended the first, and the owner did not object.

1. **One Talk part decides who speaks. Chosen.** The rule lives in one file and can be tested without sound.
2. **Keep the caption queue and give the radio its own.** Less change now, but two queues must keep checking each other, which is how two people end up talking
   at once.
3. **Let the sound decide when a line ends.** It would suit recordings, but with the sound off the captions would lose their timing.

**Other choices the owner made:**

| Decision | Rejected | Why |
|---|---|---|
| Three stations | One station that mixes the ideas, which we recommended | The owner wants the choice. We accept that most players will miss some of it |
| Only the hum while the radio is off | Quiet lift music from ceiling speakers | Turning on the radio should feel like a change |
| Murmur | Blips, trombone | Heard and compared |
| A grumble every 25 seconds | Every 12 seconds, or hardly any | Quiet in between makes each line land |
| Claw machine, high scores and clock | Only one of them | The owner liked all three |
| Quiet raccoon sounds | A silent raccoon | Hearing trouble behind you is funny |

## How we check it

Everything in the "No" rows is built test first. These matter most:

- **Turns:** each row of the order table against each other row. Never two speakers. The host picks up at the caption he lost. A raccoon line that waits 2 seconds is
  dropped, and a story line never is.
- **Whole nights:** play the pretend players through full nights on each station and with the radio off, with many chance numbers. Every night still ends, no line
  repeats before its kind runs out, and only one caption ever shows.
- **The first two minutes:** in every one of those nights the janitor has spoken by 30 seconds, even with the host talking.
- **Timing:** the same lines at the same times with large and small time steps.
- **The radio:** all four clicks and labels, the raccoon winning a click, songs carrying on, a song that fails, and lights out in the middle of a bit.
- **Noticing:** each thing can be noticed from open floor in the real room, and from no other side of its machine. One cracker goes, once.
- **The lists:** every line is at most 70 letters, every song has a credit and a station, and a made-up extra line is said without any other change.
- **Mumbles:** counts, rests, rising and falling, and that none lasts over 3.6 seconds.
- **The sound plan:** nothing is heard while paused, in the dark or at the ending. The swish follows the mop.

**By hand in a browser:** every station, each sound, the slider, pausing in the middle of a song and of a mumble, the lights going out, two nights in a row, a missing
song file, and a whole night with the volume at zero. Repeat the speed check with `?speed` on station 3 during the crash, with the phase 2 limits.

## Order of work

This is the rough order for the plan to refine. Tasks in one wave change different files, so they can be done together.

| Wave | Tasks | Needs |
|---|---|---|
| 1 | Numbers and places; lines; songs, credits and files; page words | Nothing |
| 2 | Talk; radio; noticing, with the shared aiming rule; mumbles | Wave 1 |
| 3 | Chatter; clicks; the sound plan | Wave 2 |
| 4 | Joining it in the shift, moving the old captions over; what the screen says | Wave 3 |
| 5 | Playing sound; drawing the details; the slider and credits on the page | Wave 4 |
| 6 | Joining it in the game loop; docs | Wave 5 |
| 7 | Whole-night tests; fixes from the builder's trial run | Wave 6 |

After wave 7, stop and give the owner step-by-step instructions for the "Owner only" checks.

**Docs to update in wave 6:** `docs/architecture.md`, `CLAUDE.md`'s table of left-out files, and a note in the phase 4 spec saying that Talk replaced its waiting line.

## Done when

The phase is finished when a whole night is funny with the sound on and with it off, and the owner is happy with it.

- [x] `npm test` passes every test with 100% coverage, and `npm run lint` finds no problems.
- [x] `npm run build` works, and the packed game opens in a browser with its songs.
- [x] Tests show that only one person speaks at a time and that the janitor's story lines are always said.
- [x] Every spoken line has a caption, and a test plays a full night without any sound.
- [x] The radio changes at any time before lights out, and pausing silences everything.
- [x] Every song is on the pause screen with its credit.
- [x] A test adds a line by adding one entry to a list.
- [x] The builder has played a night on each station, and reported the speed numbers.

**Owner only.** Report these as "not checked yet" until the owner has done them:

- [x] The lines are funny, and he does not talk too much.
- [x] The two voices sound right, and you can tell them apart.
- [x] You can see whether the mop is on, and hear it while it moves.
- [x] The songs suit the arcade and are not too loud.
- [x] You found the radio without being told where it is.
- [x] A full night works, and is still funny, with the sound off.
- [x] The normal speed check still passes on the owner's laptop.
- [x] It works in Chrome and Safari.
- [ ] After the merge and push, the public link plays the songs.

**Not checked in this phase:** Edge and Firefox, which wait for phase 7, and a laptop about five years old, which waits for phase 6.
