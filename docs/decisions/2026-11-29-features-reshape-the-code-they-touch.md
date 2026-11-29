# Features reshape the code they touch

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b

## Context

Agents told only "build what the task needs" stack each feature on the shape the code already has:
the abstraction a second feature calls for never appears, and the code grows in layers of flags,
special cases and near-copies. The workflow pushed the same way: a slice agent may edit only the files
it owns, parallel slices share no file, and the reviewer checked rules, not shape. Telling agents to
reshape "when needed" alone leaves "needed" to taste, which an agent bends toward whatever is easier
at the moment.

## Options

- **YAGNI alone** (build nothing ahead): small diffs; features bolted on, the code ages in layers.
- **Design ahead** (abstractions for expected features): guesses wrong, and carries unused shape.
- **Build nothing ahead, reshape on arrival, judged by evidence**: each feature first reshapes the
  code it touches so it fits as if planned; whether to reshape is decided by comparing two sketches
  against a list of signs visible in a diff, and each reshape change must remove such a sign.

## Decision

The third, written down in `.omp/slice-brief.md` (*Fitting a feature into existing code*), the
orchestrator's slice and review steps, and `AGENTS.md`. The reviewer blocks both directions: code
built ahead and features bolted on, plus reshapes that remove no sign (taste refactors). A reshape
known before a slice starts is its own slice and commit, so it can be checked for keeping behaviour
alone. jscpd (`just dupes`) lists exact and same-structure copies for the reviewer; it only reports,
because copies are sometimes right and a failing gate would push agents into premature abstraction.

## Consequences

Fewer slices run in parallel: a reshape takes the files it needs, and a workaround is never accepted
to keep slices apart. Scout sketches cost a little before each slice that touches existing code. The
signs still need judgment on whether B differs from today's code; they make the judgment explicit and
arguable, not automatic. If reviews keep disagreeing about the same kind of sign, turn it into a
check.
