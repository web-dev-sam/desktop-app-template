# What tempr should be

The owner's view, for anyone deciding something a task does not spell out. Code rules live in
`AGENTS.md`; a functional scope, once there is one, lives beside this page and wins over everything else
here. This page is about who the app is for, how it should feel, and how to decide when nobody says.

Fill in every section before the first `just overnight`: agents running alone decide by it.

## What it is

One paragraph: what the app does, on which platforms (macOS and Linux), and what it never does.

## Who it is for

Who uses it first, what they already know, how much data they bring. Who else must still understand
every screen on first sight.

## The vision

Three things at most, and every decision is measured against them. For each: a heading, one sentence
on why it matters, then the concrete rules that follow from it (what a screen must show, what it must
survive, what it must never do).

### Visually minimal

Kept from the template's look; change it if the app needs another.

- Content first, chrome quiet: borders, shadows, icons and colour are there only when they carry
  meaning.
- Lexend Deca, tinted neutrals, one accent colour (`--primary`) for the one thing to do next, light or
  dark following the system.
- Progressive disclosure: details appear on selection or hover, not all at once. No badge, chip or
  banner that does not change what the person does next.
- No empty states that lecture, no tutorials, no onboarding tours, no celebratory animation. Motion
  only where it explains.

## How it should feel

- **Instant.** Local actions feel immediate; changes never wait for the network.
- **Not designed down.** Assume a competent user: compact layouts, dense information where it helps, no
  oversized controls.
- **No surprises.** What the app must never do behind the person's back.

## How the code should age

Six months from now, someone adds a page or a feature without touching the others, and reads a file
without needing its history. The rules in `AGENTS.md` protect that. Where they do not settle a question:
boring over clever, delete before adding, one way to do each thing, and a claim about speed comes with
a number.

## Deciding without the owner

When a task leaves a choice open:

1. Ask: does this help the person this app is for do what it exists for, faster and with more
   confidence? If not, leave it out.
2. Break ties in this order: safety (no data lost, nothing done behind the person's back), usefulness,
   intuitiveness for a first-time user, visual minimalism.
3. Take what an expert finds fastest and a newcomer can still find, with the fewest controls,
   reversible over irreversible.
4. If someone could reasonably have chosen differently, record it with `just decision`.
