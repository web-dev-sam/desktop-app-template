---
name: ipc-command
description: Use for tempr changes crossing Rust and the frontend - a new Tauri command, a new field on a type the UI shows, a new failure the UI must explain. The order of the layers, the files, the checks. Read before touching src-tauri/src/commands.rs, crates/ or frontend/src/backend/.
---

# Adding an IPC command

`get_name_and_version` is the reference: a command, its answer type, `AppError`, the generated binding,
`backend/app.ts` and its test, and the home feature showing it. Copy its shape; do not invent a second
one.
The first real feature that adds a core rule and a stored value becomes the fuller example; name it
here when it lands.

Work from the inside out. Each layer only knows the one below it.

## 1. Domain: `crates/core`

- A value with a rule gets a type whose only constructor checks the rule (`Title::parse`).
  Anything the UI shows or sends derives `Serialize` and `specta::Type`.
- A rule's refusal is an enum variant with the data the message needs (`NameError::TooLong { max }`),
  `#[serde(tag = "kind", rename_all = "camelCase")]`.
- Time, ids and randomness come in as arguments; clippy refuses the clock, randomness and I/O here.
  Unit-test every rule in a sibling `tests.rs`.
- Times are jiff types, which cross IPC as strings; nothing wider than 32 bits crosses as a number
  (ids and sizes from outside services stay strings), and `#[specta(type = ...)]` is refused by
  `just ipc-check` (decision `times-and-wide-integers-across-ipc`).

## 2. Storage and outside services: their crate

- A crate per dependency seam (local storage, an outside service's client), never per feature
  (decision `layered-crates`). It never depends on Tauri.
- Changing a stored shape: data written by older builds must still open. Test it by writing the old
  shape and reading it back.
- A file that does not load whole is refused and left as it is. Never load "what still loads" and save
  over it.
- Test through real files in a `tempfile::tempdir()`, reopening to prove persistence. Calls to outside
  services are tested against recorded or hand-written HTTP answers, never the real API.

## 3. Command: `src-tauri/src/commands.rs`

- `async fn` named by a verb; parse arguments into core types first, then `run_on_worker(move || ...)`.
  Sync commands fail `just ipc-check`.
- Register it in `create_specta_builder`'s `collect_commands!`.
- A new kind of failure is a new `AppError` variant in `src-tauri/src/error.rs` (with a `From` impl
  when it wraps a crate's error).
- Run `just bindings`. Never edit `frontend/src/generated/*` by hand.

## 4. Boundary: `frontend/src/backend/`

- One export per command, in the module of its concern (`app.ts`; `index.ts` re-exports them), going
  through `call.ts`, which turns the generated `{ status, data | error }` into an answer or a sentence.
  Re-export the types features need. Nothing outside `src/backend/` imports `../generated` (lint).
- Every new `AppError` kind or core refusal gets its sentence in `call.ts`; the exhaustive switch
  refuses to typecheck until it does.
- Add a case to the module's `*.test.ts` with `mockIPC` when a new failure kind or answer shape appears.

## 5. Feature: `frontend/src/features/<feature>/`

- Load `vue-best-practices` (and `create-adaptable-composable` for a composable with inputs) first;
  `frontend/AGENTS.md` lists where tempr's rules override them (no provide/inject, 300 lines per file,
  the reading order, names).
- The change belongs to one feature folder (see `frontend/AGENTS.md`, *Layout*); a new screen is a new
  feature folder plus a route in `router.ts`. Never put a second screen into an existing feature.
- State in the feature's `composables/use<Concern>.ts`; answers that can arrive out of order carry a
  number from `domain/latestRequest.ts`. Do not re-check Rust's rules; show its refusal. Order and other
  rules owned by Rust: ask Rust again instead of re-implementing them in TypeScript.

## 6. Tests

- Load `vue-testing-best-practices`; test components as black boxes.
- Beside the code: `*.test.ts` with testing-library, by role and label, as a person meets the page;
  `mockIPC` decides what Rust answers. No hand-written fake backend module.
- One test per behaviour, at the layer that owns it (`.omp/slice-brief.md`, *Tests*).

## 7. Finish

- `just check` once, after the last edit.
- Look at it: `just shot` in both themes (`.omp/slice-brief.md`).
- Chose between real alternatives? `just decision "Title"`, then `Decision: <id>` trailers on the commits.
