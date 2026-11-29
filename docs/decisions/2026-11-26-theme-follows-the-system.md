# Theme follows the system

- Status: accepted
- Date: 2026-11-26
- Trace: omp session 01a219ac-537f-73d5-a30d-4e37e5f006d3

## Context

Decided in caldr, carried over with caldr's look. The app should follow the system's light or dark
setting. Both webviews report it to CSS: WebKitGTK through GTK (tao sets
`gtk-application-prefer-dark-theme` from the desktop portal when the window has no `theme`), macOS's
WKWebView through the app's appearance. Before the page paints, the window and webview backgrounds
show, and `backgroundColor` in `tauri.conf.json` is one fixed colour. caldr first shipped dark only,
which put a dark app on a light desktop.

## Options

- **One fixed theme**: one theme to check, but wrong on half the desktops.
- **Class toggle on `<html>` set by script**: needed only for an in-app override; until then a script
  that can disagree with the media query.
- **`prefers-color-scheme` in CSS**: no script, follows a change at once, tokens chosen per scheme.
- **Window colour from the frontend**: runs only after the page has loaded, which is after the flash
  it should prevent, and needs extra capabilities.
- **Window colour from Rust**: set in `setup` before the first frame from the window's theme, again on
  `ThemeChanged`.

## Decision

`prefers-color-scheme` selects the token set; the window theme stays unset. Rust paints the window
with the theme's background (`src-tauri/src/theme.rs`), so a dark system never sees a white frame and a
light one never a dark frame. Lexend Deca is bundled (`@fontsource-variable/lexend-deca`): offline,
one variable file. One accent colour (`--primary`); neutrals carry a faint cool tint.

## Consequences

Every screen must be looked at in both schemes (`just shot --dark`); colours in views come from tokens
only, never Tailwind's palette. Colours that are data (a user's tag colour) are not theme: they get
light and dark shades of their own. The two background colours live in `styles.css` and in `theme.rs`
and must change together (a Rust test checks). On Linux without a desktop portal the window colour
falls back to light. An in-app theme choice will add a class on `<html>`, a setting, and `set_theme`
on the window.
