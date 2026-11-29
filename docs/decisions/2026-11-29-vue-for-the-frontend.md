# Vue for the frontend

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a2264d-429a-75ff-a209-249d5ad96e4f

## Context

The template starts from caldr's setup, whose frontend is Foldkit (the Elm architecture on Effect): one
Schema-typed Model, Messages, a pure `update`, Commands as data, so tests resolve Commands with
Messages and need no fake backend. Foldkit is beta and moves fast, requires Effect 4.1 with every
Effect package moving together, and needs every IPC type as an Effect Schema. Large, stateful,
pointer-heavy screens (resizable panes, filtered searches with dropdowns, drag-and-drop, tree tables
with staged edits, pickers) are where a mature component ecosystem pays most.

## Options

- **Foldkit, as caldr**: the setup exists and its tests need no fake backend; a small ecosystem, few
  ready widgets, a pre-1.0 framework to track.
- **Vue 3**: the owner's choice. Single-file components, `vue-router` for a URL per screen, VueUse
  for the browser APIs (resize, drag, keyboard, storage), shadcn-vue (reka-ui) for accessible widgets
  copied into the repo, `@lucide/vue` for icons.
- **React**: a similar ecosystem; not what the owner asked for.

## Decision

Vue 3 with `vue-router`, VueUse, shadcn-vue, Lucide, Tailwind 4, oxlint and oxfmt; caldr's look kept
(its theme tokens, Lexend Deca, the system theme). A page is a folder under `frontend/src/pages/` with
its component, its composables and its tests; it never imports another page or the root (oxlint).
State stays in a page's composables until two pages need it. Tests use Vitest with testing-library,
by role and label as a person meets the page, and `mockIPC` at the Tauri boundary: each test says what
Rust answers, and no hand-written fake backend module exists. Rules caldr's lints enforced carry
over: only `src/backend/` imports the generated bindings, no input constraints in templates (a check
of our own, as oxlint does not read templates), request numbers from `domain/latestRequest.ts`.

## Consequences

Component-local state and effects are easier to write and easier to tangle than Foldkit's single
`update`; the page-folder lint and the line limit are what keep pages apart. The IPC contract drops
caldr's Effect Schemas: TypeScript types alone, generated from Rust. oxlint lints the `<script>` of a
`.vue` file, not its template; template rules are checked by `frontend/lint/`. `vue-tsc` cannot run on
TypeScript 7 (no compiler API), so TypeScript stays on 6 until it can.
