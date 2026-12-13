# TOR-T28 Technical polish and the release check

**Model:** Opus, high effort. **Size:** 2 chats (the known faults fixed; the release check with its phone round). 1 chat (TOR-Q61).
**Depends on:** every build ticket the user keeps in the release (TOR-Q23). **Settles:** that the build meets the
bars of criteria 4, 5, 12, 13 and 14, with the known faults fixed.
**Touches:** any file a fault's fix needs (it runs alone), `tools/`, `docs/sessions/`, this file, its row in
`docs/tickets/README.md`.
**Skills:** `browser-game-kit`, `frame-budget`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

**Since TOR-Q61 (2026-12-13):** one chat. Of the known faults below, only the bundle's retry is fixed, and a
`tools/play_check.json` row on the looks is added (the index's Notes); the user sent the others to the backlog
(TOR-T28's chat writes their lines in `docs/design/backlog.md`). The release check stays whole.

The user's "further technical polishing" (the planning chat, 2026-12-10), read as: the faults already known, and
the checks a release needs.

**Known faults (the backlog and the index's notes):**

- A models bundle that never arrives holds the level for good: retry, then a short message with a retry button.
- Sight under a two-row goal bar (`HUD_TOP` in `src/sim/sight.ts`), half settled by TOR-T24: the bar is one row on
  all ten levels and ends at 50 px at 390 x 616, as sight assumes. Open: on taller screens the arrow shows for a thing just below the bar
  (the backlog's line).
- The build script's unused terrain paths (`tools/synty_build.py`, `tools/bundle_check.ts`,
  `tools/synty_models.json`), with a compare of the bundle before and after.
- Anything the tickets before this one wrote into the index's Notes.

**The release check:** playable within about 3 s and the load within about 15 s on a slowed phone (the kit's load
check); the build's size against about 15 MB; pause and mute when hidden and inside a frame, as itch.io embeds
it; no debug UI and no placeholder art on any screen; progress saved between visits; the frame bar on the iPhone
13 in Safari and Chrome on the heaviest levels of 1 to 20; the itch.io zip and its check.

## Done when

1. Each known fault is fixed with a test or a check that has a pass case and a fail case, or is sent to the
   backlog by the user.
2. The release check's numbers are in the run log, each with the run that gave it.
3. The user's phone round passed; the zip's check passes.
4. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A short question round (what stays out); one phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T28-Q1 | **A models bundle that does not arrive: retried, then a message with Try again** (2026-12-13, the user: "agreed"). The game fetches the bundle itself; a download with no new bytes for 10 s counts as failed, with no limit on the whole download (a slow link that works needs 30 s or more). Two retries by themselves, after 2 s and 5 s; then the pause panel's plate says the farm did not load, to check the connection, with a Try again button that fetches again without a reload (the save and the screen stay). The cat's poses take the same retry; the farmers' clips stay optional. A switch behind `?test` fails each download's first N tries, for the play check and the phone round. No new art: the pause plate. Pillar 3; Schell #63 Feedback, ch. 15. |
| TOR-T28-Q2 | **The spike pages leave the release build** (2026-12-13, the user: "agreed"). `npm run build` builds the game page only; the spikes still open on the dev server (TOR-T01-Q7: measured and done). The zip loses Babylon's script and `farm_patch.glb`, an unpacked Synty patch (the brief: models packed in a binary bundle), and drops from 22 MB to about 11 MB. No lens bites. Not taken: the spikes in a production build. |
| TOR-T28-Q3 | **TOR-T12-Q74's load bars stand** (2026-12-13, the user: "agreed", on the read-back): criteria 13 (about 3 s) and 5 (about 15 s) are measured by the phone round's cold first visits on the iPhone 13 over Wi-Fi, Safari and Chrome, to the first drag; the kit's slowed 4G runs and the build's size go in the run log as numbers for TOR-T29's README, not bars. This replaces the ticket's "on a slowed phone". No lens bites. Not taken: a bundle cut to about 2.5 MB to meet 15 s on the 4G stand-in. |
| TOR-T28-Q4 | **The frame test runs on an itch.io draft the user uploads** (2026-12-13, the user: "agreed", option A): the release zip as a draft, seen only by the user; on the phone, inside itch.io's own frame, swipe away, lock, switch tabs, scroll out, and one tap back; those rows are what the user sees and hears, since the page there cannot send files. The rest of the round (cold first visits, progress after closing the tab, the forced load failure, a short play of levels 18 and 20 in each browser) runs on the PC's preview server with files. TOR-T29 later turns the draft into the page or deletes it. Pillar 4 and the vision's hiring reviewer. Not taken: a local stand-in host page. |

## Handoff

## Run log
