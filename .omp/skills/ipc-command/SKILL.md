---
name: ipc-command
description: Use for tempr changes crossing Rust and the frontend - a new Tauri command, a new field on a type the UI shows, a new failure the UI must explain. The order of the layers and the files. Read before touching src-tauri/src/commands.rs, crates/ or frontend/src/backend/.
---

# Adding an IPC command

`get_name_and_version` is the reference, end to end; copy its shape. Work from the inside out; each
layer knows only the one below it.

1. **`crates/core`**: a value with a rule gets a type whose only constructor checks it (`Title::parse`);
   a refusal is an enum variant carrying what its sentence needs (`NameError::TooLong { max }`),
   `#[serde(tag = "kind", rename_all = "camelCase")]`. Time and ids come in as arguments. Times cross IPC
   as jiff types; nothing wider than 32 bits crosses as a number. Tests in a sibling `tests.rs`.
2. **A crate per dependency seam** (storage, an outside service): data written by older builds still
   opens (test by writing the old shape); a file that doesn't load whole is refused and left alone.
   Tests use real files in a `tempfile::tempdir()` and recorded HTTP answers.
3. **`src-tauri/src/commands.rs`**: an `async fn` named by a verb that parses arguments into core
   types, then `run_on_worker(move || ...)`; register it in `create_specta_builder`. A new failure is an
   `AppError` variant in `error.rs`. Then `just bindings`.
4. **`frontend/src/backend/`**: one export per command in its concern's module, through `call.ts`; each
   new `AppError` kind gets its sentence there (the typecheck insists). A `mockIPC` test in `tests/` for
   each new answer shape or failure kind.
5. **`frontend/src/features/<feature>/`**: state in `composables/`, out-of-order answers numbered with
   `domain/latestRequest.ts`; show Rust's refusal, never re-check its rules.
