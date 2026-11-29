# A lead specifies, an author writes the code

- Status: superseded by 2026-11-29-slices-cost-one-lead-review-per-milestone
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b

## Context

One agent per slice did everything: read the code, decided the shape, wrote the code and the tests.
Its context filled with code, its decisions (names above all) were made in passing while typing, and
it wrote more tests than behaviours: the same rule checked in core, through the command and again in
the page. The owner proposed letting a fast model write the code while a stronger one, below the
orchestrator, does the thinking. Aider's architect/editor split works the same way.

## Options

- **One agent per slice (as before)**: no handoff; design and typing compete for one context.
- **A fast author with freedom**: cheap, but the small decisions (names, error cases, where code
  goes) are where fast models write slop.
- **A lead that specifies everything a reader notices, and a literal author.**

## Decision

The third. The orchestrator hands a slice to a lead (`task` agent, `.omp/slice-brief.md`); the lead
reads the code, decides the reshape, and writes a spec with every file, name, signature, error case,
why-comment and test; an author (`sonic` agent, `.omp/author-brief.md`) writes exactly that, runs
`just check`, and asks rather than decides. The lead reviews each round against the spec and corrects
by changing the spec, not the code. Tests are specified one per behaviour, each with the bug it alone
catches; the reviewer blocks a test whose bug another test already catches.

## Consequences

The lead's context holds decisions instead of code, and naming becomes a deliberate step. A spec costs
time; for a change of a few lines it can take longer than writing the code, and then the lead's
one-or-two-line exception applies. Questions cost a round trip each. If authors keep asking about the
same kind of gap, the spec section of the brief needs that item.
