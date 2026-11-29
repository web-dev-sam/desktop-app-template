# Dev builds run under their own app id

- Status: accepted
- Date: 2026-11-27
- Trace: omp session 01a21e4d-accc-7352-8bbc-72e31d477cc4

## Context

Decided in caldr and carried over. The owner wants the app installed for daily use on this computer
while development goes on. With one app id the installed app and `just dev` share one data folder and
one single instance. A dev build started while the installed one runs hands over to it and quits, so
the change being worked on never shows, and its code works on the real data.

## Options

- **One id**: no setup, but the clashes above.
- **A separate data folder only** (an environment variable): the single instance would still be shared.
- **Own app id for dev builds** (chosen): Tauri does it with configuration alone.

## Decision

`just dev` merges `src-tauri/tauri.dev.conf.json`, identifier `com.webry.tempr.dev`, with its own
name and icon. It gets its own data folder and its own single instance. Builds for screenshots keep
the release id, since they run on private data folders and buses anyway. `just install` builds the
release.

## Consequences

The dev app starts with no data. Anything else keyed by the app id (a keychain entry, a sign-in to an
outside service) must follow the identifier too, so a dev build never reads or replaces the installed
one's.
