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
  domain/                              frontend-only concepts shared by pages, one module each
  components/ui/                       shadcn-vue items (`@/` = `src/`)
  components/                          our own widgets two pages share
  pages/<page>/                        one folder per screen: <Page>Page.vue, its composables
                                       use*.ts, its sibling components, its tests
```

- A screen is a page folder plus one route in `router.ts`; unknown paths go to `/`. Routes use HTML5
  history: debug builds open at the path in `TEMPR_DEV_ROUTE`, so every screen has a URL.
- Lint-enforced: only `router.ts` imports pages; a page never imports another page nor the root
  (`App.vue`, `main`, `router`) and shares through `domain/` or `components/`; only `backend/` imports
  `src/generated/`. A page folder has no subfolders: the import lint reads `../x` as another page.
- Files appear when the page has that concern, never in a shared `components/` dump.
- Line limit, enforced by `just max-lines`: at most **300 lines per file** under `frontend/` (`.vue`,
  `.ts`, `.js`, `.css`), tests included, the generated bindings excluded. Split by concern, never by
  count: one component per region of the screen, one composable per workflow, plain functions for
  calculations, tests by topic with shared helpers in a sibling `*.fixture.ts`. The next feature then
  touches its own file.

## State and data flow

- Props down, events up; `v-model` only for a real two-way contract. Contracts are typed
  (`defineProps<…>()`, `defineEmits<…>()`).
- **No provide/inject**, in any form (`tempr/no-provide-inject`): no `provide`/`inject`, no VueUse
  `createInjectionState`/`provideLocal`/`injectLocal`, no reka-ui `createContext`, no `app.provide`. A
  prop relayed through more than one component means the state sits at the wrong owner or the split is
  wrong; fix that instead.
- A page keeps its state in its own composables (`use*.ts`), built on VueUse where it has the piece
  (`useAsyncState`, `useEventListener`, `useDebounceFn`). State that distant components or several
  pages need lives in a module under `domain/` that consumers import by name; the first slice that needs
  one chooses Pinia or VueUse's `createGlobalState`/`createSharedComposable` and records it.
- A composable that takes inputs accepts `MaybeRefOrGetter` and reads them with `toValue()`/`toRef()`
  (the `create-adaptable-composable` skill).
- Requests whose answers can arrive out of order (searches, loads, saves) are numbered with
  `domain/latestRequest.ts`: `next` for a new request, `isLatest` for its answer. A hand-written counter
  fails the lint (`tempr/no-hand-rolled-request-counter`).

## Skills

Before writing Vue code, load the vendored skills in `.omp/skills/` (from the Vue team, refreshed by
`just vue-skills`):

- `vue-best-practices`: always, with its four must-read references (reactivity, SFC, component data flow,
  composables), and its performance references for lists (`perf-virtualize-large-lists` for long
  lists).
- `vue-testing-best-practices`: for every test.
- `create-adaptable-composable`: for every composable that takes inputs.

tempr's rules win where they disagree:

- provide/inject is forbidden (the skill allows it scoped);
- file length is a hard limit of 300 lines (the skill calls it a review signal);
- tests use Vitest, testing-library and `mockIPC` (no Playwright: the app runs in Tauri, and `just shot`
  is the end-to-end look);
- no Pinia unless the shared-state record chooses it; no SSR, Nuxt, Options API or JSX.

## UI components (shadcn-vue)

- From `frontend/`: `pnpm dlx shadcn-vue@latest add <name>` copies the item into `src/components/ui/`;
  `components.json` configures it. The copied files are ours; run `pnpm format` and `pnpm typecheck`
  after adding one (`exactOptionalPropertyTypes` may refuse registry code). Add an item with the page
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

## Checks

From `frontend/`: `pnpm typecheck` (vue-tsc), `pnpm lint` (oxlint over `src`, then the input-constraint
check), `pnpm format` (oxfmt, `.vue` included), `pnpm test`, `pnpm build`, `pnpm dead-code` (knip:
unused files, exports and packages, then again counting only production code, so code that only tests
use shows). `just check` runs them all, the build through `release-clean`, knip through `dead-code`.
