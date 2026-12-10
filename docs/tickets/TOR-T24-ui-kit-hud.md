# TOR-T24 The UI kit and the HUD: two pick rounds

**Model:** Opus, high effort. **Size:** 2 chats (one a pick round: the brief's rounds 2 and 3).
**Depends on:** TOR-T18 (the name and the word list). **Settles:** the look of every button, card, chip and icon,
and the level's HUD (goal, clock, size meter, edge arrow), picked on sheets at phone size and built.
**Touches:** `src/ui/`, `src/race/race.css` (so the race's picked screens keep to the kit), `index.html` (the
page's title), `art/sheets/`, `art/generated/`, this file, its row in `docs/tickets/README.md`.
**Skills:** `image-pipeline`, `browser-game-kit`, `design-lenses`, `web-text`, `mattpocock-skills:grilling`.

## Goal

The user's "finish UI" (the planning chat, 2026-12-10). Before the first sheet the user's references are asked
for and what must survive from them is named here (the code profile; TOR-Q10's five screenshots are listed in
`art/references/README.md`). Round 1: the kit's style on a sheet of two to four options with every screen at
phone size. Round 2: the HUD and the icons in the picked style. Then the picks are built.

Offered to the rounds from the backlog: the goal as a client's order slip, the edge arrow's look, the wordless
start cue on level 1, the fail card's line by progress.

## Facts checked when this ticket was written (2026-12-10)

- The HUD and the cards are `src/ui/hud.ts` (164 lines) and `src/ui/style.css` (48 lines): plain placeholders.
  The title and home still read "Tiny Tornado" (`src/ui/hud.ts:55`, `:58`).
- The race's screens were picked in TOR-T05 (TOR-T05-Q15 to Q18; `art/sheets/TOR-T05-race-screens.html`): the kit
  must hold with them, and the button's yellow stays the screen's one call to action.
- The image tool needs the GPU; the sheet's background is `#d2d6db` and its output folder `art/generated`
  (`AGENTS.md`, Image tool). No Synty art goes into it (`AGENTS.md`, Safety).
- The win card shows "Level N done!" and the seconds to spare; the fail card "Time's up" and one fixed line
  (`src/ui/hud.ts:100` to `:115`).

## Done when

1. The user's references are named here with what must survive from them.
2. Two sheets are picked: the kit, then the HUD and icons.
3. The picks are built: the HUD, the cards, the title and home in the kit, the name from TOR-T18 on screen.
4. Every tap target's size is measured on the page at the iPhone 13's screen size and meets the bar the question
   round sets, and the play check passes.
5. The read of the diff is done.

## User steps

The references; two sheet picks; a look at the built screens on the phone.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
