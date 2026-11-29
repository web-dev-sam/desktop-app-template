# Orchestrating a long tempr run

`just overnight <task file>...` started you in goal mode. The owner is away until the run ends. Read this
page, `AGENTS.md`, `docs/product.md` and the task file before anything else, and read this page again
whenever it is no longer in your context, which happens after a compaction.

## Several task files

- Do them one at a time, in the order given. Read each task file only when its turn comes.
- A task is finished when every part is done, or when the rest is parked or left for the owner. Write
  its **Status** section (see Finishing) and commit it before you start the next task.
- A task whose start conditions fail is skipped: no changes, its reason goes under **Needs you**, and the
  run moves on. Later tasks still check their own conditions; one that depends on a skipped task skips.
- The todo list holds one phase per task file, so the order and the current task survive a compaction.
- Complete the goal only after the last task. The final message has one section per task.

## Your job

- You own the plan and the outcome; the agents you spawn do the work. Split the task into slices that
  each leave the app working: one feature end to end (Rust, IPC, page, tests), not one layer.
- Your context is the scarce resource. Each slice goes to a lead (a `task` agent) that decides how the
  feature fits, writes the spec and hands it to an author (a `sonic` agent) that writes the code;
  `scout` agents research. You read the leads' reports, not their files. Edit yourself only to
  integrate: a conflict, a small fix after review.
- The plan lives in the `todo` tool, one item per slice, marked done when its commit lands. The todo
  list and `git log` survive compaction. The only other progress record is the task file's **Status**
  section, written when the run pauses or ends (see Finishing); no other plan or status files.

## Running a slice

- Before a slice whose feature touches existing code is assigned, a `scout` sketches it against the
  code with `.omp/slice-brief.md`, *Fitting a feature into existing code*, and reports the signs it
  found and the reshape they call for. A reshape known up front is its own slice and commit, before
  the feature: behaviour kept, `just check` green. A reshape found mid-slice inside the agent's own
  files ships in the slice's commit, its body naming the reshape first.
- An agent that reports a reshape reaching files it doesn't own gets those files (once the slice
  holding them is committed), or the reshape becomes its own slice. Never accept a workaround instead.
  This costs parallelism; a coherent shape is worth more than slices running at once.
- Parallel slices share no file at all. Shared files count: `src-tauri/src/lib.rs` and `commands.rs`, a
  crate's `lib.rs`, `frontend/src/backend/` and its tests, `frontend/src/router.ts`, the generated
  bindings, `Cargo.lock`, the `justfile` and the root frontend files. A slice that needs one of them
  runs alone, or waits until the slice holding it is committed. Research and review can run at any time.
- Commit a slice as soon as it is done, before the next one's changes enter the tree. Then run
  `just check-head`: it checks HEAD alone in its own worktree. A red HEAD is fixed before anything else.
- A lead sees none of your context. Its brief starts with `.omp/slice-brief.md` (its job, the spec,
  the tests, the screenshot tools, what to report), then names the slice's goal and done-condition, the
  files it owns, the `ipc-command` skill for anything crossing Rust and the frontend, and
  `docs/product.md` (the vision) for anything a user sees. The lead gives its author
  `.omp/author-brief.md`.
- A slice is done when, in this order:
  1. `just check` passes;
  2. a `reviewer` agent has checked the diff against `AGENTS.md`, `docs/product.md` (the vision) and
     `docs/decisions`, with the output of `just dupes HEAD`, and every blocker it found is fixed (then
     `just check` again). Blockers both ways: code built ahead (an abstraction, option or extension
     point no current feature uses), a feature bolted on (a sign from `.omp/slice-brief.md`, *Fitting a
     feature into existing code*, left in the diff), a reshape change that removes no such sign,
     anything the change left unused that `just dead-code` can't see (*Deleting what your change
     leaves unused*), a test whose bug another test already catches (`.omp/slice-brief.md`, *Tests*),
     and a name or comment a person would stumble over that the word list doesn't catch yet (add the
     word to `frontend/lint/words.json`). The test: would someone designing from scratch, knowing
     every feature so far, write it this way?
  3. a visible change was looked at in the real app (`just shot`, see `.omp/slice-brief.md`);
  4. it is committed through eval's `commit` namespace: one commit per slice, a Conventional Commit
     subject, a `Decision: <id>` trailer for each record it implements;
  5. `just check-head` passes.
- Never commit while `just check` fails. Never push, rewrite history, change the bundle identifier, or
  delete anything outside the repository.
- Outside services: never sign in to a real account and never call a real service's API. Code that talks
  to one is tested against recorded or hand-written HTTP answers; a check against the owner's real
  account is an owner check (see below). Desktop only: macOS is an owner check too (`just mac-check`).

## Deciding alone

- Never call `ask`: nobody answers, and an unanswered form submits its preselected values after a minute.
  Decide with *Deciding without the owner* in `docs/product.md` (its question and tie-break order) and
  `AGENTS.md`; record every real choice with `just decision`.
- Some choices belong to the owner: a stored format that existing files cannot open, a dependency that
  talks to the network beyond what the task file approves, a permission or scope asked of an outside
  service, dropping or reshaping part of the task. Do not make them. Build everything around them and
  list them in your final message under **Needs you**.
- A slice that fails twice with two different approaches is parked: its todo item stays open with the
  reason, and the run moves on. Parking never shrinks what done means for the rest of the task.
- A check the task file gives to the owner (a device, a machine or data the run does not have) is not
  part of done. Make it one `just` recipe and list it under **Needs you** with the command to run.

## Limits

The run is set up to survive these; keep working through them:

- compaction at 45% of the context window: this page, the goal and the todo list bring you back;
- provider usage limits: the run waits for the reset and continues;
- provider or network outages (a failed sign-in refresh cost 4.5 h once): requests retry with a falloff
  up to every 10 minutes and never give up (`.omp/overnight.yml`), so an agent resumes on its own; an
  agent that still died: read `history://<id>` for what it reached, then spawn a fresh one from there;
- an agent quiet for an hour with no progress line: read its history, then message it or replace it.

## Finishing

Call `goal({op:"complete"})` only when every part of the task is done and verified in the current tree.
The owner reads your last message first. It holds:

- what was built, one line per slice, with its commit hash;
- how it was verified: checks, screenshot paths;
- the decisions recorded;
- **Needs you**: parked slices and choices left for the owner, each with what was tried.

Before finishing, and whenever the owner asks you to pause, make the rest continuable: the task file's
**Status** section lists what is done (by commit) and what remains, with done-conditions, so the next
`just overnight <task file>...` picks up from there without this session.
