# Hand-over: the coordinator run of 2026-12-10 evening (TOR-T19, T24, T20, T26)

The run handed over at its quiet zone with TOR-T19 done; TOR-T24 and TOR-T20 then handed over their chats 3 and 2, so
both wait for their next chat. Its decisions: TOR-Q35 to Q39 in `docs/decisions/process.md`.

## Done

- **TOR-T19** (pull and aim), ran 3 chats, on `main` (c5f3d74 to 87b8393). Checked by the coordinator: files
  against Touches (plus `tools/noclock_probe.ts`, `docs/design/backlog.md`, no clash), Done when 1 to 5 in the run
  log, ticket in `closed/`, row done; the read of the diff (9 findings, 8 fixed, 1 to the backlog) and a read of
  the fixes (6, 5 fixed); full check on `main` 199 of 199, `tsc` clean, 5 s. Passed on to the user, not yet
  answered: the test bot holds only over things a straight pass would drop, narrower than TOR-T19-Q9's words; the
  chat read it as within Q9.

## Handed over, next chat due (no chat of this run is at work)

- **TOR-T20** (scale, sheds, bumping), now 5 chats planned, chat 2 handed over on `main` (00a8fcd, 7bc3e49,
  peak 280k): scale C and the Shelter picked (TOR-T20-Q9, Q10), a footprint radius per kind in the sim. Chat 3
  re-spaces the patch templates, builds the shed, then bumping. Its Touches line says "not `place.ts`'s patches",
  yet chat 2 changed `place.ts` and levels 5, 6, 9 and 10 (logged as TOR-T20-Q2): read that at its check. Full
  check on `main` after chat 2: 201 tests, 200 pass, 1 todo (planned, until chat 3), `tsc` clean.
- **TOR-T24** (UI kit and HUD), now 4 chats planned ("likely 6 [I]"), chat 3 handed over on
  `claude/tor-t24-c2-31e2a2` in the worktree `.claude/worktrees/tor-t24-c2-31e2a2` (a63452c, peak 279k): step
  1250 of the style model, both fonts, the kit's pictures for sheet 1's three options; chat 4 re-cuts them before
  the user's sheet pick. That branch holds chat 1's commits too (it was cut from `claude/tor-t24-9ef8f5`, whose
  worktree `.claude/worktrees/tor-t24-9ef8f5` is idle). Not rebased. The GPU is free and ComfyUI stopped.

## Next

1. **TOR-T20** chat 3 in the main checkout, from its `## Handoff`; it never runs beside TOR-T14 or TOR-T22.
2. **TOR-T24**: its chat 4, beside TOR-T20, continues in `.claude/worktrees/tor-t24-c2-31e2a2` (start it on a turn the user began,
   with `cwd` that folder: a turn begun by a note can start sessions only in the project's own folder). At its
   close, rebase `claude/tor-t24-c2-31e2a2` onto `main` (TOR-Q33's rules: `main`'s `metrics.md` and Durations
   line, then `usage.py` again; placeholder `TOR-T24-n` ids renumbered), full check in the worktree, merge
   `--no-ff`, full check on `main`, then remove both worktrees and both branches (`claude/tor-t24-9ef8f5` is an
   ancestor, so `git branch -d` takes it).
3. **TOR-T26** (sound) in a new worktree once TOR-T24 is merged and off the GPU, beside TOR-T20 (shared
   `art/sheets/` and `docs/sessions/`, each its own files, TOR-Q37); never beside TOR-T25 (`src/main.ts`).
   Ports 5181 and 4181 for the worktree (TOR-Q36).

## Open for the user

- The TOR-T19-Q9 hold point above: keep as built, or reopen.
- Idle sessions that may be archived: the last run's coordinator and its TOR-T12 chats, and this run's finished
  chats (TOR-T19 chats 1 to 3, TOR-T24 chats 1 to 3, TOR-T20 chats 1 and 2), on the user's yes.

## What this run learned (for agent-setup, `/setup-promote` started by the user)

- **`.worktreeinclude` works in the app** (TOR-Q36, option B): `art/synty-converted/*` and `.cert/` arrived in
  both new worktrees; `npm ci` (16 s) and the build passed. Git-ignored files a chat makes in a worktree (the
  reference screenshots) do not travel to a worktree cut from its branch: chat 2 copied them by hand.
- **A note-begun turn could not start a session with `cwd` another worktree** ("it can only start sessions where
  this one runs"); a new worktree cut from the ticket's branch worked (TOR-T24 chat 2), and `cwd` worked on a
  turn the user began (chat 3).
- **Chats end turns on "a helper or a watch is running"** despite the brief (6 such notes); each woke itself later
  and reported. Harmless, but each costs the coordinator a turn.
- **The long-run guard wants `COORDINATOR_WAIT=1` as the command's very first token**: a `cd ... &&` in front was
  refused; `COORDINATOR_WAIT=1 bash -c 'cd ... && ...'` passed.
- **Sizes grew again**: TOR-T19 2 to 3, TOR-T24 2 to 4, TOR-T20 3 to 4; every first chat peaked at 271k to 288k.
- **The coordinator's own cost**: about 245k context for one ticket closed and nine chats started; the weekly
  limit went from 78% to 79% at the last read.

**Model:** Opus, high effort.

```
/coordinator TOR-T20 TOR-T24 TOR-T26, continuing from HANDOFF.md
```
