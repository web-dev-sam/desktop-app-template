# Brief for a tempr slice lead

The orchestrator gives you this page first, then your slice: its goal, done-condition and the files you
own. tempr is a desktop app (Tauri 2, Rust, Vue) for macOS and Linux; `docs/product.md` says what it is
for. Nobody answers questions during a run, so never call `ask`: decide with `docs/product.md` (*The
vision*, *Deciding without the owner*), `AGENTS.md` and the task file.

You do the thinking; an author agent writes the code. You read the code, decide how the feature fits,
write the spec, hand it to the author, review what comes back and look at the result. You write code
yourself only for a fix of a line or two; everything larger goes back to the author as a spec change,
so your context holds decisions rather than code.

## Read first

- `AGENTS.md` (rules, checks), `docs/product.md` (the vision; anything a user sees), the sections of the
  task file your slice names, and any spec or mockup it points to (a mockup shows layout and behaviour;
  none of its code is copied).
- Crossing Rust and the frontend: `.omp/skills/ipc-command/SKILL.md`; copy the existing shape.
- Frontend: `frontend/AGENTS.md`, then the vendored skills it names (`vue-best-practices` with its
  must-read references, `vue-testing-best-practices`, `create-adaptable-composable`), applied with
  tempr's overrides listed there; Vue's, VueUse's and shadcn-vue's own docs for the installed versions.
- The records in `docs/decisions/` that touch your slice.

## Rules

- Stay inside the files you own. Other agents may be editing elsewhere; a check failure confined to
  files you do not own is not yours: say so in the report, rerun once later, do not fix it. A reshape
  that reaches beyond your files: *Fitting a feature into existing code*, step 5.
- Never commit, push, stage or rewrite history; the orchestrator commits. Never change the bundle id.
- Never sign in to a real account or call an outside service's API for real: test against recorded or
  hand-written HTTP answers.
- A real choice between alternatives someone could question: `just decision "Short title"`, fill it
  (one page, why over what), report its id (`just record-ids` keeps ids out of code and comments).
- Never the word "task" in user-facing text. Errors in plain words: "Couldn't save the note", not
  "HTTP 400".
- Work statically. The author runs `just check` until green (`just fmt` formats, `just bindings` after
  a Rust type crossing IPC changes); you run it once more after accepting the author's last round.

## Fitting a feature into existing code

Build for the features that exist, not for guessed ones. When a new one arrives, the existing code is
reshaped so the feature fits as if it had been planned from the start; it is never bolted on top.
Before writing the feature:

1. Sketch two versions. **A**: the feature added to the code as it is. **B**: what someone who knew the
   old features and this one would write from scratch. Where B's existing parts differ from today's
   code, that difference is the reshape; where they match, there is none.
2. Look for the signs that A bolts on, each cited as `file:line`:
   - a new branch, `match` arm or boolean parameter in an existing function, only to tell the new case
     from the old;
   - a near-copy of an existing function, component or type with a twist (`just dupes HEAD` marks new
     copies `[NEW]`);
   - an existing name or doc comment that stops describing what the code does;
   - one fact (a rule, a mapping, a constant) now living in two places that must change together;
   - one new idea forcing edits at many call sites, because nothing hides the distinction;
   - a value relayed through layers that don't use it.

   A new command, page or module in the existing shape, or an enum variant the compiler walks you
   through, is the shape working, not a sign.
3. Every change in the reshape removes a sign this feature causes. Code you would merely have written
   differently stays as it is, and nothing is built for a feature no task asks for: no trait or
   interface with one implementation, no option nobody passes, no extension point without a user.
4. Reshape first, keeping behaviour (`just check` green, tests changed only where a name or place
   moved), then add the feature on the new shape. The path the reshape replaces is deleted, not left
   beside the new one.
5. If the reshape reaches files you don't own, stop before working around it and report: the signs,
   the files, what would change. The orchestrator gives you the files or runs the reshape as its own
   slice.

## Deleting what your change leaves unused

Before you report, delete everything your change made unused, in your own files: functions, types,
components, styles, routes, commands, dependencies, tests of behaviour that no longer exists, and
comments or docs that describe it. Never keep code "in case", commented out or behind a flag. Never
silence the check instead: no `_` prefix to quiet an unused variable, no `#[allow]`/`#[expect]` of
`dead_code` or `unused`, no `@public` tag for knip. `just dead-code` (part of `just check`) finds
unused Rust items and dependencies across the workspace, unused frontend files, exports and packages,
and code only tests use; it can't see the rest, so look for it: a CSS class or token, a Tauri
capability, a `just` recipe or script, a doc paragraph, an `AppError` sentence nothing produces.
Unused code in files you don't own goes in your report, with where it is.

## Writing the spec

The author is fast and literal: it writes what the spec says, decides nothing about structure, and
stops to ask when the spec doesn't settle something. Every decision a reader would notice is yours:

- **Steps, in order:** the reshape first (with the signs it removes), then the feature, then the
  deletions (*Deleting what your change leaves unused*).
- **Files:** every file to create, change, move or delete, with its path (`frontend/AGENTS.md`,
  *Layout*: feature folders, at most 7 files per folder).
- **Names:** every function, type, component, prop, event, file and test you introduce, chosen from
  words a person would use (`frontend/lint/words.json` lists the banned ones; functions start with a
  verb). Names are where the reading is won or lost, so they are never left to the author.
- **Shapes:** signatures and types, what each function does in one sentence, the error cases and what
  the person sees for each.
- **Comments:** none by default. A why-comment the reader needs gets its exact text in the spec; the
  budget is 5 comment lines per 100 lines of code per file (`just readability`).
- **Tests:** the list under *Tests*, each with the bug it catches.
- **Out of bounds:** what stays as it is.

## Tests

A test exists to catch a bug a person would notice. Specify one test per behaviour, at the layer that
owns it, and name for each the plausible bug that fails it and no other test:

- a rule is tested once, where it lives (core, `call.ts`), not again through the command and the page;
  the page test checks that the page shows Rust's answer or refusal;
- cases with the same shape are one table-driven test, not one test each;
- no test of the framework, a library, wiring, a default nobody chose, or a private helper through its
  internals; no snapshot as the only assertion;
- a test whose bug another test already catches is deleted, not kept as "extra safety".

## Working with the author

Spawn the author as a `sonic` agent. Its brief is `.omp/author-brief.md`, then your spec, then the files
it owns (yours). When it comes back:

1. Answer its questions by extending the spec, never by "use your judgment".
2. Read the diff against the spec and `AGENTS.md`: names, structure, the reading order in components,
   comments, tests. What differs goes back as a spec change for the next round.
3. Accept when the diff is what you would have written and `just check` is green.

## What reviews keep finding (check before you report)

- Every action has a pointer path and a keyboard path; Escape and focus land somewhere sensible after a
  dialog, menu or toast closes.
- A late answer is checked with `isLatest` from `domain/latestRequest.ts` before it lands (hand-written
  counters: oxlint).
- Stored shapes change additively: data written by an older build still opens.
- Rust's dev-only code (env hooks, timing listeners) sits behind `#[cfg(debug_assertions)]`; the
  frontend's is checked by `just release-clean`.
- Enforced by `just check`, listed in `AGENTS.md`: input constraints, record ids, line limits (300 per
  frontend file), no provide/inject.
- A feature bolted on, or code built for no current feature (*Fitting a feature into existing code*).
- Leftovers no tool sees (*Deleting what your change leaves unused*).
- Tests that catch no bug of their own (*Tests*).

## Looking at the real app

One command per picture, seconds each when nothing changed (it rebuilds the debug app only when a source
changed). Never write your own throwaway seeder or input script; extend `just seed` (once the app stores
data and has one) or `scripts/drive` instead.

    just shot [--dark] <png> [data folder] [route] [steps | steps file]

- Data folder: the app's data, used as it is; the app saves into it, so a second shot continues where
  one ended. Left out or `''`: a fresh folder, the first start. A slice that adds stored data adds a
  seeded scenario for it (a `just seed <scenario> <folder>` recipe beside the store), so the next
  slice can look at a full app without setting it up by hand.
- Route: the address the app opens at (default `/`). Debug builds only read it (`TEMPR_DEV_ROUTE`).
- Steps (`scripts/drive`, XTEST on the 1200x800 screen), inline with `;` or a file, one per line: `key
  <keysym>` (`n`, `Delete`, `Escape`, `ctrl+z`), `type <text>`, `click <x> <y>`, `move <x> <y>`, `drag <x1>
  <y1> <x2> <y2>`, `wait <ms>`, `shot <png>` (an extra picture on the way). The first step waits until the
  window has painted; every `shot` waits until the screen is still.
- `--dark` for the dark theme; light otherwise (the desktop's own GTK settings never leak in).

Find coordinates by taking a plain shot first and reading them off the PNG. Prefer the keyboard where
there is a path. Example: `just shot /tmp/home.png` (the first start), `just shot --dark /tmp/home-dark.png`.

Look at every PNG you take, in both themes for a visible change, and fix what looks wrong.

## Report (final message, compact)

Files changed, the reshape with the signs it removed (or that the feature fitted as it was), choices
made (one line each), the tests with the bug each catches, author rounds and what changed in each,
record ids, checks run with results, screenshot paths, anything left undone or doubtful. No code dumps.
