# tempr

A desktop app template for macOS and Linux: Tauri 2, Rust, Vue, with the gate (`just check`), generated
IPC types, decision records and an unattended agent workflow (`just overnight`) set up.

## Starting a project

`tempr` is a placeholder chosen to be unique in the tree. For a new app called `myapp`:

```sh
rg -l tempr | xargs sed -i 's/tempr/myapp/g'
rg -l TEMPR | xargs sed -i 's/TEMPR/MYAPP/g'
mv frontend/lint/tempr.js frontend/lint/myapp.js
mv design/icons/tempr.svg design/icons/myapp.svg
mv design/icons/tempr-dev.svg design/icons/myapp-dev.svg
```

Then:

- check the bundle identifier (`com.webry.myapp`, `src-tauri/tauri.conf.json` and
  `tauri.dev.conf.json`) before the first real use: it names the data folder;
- draw the icons in `design/icons` and run `design/icons/export`;
- fill in `docs/product.md` (the vision every agent decides by) and write the first task file from
  `docs/tasks/template.md`.

## Develop

Needs Rust (pinned in `rust-toolchain.toml`), `cargo-tauri` 2, Node 22+, pnpm and `just`, and for
`just dead-code`: `cargo install --locked cargo-shear` and
[hawk](https://github.com/astral-sh/hawk), whose prebuilt release must match the pinned Rust (hawk
0.1.18 for 1.100.0; bump both together):

```sh
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/astral-sh/hawk/releases/download/0.1.18/cargo-hawk-installer.sh | sh
```

```sh
pnpm --dir frontend install
just dev            # desktop window with hot reload, as com.webry.tempr.dev
just check          # the gate: Rust, bindings, frontend
just install        # the release in ~/.local/bin/tempr
```

## Layout

`crates/core` (rules, no I/O) → `src-tauri` (commands) → `frontend` (Vue). The frontend's IPC types are
generated from Rust: `just bindings`.

## Why

Decisions are short records in `docs/decisions`, linked from commits by `Decision: <id>` trailers.
`just why <path>:<line>` finds the ones behind a line.
