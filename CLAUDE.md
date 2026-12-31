# Closing Time

A small first-person browser game in JavaScript. You are an overworked night
janitor cleaning a run-down arcade.

**The janitor:** early twenties, a burnt-out student type working this shift on
top of another job or classes, on energy drinks and no sleep. His grumbling is
tired and deadpan: his manager's passive-aggressive sticky notes, sticky
floors, being scheduled again. He says he hates the arcade, but he knows every
machine and secretly likes the quiet. He calls the raccoon a pest, but talks to
it like a coworker and leaves it snacks, which he denies.

**Version one:** one room, one mop, one raccoon, one radio with
three stations.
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

**Test-driven development (TDD) is required.** This means writing the test
before the code it checks. For every feature and bug fix, use
`superpowers:test-driven-development`:

1. **Red:** write one small test. Run it and see it fail for the right reason.
2. **Green:** write the simplest code that makes it pass.
3. **Tidy:** clean up while all tests stay green.

- No game logic without a failing test first. If code came first, delete it and
  start again from the test.
- A bug fix starts with a test that reproduces the bug.
- Never weaken, skip or delete a test to make it pass. If a test looks wrong,
  stop and ask.

**Coverage must be 100%.** Coverage is the share of code that the tests run.

- It applies to lines, branches and functions in all code that can run without
  a browser: rules, content and any other logic.
- The test command must fail below 100%, and must count files no test loads.
- Only files that must touch 3D, sound, the page or input may be left out. Name
  each one in the coverage settings, with the reason. Keep them thin, and move
  any decision they make into tested code.
- Never leave out a file or line just to reach 100%. Coverage shows that code
  ran, not that it is right, so every test must check a result.
- Ten files are left out, in the `npm test` command in `package.json`:

  | File | Why it cannot run in the tests |
  |---|---|
  | `src/browser/controls.js` | Needs real key and pointer events |
  | `src/browser/picture.js` | Needs 3D |
  | `src/browser/floor-surface.js` | Needs 3D |
  | `src/browser/raccoon-shape.js` | Needs 3D |
  | `src/browser/screen-text.js` | Needs the page |
  | `src/browser/sound.js` | Needs real sound |
  | `src/browser/room-details.js` | Needs 3D |
  | `src/browser/models.js` | Needs to fetch and unpack 3D files |
  | `src/browser/machines.js` | Needs 3D |
  | `src/main.js` | Joins the nine above and runs on the browser's frame timer, which calls the game before each new picture |

**Checking by hand and reporting**

- For visuals, sound and controls, run the game in a browser and check.
- Say what you checked and what you did not. Before saying something passes,
  run it and read the result.
- When debugging, call a cause a guess until the code or a test proves it.

## Workflow

- One goal per session. Agree it at the start, and stop when it is done.
- Work in a separate worktree, never directly on `main`. Create it before the
  first edit.
- Make small commits, with all tests passing. Never push. The owner does that.
- Update docs in the same commit as the code they describe.
- Use project-relative paths in files.
- Reviews report only real, verified problems.
- Small fixes need no spec or plan, but still need TDD and 100% coverage.

### Big features: spec, plan, execute

Each phase in `docs/roadmap.md` goes through three steps. Each step has its own
session, with `/clear` in between. Never start the next step in the same
session: designing needs the whole problem in view, while building needs a clear
head.

| Step | Use | Finished when |
|---|---|---|
| 1. Spec | `superpowers:brainstorming` | The owner approves the design, and it is committed in `docs/specs/` |
| 2. Plan | `superpowers:writing-plans` | The tasks, waves and gates are committed in `docs/plans/` |
| 3. Execute | `superpowers:subagent-driven-development` | Every wave and the milestone gate pass |

- **Spec:** ask every question whose answer would change the design, one at a
  time, each with a recommended answer. Never record a guess as a decision.
- **Specs and plans must stand alone.** The next session remembers nothing, so
  include the decisions, the reasons and what was rejected.
- **Execute:** the main session hands each task to a subagent (a helper with its
  own fresh memory), reads the results and runs the gates. It does not write the
  code itself.
- Start all tasks in a wave together, using
  `superpowers:dispatching-parallel-agents`. Subagents do not commit, so they
  cannot trip over each other. The main session commits each task once the wave
  gate passes.

### Splitting a plan into tasks and waves

A **task** is one small piece of work for one subagent. A **wave** is a group of
tasks that can be done at the same time. A **gate** is a set of checks that must
pass before moving on. A **milestone** is a finished roadmap phase.

- Each task has one result, its own tests and one commit. If it needs "and" to
  describe it, split it.
- Each task lists the files it changes, the tasks it needs first, the tests to
  write first and how we know it is done.
- Tasks go in the same wave only if neither needs the other and they change
  different files. Otherwise, put them in different waves.
- Shared things, such as project setup or the shape of data passed between
  parts, go in an early wave.
- The plan shows which task needs which, lists the waves in order and names the
  exact gate for each wave and for the milestone.

For example, the room layout goes in wave 1. The Floor and Player rules both
need it but not each other, so they share wave 2. A test that walks around and
mops needs both, so it goes in wave 3.

### Gates

| When | What must pass |
|---|---|
| **After each task** | The new tests failed first and now pass. So do the task's other tests. |
| **After each wave** | All tests, 100% coverage and lint (automatic checks for common code mistakes, once we have chosen a tool), run once by the main session after all tasks are in. Then `superpowers:requesting-code-review` on the whole wave, with real problems fixed and the checks run again. If the wave changed what the player sees, hears or controls, check it in a browser. |
| **At the milestone** | The wave gate again on the finished work, the packed game builds and opens, and every "Done when" item for the phase is checked. |

- If a gate fails, do not start the next wave. Find the cause with
  `superpowers:systematic-debugging`, have a subagent fix it, then run the whole
  gate again.
- If a gate passes, commit and go straight on to the next wave without asking.
- Stop early only for an owner decision: a change to the spec or scope, a test
  that looks wrong, a new dependency, a blocked permission or anything that
  cannot be undone.
- Some checks need the owner, such as "it feels good" or an older laptop. List
  them as **not checked yet**, never as passed. The milestone is reached only
  when the owner has done them.
- After the milestone gate, use `superpowers:finishing-a-development-branch`.
  The owner decides when to merge.

### Handoff prompts

End every step with a prompt the owner can paste after `/clear`, in its own code
block, without being asked. Say which effort level to use: high for spec and
plan, medium for execute.

| After | Give a prompt that |
|---|---|
| **Spec** | Writes the plan from that spec. |
| **Plan** | Executes every wave, first to last, then the milestone gate. Also give a **resume prompt** that finds the first unfinished wave and carries on to the end. |
| **Execute** | Starts the next roadmap phase, once this one is merged. Put the owner's remaining checks above it. |
| **Stopping early** | Resumes the work. Say why it stopped and what the owner must decide first. |

Every prompt must make sense to a session that remembers nothing. Include the
worktree, the paths to the spec and plan, the one goal, the gates to pass and
when to stop and ask.

## Commands
You need Node 26 (Node runs JavaScript outside the browser). Run these from the
project folder.

| Command | What it does |
|---|---|
| `npm install` | Downloads the tools the project uses. Run it first. |
| `npm run dev` | Serves the game on your computer and prints the address to open. Press Ctrl+C to stop it. |
| `npm test` | Runs all the tests. It fails if any test fails or coverage is below 100%. |
| `npm run lint` | Checks the code for common mistakes. |
| `npm run build` | Packs the game into the `dist/` folder, ready to publish. |
