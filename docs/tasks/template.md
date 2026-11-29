# Task title

Written YYYY-MM-DD from `docs/product.md` (*The vision*). Ready when the owner has approved everything
under **Approved here**. Run it with `just overnight docs/tasks/<file>.md`.

What the task delivers, in two or three sentences, and the bar it is measured against.

## Before starting

Check these first. If any fails, change nothing and end the run with the failure under **Needs you**.

1. No one else's uncommitted work is in the tree (`git status` shows nothing outside `docs/tasks/`).
2. `just check-head` passes.
3. The screenshot tools are here: `command -v xvfb-run python3 import` finds all three.

## This run

### Approved here

The run does not leave these to the owner; each still gets its record when the slice that implements it
starts.

- **New crates, one per dependency seam:** which, and why each.
- **Dependencies:** which crates and packages may be added.
- **Network:** which hosts the app may talk to; nothing else leaves the machine.
- **Stored formats:** whether they may change freely during this run.

### Never

- What the run must not do, even when it looks like the fastest path.

### Owner checks

Checks the run cannot do (a real account, a device, the Mac). Each becomes one `just` recipe, listed
under **Needs you** with its command.

- **On the Mac:** `just mac-check`.

## Status

Written by the orchestrator when the run pauses or ends: what is done (by commit), what remains, with
done-conditions.

## Facts that shape it

Constraints the slices must respect: limits of outside services, data sizes, platform quirks.

## Decided

Choices already made for this task, each with its reason in one line.

## Open decisions

Choices the run makes and records with `just decision`, with the options known so far.

## Milestones

Each milestone leaves the app working and names what it needs.

### M0: First milestone

- **Part:** what it does, what a person sees.

Done when: the observable result, the checks, the screenshots.

## Done when

Every milestone's slices are committed with `just check` and `just check-head` green, their reviewers'
blockers fixed, their screenshots looked at in both themes, and the **Status** above lists each commit
and the owner checks with their commands.
