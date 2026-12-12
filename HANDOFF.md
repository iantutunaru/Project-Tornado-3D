# Hand-over: the coordinator run of 2026-12-12 11:35 to 23:00 (TOR-T34, T14, T33, T35 done)

The run ended at the coordinator's quiet zone, with no chat at work. Decisions this run: TOR-Q59 (TOR-T35, the
download's size, after TOR-T33 and before TOR-T27); the tickets' own TOR-T34-Q15, Q16, TOR-T14-Q14, Q15,
TOR-T33-Q1 to Q22, TOR-T35-Q1 to Q3. No new run round was needed: order and pairs stood from TOR-Q51, Q55, Q56, Q58.

## Done this run

Each one was checked by the coordinator against its commits, Done when, the closed file, the index row and the read
of its diff. The full check was run on `main` after each.

- **TOR-T34** (replay) closed at 001b085, 4 chats; phone rounds 1 and 2 passed; full check 388 of 388.
- **TOR-T14** (the farmers' clips) merged at 683f7bd, 5 chats; the clips stay (Q15); the frame bar's 30 s window was
  held on level 20; full check 399 of 399 in the worktree and on `main`.
- **TOR-T33** (logo, icon, race art, placeholders) closed at 5a73ddc, 5 chats (planned 2); two sheet picks, phone
  rounds 1 and 2 passed; full check 399 of 399.
- **TOR-T35** (the download's size) closed at 1e6de2a, 2 chats; build 14.98 to 10.48 MB raw, nothing seen to change
  on the phone, frame rate no worse (57.87 against 57.70 fps on level 20); it also fixed TOR-T33's flying card
  picture (Q3); full check 402 of 402, tsc clean (the last, at 1e6de2a).

## Next

1. **TOR-T27** (saucer looks and cat hats), then TOR-T32, TOR-T28, TOR-T11, TOR-T29, one at a time (TOR-Q51,
   Q55). TOR-T27 runs alone in the main checkout. Points for its brief, from TOR-T35's close:
   - about 4.5 MB is free under criterion 14's ~15 MB; new models go through `npm run kinds`, which now packs them;
   - level 20's bot run sits just under the 58 fps bar in both builds: new art there is measured on the phone;
   - whether itch.io gzips `.glb` and `.bin` in transfer is still unknown (a draft upload would settle it, TOR-T29).
2. **For TOR-T32's brief** (still open from earlier hand-overs): per-frame memory churn in `react.ts` and the
   saucer's motion; the haze on levels 1 to 10 and a second shader build for the card pictures; the first try's
   stall while the page loads (TOR-T14's backlog line); `farm_clips.bin` could be packed like the bundle (0.96 MB
   of plain numbers, TOR-T35).
3. **The ticket chats' size:** every chat ran past its quiet zone (peaks 221k to 298k), and every ticket grew
   (T33 2 to 5 chats). A coordinator gets through about 4 tickets before its own quiet zone.

## Open for the user

- **Player 2** for TOR-T11 once TOR-T28 is done (TOR-Q55).
- **Index notes:** the high bot misses about 4% of level 9 within 600 s (TOR-T30); the cat's ear notch (TOR-T25);
  one "Script error." with no source in TOR-T33's round 1, during Safari's share menu (its results).
- **Archiving**, on the user's yes: TOR-T34 chats 1 to 4, TOR-T14 chats 1 to 5, TOR-T33 chats 1 to 5, TOR-T35
  chats 1 and 2, this coordinator (`local_d94a87b0-...`) and the last one (`local_66f001fd-...`).
- **Empty folders** git no longer knows: `.claude/worktrees/tor-t14-0f917c` (held by TOR-T14's sessions until
  they are archived), `tor-t03-86bf65`, `tor-t26-c2-6c255f`, `tor-t23-055c3b`.
- **Another PC:** `art/synty-converted/` now holds the packed bundle, `meadow_*_pack.webp` and `farm_clips.bin`
  (copied from TOR-T14's worktree); `npm run kinds`, `npm run ground` and `tools/clip_carry.py` remake them.
- `main` is 51 commits ahead of `origin/main` with this one; the user pushes.

## Cost

This coordinator: about 250k of context for 13 chats started (one start refused: TOR-T14 chat 5 in the worktree
on a turn a note began, started on the user's next message). Weekly usage 4% at the start, 7% at TOR-T35's start.

**Model:** Opus, high effort.

```
/coordinator TOR-T27 TOR-T32 TOR-T28 TOR-T11 TOR-T29, continuing from HANDOFF.md
```
