# TOR-T29 The page, the README and the product note

**Model:** Opus, high effort, chats 1 and 2; chat 3 on Fable, high effort (TOR-Q67: one writer for everything the
reviewer reads outside the game; the product note is the most judgment-heavy text; that Fable writes better prose
is not measured [I]). **Size:** 3 chats (the cover's pick round; the store page's pick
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

- **The cover** (the brief's pick round 5), on a sheet. **Done in chat 1** (TOR-T29-Q6): `page/cover.png`, `page/cover@2x.png`. The logo and the icon are TOR-T33's (TOR-T33-Q15, Q16, Q21):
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
| TOR-T29-Q6 | 2026-12-13, chat 1, the sheet's pick (`art/sheets/TOR-T29/TOR-T29-covers.jpg`). **The cover: D, Sushi Parade's layout: the game's logo top left, the cheering cat pilot below it on a field under a night sky, the real game screen (level 7 in play, an Old farmer card rising) on a tilted phone at the right** (the user: "D"). Built as `page/cover.png` (630 x 500) and `page/cover@2x.png` (1260 x 1000). The recommendation was D: it shows what a reviewer will play and sits beside Sushi Parade and All That Glitters on the profile as one series. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: A (the game shot alone, soft at 1.6 times), B (painted key art: the most eye-catching, but a painted farm the game does not have), C (the shot and the big cat). |
| TOR-T29-Q7 | 2026-12-13, chat 2. **The screenshot sheet's candidates: level 1 at the start, a mid level with a tractor or house in the beam and a card flying, level 20 lifting the barn, the win card, the race panel, the upgrades, the album, the looks chooser, the level map, a farmer flailing in the beam; not the shop or the ad** (their made-up prices could read as real purchases, as SB-T12-Q2 found) (the user: "agreed"). The likely five, in order: level 1, the mid level, level 20, the race, the win card. Pillar 1; Schell #66 Channels and Dimensions, ch. 15 (the strip says one thing: the saucer grows); the hiring reviewer looks for the race. |
| TOR-T29-Q8 | 2026-12-13, chat 2. **The screenshots are plain game screens at 1080 x 1920 (9:16), no caption band** (the user: "agreed"). Why: the shape of itch.io's embed box on a PC and of Sushi Parade's shots; itch.io shows them small in a sidebar, where a caption cannot be read. Pillar 2; Schell #66, ch. 15. Not taken: the iPhone 13's 1170 x 2532 (taller than the embed); captions. |
| TOR-T29-Q9 | 2026-12-13, chat 2. **The capture: one unbroken take of one level, the high bot playing, with the game's sound, recorded by the kit's `page_video.mjs`, set in a wide 1920 x 1080 frame (the tall game in the middle, the logo and the cat beside it), no captions; two or three takes on the pick sheet; the README gets a 6 s GIF from the picked take; the user uploads it to YouTube for itch.io's trailer field** (the user: "agreed + do some research before making the trailer so it looks legit and has good formatting cause we had to redo it once for Sushi Parade"). So research on store captures comes before the first take. Pillar 1; Schell #66, ch. 15; the brief's "no edited trailer". Not taken: tall 1080 x 1920 (black bars in itch.io's 16:9 player); parts with lines (an edited trailer). |
| TOR-T29-Q10 | 2026-12-13, chat 2. **The page and the README name Synty: the credit says the 3D farm models are POLYGON Farm by Synty Studios, bought and used under its licence** (option A; the user: "A, as we haven't changed their assets in any way using AI, only through programs such as Blender and etc."). Checked: the game's palette is B, Synty's atlas graded by script (TOR-T12-Q21, Q25); look C, with textures from the image tool, was not taken. The licence (as at 9 July 2026, read on syntystore.com in this chat) never asks for credit, forbids using Synty's name "in connection with any product" except as it permits, and forbids claiming to have made the assets or to work with Synty; the credit says neither. The exact line is chat 3's (TOR-Q67). No lens bites: a licence question. Not taken: B, no name; C, asking Synty first. |
| TOR-T29-Q11 | 2026-12-13, chat 2. **The itch.io draft "t28 test" becomes the game's page: a new title and address in chat 3, its embed settings kept (they passed TOR-T28's round inside itch.io's frame); the assistant reads its settings back into `page/settings.md` in the user's Chrome, changing nothing** (the user: "agree, you can use my Chrome for that"). No lens bites: where the page lives. Not taken: a new project. |
| TOR-T29-Q12 | 2026-12-13, chat 2. **The page's theme goes on this chat's pick sheet: two or three themes from the cover's night sky and the UI kit's colours, mocked at itch.io's page layout (colours, a banner in place of the title, a background)** (the user: "agreed, would be great if the theme is as good looking as Sushi Parade one"). Sushi Parade's page is the bar. Pillar 2; Schell #66, ch. 15; the hiring reviewer reads the page before playing. Not taken: itch.io's default look. |

## Handoff

**Chat 1 done (2026-12-13):** the cover, picked (TOR-T29-Q6, option D) and built: `page/cover.png` (630 x 500),
`page/cover@2x.png` (1260 x 1000); how to make it again in `page/README.md`. Decisions TOR-T29-Q1 to Q6.

**Left, chat 2** (after TOR-T28, on the released build): the store page, pick round 7 of the brief.
- Three to five portrait screenshots and a 20 to 30 s capture of play, with the kit's `page_shots.mjs` and
  `page_video.mjs` on the preview server (port 4181 in a worktree), a sheet and the user's pick.
- The user's references stand (TOR-T29-Q1): Sushi Parade's page and the user's itch.io profile; Sushi Parade's
  page kit is in `..\Project Sushi Belt\page\` and its itch.io research in
  `..\Project Sushi Belt\docs\research\itchio-html5.md` (cover 630 x 500, 3 to 5 portrait screenshots, the AI
  disclosure; read only, never edited from here).

**Left, chat 3** (on Fable, TOR-Q67): the itch.io page's text (`web-text`, `writing-check`) and the Synty credit's
wording settled with the user (the tickets index's Notes, "Synty credit wording": the licence never asks for credit
and limits the use of Synty's name); the README and the product note (the Goal's lists); `AGENTS.md`'s "within 5 working days" changed
to the days taken (TOR-Q23); the itch.io zip (`itch_zip.py`, `zip_check.py`); the never-words scan on the commit.

**Gotchas found in chat 1:**
- The camera pulls back as the saucer grows, so the saucer stays small on screen at every size: a shot reads by
  its flying card, not the saucer.
- `&noclock` shows 98:55 on the HUD: never use it for store shots. The high bot wins a level in about 25 s, so
  `art/sheets/TOR-T29/play_shots.mjs` shoots every 0.6 s.
- A page shot with the kit's `phone()` needs `<meta name="viewport" content="width=device-width">`, or it is laid
  out at 980 px and shrunk. A sheet page that imports `src/ui/style.css` must not use the game's class names
  (`.cat` is the game's).
- `comfy_gen.py --tag` with a slash (`tor_t29_cover/B`) makes the pictures, then fails writing its timing file:
  use a tag without a slash. A fix for agent-setup's `image-pipeline` (`setup-promote`, on the user's OK).

**Start line:**
**Model:** Opus, high effort.
`Read docs/tickets/TOR-T29-page-readme-note.md and do its chat 2.`

## Run log

### Chat 1 (2026-12-13, Opus 5.5, high effort; in a worktree beside TOR-T32's chat 7, under the coordinator, TOR-Q63)

- **Facts checked at the start:** no `README.md` yet; the logo's pictures (`src/ui/kit/logo_plate.webp`,
  `logo_saucer.webp`) and the icon's files (`public/apple-touch-icon.png`, `favicon-32.png`, `favicon-16.png`) where
  the Goal says. itch.io's cover size, 630 x 500: [S] forum posts at first, then [V] in Sushi Belt's research
  (`itchio-html5.md`, from itch.io's own docs).
- **Question round** (grilling, design-lenses): TOR-T29-Q1 to Q5. The user's references: the six covers on the
  user's itch.io profile, looked at in the built-in browser and shown on the sheet from its screenshot.
- **Pictures:** game shots of the high bot on levels 7, 12, 15 and 20 (`play_shots.mjs`, about 20 to 30 shots a
  level); B's painting, four seeds (`art/generated/tor_t29_cover/jobs_B.json`, style model torui_1250, the project's
  cat-in-saucer picture as the only reference; seeds 23 and 11 kept in `art/sheets/TOR-T29/pieces/`); the cat cut
  from `art/hero/pilot/cheer.png` by `art/hero/cut.py` (`--check`: pale rim 0.0%).
- **The sheet** (`sheet.py`): A to D at 630 x 500 and 315 x 250, and beside the profile's six covers. Fixed before
  it went out: a viewport line (the first shots were laid out at 980 px), the game's `.cat` class clashing with
  the page's, B's logo over the painted saucer (the logo's own saucer left out, the painting drawn 12% larger),
  captions overlapping.
- **The pick:** D (TOR-T29-Q6); built with `cover_shots.mjs` at 2x, the 630 x 500 scaled from it. `npx tsc --noEmit`
  clean. No tests touched (no code under `src/` or `tools/`).
- Peak context and work minutes: not measured in the chat; the close takes them from `usage.py`.
