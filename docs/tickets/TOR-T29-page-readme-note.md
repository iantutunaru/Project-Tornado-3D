# TOR-T29 The page, the README and the product note

**Model:** Opus, high effort. **Size:** 3 chats (the cover's pick round; the store page's pick
round with the screenshots and the capture; the README and the product note).
**Depends on:** TOR-T28 (the build as released) for chats 2 and 3; chat 1 (the cover) runs beside TOR-T32 in a
worktree (TOR-Q63); TOR-T18 (the name). TOR-T11 is dropped (TOR-Q62). **Settles:** criteria 7, 8, 9 and 18: everything a hiring reviewer reads and sees outside the game.
**Touches:** `README.md`, `docs/product-note.md` (new), the page's texts and pictures in a folder of their own,
`art/sheets/`, `art/generated/`, this file, its row in `docs/tickets/README.md`.
**Skills:** `image-pipeline`, `browser-game-kit` (store shots, clips, the README's links), `writing-check`,
`web-text`, `mattpocock-skills:grilling`.

## Goal

**Since TOR-Q62 and TOR-Q63 (2026-12-13):** chat 1 is the cover's sheet and pick only, in a worktree beside TOR-T32;
it leaves `AGENTS.md` to chat 3. The product note has player 1 alone as its worked example (n = 1, the grey box),
says plainly that no first-time player has played the finished game, and gives the sample a real test needs.
The README says plainly that the AI 3D chain was not run (TOR-T31 dropped).

- **The cover** (the brief's pick round 5), on a sheet. The logo and the icon are TOR-T33's (TOR-T33-Q15, Q16, Q21):
  the logo is drawn in the game (`src/ui/parts.ts`, `gameName`; its pictures `src/ui/kit/logo_plate.webp` and
  `logo_saucer.webp`), the icon is `public/apple-touch-icon.png` (180 px) and `public/favicon-32.png`, `favicon-16.png`,
  made from `art/sheets/TOR-T33/s2/icon_beam.webp` and `icon_face.webp` (540 px). The page and the cover take them from there.
- **The store page** (round 7): three to five screenshots, a 20 to 30 s capture of play, the page's text. The
  user publishes on itch.io; the assistant uploads nothing (`AGENTS.md`, Safety).
- **The README:** the pitch, the play link, how AI was used (since TOR-Q44: the hero's 2D cat from the user's
  sketch, step by step with times and failures, from TOR-T03's run log; and, said plainly, that the brief's AI 3D
  chain was not run, or TOR-T31's table if it was), the days, hours and AI cost from `metrics.md`, what was left out, each AI model with its licence, how
  the level count scales. No link to the agent setup. No studio and no studio's game named as the target.
- **The product note,** one page: hypothesis, metric, guardrail, the sample a real test needs, what follows from
  each result; the rivals' pace from the bot runs; the booked players' sessions as worked examples with n stated;
  the "what I would test next" idea; the backlog's line on the touch-down frame. No invented numbers.

## Facts checked when this ticket was written (2026-12-10)

- The Synty credit's wording is open (the index's Notes: the licence never asks for credit and limits the use of
  Synty's name); this ticket settles it with the user.
- `AGENTS.md` says "within 5 working days": it is changed here to the days the game took (TOR-Q23).
- The repo has no `README.md` yet.

## Done when

1. The two sheets are picked; the page's pictures and capture are made from the released build.
2. The README and the product note pass `writing-check` (no em or en dashes, the banned words, the readability
   audit) and the kit's link check; every number in them names where it comes from in the working files.
3. The never-words scan passes on the commit.
4. The user has the page's folder and the zip, and publishes.

## User steps

A question round; two sheet picks; a read of the README and the note; publishing.

## Decisions

| Id | Decision |
|---|---|
| TOR-T29-Q1 | 2026-12-13, chat 1. **The cover's references are the user's own covers: Sushi Parade's and the five others on the user's itch.io profile; no outside covers gathered** (the user: "see Sushi Parade and our other projects"; read as: those covers stand in for the strip of four outside covers the recommendation offered). The sheet shows every option beside the profile's six covers at the profile's own size. What must survive: the cat pilot, the game's logo, the farm world (TOR-T33-Q1). Hiring reviewer (the vision's pacing check); Schell #66 Channels and Dimensions, ch. 15. |
| TOR-T29-Q2 | 2026-12-13, chat 1. **The sheet shows A (a game shot and the logo), B (painted key art and the logo), C (a game shot, the big painted cat and the logo)** (the user: "agreed"). B paints from text and the project's own cat-in-saucer picture only, never Synty (TOR-Q13). From Q1, the sheet adds D, Sushi Parade's layout: the logo, the cat, the game's screen on a phone. Pillar 2; Schell #66, ch. 15. |
| TOR-T29-Q3 | 2026-12-13, chat 1. **The game shot shows a lift, not a farmer flailing: a big thing in the beam reads at 315 x 250** (the user: "agreed"). Found when shooting: the camera pulls back as the saucer grows, so the saucer stays small on screen at every size; A and C use level 7's shot with its card flying up (the clearest), D the same shot whole. Pillar 1; Schell #66, ch. 15. |
| TOR-T29-Q4 | 2026-12-13, chat 1. **The cover carries the logo only, no tagline** (the user: "agreed"); itch.io prints the title and the short text under the cover. Pillar 2; Schell #66, ch. 15. |
| TOR-T29-Q5 | 2026-12-13, chat 1. **The cover's files: `page/cover.png` (630 x 500) and `page/cover@2x.png` (1260 x 1000); the page that builds it, `art/sheets/TOR-T29/cover.html`, from the game's own logo code** (the user: "yes"). Chats 2 and 3 add the store page's shots and texts to `page/`. No lens bites: where files live. |

## Handoff

## Run log
