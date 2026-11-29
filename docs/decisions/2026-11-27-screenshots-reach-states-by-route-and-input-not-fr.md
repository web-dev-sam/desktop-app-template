# Screenshots reach states by route and input, not frontend hooks

- Status: accepted
- Date: 2026-11-27
- Trace: omp session 01a21c42-3d17-779b-9edd-1be8b92a782b

## Context

Decided in caldr and carried over. Slices must look at the real app, and the states worth looking at
are rarely the first screen: an open dialog, a drag in progress, a preview before a change, the undo
toast, a page in the dark theme. In one caldr overnight run agents wrote throwaway seeders and XTEST
scripts four or five times, and several pictures were never taken. Dev-only code must be absent from
release builds, Rust and frontend.

## Options

- **A frontend dev hook** (`TEMPR_DEV_OPEN=…`, or a generic "dispatch this" door): reaches a state
  without coordinates, but puts test code into the pages, which needs keeping in step with every
  change and proving absent from the release bundle.
- **Rust starts at a route, XTEST drives the rest**: one `cfg(debug_assertions)` function in the shell
  (the asset protocol answers every address with `index.html`, so navigating to a route is enough);
  everything past the address goes through the keyboard and pointer, the paths a person uses, which
  the app should offer anyway (full keyboard navigation). Costs coordinates for pointer steps.

## Decision

Route plus input: `just shot [--dark] <png> [data folder] [route] [steps]`, the route through
`TEMPR_DEV_ROUTE`. State that needs data comes from a seeded data folder, written by a seeder beside
the store (a `just seed` recipe, added with the first stored data), never by a frontend hook. Nothing
in the frontend knows about screenshots, so the release bundle has nothing to strip.

## Consequences

Pointer steps break when the layout moves; a plain shot shows the new coordinates in seconds. A state no
person can reach by keyboard or pointer cannot be photographed this way, which is the right pressure. If
picture recipes start breaking with every layout change, revisit a semantic `drive` step (an element by
its label) before a frontend hook.
