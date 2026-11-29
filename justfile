set shell := ["bash", "-euo", "pipefail", "-c"]

web := "pnpm --dir frontend"

# The one gate before a commit.
check: fmt-check clippy arch-check ipc-check max-lines folders readability record-ids dead-code test bindings-check web-typecheck web-lint web-fmt-check web-test release-clean

# The gate on HEAD alone, in a reused worktree under target/: proves the last commit is green by itself.
check-head:
    scripts/check-head

# The desktop app against the dev server, as `com.webry.tempr.dev`: its own data and single instance,
# so it runs beside the installed tempr (`just install`).
dev:
    cargo tauri dev --config "{{ justfile_directory() }}/src-tauri/tauri.dev.conf.json"

# tempr for everyday use: the desktop release in ~/.local/bin with a launcher entry, as `com.webry.tempr`.
install:
    scripts/install

fmt:
    cargo fmt --all
    {{ web }} format

fmt-check:
    cargo fmt --all --check

clippy:
    cargo clippy --workspace --all-targets --all-features -- -D warnings

test:
    cargo test --workspace

# Layer boundaries. tempr-core's direct dependencies are an allowlist: adding one is a decision, not an
# accident. No crate under crates/ depends on Tauri.
arch-check:
    #!/usr/bin/env bash
    set -euo pipefail
    allowed='^(serde|specta|thiserror)$'
    direct=$(cargo tree -p tempr-core -e normal --depth 1 --prefix none | tail -n +2 | cut -d' ' -f1 | sort -u)
    if extra=$(grep -Ev "$allowed|^$" <<<"$direct"); then
        echo "arch-check: tempr-core depends on" $extra "- only serde, specta, thiserror are allowed" >&2
        exit 1
    fi
    for manifest in crates/*/Cargo.toml; do
        crate=$(sed -n 's/^name = "\(.*\)"/\1/p' "$manifest" | head -1)
        deps=$(cargo tree -p "$crate" -e normal --prefix none | cut -d' ' -f1 | sort -u)
        if tauri=$(grep -E '^tauri' <<<"$deps"); then
            echo "arch-check: $crate must not depend on" $tauri >&2
            exit 1
        fi
    done

# Frontend files within 300 lines (tests too), Rust within 600 and its tests within 1000: split by concern
# before a file outgrows it.
max-lines:
    scripts/max-lines

# At most 7 files per folder under frontend/src, tests in a tests/ folder beside the code they test.
folders:
    scripts/folders

# Code a person can read: at most 5 comment lines per 100 lines of code in each file, no banned words
# (frontend/lint/words.json) in comments, file names or Rust names, Rust functions named by a verb.
# The frontend's names are checked by oxlint (`web-lint`).
readability:
    {{ web }} --silent readability

# No decision record id in code or comments: the commit's `Decision:` trailer links it.
record-ids:
    scripts/record-ids

# Copied and near-copied code, for review only: never fails, not part of `check`. `just dupes` for the
# whole tree; `just dupes HEAD` marks the clones the uncommitted work added as [NEW].
dupes ref="":
    scripts/dupes {{ ref }}

# Nothing unused stays: unused Rust dependencies (cargo-shear), unused or needlessly public Rust items
# across the workspace (hawk), unused frontend files, exports and packages, and code only tests use
# (knip). Silencing one of them instead of deleting the code fails too.
dead-code:
    scripts/dead-code

# The production frontend carries no dev-only code (`TEMPR_DEV*`, timing logs): a `vite build`, about a second.
release-clean:
    scripts/release-clean

# IPC rules no compiler sees. A sync Tauri command runs on the main thread and freezes the window.
# `#[specta(type = ...)]` makes the generated types disagree with what serde sends.
ipc-check:
    #!/usr/bin/env bash
    if rg -U --pcre2 -n '#\[tauri::command(?![^\]]*async)[^\]]*\]\s*(?:#\[[^\]]*\]\s*)*(?:pub(?:\([^)]*\))?\s+)?fn\s' src-tauri/src; then
        echo "ipc-check: the commands above are sync; write them as async fn" >&2
        exit 1
    fi
    if rg -n '#\[specta\([^)]*\btype\s*=' crates src-tauri/src; then
        echo "ipc-check: specta type overrides above; send a type whose own Type matches its serde form" >&2
        exit 1
    fi

# Rewrites frontend/src/generated from the Rust types.
bindings:
    cargo run --quiet -p tempr-app --features bindings --bin export-bindings -- frontend/src/generated

bindings-check:
    out=$(mktemp -d) && trap 'rm -rf "$out"' EXIT && \
    cargo run --quiet -p tempr-app --features bindings --bin export-bindings -- "$out" && \
    diff -ru frontend/src/generated "$out"

web-typecheck:
    {{ web }} typecheck

web-lint:
    {{ web }} lint

web-fmt-check:
    {{ web }} format --check

web-test:
    {{ web }} test

# Decision records: `just why` lists them; `just why layered-crates`; `just why src-tauri/src/commands.rs:20`.
why target="":
    scripts/decisions {{ if target == "" { "list" } else { "why " + target } }}

decision +title:
    scripts/decisions new {{ title }}

# A screenshot of the real app (debug build, 1200x800 virtual display) in any state: `just shot [--dark] <png>
# [data folder] [route] [steps or steps file]`, e.g. `just shot /tmp/a.png '' / 'key Down; wait 300'`.
# Rebuilds only when a source changed. See scripts/shot and scripts/drive.
[positional-arguments]
shot *args:
    scripts/shot "$@"

# On the Mac (`just check` cannot cover macOS from Linux): the release app bundle, then launch it.
mac-check:
    {{ web }} install --frozen-lockfile
    cargo tauri build --bundles app
    open target/release/bundle/macos/tempr.app

# An unattended orchestrator on one or more task files, done in the order given, following
# .omp/orchestrator.md; arguments from the first one starting with `-` go to omp.
overnight +args:
    scripts/overnight {{ args }}

# Agent skills vendored into .omp/skills at an upstream commit (default: the latest): the Vue team's
# skills and stop-slop. `just skills` refreshes all, `just skills vue <ref>` one.
skills source="" ref="":
    scripts/skills {{ source }} {{ ref }}
