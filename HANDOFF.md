# Hand-over: the coordinator run of 2026-12-13 12:30 to 18:40 (TOR-T32 and TOR-T28 done, TOR-T29 to chat 3)

The run ended on the user's call ("close for now as itch is down and next T29 chat will be done on Fable"). An Opus
coordinator cannot start a Fable session (TOR-Q67), so the user opens TOR-T29 chat 3. The run's decisions: TOR-Q64 to
Q66 (the order; one chat at a time in the main checkout; TOR-Q37 kept) and TOR-Q67 (TOR-T29's texts are Fable's), in
`docs/decisions/process.md`. Tickets' own: TOR-T32-Q19 to Q21, TOR-T28-Q1 to Q6, TOR-T29-Q7 to Q15.

## Done this run

- **TOR-T32** (chats 10 to 13; closed d8e0d58, in `closed/`): the lighter copies of five big models at the biggest size
  (B, on every level); round 4 on the iPhone; the misses at three standing spots on levels 18 and 20 accepted
  (TOR-T32-Q21); the read of the diff 7 found, 7 fixed. Checked: index row done, run log, full check 467 of 467.
- **TOR-T28** (3 chats; closed b3ca237, in `closed/`): the spikes out of the build (22 MB to 10.7 MB), the models
  bundle retried with a Try again message, the UI's pictures fetched once playable, rounds 1 and 2 on the iPhone passed,
  the release zip `dist-zip/project-tornado-3d-0f6c0b7.zip` on the itch.io draft "t28 test". Reads of the diff: 6 and 4
  found, all true, fixed. Checked: index row done, run log, full check 476 of 476.
- **TOR-T29 chats 2, 2b, 2c** (ea05b1d to 0005d64): the screenshots (five), the trailer (take A, git-ignored), the
  README's GIF, theme T1 Night with the user's saucer-and-cat pattern, `page/settings.md`; the read of the page's tools
  7 found, 6 true and fixed. Ticket file 7 headings kept at each hand-over; full check 476 of 476, tsc clean, on 0005d64.

## Next

1. **TOR-T29 is done** (chat 3d, 2026-12-13: the user's read taken, the trailer on YouTube as Unlisted with its
   link in the README and `page/settings.md`, the close). Its file is in `closed/`; its `## Handoff` lists what
   is left for the user: YouTube to Public with its two declarations, the itch.io page, the push, the repo made
   public, the About box, the pins and the profile README. All but YouTube's switch to Public were read back as
   done on 2026-12-13.
2. **The social preview's pick** (TOR-T29-Q28, added after the close on the user's ask): a short Opus chat from the
   closed ticket's `## Handoff`; the sheet is `art/sheets/TOR-T29/social/TOR-T29-social.jpg`.
3. **The stage close** of stage 8, in a fresh Opus chat, after it.

## Open for the user

- **Four stray files** in `docs/sessions/events/` and `docs/sessions/frames/` (13:45, 14:58 to 14:59): tabs from earlier
  rounds that reloaded; no chat committed them. Delete or keep.
- **Backlog lines added**: Chrome's level 1 at 48 fps after taps on screen buttons (TOR-T28 round 2, one run); the two
  flight stutters' lengths (TOR-T32-Q17).
- **A broken link** for the stage close: `docs/tickets/closed/TOR-T03-hero-check.md` points to `../TOR-T31-...` (moved).
- **The privacy slip in TOR-T29 chat 2b**: a first tab-recording test captured the whole desktop; the chat says it
  deleted the file and its frame at once, nothing of it is in git, and the recorder now refuses any capture but the tab.
- **`package.json`** gained `meshoptimizer` 1.1.1 as a devDependency (TOR-T32 chat 11, for `tools/lite_bake.ts`),
  outside TOR-T32's Touches line; let stand.
- **Archiving**, on the user's yes: this coordinator (`local_7637eddd-...`), its ticket chats (TOR-T32 10 to 13, TOR-T28
  1 to 3, TOR-T29 2, 2b, 2c), and those the last hand-over named.
- `main` is well ahead of `origin/main`; the user pushes.

## Cost

This coordinator: about 255k of context for 10 chats started, none refused. Ticket chats' peaks: TOR-T32 chat 10 196k,
11 277k, 12 259k, 13 226k; TOR-T28 chat 1 274k, 2 279k, 3 293k; TOR-T29 chat 2 280k, 2b 273k, 2c 259k. Weekly usage
14% at the start, 20% at the end.

**Model:** Opus, high effort.

```
Read the Handoff of docs/tickets/closed/TOR-T29-page-readme-note.md and do the social preview's pick.
```
