# Times and wide integers across IPC

- Status: accepted
- Date: 2026-11-26
- Trace: omp session 01a2190e-473e-754b-aed4-5cc4eff504a3

## Context

Decided in caldr and carried over. specta refuses `i64`, `u64`, `usize` and wider across IPC: a
JavaScript number loses precision above 2^53. In a caldr trial an events feature stored instants as
`i64` milliseconds and silenced specta with `#[specta(type = i32)]`, so the generated type lied about
the value. Wide values are common: ids from outside services are often 64-bit, a size in bytes passes
2^32 (4 GiB), and dates need zones to say "older than 2 years" correctly.

## Options

- **`i64` with a type override**: the trial's choice; the type lies about the value.
- **A custom specta format remapping wide integers**: honest, but rewrites specta's pre-release data
  model by hand.
- **A string form for wide values, `jiff` types for times**: specta's `jiff` feature exports
  `jiff::Timestamp`, `Zoned` and `civil::Date` as strings (RFC 3339 / ISO 8601), which is also how
  serde sends them. jiff is pure (no I/O) and carries zone and DST rules.

## Decision

Times cross IPC as jiff types, so their wire form is a string and the generated type says so. Other
values wider than 32 bits do not cross as numbers: outside ids stay strings, sizes and counts that can
pass `u32` cross as a string form or are proved to fit. `#[specta(type = ...)]` is banned
(`just ipc-check`). `jiff` joins `tempr-core`'s allowlist in `arch-check` with the first feature that
needs a time, and its clock calls join `crates/core/clippy.toml`; the clock is still read outside core
and passed in.

## Consequences

Wide values cost a parse on each side, negligible next to IPC. The frontend formats sizes and dates
from strings Rust already shaped, or asks Rust for the sentence.
