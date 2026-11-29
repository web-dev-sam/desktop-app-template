# No provide or inject in the frontend

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a2264d-429a-75ff-a209-249d5ad96e4f

## Context

`provide`/`inject` hands a value to any descendant without it appearing in the props in between. The
`vue-best-practices` skill allows it, typed and scoped, when intermediate components only relay a
dependency. The owner forbids it: a component's dependencies must be readable from its props, events
and imports, so an agent changing one component can see everything that reaches it, and a test can
render a component without rebuilding the tree of providers above it.

## Options

- **Typed, scoped provide/inject (the skill's advice)**: less prop relaying; dependencies invisible at
  the use site, tests need providers, and lookups fail at run time instead of in the typecheck.
- **Forbidden, enforced by lint**: props down and events up; shared state through a composable or store
  a module imports by name.

## Decision

Forbidden in tempr's own code, by `tempr/no-provide-inject` (oxlint, `frontend/lint/tempr.js`):
importing `provide` or `inject` from `vue`, VueUse's `createInjectionState`, `provideLocal` and
`injectLocal`, reka-ui's `createContext`; calling `.provide(...)` or `.inject(...)` (`app.provide`);
`provide`/`inject` options in `defineComponent` or `defineOptions`. Libraries using it inside
(vue-router's `useRoute`, reka-ui's components) are fine: their contract is their API.

Relaying a prop through more than one component is a signal to move state to its owner or split the
component differently. State that several distant components need lives in a module the consumers
import explicitly; the first slice that needs one chooses its form (Pinia or VueUse's
`createGlobalState`/`createSharedComposable`) and records it.

## Consequences

Data flow is visible in types and imports, and components test alone. Some props pass through one
level more than they would otherwise. A shadcn-vue item that relies on `createContext` must be
rewritten with explicit props before it is used.
