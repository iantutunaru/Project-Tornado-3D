# Hand-over: the coordinator run of 2026-12-11, 13:28 to 15:00 (TOR-T21 and T26 done, T22 and T03 each at a pick)

The run ended at the coordinator's quiet zone, with no chat at work and no server running. New decisions: TOR-Q51 (the performance ticket runs late) and
TOR-Q52 (T21 and T26 merged before new tickets started; done).

## Where the tickets stand

Run by the coordinator at the end: the full check, 301 of 301 on `main` at 54a131f and 294 of 294 on TOR-T03's branch at 997903c, `tsc` clean on both.

- **TOR-T21** done (d860120, 12 chats). **TOR-T26** done (merged at 117d34a, 8 chats and a rebase chat); its worktree and branch are gone, its
  git-ignored sound files are in the main checkout. The phone has not seen T21's last build. Two spots of the sound are untested on the phone and are in
  TOR-T25's ticket.
- **TOR-T22** (levels 11 to 20, 5 chats planned, 3 ran), on `main` to 54a131f, index row `active`. The ten levels, orchards, deep woods and the windmill
  are built; both sheets are made. Left: the pick (three questions, worded in its hand-over), what it asks for, `economy.ts`'s fallback, the phone
  round, the read, the close.
- **TOR-T03** (the hero, 4 chats planned, 2 ran), not merged: branch `claude/tor-t03-86bf65` at 997903c, worktree `.claude/worktrees/tor-t03-86bf65`.
  Sheet 1 is picked (TOR-T03-Q8), the reactions and the motion page are made. Left: the motion pick, the build, the phone round, the read, the close.
  A trial merge into `main` had no conflict.
- **TOR-T23, T25, T30, T14, T27, T32, T28, T29**: not started.

## Next

1. **On the user's first message, typed in the desktop app, start both.** Each opens with its pick, before any long reading:
   - TOR-T22 chat 4, main checkout, from its hand-over. Phone port 4444, PC 5180 and 4180.
   - TOR-T03 chat 3, `cwd` the worktree above, `use_worktree` false: the motion pick, then the build. Phone port 4443, PC 5181 and 4181. Once the pick is
     answered it rebases onto `main` before the build (it stands on 117d34a) and copies `art/synty-converted/farm_kinds.glb` and `.json` from the main
     checkout, or the game stops with "no model for windmill".
2. **Who holds what while both run:** T03's build has `src/view/saucer.ts`, `src/view/scene.ts`, `src/ui/`, `src/main.ts`; T22 has `src/sim/`, the rest of `src/view/`
   (also `cast.ts` and `models.ts`), `src/meta/economy.ts`. One phone: the two phone rounds take turns.
3. **When TOR-T22 is done:** the check, then nothing beside T03's build but what TOR-Q50 allows. **When TOR-T03 is done:** a fresh session rebases it, the
   check, the merge (`--no-ff`), the worktree and branch removed; no git-ignored file of it is known to be needed, look again.
4. **Then** TOR-T25 (after T22 and T03) beside TOR-T23 (after T03), TOR-T30, T14, T27, T32, T28, T29 (TOR-Q50, TOR-Q51). TOR-T32 moves up if the phone
   round of T23 or T14 misses the frame bar in play. TOR-T11 stays held (TOR-Q18); TOR-T29's product note needs it.
5. TOR-Q45 to Q52 settle the order, the shared files, the GPU and the limits: a new round asks only what is new.
6. **For TOR-T25's brief:** `docs/design/rules.md`, section 8, still says "settings (sound on and off)"; TOR-T26-Q12 made it two volume sliders.
   Its new buttons take the iPhone's tick from `src/audio/haptics.ts`.
7. **For TOR-T23's brief:** the golden hour on some levels (TOR-T22-Q3) is item 7 of its ticket.

## Open for the user

- The two picks above, and later the two phone rounds.
- The weekly limit stood at 88% at 14:48 and resets on 2026-12-11 at 23:00. TOR-Q48 sets the stops aside, but extra usage is off: at 100% the chats stop.
- **Archiving.** TOR-T26 is merged, so nothing holds it any more. Agreed: the coordinator of 00:42 (`local_3194d120-852f-4e36-99ae-49852d52273d`). To ask
  for: the coordinators of 01:34 (`local_0c298999-c65d-49ce-b884-bed63a39235d`), 10:58 (`local_33130efc-de4e-4507-8b66-67bc16f46877`) and this one
  (`local_0bae82d8-8a8c-422d-815b-8380bff96f51`) with their chats of T21, T26, T22 and T03, and TOR-T12's chats.
- The empty folder `.claude/worktrees/tor-t26-c2-6c255f` ("Permission denied", git no longer knows it): remove it once T26's chats are archived.
- `main` is far ahead of `origin/main` (over 100 commits); the user pushes.

## What this run learned

- **Starts on a turn a chat's note began:** refused at 13:53 (main checkout and a new worktree). At 14:16, right after a turn of the user's, the main
  checkout's start went through and the one with `cwd` a worktree was refused. Every start on the user's own "continue" went through.
- **Four of the five ticket chats of T22 and T03 filled up before they could ask** their round or pick: the next chat opens with it. Put it first in the brief.
- **`archive_session` in auto mode** is refused at first; the same call with exactly the input the refusal quotes goes through (the run before).
- **The full check's marker** `COORDINATOR_WAIT=1` has to open the command.
- **Cost:** 261k of context for eight chats started. Peaks: T21 311k; T26 202k, its rebase 173k; T22 280k, 313k, 279k; T03 290k, 274k.

**Model:** Opus, high effort.

```
/coordinator TOR-T22 TOR-T03 TOR-T23 TOR-T25 TOR-T30 TOR-T14 TOR-T27 TOR-T32 TOR-T28 TOR-T29, continuing from HANDOFF.md
```
