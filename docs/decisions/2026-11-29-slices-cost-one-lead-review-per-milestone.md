# Slices cost one lead, review per milestone

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b
- Supersedes: 2026-11-29-a-lead-specifies-an-author-writes-the-code

## Context

Counted from the briefs, a slice paid about 40k tokens of reading before any code: a scout sketched
the reshape, the lead sketched it again, every author spawn read both AGENTS files and 6,400 words of
Vue skills, and a reviewer read every decision record. The gate ran up to five times per slice, plus
`check-head` in a second worktree. Rules the checks enforce were restated in up to five documents,
against the rule that a rule becomes a check instead of prose.

## Options

- **Keep every step**: thorough, slow, and paid on every slice whether it needs it or not.
- **Drop the lead/author split**: cheaper on small slices, but design and typing share one context again.
- **Keep the split where it pays, cut the repeats.**

## Decision

The third. The lead sketches, specifies and writes changes under about 80 lines itself; larger ones go
to one `sonic` author that gets each later round as a message instead of a fresh spawn, and reads only
its brief and the spec. The scout sketch is gone. Review runs per milestone on the combined diff (per
slice only above 300 changed lines) and reads only the records behind the changed files. The author's
green gate counts; `check-head` runs only when other uncommitted work was in the tree and at the end of
a task file. Screenshots in dark only when colours change. Enforced rules are one line each in
`AGENTS.md`; the Vue skills' references load on demand; decisions are recorded only when they change a
rule or are expensive to undo.

## Consequences

Roughly 6-8k tokens of reading per slice instead of 40k (an estimate from word counts, to be measured
on the first run with omp's archive). A blocker found at milestone review costs a slice of its own
instead of a fix before commit, and spans several commits.
