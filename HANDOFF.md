# Hand-over: the coordinator run of 2026-12-11, 01:34 to 02:15 (TOR-T21 and T26, each before its phone round)

The run ended near the coordinator's quiet zone, with no chat at work and no ticket closed. Its decision: TOR-Q50 in
`docs/decisions/process.md` (after the map, levels 11 to 20 before home and the shop).

## Where the tickets stand

Run by the coordinator at 02:09, with no chat at work: the full check, 265 of 265 on `main` at 79286b5 and 243 of 243 on
TOR-T26's branch at a6cae67, `tsc` clean on both. Read by it: each chat's commits, headings and hand-over.

- **TOR-T21** (the Farm's map, 8 chats planned, 6 ran), on `main` to 79286b5. The maps are approved (Q7); fields, hedges,
  woods, ponds, the road through the wall and our own wall (Q8, Q9) are built. Left: the pack's wall out of the bundle, the
  phone round (chat 7), the read of the diff and the close (chat 8). The frame rate is not measured: the worst view is 822k
  triangles by chat 6's count.
- **TOR-T26** (sound, 5 chats planned, 4 ran), not merged: branch `claude/tor-t26-c2-6c255f` at a6cae67, worktree
  `.claude/worktrees/tor-t26-c2-6c255f`. The sounds are built in, the read of the diff is done and its faults fixed. Left: the
  round check, the phone round, the close (chat 5). Nobody has heard it in the game yet. Its open question: on an iPhone a
  first level flown in one long drag may stay silent.
- **TOR-T03, T22, T23, T25, T30, T14, T27, T28, T29**: not started.

## Next

1. **Start both at once, on the user's first message.** TOR-T26's chat needs the user's turn: a start with `cwd` is
   refused on a turn a note began (tried at 01:55, "it can only start sessions where this one runs").
   - TOR-T21 chat 7, main checkout, from its hand-over. Ports 5180, 4180, and 4444 for the phone.
   - TOR-T26 chat 5, `cwd` the worktree above, `use_worktree` false, from its hand-over. Ports 5181, 4181, and 4443 for the
     phone. Agreed for it: `.worktreeinclude`, `AGENTS.md` (the "Builds" line, the gotcha, Durations), `docs/design/backlog.md`.
   Both end in a round on the same iPhone: tell the user which to fly first, and that the sound build has the old maps.
2. **At TOR-T26's merge:** copy its git-ignored `art/audio/game/packs.bin`, `art/audio/takes/` and `art/audio/page/` to the
   main checkout before the worktree goes, and check `.worktreeinclude` has the line `art/audio/game/packs.bin`. Read the
   branch's diff from `c76bc0d` for private facts and pack files: the repo is public.
3. **After TOR-T26 is merged:** TOR-T03 in a new worktree (TOR-Q45); that start needs no message from the user. A new
   worktree needs the main checkout's `art/synty-converted/farm_kinds.glb` (fence posts, wheat), which `.worktreeinclude` copies.
4. **After TOR-T21 is done:** TOR-T22 beside TOR-T03, then beside TOR-T23. TOR-T25 after TOR-T22 and TOR-T03, beside
   TOR-T23 (TOR-Q50). Then TOR-T30, T14, T27, T28, T29. TOR-T11 stays held (TOR-Q18).
5. TOR-Q45 to Q50 settle the order, the shared files, the GPU and the limits: a new round asks only what is new.
6. **For TOR-T25's brief:** `docs/design/rules.md`, section 8, still says "settings (sound on and off)"; TOR-T26-Q12 made it
   two volume sliders.

## Open for the user

- The two phone rounds above.
- The weekly limit stood at 85% at 02:09 and resets on 2026-12-11 at 23:00. TOR-Q48 sets the stops aside, but extra usage
  is off, so at 100% the chats stop.
- **Archiving.** Agreed and still open: the coordinator of 00:42 (`local_3194d120-852f-4e36-99ae-49852d52273d`), only after
  TOR-T26's merge, since archiving it takes TOR-T26's chat 2 along and may clean up the worktree in use. To ask for: this run's
  coordinator and TOR-T21's chats 4 to 6, TOR-T26's chats 2 to 4 (the same merge first), TOR-T12's chats.

## What this run learned

- **`archive_session` in auto mode** is refused at first, because a hook adds a `session` label; the same call with exactly
  the input the refusal quotes goes through (10 of 10).
- **The full check's marker** `COORDINATOR_WAIT=1` has to open the command, or the long-run guard refuses the timeout.
- **A chat whose hand-over names what to read builds; one without it only reads.** TOR-T21's chat 4 read every view file and
  built nothing (288k); chats 5 and 6 kept to a list and built.
- **Cost:** about 250k of context for six chats started; the weekly limit went from 84% to 85%. Peaks: T21 288k, 291k, 272k;
  T26 305k, 278k.

**Model:** Opus, high effort.

```
/coordinator TOR-T21 TOR-T26 TOR-T03 TOR-T22 TOR-T23 TOR-T25 TOR-T30 TOR-T14 TOR-T27 TOR-T28 TOR-T29, continuing from HANDOFF.md
```
