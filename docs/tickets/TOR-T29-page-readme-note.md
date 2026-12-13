# TOR-T29 The page, the README and the product note

**Model:** Opus, high effort, chats 1 and 2; chat 3 on Fable, high effort (TOR-Q67: one writer for everything the
reviewer reads outside the game; the product note is the most judgment-heavy text; that Fable writes better prose
is not measured [I]). **Size:** 4 chats (the cover's pick round; the store page's pick
round with the screenshots and the capture, in chats 2 and 2b since chat 2 reached its quiet zone; the README and the product note).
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

**Done:** chat 1, the cover (TOR-T29-Q6, `page/cover.png`, `page/cover@2x.png`). Chat 2 stopped at its quiet zone
before its pick round: the round's answers (TOR-T29-Q7 to Q12), the capture research (`docs/research/capture.md`),
13 screenshot candidates and the takes' tools. So chat 2b finishes chat 2 (the Size is now 4 chats).

**Left, chat 2b** (Opus, high; on the released build, which HEAD matches: only a comment differs from 0f6c0b7 in `src/`):
1. **The themes** (TOR-T29-Q12, the bar is Sushi Parade's page). Make `banner.html` the way `frame.html` is made: the
   game's logo and the cheering cat on the cover's sky, 960 x 300, shot at 2x with `frame_shot.mjs <out> <base>
   banner.html 960x300 2`. Add a star tile (PNG, about 160 px, on `#0f1f38`). Mock three themes at phone width, as
   Sushi's `..\Project Sushi Belt\docs\design\sb-t12-page-themes.png` does: banner, Run game bar, trailer box,
   two screenshots, placeholder text. The three: T1, a dark column on the star tile; T2, a cream column on the star
   tile (Sushi's T1 shape: one series on the profile); T3, a light column on a farm-green tile. Each names its BG,
   BG2, text, link and button colours.
2. **The capture's takes.** Level 20's take (`page_video.json`, high bot, `ups=plan`) is 24.8 s with the barn
   last, and level 15's is 23.5 s; levels 7, 9 and 12 ran 17 to 18 s, too short. The takes are in chat 2's scratch,
   so record them again (one command, about 2 minutes). A third take: `ups=none` or `bot=mid` on level 12 to 14,
   kept only if won. Framed level 20 measured 1 hard cut at 1.12 s: the game's first frame differs from the rest, so
   trim with `--start 1.2`. Frame each take with `page_cut.py frame.png <take> <out>`
   (`frame.png` from `frame_shot.mjs`). Read each framed take with the kit's `trailer_probe.py`: 0 cuts expected,
   since it is one take, and its sheet goes on the pick sheet.
3. **The pick sheet**, one page: the 13 candidates (`art/sheets/TOR-T29/shots/`, at sidebar size and larger), the
   framed takes (frame strips, plus the MP4s to play), the themes. The user picks 3 to 5 shots in order (the likely
   five: TOR-T29-Q7), one take and one theme. Log the picks as TOR-T29-Q13 onward.
4. **Build the picks:** `page/screenshots/1-...png` to `5-...png` (1080 x 1920); the capture MP4 (Sushi's stayed
   out of git; the user uploads it to YouTube); a 6 s GIF of it for the README (tall, 300 px wide, as Sushi's
   `gameplay.gif`); `banner.png` and the tile; the theme's values in `page/settings.md`; rows in `page/README.md`.
5. **Read the draft's settings** (https://iantutunaru.itch.io/t28-test, its edit page) in the user's Chrome into
   `page/settings.md`, changing nothing (TOR-T29-Q11).
6. A fresh reader reads the diff of the tools (`art/sheets/TOR-T29/*.mjs`, `*.py`, `*.ts`): the code profile.

**Left, chat 3** (on Fable, TOR-Q67): the itch.io page's text (`web-text`, `writing-check`); the Synty credit's line,
whose choice is made (TOR-T29-Q10: Synty named; the licence's sentences are in that row); the README and the product
note (the Goal's lists); `AGENTS.md`'s "within 5 working days" changed to the days taken (TOR-Q23); the itch.io zip
(`itch_zip.py`, `zip_check.py`); the draft's new title and address (TOR-T29-Q11); the never-words scan on the commit.
For the page and the README: the licence also forbids using the assets in promotional material "related to any
Generative AI Programs", which it defines as AI tools that generate content; read as not meaning a game made partly
with AI [I] (Synty's yes to a free itch.io game with AI textures, TOR-Q21).

**Gotchas:**
- The camera pulls back as the saucer grows, so the saucer stays small on screen: a shot reads by its flying card.
- `&noclock` shows 98:55 on the HUD: never use it for store shots.
- A saved race with `endsAt` far off shows a countdown like "640352h 40m" on home: `page_shots_make.py` sets it
  45 h from its run, so run it right before the shots.
- Four play bursts at once (four Chromes) shoot a frame only every 1.5 s or so; one at a time with `every` 0.2 got
  45 frames of level 20, its barn's card among them.
- `page_video.mjs` records the canvas at 720 x 1280 (the game's pixel ratio cap), headless at 55 frames a second.
- The frame and banner pages run on the dev server (5180); the game's shots and takes on the preview server (4180).
- `comfy_gen.py --tag` with a slash fails writing its timing file: a fix for agent-setup's `image-pipeline`
  (`setup-promote`, on the user's OK).

**Start line:**
**Model:** Opus, high effort.
`Read docs/tickets/TOR-T29-page-readme-note.md and do its chat 2b.`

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

### Chat 2 (2026-12-13, Opus 5.5, high effort; in the main checkout under the coordinator, TOR-Q65)

- **Facts checked at the start:** model and effort match the header. The released build: HEAD's `src/` differs from
  0f6c0b7 only in a comment (`git diff 0f6c0b7 HEAD -- src public index.html`). The Synty licence was read on
  syntystore.com in the built-in browser ("As at 9 July 2026"); a web-fetch helper's quotes were checked there first.
- **Question round** (grilling, design-lenses): six questions. TOR-Q67 then moved the page's text and the Synty
  credit to chat 3, so the round was cut to three. The user answered all six: TOR-T29-Q7 to Q12. Q10's reason was
  checked: the palette is B, graded by script (TOR-T12-Q25).
- **Research** (`docs/research/capture.md`): 7 App Store previews of 6 eat-and-grow games measured by `trailer_probe.py`,
  5 sheets read. Four of the five show growth inside one take, with no words of their own.
- **Shots:** `play_shots.mjs` got `PLAY_SIZE` (360 x 640 at 3x); bursts of levels 1, 3, 7, 12 and 20 (high bot,
  `ups=plan`); the screens from a lived-in save by `page_shots_make.py` and the kit's `page_shots.mjs` (8 shots, all
  ok). 13 candidates kept in `art/sheets/TOR-T29/shots/` (WebP, 1080 x 1920).
- **Takes:** `page_video.json` (high bot, `ups=plan`): level 9 17.7 s, 55.2 frames a second, sound mean -28.4 dB;
  level 20 24.8 s; levels 12 and 7 17.3 and 16.9 s. The wide frame: `frame.html`, `frame.ts`, `frame_shot.mjs`;
  `page_cut.py` lays a take into it.
- Stopped at the quiet zone (261k) before the pick round; the chat-size hook's reading.
