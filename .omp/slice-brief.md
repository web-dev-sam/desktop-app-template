# Brief for a tempr slice agent

The orchestrator gives you this page first, then your slice: its goal, done-condition and the files you
own. tempr is a desktop app (Tauri 2, Rust, Vue) for macOS and Linux; `docs/product.md` says what it is
for. Nobody answers questions during a run, so never call `ask`: decide with `docs/product.md` (*The
vision*, *Deciding without the owner*), `AGENTS.md` and the task file.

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
  files you do not own is not yours: say so in the report, rerun once later, do not fix it.
- Never commit, push, stage or rewrite history; the orchestrator commits. Never change the bundle id.
- Never sign in to a real account or call an outside service's API for real: test against recorded or
  hand-written HTTP answers.
- A real choice between alternatives someone could question: `just decision "Short title"`, fill it
  (one page, why over what), report its id (`just record-ids` keeps ids out of code and comments).
- Never the word "task" in user-facing text. Errors in plain words: "Couldn't save the note", not
  "HTTP 400".
- Work statically. After your last edit run `just check` once; fix and rerun until green (`just fmt`
  formats, `just bindings` after a Rust type crossing IPC changes).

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

Files changed, choices made (one line each), record ids, checks run with results, screenshot paths,
anything left undone or doubtful. No code dumps.
