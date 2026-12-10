# Hand-over: the coordinator run of 2026-12-10 (TOR-T16, T17, T18, T15)

The run ended with all four tickets done and merged into `main`. The full check passed on `main` after every merge
(`npm test` 184 of 184, `tsc` clean). Its decisions: TOR-Q32 to Q34 in `docs/decisions/process.md`. Nothing is
running and no worktree is left.

## Open, for the next coordinator's round

1. **Worktrees can't run the game.** A worktree gets no `node_modules` and none of the git-ignored Synty models
   (`art/synty-converted/*`), so in this run only docs tickets went second in a pair. TOR-T19, T20, T24 and T26
   all build and run the game. AGENTS.md's Coordinator list says "Worktree needs: nothing", which is no longer
   true. Options for the round: a `.worktreeinclude` listing `art/synty-converted/*.glb` and `*.png`, plus
   `npm ci` as the install command, tried once in a scratch worktree before the first start; or code tickets
   one after another. The Synty files stay local either way (AGENTS.md, Safety).
2. **Overlaps in the order TOR-Q31 planned.** TOR-T19 and TOR-T24 do not overlap, so they can pair (step 3).
   TOR-T20 and TOR-T26 both write `art/sheets/` and `docs/sessions/`, and TOR-T26 shares those with T19 and
   T24 as well. Each ticket writes its own files there, so the round can add both folders to the list's "Shared
   files" ("each ticket its own files"), or run TOR-T26 alone. TOR-T24 and TOR-T26 both want the GPU (the image
   tool, music made locally), so they never pair (TOR-Q31).
3. **The farm numbers in `docs/research/map-rules.md`** (the tickets index's Notes, from TOR-T17's read of the
   diff): a script bug inflated some figures. The user decides whether they are corrected before TOR-T21 builds
   from them (recommended). That's a few lines, inside TOR-T21 or in a short chat. It does not block T19, T20, T24
   or T26.

## What this run learned about the app (for agent-setup, `/setup-promote` started by the user)

- **The first worktree was cut from the old `origin/main`** (d5de782, 128 commits behind), although
  `source_branch` named the local `main`. Later worktrees from `main` and from local-only branches were cut
  right. Every worktree brief asks the session to check its HEAD first and fast-forward if needed.
- **A turn begun by a session's note can't start a session in another folder** ("it can only start sessions
  where this one runs"). So a rebase or a chat 2 for a worktree ticket went to a fresh worktree cut from the
  ticket's branch (this worked twice), or waited for a turn the user began, where `cwd` worked.
- **Three of four 1-chat tickets ran 2 chats.** Each first chat passed its quiet zone (251k to 283k); the
  research tickets spent it on sources and screenshots.
- **One close skipped the read of the diff** on research scripts it filed as "docs only" (TOR-T17). The next
  run's briefs should say that committed scripts count as code and get the read.

**Model:** Opus, high effort.

```
/coordinator TOR-T19 TOR-T24 TOR-T20 TOR-T26, continuing from HANDOFF.md
```
