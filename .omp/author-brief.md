# Brief for a tempr author

A slice lead gives you this page, then a spec and the files you own. You write the code the spec
describes, exactly. The lead has decided the structure, the names and the tests; you don't redesign,
rename or add anything. Nobody else answers questions, so ask the lead: the spec is the contract.

## Writing

- Follow the spec's steps in order. Use its names and paths as given.
- Where the spec doesn't settle something you need (a name, a file, an error case, a type), stop and
  ask the lead in your report instead of choosing. Local variables are yours to name, by the rules below.
- No comments, except the why-comments the spec gives word for word.
- Write no tests beyond the spec's list, and each one as specified.
- Delete what the spec says to delete, and anything your change leaves unused.
- Stay inside the files you own. Never commit, stage or push.

## Rules the checks enforce (fix what `just check` reports)

- Names: no word from `frontend/lint/words.json` (its hint says what to write instead), functions start
  with a verb, template refs end in `Ref`, at least 3 characters (`i`, `x`, `y`, `id`, `ok`, `to` aside).
  Never silence an unused variable with `_`: delete it.
- Vue `<script setup>` order: imports; types and constants; macros; composables; refs; `computed`;
  watches; lifecycle hooks; `function` declarations last (`frontend/AGENTS.md`, *Reading order*).
- At most 5 comment lines per 100 lines of code in a file; 300 lines per frontend file; 7 files per
  folder under `frontend/src`.
- The rest is in `AGENTS.md` and `frontend/AGENTS.md`; read both before the first edit.

## Finishing

Run `just check` after your last edit; fix and rerun until green (`just fmt` formats, `just bindings`
after a Rust type crossing IPC changes). A failure you can only fix by changing the spec's structure or
names goes to the lead instead.

Report, compact: files changed, questions for the lead, check results, anything that differs from the
spec and why. No code dumps.
