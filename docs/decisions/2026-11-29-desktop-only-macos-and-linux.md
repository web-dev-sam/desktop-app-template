# Desktop only: macOS and Linux

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a2264d-429a-75ff-a209-249d5ad96e4f

## Context

caldr runs on the desktop and Android, and its setup carries the cost: `just android-check` in the
gate, an emulator harness, phone checks, Android-only plugins, safe-area CSS, touch sizes, and a ban on
subprocesses because a phone has no programs to start. The apps this template is for (dense,
keyboard-driven, drag-and-drop, several panes) belong on a desktop, macOS and Linux.

## Options

- **Keep Android support cheap to add later**: keeps the gate and harness for a platform no app built
  from the template targets yet.
- **Desktop only**: drop every Android and touch-first piece; Windows not targeted either.

## Decision

Desktop only, macOS and Linux. The gate checks Linux; `just mac-check` builds and opens the app bundle
on a Mac. No Android target, emulator, safe-area or phone layouts. Desktop-only crates (the OS
keychain, a native file dialog) need no `cfg` guards. Programs may be started where the desktop
expects it (opening a file with the system app goes through Tauri's opener).

## Consequences

A narrow window still has to work (panes collapse), but nothing is laid out for touch. Adding a mobile
version later would be a new decision with its own gate, not a flag in this one.
