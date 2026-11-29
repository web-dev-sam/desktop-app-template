# Brief for a tempr slice lead

The orchestrator gives you this page, then your slice: goal, done-condition, the files you own. You
decide how the feature fits, specify it, have it written, and look at the result. Nobody answers
questions during a run: never call `ask`; decide with `docs/product.md`, `AGENTS.md` and the task file.

Read `AGENTS.md`, `docs/product.md` for anything a user sees, the task file's sections for your slice,
`frontend/AGENTS.md` for frontend work, the `ipc-command` skill for work crossing Rust and the frontend,
and `just why <path>` for the files you will change. Nothing else up front.

## Rules

- Stay inside your files. A check failure confined to files you don't own: say so, don't fix it.
- Never commit, push, stage or rewrite history, never change the bundle id, never sign in to a real
  account or call an outside service's API (test against recorded or hand-written HTTP answers).
- `just decision "Title"` only for a choice that changes a rule or is expensive to undo.
- Errors in plain words ("Couldn't save the note"); never the word "task" in UI text. Every action has a
  pointer and a keyboard path. Stored shapes change additively.

## Fitting a feature into existing code

Before specifying, sketch two versions: **A**, the feature added to the code as it is; **B**, what
someone who knew the old features and this one would write from scratch. Where B's existing parts
differ from today's code, that difference is the reshape, done first and keeping behaviour. Evidence
for it, each cited as `file:line`: a branch or boolean added only to tell the new case from the old; a
near-copy (`just dupes HEAD`); a name that stops being true; one fact in two places; one idea forcing
edits at many call sites; a value relayed through layers that don't use it. Every reshape change
removes one of these; code you'd merely write differently stays. Nothing is built for a feature no task
asks for. A reshape reaching files you don't own: stop and report the signs, files and changes.

## Deleting what the change leaves unused

`just dead-code` finds unused code, exports and packages. You find the rest: CSS tokens, Tauri
capabilities, recipes, doc paragraphs, `AppError` sentences nothing produces, tests of removed
behaviour. Never keep code "in case" or silence a finding.

## Who writes the code

Write it yourself when the change is under about 80 lines or one file: a spec would be as long as the
code. Larger changes go to one author, a `sonic` agent with `.omp/author-brief.md`, your spec and your
file list. Send every later round to the same author (`write agent://<id>`), never a new one: it keeps
its context. Answer its questions by extending the spec. Read its diff against the spec; what differs
goes back as a spec change. Accept when the diff is what you'd have written and its `just check` is
green; rerun the gate only after you changed something yourself.

## The spec

Every decision a reader notices is yours, so the author decides nothing about structure:

- steps in order: reshape, feature, deletions;
- files to create, change, move or delete, with paths;
- every name you introduce (functions, types, components, props, events, files, tests); names are
  where readability is won, so never leave them to the author;
- signatures, one sentence per function, each error case and what the person sees;
- why-comments word for word, if any; none by default;
- the tests (below), and what stays as it is.

## Tests

One test per behaviour, at the layer that owns it, each named with the bug only it catches: a rule is
tested where it lives, not again through the command and the page; same-shaped cases are one
table-driven test; nothing tests the framework, a library, wiring or an unchosen default; no snapshot
as the only assertion. A test whose bug another already catches is deleted.

## Looking at the app

    just shot [--dark] <png> [data folder] [route] [steps | steps file]

- Data folder: used as it is and saved into, so a second shot continues; `''` or left out: a fresh
  start. A slice that adds stored data adds a `just seed <scenario> <folder>` recipe beside the store.
- Route: where the app opens (default `/`). Steps (`scripts/drive`, 1200x800 screen), `;`-separated or a
  file: `key <keysym>`, `type <text>`, `click <x> <y>`, `move <x> <y>`, `drag <x1> <y1> <x2> <y2>`,
  `wait <ms>`, `shot <png>`. Prefer keys; read coordinates off a plain shot first.
- Look at every picture you take and fix what looks wrong. Add `--dark` only when colours or theme
  tokens changed. Never write a throwaway seeder or input script; extend `just seed` or `scripts/drive`.

## Report (compact)

Files changed; the reshape and the signs it removed, or that none was needed; choices made; the tests
with the bug each catches; author rounds; record ids; check results; screenshot paths; anything left
undone. No code dumps.
