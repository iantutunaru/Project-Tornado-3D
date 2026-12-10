# Hand-over: the coordinator run of 2026-12-11, 00:42 to 01:30 (TOR-T21 and T26 under way)

The run ended at the coordinator's quiet zone, with no chat at work and no ticket closed. Its decisions: TOR-Q45 to Q48
in `docs/decisions/process.md`, TOR-Q49 in `docs/decisions/design.md`.

## Where the tickets stand

- **TOR-T21** (the Farm's map, 5 chats planned, 3 ran), on `main` to b2d9ae4. The ten levels play on the new map. Read
  by the coordinator: the commits, the ticket's headings and its hand-over. Run by it on `main` at b2d9ae4: `npm test` 245
  of 245, `tsc` clean. Nobody has seen the map in 3D yet. Not done: the user's pick on the two sheets, the look in the
  game, the view, the phone round, the read of the diff, the close.
- **TOR-T26** (sound, 3 chats planned, 2 ran), not merged: branch `claude/tor-t26-c2-6c255f` at 2b18431, worktree
  `.claude/worktrees/tor-t26-c2-6c255f`. The listening page is built; no game code has changed. It waits for the user's
  picks, then the build.
- **TOR-T03** and **TOR-T25**: not started.

## Next

1. **Start both at once, on the user's first message** (a turn the user began can start a chat in an existing
   worktree, so T26 needs no new one). TOR-Q45 to Q48 settle the order, the shared files, the GPU and the limits: a new
   round asks only what is new.
   - TOR-T21 chat 4, main checkout: the pick on `art/sheets/TOR-T21-maps-1to5.png` and `TOR-T21-maps-6to10.png`, the look
     in the game, the view.
   - TOR-T26 chat 3, `cwd` the worktree above, `use_worktree` false: the picks (text, or the newest
     `docs/sessions/events/*_TOR-T26-picks_*.json` there), then the build. The page's server on port 4181 was started by
     its chat 2 and must stop before the chat starts its own.
2. **After TOR-T26 is merged:** TOR-T03 with its build, then TOR-T25, each in a new worktree (TOR-Q45). T26 will need a
   line in `.worktreeinclude` for its git-ignored sound files: check it at the merge, with the files copied to the main
   checkout first, since removing the worktree deletes them.
3. **After TOR-T21 is done:** TOR-T22, rewritten as ten more rural levels (TOR-Q49), in the rules lane. Never beside
   TOR-T14, T25 or T30.
4. **Then the index's order** (TOR-Q48: the coordinators run on until the project is complete): TOR-T23 (after T03),
   T30, T14, T27, T28, T29. TOR-T11 is held until just before publishing (TOR-Q18) and needs the user's player 2.

## Open for the user

- The pick on TOR-T21's two sheets; levels 6, 8 and 10 have wide woods with nothing to lift.
- The picks on TOR-T26's listening page.
- At the computer: the app's browser pane asks for an approval before `tor-dev` may open (chat 3's request timed out).
- 20 levels are kept for "up to level 21": the user was told and has not corrected it.
- May be archived on the user's yes: TOR-T21's chats 1 to 3, TOR-T26's chats 1 and 2 (chat 2 once its server is stopped), the older
  coordinators, TOR-T19's and T12's chats. Archiving TOR-T26's chat 1 also frees its empty folder
  `.claude/worktrees/tor-t26-0a31ee` ("Permission denied" at its removal); then remove the folder.

## What this run learned

- **Private facts in research files:** TOR-T26's chat 1 wrote the user's order details into a tracked file. Taken out
  of the branch's commits at the user's word; a search over every branch finds none. A copy stays in `/private/`, which git
  ignores. Read a research file for such lines before a merge.
- **Every ticket chat starts at about 130k of context** (TOR-T26's chat 2 read 130k after 17 calls), so a chat has about
  130k of work before its quiet zone: TOR-T21's chat 1 spent it on reading alone. Hand-overs that name what to read helped.
- **The coordinator's cost:** 254k context for five chats started, two tickets moved on, one decision on the scope; the
  weekly limit went from 83% to 84%. Chats' peaks: T21 297k, 331k, 305k; T26 311k, 289k.

**Model:** Opus, high effort.

```
/coordinator TOR-T21 TOR-T26 TOR-T03 TOR-T25 TOR-T22 TOR-T23 TOR-T30 TOR-T14 TOR-T27 TOR-T28 TOR-T29, continuing from HANDOFF.md
```
