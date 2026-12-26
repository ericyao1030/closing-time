# Closing Time

A small first-person browser game in JavaScript. You are an overworked night
janitor cleaning a run-down arcade.

**The janitor:** early twenties, a burnt-out student type working this shift on
top of another job or classes, on energy drinks and no sleep. His grumbling is
tired and deadpan: his manager's passive-aggressive sticky notes, sticky
floors, being scheduled again. He says he hates the arcade, but he knows every
machine and secretly likes the quiet. He calls the raccoon a pest, but talks to
it like a coworker and leaves it snacks, which he denies.

**Version one:** one room, one mop, one raccoon, one radio station.
Ask before adding anything beyond that. Put other ideas in `docs/ideas.md`.

## Code
- Choose the simplest code that works. Add no option or layer until needed.
- Use plain JavaScript, small functions and names that say what they mean.
- Keep game rules (mess, mopping, raccoon choices) separate from drawing,
  sound and input, so they can be tested without a browser.
- Keep tuning numbers, such as mop speed, together in one file.
- Pass time and randomness into game rules, so tests always repeat.
- Ask before adding a dependency. Say what it saves us writing.
- Show errors clearly. Never hide them.

## Explaining decisions
- Use plain language. Define any technical term the first time.
- For each significant choice, say what you chose, why, and what you rejected.
- Comments explain why, not what.

## Testing
- For game rules, write a failing test first, then the code.
- Never weaken or skip a test to make it pass.
- For visuals, sound and controls, run the game in a browser and check.
- Say what you checked and what you did not.
- When debugging, call a cause a guess until the code or a test proves it.

## Workflow
- One goal per session. Agree it at the start, and stop when it is done.
- Big features: agree a short design, then a plan, then build.
  Small fixes: just do them.
- Work in a separate worktree, never directly on `main`.
- Make small commits, with all tests passing. Never push. The owner does that.
- Save designs in `docs/specs/` and plans in `docs/plans/`.
- Update docs in the same commit as the code they describe.
- Use project-relative paths in files.
- Reviews report only real, verified problems.

## Commands
None yet. Add install, run, test and lint commands here once they work.
