# Hand-over: the coordinator run of 2026-12-10 evening (TOR-T19, T24, T20, T26)

The run handed over at its quiet zone with TOR-T19 done and TOR-T24 and TOR-T20 waiting on the user's picks in
their own sessions. Its decisions: TOR-Q35 to Q39 in `docs/decisions/process.md`.

## Done

- **TOR-T19** (pull and aim), ran 3 chats, on `main` (c5f3d74 to 87b8393). Checked by the coordinator: files
  against Touches (plus `tools/noclock_probe.ts`, `docs/design/backlog.md`, no clash), Done when 1 to 5 in the run
  log, ticket in `closed/`, row done; the read of the diff (9 findings, 8 fixed, 1 to the backlog) and a read of
  the fixes (6, 5 fixed); full check on `main` 199 of 199, `tsc` clean, 5 s. Passed on to the user, not yet
  answered: the test bot holds only over things a straight pass would drop, narrower than TOR-T19-Q9's words; the
  chat read it as within Q9.

## Running (each waits on the user in its own session; their notes come to the old coordinator's chat, not yours)

- **TOR-T24** (UI kit and HUD), 4 chats planned, chat 3 in the worktree
  `.claude/worktrees/tor-t24-c2-31e2a2` on branch `claude/tor-t24-c2-31e2a2` (session
  `local_be036119-2cf3-4958-8a8e-57a7d11c8826`): the style model's step pick and three questions. That branch
  holds chat 1's commits too (it was cut from `claude/tor-t24-9ef8f5`, chat 1's, whose worktree
  `.claude/worktrees/tor-t24-9ef8f5` is idle). Not rebased yet. It uses the GPU.
- **TOR-T20** (scale, sheds, bumping), 4 chats planned, chat 2 in the main checkout (session
  `local_53ad9cf9-6c90-4b10-86bc-a0e38f7a10ca`): the sheet's pick (its Q9, the scale). Commits on `main` from
  fb71424.

Read each one's state from `list_sessions` (linked to the old coordinator, not to you) and from its ticket file:
`active` with a filled `## Handoff` means its next chat is due.

## Next

1. **TOR-T20**'s next chat in the main checkout when its chat 2 hands over; it never runs beside TOR-T14 or TOR-T22.
2. **TOR-T24**: its chat 4 continues in `.claude/worktrees/tor-t24-c2-31e2a2` (start it on a turn the user began,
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
  chats (TOR-T19 chats 1 to 3, TOR-T24 chats 1 and 2, TOR-T20 chat 1), on the user's yes.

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
- **The coordinator's own cost**: about 232k context for one ticket closed and seven chats started; the weekly
  limit went from 78% to 79% at the last read.

**Model:** Opus, high effort.

```
/coordinator TOR-T20 TOR-T24 TOR-T26, continuing from HANDOFF.md
```
