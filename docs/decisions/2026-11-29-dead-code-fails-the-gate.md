# Dead code fails the gate

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b

## Context

Agents add readily and delete reluctantly: a reshaped feature leaves its old path, a removed caller
leaves its function and the function's test, a dropped widget leaves its package. The template is for
vibecoding, where nobody reads every diff, so whatever the pipeline doesn't remove stays. What the
compiler already caught was narrow: rustc's `dead_code` stops at a crate's edge (an unused `pub` item
in `tempr-core` passes), and oxlint's `no-unused-vars` stops at a file's edge and let any variable
starting with `_` through.

## Options

- **Reviewer only**: no tools; a reviewer reading one diff can't see that a file elsewhere lost its
  last caller.
- **Report only, like `just dupes`**: unused code is not a judgment call the way a copy is, and a
  report the agent may skip changes nothing in an unattended run.
- **A failing check, plus the reviewer for what tools can't see.**

## Decision

The third. `just dead-code`, in `just check`, runs:

- cargo-shear: unused Rust dependencies.
- hawk: `pub` items nothing in the workspace uses, and visibility wider than its uses; narrowing hands
  the item to `dead_code`, which then also reports code only tests use. hawk is experimental, built
  against one Rust version (1.100.0, the pinned toolchain); cached, it takes about 1.5 s here.
- knip, twice: unused frontend files, exports, types and packages, then counting production files
  only, so code that only tests reach shows.
- A search for silencers: `#[allow]`/`#[expect]` of `dead_code` or `unused*`, knip's `@public` and
  `@internal`, lint-disable comments for unused code. oxlint no longer ignores `_`-prefixed
  variables and caught errors (arguments and array holes keep it: their position is forced), and
  clippy's `allow_attributes` turns every `#[allow]` into an `#[expect]` that fails once the lint
  stops firing.

The rest (a CSS token, a capability, a recipe, a doc paragraph) is on the slice agent and the reviewer
(`.omp/slice-brief.md`, *Deleting what your change leaves unused*). The template followed its own rule:
the unused shadcn-vue `Button` and its packages (`reka-ui`, `class-variance-authority`, `cn`,
`@lucide/vue`) went; they come back with the first page that uses them. The one exception is
`src/domain/latestRequest.ts`, which a lint sends every out-of-order request to before any page
exists; knip skips it only as an unused file.

## Consequences

Nothing an agent stops using survives a commit unless only a reviewer could see it. Two tools join the
setup (`README.md`), and bumping the Rust toolchain means bumping hawk with it. If hawk misbehaves or
falls behind Rust, drop it from `scripts/dead-code` and fall back to rustc's `unreachable_pub`, which
catches part of what hawk does; that is a new record. A shadcn-vue item can no longer be added ahead of
its page.
