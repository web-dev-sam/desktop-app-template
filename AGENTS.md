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

A new crate comes with a new dependency seam (local storage, an outside service's client), never one per
feature.

## Commands

- `just check` is the gate. Run it once, after the last edit. Narrower: `just test`, `just web-test`,
  `just dead-code`, `just readability`.
- `just bindings` after changing any Rust type that crosses IPC (`bindings-check` in the gate catches it).
- `just dev` runs the app as `com.webry.tempr.dev`, with data of its own; `just install` puts the
  release in `~/.local/bin/tempr` as `com.webry.tempr`; `just mac-check` builds and opens it on a Mac.
- The real app in any state, on a 1200x800 virtual display: `just shot [--dark] <png> [data folder]
  [route] [steps]` (start route, `scripts/drive` input steps; no rebuild when nothing changed). How to
  reach each state: `.omp/slice-brief.md`, *Looking at the real app*.
- Copied and near-copied code, for review only (never fails, not in the gate): `just dupes` for the
  whole tree, `just dupes HEAD` to mark what the uncommitted work added as `[NEW]`.
- `just overnight <task file>...` starts an unattended orchestrator on the task files in order
  (`.omp/orchestrator.md`).
- `just skills` refreshes the vendored skills in `.omp/skills` (the Vue team's and stop-slop).
- A feature crossing Rust and the frontend: read the `ipc-command` skill (`.omp/skills/ipc-command`) first.

## Rules

The check in brackets fails `just check` when a rule is broken.

1. `tempr-core` does no I/O and reads no clock, randomness or environment (no `HashMap`/`HashSet`: their
   order is random per run); its direct dependencies are an allowlist [`crates/core/clippy.toml`,
   `arch-check`]. No crate under `crates/` depends on Tauri [`arch-check`].
2. No sync Tauri commands: they run on the main thread and freeze the window. No `#[specta(type = ...)]`:
   the generated types must match what serde sends [`ipc-check`].
3. A rule lives once, in Rust. The frontend shows Rust's refusal and never re-validates: no `min`, `step`,
   `required`, patterns or length limits on inputs [`frontend/lint/`, review].
4. `frontend/src/generated` is never edited by hand; change the Rust type and run `just bindings`
   [`bindings-check`]. Only `frontend/src/backend/` imports it; features import neither the root nor
   each other [oxlint `tempr/feature-imports`].
5. A new crate only where dependencies differ, never one per feature [review].
6. Frontend files (`.vue`, `.ts`, `.js`, `.css`, tests included) stay within 300 lines; Rust source within
   600, Rust tests (`tests.rs`, `tests/`) within 1000; split by concern, a component or submodule per
   feature, tests beside the code they test [`max-lines`].
7. A late answer never overwrites a newer one: request numbers come from `frontend/src/domain/latestRequest.ts`
   [oxlint `tempr/no-hand-rolled-request-counter`, review].
8. Dev-only code (timing logs, test hooks) is absent from release builds; it sits behind
   `import.meta.env.DEV` or `#[cfg(debug_assertions)]` [`release-clean`: the `TEMPR_DEV` markers in the
   frontend bundle; review otherwise].
9. No decision record id in code or comments [`record-ids`].
10. No provide/inject in the frontend, in any form: dependencies show in props, events and imports
    [oxlint `tempr/no-provide-inject`]. Vue code follows the vendored `vue-best-practices`,
    `vue-testing-best-practices` and `create-adaptable-composable` skills where they don't contradict
    these rules (`frontend/AGENTS.md`, *Skills*) [review].
11. A new feature reshapes the code it touches so it fits as if planned from the start; it is never
    bolted on, and nothing is built for a feature no task asks for. How to judge: `.omp/slice-brief.md`,
    *Fitting a feature into existing code* [review, with `just dupes HEAD`].
12. Code a change leaves unused is deleted in the same change: functions, types, files, dependencies,
    styles, tests of removed behaviour, comments and docs describing it. Never kept "in case",
    commented out, behind a flag, or silenced (`_` prefixes on variables, `#[allow]`/`#[expect]` of
    `dead_code` or `unused`, knip's `@public`) [`dead-code`: cargo-shear, hawk, rustc's `dead_code`,
    knip; review for what no tool sees].
13. Code is written for a person reading it, and the checks hold the line:
    - at most 5 comment lines per 100 lines of code in each file, docs and tests included; a comment
      says why, and code that needs one to say what gets clearer names instead [`readability`];
    - names a person would say: no abbreviations, slop or vague words (`frontend/lint/words.json`,
      which grows whenever a review finds one), at least 3 characters, functions start with a verb,
      template refs end in `Ref` [oxlint `tempr/name-words`, `tempr/function-verb`,
      `tempr/template-ref-name`, `id-length`; clippy `min_ident_chars`; `readability` for Rust names,
      comments and file names];
    - "slice" is a word for the workflow, never in code, comments or file names [same checks];
    - a Vue `<script setup>` reads in one order: imports, types and constants, macros, composables,
      refs, computed, watches, lifecycle hooks, functions (`frontend/AGENTS.md`, *Reading order*)
      [oxlint `tempr/script-setup-order`];
    - the frontend is split by feature (`frontend/src/features/<feature>/` with `components/`,
      `composables/`, `utils/`), at most 7 files per folder [`max-files`].
14. A test catches a bug a person would notice and no other test catches: one test per behaviour, at
    the layer that owns it (`.omp/slice-brief.md`, *Tests*) [review].
15. Comments, docs, commit messages and UI text follow the vendored stop-slop skill where it doesn't
    contradict these rules [review; its words grow the banned list].
16. A rule worth keeping becomes a type, a lint or a check, not more prose here.

## Why is this so?

1. `just why <path>:<line>` (blame → commit → `Decision:` trailer → record), `just why <path>`,
   `just why <id or part of it>` (the record, what superseded it, the commits carrying it), `just why` (all).
2. The record should answer. For the full reasoning, open the session named in its `Trace:` with omp's
   archive: `archive.transcript("<session id>", budget=20000)`; `archive.search("<topic>")` finds others.
   The records shipped with the template were decided in earlier projects and carried over; their traces
   are those projects' sessions.
3. No trailer, no record: say so, and label anything rebuilt from `git log -p` as reconstruction.

## Recording a decision

When a change chooses between real alternatives that someone could later question:

1. `just decision "Short title"` creates `docs/decisions/<date>-<slug>.md` with this session as `Trace`.
   The file name without `.md` is the id.
2. Fill it: one page at most, why rather than what.
3. End every commit that implements it with the trailer line `Decision: <id>`.

Never cite record ids in code or comments [`record-ids`]. To change a decision, write a new record with
`- Supersedes: <id>` and set the old record's status to `superseded by <new id>`, nothing else.
