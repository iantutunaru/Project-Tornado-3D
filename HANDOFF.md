# Hand-over: the coordinator run of 2026-12-11, 10:58 to 13:20 (TOR-T21 and T26, each at its second phone round)

The run ended near the coordinator's quiet zone, with no chat at work and no ticket closed. No new project-wide decision.

## Where the tickets stand

Run by the coordinator at 13:18 to 13:20: the full check, 278 of 278 on `main` at e6dc1ed and 243 of 243 on TOR-T26's branch at 51087da,
`tsc` clean on both.

- **TOR-T21** (the Farm's map, 12 chats planned, 11 ran), on `main` to e6dc1ed. Round 1 missed the frame bar (54 to 57 fps at the biggest
  saucer, bar 58) and the look past the wall; the user's picks (Q12 to Q14: sparser woods, darker land past the wall, shadows under everything)
  are the game's look. **Phone round 2 is with the user now**, in chat 11's session (`local_94a2c9c6-4339-49db-b3df-273c0d639fc9`, 230k,
  servers on 4180 and 4444; leave them). Its files land untracked in `docs/sessions/`: they are that chat's to commit. Left: the round's results, a fix if the
  bar is missed again (the round's three stands say which part costs), the read of the diff, the close.
- **TOR-T26** (sound, 8 chats planned, 7 ran), not merged: branch `claude/tor-t26-c2-6c255f` at 51087da, worktree
  `.claude/worktrees/tor-t26-c2-6c255f`. The picked music, the softer sounds, the tap hint and the buttons' tick are built, the diff is read and its
  eight findings fixed. Left: phone round 2 (9 rows, about 9 minutes, checked), the close. A trial merge into `main` at e6dc1ed had no conflict.
- **TOR-T03, T22, T23, T25, T30, T14, T27, T28, T29**: not started.

## Next

1. **On the user's first message, typed in the desktop app: start TOR-T26 chat 8**, `cwd` the worktree above, `use_worktree` false, from its
   hand-over (the round, then the close). Ports 5181, 4181, and 4443 for the phone. That start is refused on a turn a note began and on a message
   sent from the phone ("working over Remote Control", 12:45).
2. **TOR-T21:** chat 11's note goes to the run before this one, not to you. Subscribe with `SendMessage` to its session, `notify_when_idle` true and no
   message; or read `git log` and the ticket's `## Handoff` when the user says the round is answered. When it hands over: chat 12, main checkout.
3. **When TOR-T26 is done:** have it rebase onto `main`, check, merge (`--no-ff`). Before the worktree goes, copy its git-ignored
   `art/audio/game/packs.bin`, `art/audio/takes/` and `art/audio/page/` to the main checkout; without `packs.bin` the lifts, the farmer, the bump, the drop and the
   goal are silent. Read the branch's diff from `c76bc0d` for private facts and pack files: the repo is public. TOR-T21's round keeps its own build.
4. **Then TOR-T03** in a new worktree (TOR-Q45), `source_branch` `main`. `.worktreeinclude` brings the Synty models, `.cert/` and `packs.bin`; then `npm ci`.
5. **After TOR-T21 is done:** TOR-T22 beside TOR-T03, then beside TOR-T23. TOR-T25 after TOR-T22 and TOR-T03, beside TOR-T23 (TOR-Q50). Then TOR-T30,
   T14, T27, T28, T29. TOR-T11 stays held (TOR-Q18). TOR-T21 holds `src/view/scene.ts` and `light.ts` (the shadows): never beside TOR-T14 or TOR-T23, nor
   TOR-T03's build chat; TOR-T03's chats 1 and 2 touch only `art/` and `docs/sessions/`.
6. TOR-Q45 to Q50 settle the order, the shared files, the GPU and the limits: a new round asks only what is new.
7. **For TOR-T25's brief:** `docs/design/rules.md`, section 8, still says "settings (sound on and off)"; TOR-T26-Q12 made it two volume
   sliders. Its new buttons take the iPhone's tick from `src/audio/haptics.ts`.

## Open for the user

- TOR-T21's phone round 2 (being flown), then TOR-T26's; in it the words `Tap for sound` are to be agreed.
- The weekly limit stood at 86% at 12:48 and resets on 2026-12-11 at 23:00. TOR-Q48 sets the stops aside, but extra usage is off: at 100% the chats stop.
- **Archiving**, all after TOR-T26's merge, since it may clean up the worktree in use. Agreed: the coordinator of 00:42
  (`local_3194d120-852f-4e36-99ae-49852d52273d`). To ask for: the coordinators of 01:34 (`local_0c298999-c65d-49ce-b884-bed63a39235d`) and of this run
  (`local_33130efc-de4e-4507-8b66-67bc16f46877`) with their TOR-T21 and T26 chats, and TOR-T12's chats.

## What this run learned

- **`archive_session` in auto mode** is refused at first, because a hook adds a `session` label; the same call with exactly the input the refusal
  quotes goes through (10 of 10, the run before).
- **The full check's marker** `COORDINATOR_WAIT=1` has to open the command. Read the counts with `grep -E "(tests|pass|fail) [0-9]+$"` from a file:
  a first filter matched nothing and showed no counts at all.
- **A phone round brings about two chats back.** Both tickets grew after round 1 (T21 from 9 to 12, T26 from 5 to 8): size a ticket with a look or a sound to judge for it.
- **Cost:** about 255k of context for eight chats started; the weekly limit went from 85% to 86%. Peaks: T21 290k, 292k, 293k, 289k, 230k so far;
  T26 278k, 296k, 315k.

**Model:** Opus, high effort.

```
/coordinator TOR-T21 TOR-T26 TOR-T03 TOR-T22 TOR-T23 TOR-T25 TOR-T30 TOR-T14 TOR-T27 TOR-T28 TOR-T29, continuing from HANDOFF.md
```
