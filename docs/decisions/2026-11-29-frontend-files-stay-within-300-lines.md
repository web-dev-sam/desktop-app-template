# Frontend files stay within 300 lines

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a2264d-429a-75ff-a209-249d5ad96e4f
- Supersedes: 2026-11-27-files-have-a-line-limit

## Context

The earlier limit (600 lines of source, 1000 of tests, for Rust, TypeScript and Vue alike) was set in
caldr, where a Foldkit page kept its logic in plain TypeScript modules. A Vue single-file component
holds script, template and its wiring in one file, so 600 lines of `.vue` is a screen and a half of
mixed concerns. Dense screens (several panes, a search bar with a dropdown, previews, drag targets) are
where this hurts most, and the owner wants the Vue side to scale: many small components and composables
with explicit contracts, each readable in one sitting.

## Options

- **Keep 600/1000 everywhere**: big SFCs mixing several regions and workflows.
- **A guideline only** (the `vue-best-practices` skill treats length as a review signal): agents running
  unattended grow files anyway, as caldr showed.
- **A hard 300-line limit for every frontend file**, tests and lint scripts included; Rust keeps
  600/1000.

## Decision

Every file under `frontend/` with the extension `.vue`, `.ts`, `.js` or `.css` stays within **300**
lines, tests included; the generated bindings are left out. Rust keeps 600 for source and 1000 for
tests (`tests.rs`, `tests/`). `scripts/max-lines` enforces both in `just check`. The owner's rule
overrides the skill's "review signal" advice.

How to split stays as before: by concern, never by count. A component per region of the screen, a
composable per workflow, pure functions for calculations, tests by topic with shared helpers in a
sibling module.

## Consequences

More, smaller files and more explicit props and events between them. A page folder grows wide, so its
components need clear names. Long tables or fixtures in tests split by topic earlier than they would
have.
