# Hand-over: the coordinator run of 2026-12-10 night (TOR-T20, T24; T26 not started)

The run ended at the coordinator's quiet zone with two of its three tickets done and no chat at work. Its decisions:
TOR-Q40 to Q43 in `docs/decisions/process.md`.

## Done

- **TOR-T20** (scale, sheds, bumping): chats 3 to 7 in this run (7 in all), on `main` to 4641f9b. Checked: the files
  against Touches (TOR-Q41), Done when 1 to 5 in the run log, the read of the diff (12 findings, 11 fixed, 1 to
  TOR-T21), closed, row done; full check 221 of 221, `tsc` clean.
- **TOR-T24** (UI kit and HUD): chats 4 to 10 in this run (10 in all), merged as c4eac8d. Checked: the files, the read
  of the diff (6 findings, fixed), round 3 on the iPhone, closed, row done; full check 233 of 233 on the branch and on
  `main` after the merge, `tsc` clean.

## Next: the stretch in the start line

Ready: TOR-T21, T26, T25, T03, T14. Open behind them: T22 (T21), T23 (T03), T30 (T22, T25), T27, T28, T29. Held: T11, T31.
Read from the Touches lines, for the new run's question round:

1. **TOR-T21** (the Farm's map, 3 chats) in the main checkout, the rules lane. Its first chat puts the corrected farm
   numbers into `map-rules.md` first (TOR-Q38).
2. **Beside it TOR-T26** (sound, 2 chats) in a worktree, then **TOR-T25** (meta screens, 3 chats). Never T26 beside T25
   (`src/main.ts`). T21 and T25 both name `docs/design/rules.md`: a shared file to settle in the round (each its own
   section, say).
3. **TOR-T03** (the hero, first chat, likely 3) uses the GPU: its chats 1 and 2 touch only `art/` and
   `docs/sessions/`, so they fit beside T21 or T25, not beside T26. Its build chat holds `src/view/scene.ts` and
   `src/ui/`: not beside T25, and before T23. At most two tickets at once.
4. Not in the line: TOR-T14 (step 8 of the order, `docs/tickets/README.md`), TOR-T22 (add it once T21 is done).

Those four are 9 chats by their rows and likely 11 with T03's [I]; T20 and T24 each ran past twice their first
size, so one coordinator will likely not reach the end.

## Open for the user

- **Delete TOR-T24's five older worktrees and branches?** `claude/tor-t24-9ef8f5`, `-c2-31e2a2`, `-c5-424826`,
  `-c8-171b59`, `-c9-05762f`. Git calls them unmerged, since the work was rebased twice, so it needs the user's OK
  (`git branch -D`). Compared by file content: all that is on them and not on `main`'s history is old versions of
  `docs/tickets/README.md` and `AGENTS.md`. All five are clean; their git-ignored `art/generated/tor_t24_kit/r1/`
  (raw pictures of the kit) exists only in c2, c5 and c8: keep one copy in the main checkout if a picture may be
  redone.
- The empty-to-be folder `.claude/worktrees/tor-t24-c10-aced26` stayed behind ("Permission denied", held by its idle
  session); git has dropped it. Remove it once that session is archived (its `node_modules` is a plain folder, from `npm ci`).
- **Sessions that may be archived**, on the user's yes: TOR-T24's and TOR-T20's chats, TOR-T19's, TOR-T12's, the two
  older coordinators and this one.
- **The lifting animations** (things pass through the saucer at the top): in TOR-T23 as part 6; the coordinator
  recommended leaving it there, and the user has not asked for it sooner.

## What this run learned (for agent-setup, `/setup-promote` started by the user)

- **A turn the user began can start a chat in an existing worktree (`cwd`); a turn a note began cannot.** The way out, a
  new worktree cut from the ticket's branch, cost TOR-T24 four more worktrees. A short user message such as "chat 6?"
  was enough to reuse one.
- **A bare `cd` into a worktree moved the coordinator's session there** for good: use `git -C` and absolute paths.
- **In Git Bash, `git rev-parse "<branch>:<path>"` fails for some paths** (it rewrites the colon):
  `MSYS_NO_PATHCONV=1`.
- **Rebases inside a ticket make its older branches "unmerged"**, so `git branch -d` refuses them at the merge.
- **Sizes:** T20 3 planned, ran 7; T24 2 planned, ran 10; most chats peaked between 261k and 322k. Several ended just
  before handing the user a round.
- **The coordinator's own cost:** about 270k context for two tickets closed, one merge and twelve chats started; the
  weekly limit went from 80% to 83%.

**Model:** Opus, high effort.

```
/coordinator TOR-T21 TOR-T26 TOR-T25 TOR-T03, continuing from HANDOFF.md
```
