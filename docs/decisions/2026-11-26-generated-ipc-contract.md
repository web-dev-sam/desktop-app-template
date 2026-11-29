# IPC contract generated from the Rust types

- Status: accepted
- Date: 2026-11-26
- Trace: omp session 01a2190e-473e-754b-aed4-5cc4eff504a3

## Context

Decided in caldr, adjusted for the Vue frontend. In yamt each IPC type existed five times: the Rust
struct, specta's TypeScript, a hand-written domain type with valibot validation, a `Source` interface,
and a fixture. They drifted. caldr generated TypeScript commands plus Effect Schemas from the same
specta types, because Foldkit needs Schemas; a Vue frontend needs only types.

## Options

- **Hand-written TypeScript types**: yamt's mistake again; they drift from Rust.
- **schemars → JSON Schema → codegen**: stable crates, but one more generator and translation step.
- **tauri-specta**: the command functions and every type crossing the boundary, rendered from the
  Rust types themselves.

## Decision

tauri-specta, with `ErrorHandlingMode::Result`: each command answers
`{ status: "ok", data } | { status: "error", error: AppError }`, so a refusal is a typed value, not
an exception. `just bindings` writes `frontend/src/generated/bindings.ts`; `just bindings-check`
fails when it is stale. Only `frontend/src/backend/` imports it (oxlint `no-restricted-imports`): it
turns every `AppError` kind into the sentence shown, in an exhaustive switch, so a new Rust variant
fails the frontend's typecheck until it has its sentence. Rules live in Rust only: the frontend shows
Rust's refusal instead of re-validating. No runtime decoding: both sides come from one type, and the
generator is the check.

## Consequences

One edit to a Rust type reaches TypeScript at once. specta and tauri-specta are release candidates,
pinned exactly. `#[specta(type = ...)]` is refused (`just ipc-check`), so the generated type never
lies about what serde sends.
