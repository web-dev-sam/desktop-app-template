# Frontend folders by feature, at most seven files

- Status: accepted
- Date: 2026-11-29
- Trace: omp session 01a226bf-3b09-7123-a9b7-6667131c572b

## Context

The Vue decision put each screen in a flat `src/pages/<page>/` folder, and a lint forbade subfolders,
because it read any `../x` import as one from another page. A busy screen then grows a folder of
twenty files: components, composables, helpers and tests side by side, which a person scans rather
than reads.

## Options

- **Flat page folders (as before)**: simple; folders grow without bound.
- **Folders by kind at the top** (`src/components`, `src/composables` for everything): a feature's
  files scatter across the tree.
- **Folders by feature, kinds inside, a file limit per folder.**

## Decision

The third. `src/features/<feature>/` holds the page and its test at its root, and `components/`,
`composables/`, `utils/` below, each created with its first file. Any folder under `frontend/src` holds
at most 7 files, tests included (`just max-files`); an eighth splits the folder by concern or the
feature into smaller ones. `tempr/feature-imports` replaces the page regexes: it resolves each import
and refuses one feature importing another or the root, and anything but `router.ts` importing a
feature. This changes the page-folder part of `2026-11-29-vue-for-the-frontend`; the rest stands.

## Consequences

A person finds a feature's parts by kind in one place, and no folder outgrows a glance. Tests count
toward the limit, so a folder of three components and their tests is nearly full: features split
early. Shared code still lives in `src/domain` and `src/components`.
