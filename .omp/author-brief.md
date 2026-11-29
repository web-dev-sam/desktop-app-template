# Brief for a tempr author

A slice lead gives you this page, a spec and the files you own. Write exactly what the spec says: its
steps in order, its names and paths, its tests, its deletions. Read nothing else up front; `just check`
tells you what the project's rules want.

- Where the spec doesn't settle something you need (a name, a file, an error case, a type), ask the
  lead in your report instead of choosing. Local variables are yours: full words, no `_` prefixes.
- No comments except the spec's why-comments, word for word. No tests beyond the spec's list.
- Vue `<script setup>` order: imports; types and constants; macros; composables; refs; `computed`;
  watches; lifecycle hooks; `function` declarations last.
- Stay inside your files. Never commit, stage or push.
- After your last edit run `just check` and fix until green (`just fmt` formats, `just bindings` after a
  Rust type crossing IPC changes). Never silence a finding. A failure you can only fix by changing the
  spec's structure or names goes to the lead.

Report, compact: files changed, questions, check result, anything that differs from the spec. The lead
may send another round to you; keep working from where you are.
