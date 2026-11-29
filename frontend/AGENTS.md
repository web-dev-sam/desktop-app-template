# Agent Development Notes

The frontend of tempr, a Tauri app: Vue 3 (`<script setup lang="ts">`), vue-router, VueUse, shadcn-vue on
Tailwind 4. The repository's `AGENTS.md` has the whole-project rules.

## Layout

```
src/
  main.ts  App.vue  router.ts          the root: createApp, <RouterView>, one route per screen
  styles.css                           the theme (tokens, Lexend Deca); Rust's theme test reads it
  backend/                             the only door to Rust: call.ts (answers, refusals as
                                       sentences), one module per concern with its test, index.ts
                                       re-exporting them
  domain/                              frontend-only concepts several features share, one module each
  components/ui/                       shadcn-vue items (`@/` = `src/`)
  components/                          our own widgets several features share
  features/<feature>/                  one folder per feature:
    <Feature>Page.vue  + its test        the screen its route shows
    components/                          the feature's Vue components, each with its test
    composables/                         its use*.ts, each with its test
    utils/                               its plain functions, each with its test
```

- A screen is a feature folder plus one route in `router.ts`; unknown paths go to `/`. Routes use HTML5
  history: debug builds open at the path in `TEMPR_DEV_ROUTE`, so every screen has a URL.
- The feature folder's root holds only its page and the page's test. `components/`, `composables/` and
  `utils/` appear with their first file.
- At most **7 files per folder** (`just max-files`, tests included). An eighth means the folder holds
  more than one concern: split it into subfolders by concern, or the feature into smaller features.
- Lint-enforced (`tempr/feature-imports`): only `router.ts` imports features; a feature never imports
  another feature nor the root (`App.vue`, `main`, `router`) and shares through `domain/` or
  `components/`; only `backend/` imports `src/generated/`.
- Line limit, enforced by `just max-lines`: at most **300 lines per file** under `frontend/` (`.vue`,
  `.ts`, `.js`, `.css`), tests included, the generated bindings excluded. Split by concern, never by
  count: one component per region of the screen, one composable per workflow, plain functions for
  calculations, tests by topic with shared helpers in a sibling `*.fixture.ts`.

## Reading order inside a component

`<script setup>` follows one order, so a person finds things in the same place in every file
(`tempr/script-setup-order`):

1. imports;
2. types and constants;
3. macros: `defineProps`, `defineEmits`, `defineModel`, `defineSlots`, `defineOptions`, `defineExpose`;
4. composables (`use…()`);
5. refs (`ref`, `reactive`, `useTemplateRef`…);
6. `computed`;
7. watches;
8. lifecycle hooks;
9. functions, as `function` declarations (hoisted, so the template and the code above can use them).

A statement may sit below a later group when it needs a name from it: `const query = ref('')` then
`const results = useSearch(query)`.

## Names

- Names a person would say: no abbreviations, no vague or slop words. The list grows in
  `lint/words.json`; its hints say what to write instead (`tempr/name-words`).
- Functions start with a verb (`load`, `save`, `is`…; `tempr/function-verb`), template refs end in `Ref`
  (`tempr/template-ref-name`), and every name has at least 3 characters except `i`, `x`, `y`, `id`, `ok`,
  `to` (`id-length`).
- `_` does not silence an unused variable: delete it (only an argument or array hole whose position is
  forced may start with `_`).

## State and data flow

- Props down, events up; `v-model` only for a real two-way contract. Contracts are typed
  (`defineProps<…>()`, `defineEmits<…>()`).
- **No provide/inject**, in any form (`tempr/no-provide-inject`): no `provide`/`inject`, no VueUse
  `createInjectionState`/`provideLocal`/`injectLocal`, no reka-ui `createContext`, no `app.provide`. A
  prop relayed through more than one component means the state sits at the wrong owner or the split is
  wrong; fix that instead.
- A feature keeps its state in its own composables, built on VueUse where it has the piece
  (`useAsyncState`, `useEventListener`, `useDebounceFn`). State that distant components or several
  features need lives in a module under `domain/` that consumers import by name; the first time one is
  needed, choose Pinia or VueUse's `createGlobalState`/`createSharedComposable` and record it.
- A composable that takes inputs accepts `MaybeRefOrGetter` and reads them with `toValue()`/`toRef()`
  (the `create-adaptable-composable` skill).
- Requests whose answers can arrive out of order (searches, loads, saves) are numbered with
  `domain/latestRequest.ts`: `createRequestNumber` for a new request, `isLatest` for its answer. A
  hand-written counter fails the lint (`tempr/no-hand-rolled-request-counter`).

## Skills

Before writing Vue code, load the vendored skills in `.omp/skills/` (refreshed by `just skills`):

- `vue-best-practices`: always, with its four must-read references (reactivity, SFC, component data flow,
  composables), and its performance references for lists (`perf-virtualize-large-lists` for long
  lists).
- `vue-testing-best-practices`: for every test.
- `create-adaptable-composable`: for every composable that takes inputs.

tempr's rules win where they disagree:

- provide/inject is forbidden (the skill allows it scoped);
- file length is a hard limit of 300 lines (the skill calls it a review signal);
- the reading order and names above, and the comment budget in `AGENTS.md`;
- tests use Vitest, testing-library and `mockIPC` (no Playwright: the app runs in Tauri, and `just shot`
  is the end-to-end look);
- no Pinia unless the shared-state record chooses it; no SSR, Nuxt, Options API or JSX.

## UI components (shadcn-vue)

- From `frontend/`: `pnpm dlx shadcn-vue@latest add <name>` copies the item into `src/components/ui/`;
  `components.json` configures it. The copied files are ours; run `pnpm format` and `pnpm typecheck`
  after adding one (`exactOptionalPropertyTypes` may refuse registry code). Add an item with the feature
  that uses it: an unused one fails `pnpm dead-code`, and so does a package nothing imports.
- Registry items join class names with the `cn` package (`import { cn } from 'cn'`), installed with the
  first item; use it too.
- `src/styles.css` holds the theme. If the CLI touches it, restore the tokens from git: the theme is ours,
  and Rust's `src-tauri/src/theme/tests.rs` checks its two `--background` lines.
- Colours come from tokens (`bg-background`, `text-muted-foreground`, `bg-primary`), never Tailwind's
  palette. Icons: `@lucide/vue`. Desktop only: `h-dvh`, no safe-area insets.

## Boundary

- `src/backend/` calls the generated `src/generated/bindings.ts` and turns each answer into
  `{ ok: true, value } | { ok: false, message }`; `call.ts` has one sentence per `AppError` kind, so a new
  Rust variant fails `pnpm typecheck` until it has one. Never edit the generated file: change the Rust type,
  then run `just bindings` from the repository root.
- Rules such as length limits live in Rust. Show Rust's refusal; do not validate again here: no `min`,
  `max`, `step`, `required`, `pattern`, `minlength`, `maxlength` on inputs (`lint/input-constraints.ts`,
  part of `pnpm lint`). On a progress bar, meter or slider, where they only shape the display, put
  `<!-- tempr-allow-input-constraint: why -->` directly before the element.
- Dev-only code (timing logs, test hooks) sits behind `import.meta.env.DEV`, so release builds drop it
  (`just release-clean`).
- The dev server must stay on port 1420 (`src-tauri/tauri.conf.json`).

## Tests

- `*.test.ts` beside the code, on Vitest with happy-dom. Render with `@testing-library/vue` and find
  things as a person sees them: by role and accessible name or label, then by text.
- The Tauri boundary is mocked with `mockIPC` from `@tauri-apps/api/mocks` (answer a command, or reject
  with an `AppError` for a refusal); `src/vitest-setup.ts` clears it after each test. No hand-written fake
  backend module.
- One test per behaviour, at the layer that owns it: a refusal's sentence is tested in `backend/`, a
  page's test checks that the page shows a refusal, not each sentence again.

## Checks

From `frontend/`: `pnpm typecheck` (vue-tsc), `pnpm lint` (oxlint over `src`, then the input-constraint
check), `pnpm format` (oxfmt, `.vue` included), `pnpm test`, `pnpm build`, `pnpm dead-code` (knip:
unused files, exports and packages, then again counting only production code, so code that only tests
use shows), `pnpm readability` (the comment budget, banned words in comments and file names, and the
Rust names). `just check` runs them all, the build through `release-clean`, knip through `dead-code`.
