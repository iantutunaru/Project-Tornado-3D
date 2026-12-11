# Hand-over: the coordinator run of 2026-12-11, 19:47 to 23:30 (TOR-T25 and TOR-T23 done and merged)

The run ended at the coordinator's quiet zone, with no chat at work. The run's decisions: TOR-Q45 to Q57 (new: Q57). A new round asks only what is new.

## Where the tickets stand

Full check by the coordinator after the last merge: 372 of 372 on `main` at d4b1164, `tsc` clean.

- **TOR-T25** done (aa6fd40, 6 chats; phone round 12 of 12; the read of the diff: 8 found, 7 fixed, 1 to the user, now TOR-Q57).
- **TOR-T23** done and merged (d4b1164, 7 chats; round 3 met the frame bar in play on levels 6 and 10, Safari and Chrome). Its branch is deleted.
- **TOR-T30** ready, next. It now also lights home's green mark only after the first Upgrades screen (TOR-Q57: Touches line and Done when 6).
- **TOR-T33, T14, T27, T32, T28, T11, T29**: not started, one at a time in this order (TOR-Q50, Q51, Q55, Q56), all in the main checkout.

## Next

1. **Start TOR-T30** in the main checkout (2 chats). For its brief: on level 4 the low bot won 85% with no upgrades and 57% with the expected ones, 40 runs each, cause
   unknown (TOR-T25's run log); the levels use the upgrades the player owns.
2. **For TOR-T32's brief**, from TOR-T23's read of the diff and round 3: per-frame memory churn in `react.ts` and the saucer's motion (not measured); whether the haze on
   levels 1 to 10 adds a second shader build for the card pictures (not settled); Chrome's first try of a page had one second under 50 after the load (45 on level 6, 47 on
   level 10), cause unknown. The bar held in play, so TOR-T32 keeps its place (TOR-Q51).
3. **TOR-T23 changed `src/sim/sim.ts`** (the `bump` event's `hit`, for the view only): checked at the merge, it changes nothing the movement or the batches use.

## Open for the user

- **Player 2:** a person who has not played the game, for one session once TOR-T28 is done (TOR-Q55).
- **Index notes from TOR-T25:** a notch of a few pixels by the cat's left ear in the cheer (fix in `art/hero/pack.py` if seen).
- **A preview server on port 4180** (process 33460) was running at 22:15 and was not started by this run's chats; stop it if it is yours.
- **Archiving**, on the user's yes: the chats of T23 (chats 1 to 7) and T25 (chats 1 to 6), and the coordinators `local_22e5ed67-...`, `local_a1046bdd-...` and this one
  (`local_1667e34c-...`). Earlier lists still stand (T03, T12, T21, T22, T26; the coordinator of 00:42).
- **Three empty folders** git no longer knows: `.claude/worktrees/tor-t03-86bf65`, `tor-t26-c2-6c255f` and `tor-t23-055c3b`. Remove each once its ticket's chats are archived.
- `main` is 42 commits ahead of `origin/main` with this one; the user pushes.

## What this run learned

- **Worktree starts:** a start with `cwd` a worktree on a turn a note began was refused: "Nothing started: that folder is a worktree or lies inside a folder this session works
  in". The same call went through on each of the user's messages (four times).
- **Notes that are not reports:** a chat waiting on its own background play check sends a note ("still running"); its report follows by itself.
- **Chats still run out of room:** T23's chats 4 to 7 peaked at 290k, 261k, 272k and 222k; T25's chats 4 to 6 at 315k, 291k and 213k. Sizes grew again: T25 to 6 chats, T23 to 7.
  The round first in each brief worked: every chat put its round or questions to the user.
- **A bare `cd` into a worktree** moved the coordinator's folder once; `git -C` and `bash -c` keep it.
- **Cost:** about 265k of context for nine chats started and two merges.

**Model:** Opus, high effort.

```
/coordinator TOR-T30 TOR-T33 TOR-T14 TOR-T27 TOR-T32 TOR-T28 TOR-T11 TOR-T29, continuing from HANDOFF.md
```
