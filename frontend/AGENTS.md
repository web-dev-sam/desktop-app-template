# Frontend

Vue 3 (`<script setup lang="ts">`), vue-router, VueUse, shadcn-vue on Tailwind 4. The repository's
`AGENTS.md` has the whole-project rules; oxlint and `just check` enforce the ones marked below.

## Layout

```
src/
  main.ts  App.vue  router.ts   the root: one route per screen; debug builds open at TEMPR_DEV_ROUTE
  styles.css                    the theme (tokens, Lexend Deca); Rust's theme test reads it
  backend/                      the only door to Rust: call.ts turns answers and refusals into
                                { ok, value } | { ok, message }, one module per concern, index.ts
  domain/                       frontend-only concepts several features share
  components/ui/                shadcn-vue items; components/ our widgets several features share
  features/<feature>/           <Feature>Page.vue, then components/, composables/, utils/
  **/tests/                     the tests of the folder they sit in
```

- A screen is a feature folder plus one route. Features never import each other or the root; they share
  through `domain/` and `components/` [oxlint `tempr/feature-imports`].
- 7 files per folder, 300 lines per file: split by concern (a component per region of the screen, a
  composable per workflow) [`folders`, `max-lines`].
- `<script setup>` order: imports; types and constants; macros; composables; refs; `computed`; watches;
  lifecycle hooks; `function` declarations [oxlint `tempr/script-setup-order`].

## State and data flow

- Props down, events up, typed (`defineProps<…>()`, `defineEmits<…>()`); `v-model` only for a real
  two-way contract. No provide/inject in any form [oxlint]: a prop relayed through more than one
  component means the state sits at the wrong owner.
- A feature keeps its state in its own composables, on VueUse where it has the piece. State several
  features need lives in a `domain/` module; the first time one is needed, choose Pinia or VueUse's
  `createGlobalState` and record it.
- A composable with inputs takes `MaybeRefOrGetter` and reads them with `toValue()`.
- Out-of-order answers (searches, loads, saves) carry a number from `domain/latestRequest.ts`
  (`createRequestNumber`, `isLatest`) [oxlint].
- Rules live in Rust: show its refusal, never re-validate. Dev-only code behind `import.meta.env.DEV`.

## Skills

The lead loads `vue-best-practices/SKILL.md` before planning Vue work and opens one of its references
only when the slice needs that topic; `vue-testing-best-practices` and `create-adaptable-composable`
likewise, when the slice writes tests or a composable with inputs. The author loads none: it writes to
a spec. Where a skill and these rules disagree, these win: no provide/inject, the size limits, the
reading order, no Pinia unless recorded, no Options API, JSX, SSR or Playwright.

## UI components

- Shipped: button, card, checkbox, input, label, separator, switch, restyled after caldr: quiet fills,
  hairline borders (`border-foreground/10`), controls 8 high, `rounded-md`, a `ring-2 ring-ring` for
  keyboard focus only, colour transitions of 100 ms, nothing that moves. `features/home`'s
  `ComponentPreview` shows them all; replacing it makes `dead-code` name the ones nothing uses.
- `pnpm dlx shadcn-vue@latest add <name>` from `frontend/`, together with the feature that uses it, then
  restyle it the same way. Class names through the `cn` package. If the CLI touches `styles.css`,
  restore the tokens from git.
- Colours from tokens (`bg-background`, `text-muted-foreground`, `bg-primary`), never Tailwind's
  palette. Icons: `@lucide/vue`. Desktop only: `h-dvh`, no safe-area insets. Dev server port 1420.

## Tests

Vitest with happy-dom and `@testing-library/vue`, by role and accessible name as a person meets the
page. `mockIPC` decides what Rust answers; no hand-written fake backend. One test per behaviour at the
layer that owns it: a refusal's sentence is tested in `backend/`, a page only that it shows a refusal.
