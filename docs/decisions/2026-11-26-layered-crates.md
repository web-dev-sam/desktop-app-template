# Layers: pure core, crates at dependency seams, thin Tauri shell

- Status: accepted
- Date: 2026-11-26
- Trace: omp session 01a2190e-473e-754b-aed4-5cc4eff504a3

## Context

Decided in caldr and carried over. In yamt (the project before caldr) 15 crates were split by feature
with dependencies between them, git and GitLab were reached through subprocesses, and 28 sync Tauri
commands ran on the main thread, some of them writing files: the window froze while they worked, and
no domain rule could be tested without the whole app.

An app's rules (what a value accepts, what a change costs, how an edit reverts) are worth testing
alone, without an outside service, a disk or a window.

## Options

- **Feature crates (yamt)**: each feature owns a crate; cross-feature dependencies follow.
- **Layer crates**: split where dependencies differ, not where features differ.
- **One crate**: simplest now; nothing stops domain code from reaching for I/O.

## Decision

Layer crates. `crates/core` holds values and rules with no I/O, clock, randomness, environment or
Tauri (clippy's `disallowed-*` lists in `crates/core/clippy.toml`; its direct dependencies are an
allowlist in `just arch-check`). A new crate appears only at a new dependency seam (local storage, an
outside service's client, encrypted export), never one per feature. No crate under `crates/` depends
on Tauri. `src-tauri` only maps commands to the crates; every command is `async` and does its work on
a blocking worker (`just ipc-check`).

## Consequences

Domain rules are testable without Tauri, a disk or the network. A command costs a thread hop, which
is negligible next to IPC. Features share crates, so a crate's modules, not its count, carry the
feature split.
