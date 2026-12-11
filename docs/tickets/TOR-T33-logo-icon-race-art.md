# TOR-T33 The logo, the icon, the race's screens, and art where a placeholder is left

**Model:** Opus, high effort. **Size:** 2 chats (the question round, the inventory and one option sheet; the build with its phone look, the read
of the diff and the close).
**Depends on:** TOR-T25 (home, the cards and the shop as they ship), TOR-T30 (the stars on them, TOR-Q56). **Settles:** the game's logo and icon, the look of the race's screens, and
that no placeholder art is left on any screen (TOR-T25-Q12).
**Touches:** `src/race/` (its screens and `race.css`; the module still imports nothing from the 3D code), `src/ui/` (the kit's pictures, the logo on
home), `index.html` and the icon's files, `art/hero/`, `art/generated/`, `art/sheets/`, `tools/play_check.json`, `docs/sessions/`,
`docs/tickets/TOR-T29-page-readme-note.md`, this file, its row in `docs/tickets/README.md`. It uses the GPU and shares `src/ui/` with TOR-T25,
TOR-T27 and TOR-T30, so it never runs beside one of them.
**Skills:** `image-pipeline`, `design-lenses`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

Asked by the user in TOR-T25's round 1 (TOR-T25-Q12, 2026-12-11): the game's logo and icon, better race screens, and new art wherever a
placeholder is left.

1. **The inventory:** every picture and shape on every screen, marked final or placeholder, from shots of the running game.
2. **The logo and the icon:** the name on home is text today; TOR-T29's store page takes both from here and keeps the cover.
3. **The race's screens:** the saucers, the medals and the climb are plain CSS shapes in `src/race/race.css` (TOR-T25 chat 2).

## Facts to check when the chat starts

- The race's screens as TOR-T03-Q11 and Q12 left them: the race's box takes its height from the card's, and its button stands where Continue was.
- The kit's style model `torui` at step 1250 (TOR-T24-Q12) paints new icons and plates; the cat's parts are `art/hero/`'s.
- Never into the image tool: a Synty file, a render or a screenshot of the game (TOR-Q13), or the look references of TOR-Q10.
- The download's size against about 15 MB (criterion 14), with `build_size.mjs`.

## Done when

1. The inventory is in the run log, and the user has said which placeholders are replaced.
2. One option sheet at phone size, with the user's own references asked for first (SU-Q371): the logo, the icon at its real sizes, the race's
   screens, two to four options each; picked.
3. The picks are in the game; the play check passes, with a reading that fails on the build before this ticket (the race's pictures are drawn).
4. TOR-T29's ticket no longer holds the logo and the icon.
5. The user has seen the screens on the iPhone 13. `npm test`, `tsc` and the read of the diff are done.

## User steps

A question round with references; one sheet pick; a short look on the phone.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
