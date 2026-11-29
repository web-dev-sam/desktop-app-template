# Code is checked for human readers

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b

## Context

The owner reads AI-written code and finds it hard to follow even when it works: names too short or in
words nobody says, comments that restate the next line (the template itself stood at 13.7 comment
lines per 100 lines of code), and Vue components whose parts sit in a different order in every file.
Comments are trained deep into models, so prose in a brief changes little. A hook that reacts to every
edit would fire several times a minute and fill the authoring agent's context with corrections, which
makes its code worse.

## Options

- **Briefs and review only**: no tooling; the habits come back in every unattended run.
- **An editor hook per write**: immediate, but floods the context and costs tokens all run long.
- **Checks in `just check`**: one failing run per round, a list of exact fixes, nothing in between.

## Decision

Checks in the gate:

- `just readability` (`frontend/lint/readability/`): at most 5 comment lines per 100 lines of code in
  every Rust and frontend source file, counted per file, doc comments and tests included, lines of
  bare comment syntax not counted; banned words in comments and in file and folder names; Rust names
  (banned words, functions starting with a verb).
- oxlint for the frontend's names (`tempr/name-words`, `tempr/function-verb`, `tempr/template-ref-name`,
  `id-length`) and for the order inside `<script setup>` (`tempr/script-setup-order`); clippy's
  `min_ident_chars` for Rust.
- One word list, `frontend/lint/words.json`, with a hint per word, read by every check; it grows when a
  review finds a word that slipped through. "slice" is on it: a word for the workflow, not the code.
- stop-slop is vendored next to the Vue skills (`just skills`) for comments, docs and UI text.

Scripts and the justfile are left out of the comment budget: they are tooling whose comments are usage
docs. The template was brought within its own rules: comments trimmed to why-only, `main.rs` reshaped
around one `unsafe` helper so one `SAFETY` line covers both environment writes, and names changed
(`app_info` → `get_name_and_version`, `next` → `createRequestNumber`, one-letter generics spelled out).

## Consequences

Small files hold almost no comments: a file under 20 lines of code holds none, so a why that matters
there needs a name that carries it. The checks catch shape, not meaning: a long name can still be a
bad one, which stays with the reviewer. A word added to the list can fail code written before it;
the fix is the rename the hint suggests.
