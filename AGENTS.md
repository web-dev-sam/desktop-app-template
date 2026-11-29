# tempr

A desktop app template for macOS and Linux: Tauri 2, Rust, Vue. `tempr` is the placeholder name; a
project started from it replaces it everywhere (`README.md`, *Starting a project*). What the app is for,
and for whom: `docs/product.md`.

## Layout

|Path|Holds|
|---|---|
|`crates/core`|Values and rules. No I/O, clock, randomness or Tauri.|
|`src-tauri`|Commands only, each `async` with its work on a blocking worker.|
|`frontend`|The Vue app. Read `frontend/AGENTS.md` before touching it.|
|`docs/product.md`|Who the app is for, the vision and how to decide alone. Read before deciding anything a user sees.|
|`docs/tasks`|Task files for `just overnight`; `template.md` is the shape of one.|
|`docs/decisions`|Why things are the way they are.|
|`design/icons`|The app icon's SVGs; `design/icons/export` writes `src-tauri/icons`.|

## Commands

- `just check` is the gate. Run it once, after the last edit; its messages say what to fix. Narrower:
  `just test`, `just web-test`, `just readability`, `just dead-code`.
- `just bindings` after changing any Rust type that crosses IPC.
- `just dev` runs the app as `com.webry.tempr.dev`, with data of its own; `just install` puts the
  release in `~/.local/bin/tempr` as `com.webry.tempr`; `just mac-check` builds and opens it on a Mac.
- `just shot [--dark] <png> [data folder] [route] [steps]`: the real app in any state
  (`.omp/slice-brief.md`, *Looking at the app*).
- `just dupes [ref]`: copied code, report only. `just why`: the decision behind a line.
- `just overnight <task file>...`: an unattended run (`.omp/orchestrator.md`). `just skills` refreshes
  the vendored skills.
- A feature crossing Rust and the frontend: the `ipc-command` skill first.

## Rules `just check` enforces

One line each; the check's message explains a failure.

- Layers: `tempr-core` does no I/O, clock, randomness or environment and has an allowlist of
  dependencies; no crate under `crates/` depends on Tauri [`arch-check`, `crates/core/clippy.toml`].
- IPC: commands are `async`, no `#[specta(type = ...)]` [`ipc-check`]; `frontend/src/generated` comes
  from `just bindings` [`bindings-check`]; only `frontend/src/backend/` imports it [oxlint].
- Inputs carry no `min`, `required`, pattern or length constraints [`frontend/lint/input-constraints.ts`].
- Size: 300 lines per frontend file, Rust 600 (tests 1000) [`max-lines`]; 7 files per folder under
  `frontend/src`, tests in a `tests/` folder beside their code [`folders`].
- Frontend structure, state and reading order: `frontend/AGENTS.md` [oxlint].
- Readable code: at most 5 comment lines per 100 lines of code per file; names from words a person
  says (`frontend/lint/words.json`), functions starting with a verb, 3 characters or more
  [`readability`, oxlint, clippy].
- Nothing unused and nothing silenced: no `_` prefixes, `#[allow]`, or knip tags to quiet a finding
  [`dead-code`, clippy].
- Dev-only code sits behind `import.meta.env.DEV` or `#[cfg(debug_assertions)]` [`release-clean`].
- No decision record ids in code or comments [`record-ids`].

## Rules only review enforces

1. A rule lives once, in Rust; the frontend shows Rust's refusal and never re-validates.
2. A new crate only at a new dependency seam (local storage, an outside service's client), never one
   per feature.
3. A new feature reshapes the code it touches so it fits as if planned from the start; nothing is
   built for a feature no task asks for (`.omp/slice-brief.md`, *Fitting a feature into existing code*).
4. A change deletes what it leaves unused, including what no tool sees: a CSS token, a capability, a
   recipe, a doc paragraph.
5. A test catches a bug a person would notice and no other test catches (`.omp/slice-brief.md`,
   *Tests*).
6. A comment says why, never what. Comments, docs, commit messages and UI text follow the vendored
   stop-slop skill. "slice" is a workflow word, never in code, comments or file names.
7. A rule worth keeping becomes a check, not more prose here.

## Why is this so?

1. `just why <path>:<line>` (blame → commit → `Decision:` trailer → record), `just why <path>`,
   `just why <id or part of it>`, `just why` (all).
2. The record should answer. For the full reasoning, open the session named in its `Trace:` with omp's
   archive: `archive.transcript("<session id>", budget=20000)`. Records shipped with the template were
   decided in earlier projects; their traces are those projects' sessions.
3. No trailer, no record: say so, and label anything rebuilt from `git log -p` as reconstruction.

## Recording a decision

Only for a choice that changes a rule or would be expensive to undo:

1. `just decision "Short title"` creates `docs/decisions/<date>-<slug>.md` with this session as `Trace`.
2. Fill it: one page at most, why rather than what.
3. End every commit that implements it with the trailer line `Decision: <id>`.

To change a decision, write a new record with `- Supersedes: <id>` and set the old record's status to
`superseded by <new id>`, nothing else.
