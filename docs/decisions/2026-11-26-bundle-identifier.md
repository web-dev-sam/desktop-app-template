# Bundle identifier com.webry.tempr

- Status: accepted
- Date: 2026-11-26
- Trace: omp session 01a2190e-473e-754b-aed4-5cc4eff504a3

## Context

Decided for caldr (`com.webry.caldr`, the owner's domain, chosen over the scaffold's `dev.wds.caldr`);
the template follows the same pattern with its placeholder name. The identifier names the app's data
folder on Linux and macOS, its single-instance name on the session bus, and its macOS bundle. Changing
it after the app is in use strands everything it stored in the old folder.

## Options

- **A scaffold default**: meaningless, and changed later at a cost.
- **com.webry.<name>**: the owner's domain, like caldr.

## Decision

`com.webry.tempr`; dev builds `com.webry.tempr.dev`. A project started from the template replaces
`tempr` with its own name before its first real use.

## Consequences

Frozen from the first build used for real data on.
