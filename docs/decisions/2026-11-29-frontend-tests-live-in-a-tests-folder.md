# Frontend tests live in a tests folder

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b

## Context

With 7 files per folder and tests beside their code, a component and its test took two places: a
folder filled at three or four components and split before it held one concern too many.

## Options

- **Stop counting tests**: folders hold more, but code and tests stay mixed.
- **Tests in a `tests/` folder beside the code they test, still counted there.**

## Decision

The second, the owner's choice. `just folders` fails a `*.test.ts` outside a `tests/` folder; the
folder limit applies to `tests/` like any other. Rust keeps its sibling `tests.rs`.

## Consequences

A code folder holds only code, so its seven places go to code. A test imports from `../`.
