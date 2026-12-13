# TOR-T29 The page, the README and the product note

**Model:** Opus, high effort, chats 1 and 2; chat 3 on Fable, high effort (TOR-Q67: one writer for everything the
reviewer reads outside the game; the product note is the most judgment-heavy text; that Fable writes better prose
is not measured [I]). **Size:** 8 chats; ran 8 (chat 3c: the user's read asked for a rewrite of the README, whose read is chat 3d's; chat 3b reached its quiet zone before the user's read: chat 3c; chat 3 reached its quiet zone before its question round: chat 3b; the cover's pick round; the store page's pick
round with the screenshots and the capture, in chats 2, 2b and 2c since chats 2 and 2b reached their quiet zones; the README and the product note).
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
| TOR-T29-Q13 | 2026-12-13, chat 2c, the pick sheet (`art/sheets/TOR-T29/TOR-T29-pick.jpg`). **The screenshots: five, in TOR-T29-Q7's order: 2 (level 1, an Old farmer lifted), 4 (level 12, a tractor), 5 (level 20, the barn), 8 (the race panel), 7 (the win card)** (the user: "agreed"). Built as `page/screenshots/1-level-1-old-farmer.png` to `5-order-filled.png` by `page_make.py`. The win card shows the mock "2x credits (ad)" button, said on the sheet's behalf. Pillar 1; Schell #66 Channels and Dimensions, ch. 15 (the strip says one thing: the saucer grows). Not taken: the title screen (the cover and banner carry the name), the menus. |
| TOR-T29-Q14 | 2026-12-13, chat 2c. **The trailer: take A, level 20 with the high bot, 23.4 s, the barn lifted last, ending on the win card** (the user: "A"). `page/trailer.mp4` (git ignores it, `page/.gitignore`); the README's GIF is its game column from 14.2 s for 6 s (the greenhouse, the silos, the barn at 19 s), 300 px wide, 12 frames a second, 128 colours: 5.2 MB, against Sushi Parade's 2.7 MB (at 15 a second with dither 8 to 9 MB; 64 colours turned the barn brown). Pillar 1; Schell #66, ch. 15; `docs/research/capture.md` (growth in one take). Not taken: B (level 15), C (level 13, the mid bot). |
| TOR-T29-Q15 | 2026-12-13, chat 2c, the second theme sheet (`art/sheets/TOR-T29/theme/themes_pc.png`). **The page's theme: T1 Night (BG `#0f1f38`, BG 2 `#1b2a45`, text `#e9edf1`, links and buttons `#ffd23a`), with a pattern of a saucer, a cat's head, a saucer, a cat's head running on behind the banner with no edge** (the user, on Q12's first sheet: "in Sushi Parade we are also using a pattern which blends into the top banner, which I think is nice"; then "pattern should be a saucer, a cat icon, and again and again etc."; on the second sheet: "T1"). The banner is the logo and the cat on that pattern, drawn in itch.io's phase (`banner.ts ?bg=saucers`); `page/banner.png`, `page/background-tile.png`, the values in `page/settings.md`. The recommendation was T1: one night look from the cover through the trailer's frame to the page, and the strongest contrast. Pillar 2; Schell #11 Unification, ch. 6; Schell #66 Channels and Dimensions, ch. 15. Not taken: T2 (cream, Sushi Parade's shape), T3 (white on the green); the stars alone (first sheet). |
| TOR-T29-Q16 | 2026-12-13, chat 3b. **The page's four names: title "Catvaders from Mars!", address `catvaders-from-mars`, tagline "Beam up the whole farm: every lift makes your saucer bigger.", the trailer's YouTube title "Catvaders from Mars! Gameplay trailer"** (the user: "Q1 - agreed"). The tagline says lift and grow, so nobody expects a shooter (TOR-T18-Q1). Pillar 1; Schell #66 Channels and Dimensions, ch. 15. Not taken: "Beam up the farm before the clock runs out, farmers first, the barn last."; "Alien cats collect a farm, one beam at a time." |
| TOR-T29-Q17 | 2026-12-13, chat 3b. **The Synty credit names both packs, and the texts are published as they are, with no question sent to Synty first** (the user: "Q2 - A"; read back as the two-pack line and option A, and not corrected): "3D models: POLYGON Farm and POLYGON Nature Biomes Meadow Forest by Synty Studios, bought and used under Synty's licence. Their files are not in this repo." It replaces TOR-T29-Q10's line, which named one pack. The licence's restricted use for materials "related to any Generative AI Programs or Products" was put to the user with the chat's doubt whether a README on how AI built the game counts [I]. No lens bites: a licence question. Not taken: B, publish and send Synty's support a drafted question; C, wait for their answer. |
| TOR-T29-Q18 | 2026-12-13, chat 3b. **The page's fields: AI disclosure Yes with all four boxes (Graphics, Sounds, Text & Dialog, Code); genre Action; tags Arcade, Casual, Cats, Aliens, Low-poly, 3D, Touch-Friendly, Singleplayer, Cute, Short; pricing No payments; community Comments; session "A few minutes"; English; input Mouse, Touchscreen, Smartphone; Accessibility left empty** (the user: "Q3 - agreed"). Sounds: the two tunes are notes written in code by the coding agent (TOR-T26-Q24); Text: the game's words were drafted by it and picked by the user. No lens bites: store form fields. Not taken: Graphics and Code only (the hand-over's first proposal); the tag "Farming". |
| TOR-T29-Q19 | 2026-12-13, chat 3b. **The days: "built in 7 days", 7 to 13 December 2026, said beside the brief's 5 working days with where days 6 and 7 went; the page is published on the 13th** (the user: "Q4 - agreed, publish now"). `AGENTS.md`'s "within 5 working days" says the same now. A page published later than the 13th needs the count read again. No lens bites: a fact to state. |
| TOR-T29-Q20 | 2026-12-13, chat 3b. **The product note: the hypothesis reads "Faster rivals make the player play more levels in a session, as long as a bad result does not send the player away"; the guardrail counts 4th and 5th place; the next test is rivals paced from the player's own last 10 levels; the note is cut to about 600 words of prose; the touch-down frame's line moves to the README's "What was measured"** (the user: "Q5 - agreed"). It changes this ticket's Goal and the backlog's line, which put the touch-down frame in the note. Pillar 4; Schell #21 Flow, ch. 10; Schell #69 Interest Curve. Not taken: "rivals who keep closer" (for the weak bot at level 8, arm B puts the rivals ahead: 58.7% outside the prizes); any place but 1st as "losing"; the race's length as the next test. |
| TOR-T29-Q21 | 2026-12-13, chat 3b. **The README follows Sushi Parade's shape, with the reason in the Safety rule's words, one line linking Sushi Parade as the first of the two games, the seven steps of a ticket in short, and the closing line "All rights reserved"** (the user: "Q6 - agreed"). Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: two sentences and a link in place of the seven steps. |
| TOR-T29-Q22 | 2026-12-13, chat 3b. **The trailer gets its own YouTube thumbnail, picked from a strip of three frames** (the user: "Q7 - agreed"): `art/sheets/TOR-T29/thumb/TOR-T29-thumbs.jpg` (A 13.0 s, B 18.6 s, C 20.0 s). **The pick, chat 3c: A, the frame at 13.0 s (a scarecrow's card flying up, two things lit in the beam)** (the user: "Q2 - A"), cut to `page/youtube/trailer-thumbnail.jpg`, 1280 x 720. The recommendation was A: the yellow glow is the one spot that stands out at a list's size, and it shows the beam taking things. Pillar 2; Schell #66, ch. 15. Not taken: B (18.6 s, a greenhouse), C (20.0 s, a silo's card); YouTube's own frame. |
| TOR-T29-Q23 | 2026-12-13, chat 3c. **"Update GitHub as well" covers the repo's About box (description, play link, topics), a new first entry in the profile README's list and the pin order with this repo first, as drafts in `page/settings.md` that the user sets; the other profiles (the itch.io profile, the YouTube channel, LinkedIn) go to the backlog at 1 chat** (the user: "Q3 - A (B goes to the backlog)"). Read on GitHub first: the repo is private with an empty About box; Sushi Parade's has a description, the play link and 8 topics; six repos are pinned. Which pin gives way was asked with it and not answered: open. No lens bites: the scope of the work. Not taken: B, the profiles in a ticket of their own now; C, the About box alone. |
| TOR-T29-Q24 | 2026-12-13, chat 3c. **The assistant uploads the trailer to the user's YouTube channel in the user's Chrome, as Unlisted, with the title, description and fields of `page/settings.md`; the user switches it to Public** (the user, on the recommendation to upload it now as Unlisted: "can you do it using my Chrome?"; read as: yes, and the assistant does the upload). One upload the user asked for by name (the shared rules, "The assistant never sends"; `AGENTS.md`, Safety: with the user's OK). Found at the first try: Chrome's upload tool takes files of at most 10.4 MB and `page/trailer.mp4` is 12.0 MB (11,996,746 bytes), so nothing was uploaded; how the file gets in was put to the user. No lens bites: who does a step. |
| TOR-T29-Q25 | 2026-12-13, chat 3d. **The rewritten README stands as it is, with "It took 7 days in a row, a Monday to a Sunday"; the product note stays as it is** (the user: "Readme approved, product note is fine as is"). The page's text was not named in the answer and stays as it is: the user's read in chat 3c asked for the README only. No lens bites: the user's read of a text. |
| TOR-T29-Q26 | 2026-12-13, chat 3d. **The trailer went up by option A of the hand-over: the user dropped `page/trailer.mp4` into YouTube Studio, and the assistant set the title, the description, the thumbnail and "not made for kids" in the user's Chrome and saved it as Unlisted** (the user: "YouTube video uploaded in the tab (tab still open)"; read as option A, since the draft sat there with the file's name as its title and no other field set). The link: `https://youtu.be/zvi-5_LfClE`. Gaming was already the category. YouTube's two declarations under "Show more", Paid promotion and AI use, were left unanswered: they are the user's to make, and the video saved without them. The user switches it to Public (TOR-T29-Q24). No lens bites: who does a step. Not taken: B, a re-encoded copy under 10.4 MB. |
| TOR-T29-Q27 | 2026-12-13, chat 3d. **The pin that gives way to this repo is `Mini-Jam-193-Hunters`** (the user: "You can replace MiniJam Entry with this project"; read as the pick TOR-T29-Q23 left open, written into the draft in `page/settings.md`; whether the assistant also sets the pin on GitHub was asked back). The suggestion was `2D-Space-Shooter`. No lens bites: the user's own profile. |
| TOR-T29-Q28 | 2026-12-13, chat 3d, after the close. **The repo gets a social preview picture of its own, 1280 x 640, picked from a sheet of three** (the user, after publishing: "I also need a social preview for GitHub"; pulled into this ticket by that ask). The reference is Sushi Parade's card, read from its repo's page: the logo on the page's pattern and two game screens. What must survive (TOR-T29-Q1): the cat pilot, the game's logo, the farm world. The sheet: `art/sheets/TOR-T29/social/TOR-T29-social.jpg`, A (Sushi Parade's card: the logo and the cat on the page's pattern, level 1 and level 20), B (the cover made wide, level 12 on a tilted phone), C (the trailer's frame). **The pick is open:** the sheet was ready past the chat's quiet zone, so the question is the next chat's. |
| TOR-T29-Q29 | 2026-12-13, the stage close's chat (TOR-T36). **The social preview is option A: the logo and the cat on the page's pattern, with level 1 and level 20** (the user: "I uploaded choice A for social preview"; the user picked on the sheet and uploaded it before any question round, so no recommendation was put). The file is `page/github/social-preview.png`, a copy of `art/sheets/TOR-T29/social/A.png` (774 KB). Read back signed out: the repo page's link picture, scaled to 64 x 32, differs from A by 0.0 a channel, and from B and C by 48.6 and 54.6 (the fail cases). The itch.io page's link picture stays the cover (the same compare: 0.0 against `page/cover.png`, 47.7 against A). No lens bites: the pick was made. Not taken: B, C. |

## Handoff

**Done:** all of this ticket, published by the user on 2026-12-13. The social preview is option A, on GitHub
(TOR-T29-Q29), and the trailer reads as Public; both were read back signed out by the stage close (TOR-T36).

**Left:**
1. **YouTube's two declarations, the user's:** "Paid promotion" and "AI use" were left unanswered when the video
   was saved (TOR-T29-Q26); a signed-out read does not show them.
2. If "7 days" is read again later: the README, the page's text, the YouTube text, the GitHub texts, `AGENTS.md`
   (TOR-T29-Q19).

**Gotchas:**
- The README's numbers are `usage.py`'s at the close (12f1328); the rest of chat 3d and later chats are not in them.
- A clone cannot draw the game (the bought models are not in the repo); the README says so under "Run it locally".
- After any screenshot is made again: `python art/sheets/TOR-T29/page_make.py readme`, and the social preview's
  shot, which draws from `page/screenshots/` (`page/README.md` has the command); the user uploads it again.
- `page/trailer.mp4` and the takes are git-ignored. `banner.png` lines up only with `background-tile.png`.
- `comfy_gen.py --tag` with a slash fails writing its timing file: a fix for agent-setup (`setup-promote`, on the
  user's OK).

**Start line:** none; the ticket is closed, and the project's next step is in `HANDOFF.md`.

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

### Chat 2b (2026-12-13, Opus 5.5, high effort; in the main checkout under the coordinator, TOR-Q65)

- **Facts checked at the start:** model and effort match the header; `dist/` built at 17:18, after the last commit to
  `src/` (4141974, 16:57), so the preview served the released build. The servers waited on the user's approval in
  the app (the user was on Remote Control); the draft's settings were read meanwhile.
- **The draft's settings** read in the user's Chrome into `page/settings.md`, nothing changed (TOR-T29-Q11): still
  "t28 test", itch.io's default theme, embed 390 x 844 portrait, the zip of 0f6c0b7, a draft.
- **Themes:** `tiles.py` (stars, farm; seamless, checked tiled 3 x 3), `banner.html` (fixed once: the logo's saucer
  was cut off, the logo now measured with all its parts), `theme/themes.html` with each theme's contrast (T3's button
  4.4:1 at first, darkened to 5.5:1). itch.io's sidebar shows a shot at 281 x 500 [V], measured on Sushi Parade's page
  at 1024 px wide in the built-in browser.
- **Takes:** recorded again with `page_video.mjs`: levels 20, 15 and 13 (mid bot) won; level 13 with no upgrades lost
  and was dropped. Looking at their frames showed no HUD and no win card: the kit records the canvas alone, while the
  research's plan ends on the game's win card. A probe of tab capture first recorded the user's desktop (the
  `--use-fake-ui-for-media-stream` flag picked the monitor); the file and its frame were deleted at once. Without that
  flag, and with a check that stops any stream that is not the tab, five probes found the window and scale that draw the
  page at 1080 x 1920. `tab_video.mjs` came of it: its size check failed at factor 3 (strip range 207) and passed at 1.5
  (range 1). The three takes: 24.6, 23.3 and 23.2 s, 55.1 to 57.4 frames a second, sound mean -28.1 to -28.9 dB.
- **Framed** by `takes_make.py` (`page_cut.py --start 1.2`, `trailer_probe.py`): 23.4, 22.1 and 22.0 s, one hard cut each
  at the win card's showing. The probe's own fail case: level 20 untrimmed gave 1 cut at 1.15 s, trimmed 0 (the canvas
  takes).
- **The pick sheet:** `TOR-T29-pick.jpg` (2110 x 4670), from `pick.html?still`. Stopped at the quiet zone (261k, the
  chat-size hook) before asking for the picks.
- No code under `src/` or `tools/`: tests and tsc not rerun (the coordinator's full check on ea05b1d stands).

### Chat 2c (2026-12-13, Opus 5.5, high effort; in the main checkout under the coordinator, TOR-Q65)

- **Facts checked at the start:** model and effort match the header. The sheet and the three takes went to the user as
  files (the dev server waited on approval at first).
- **Pick round** (grilling, design-lenses): Q1 and Q2 answered: TOR-T29-Q13, Q14. Q3 (the theme) came back as a comment:
  Sushi Parade's pattern runs on behind its banner; then "pattern should be a saucer, a cat icon, and again and again".
- **Built:** `page_make.py` writes the five screenshots, `page/trailer.mp4` and `page/gameplay.gif`, each checked (size,
  sound, length, frames); its four checks failed on a scratch copy (a 1080 x 1900 shot, a stray file, a 5 s take, a GIF
  past the take's end) and passed on the real run.
- **itch.io's layout,** read on Sushi Parade's live page at 1024 px in the built-in browser: the tile on `#wrapper` at
  background-position "50% 0", the banner centred at the wrapper's top, `max-width: 100%` (so a 1920 x 600 banner shows at
  960 px). So a tile's left edge falls (480 - w/2) mod w px into the banner (`banner.ts ?bg=`).
- **Theme sheet again:** `tiles.py` saucers (a saucer, a cat's head, as a checkerboard; night and green), banners on the
  pattern, `theme/themes_pc.html` at a PC's width with each join at 1:1. The join check: the phased banner shows no edge;
  a banner tiled from its own x 0 (as Sushi's `page_kit.py` lays it) shows two saucers side by side (`?banner=`).
- **Fresh read** (checker, 109k tokens): 7 findings, 6 true and fixed, 1 a commit rule followed: `tab_video.mjs` passed a
  frame 1080 to 1499 wide unmeasured (now fails; `sizeVerdict` and `--verdict-check`: 4 cases ok, the old rule fails the
  1300 case) and its 150 s limit could not stop the blocking ffmpeg steps (600 s); `tiles.py`'s farm stagger broke at the
  tile's edge (rows 6; `theme/themes.png` keeps the old tile, not on the new sheet); `frame_shot.mjs` and
  `cover_shots.mjs` counted a picture that failed to load as ready (now stop: `B:typo.webp` fails, `D` and the banner pass,
  the banner byte-identical); stale comments (ports, the takes' recorder, the GIF's size). An unknown `?bg=` still reports
  "never ready", not the tile's name: it fails either way, dropped. The new tiles are committed with `banner.ts`.
- `npm test` 476 of 476, `npx tsc --noEmit` clean.
- **The theme:** T1 on the second sheet (TOR-T29-Q15); `page/banner.png` is `theme/banner_saucers.png`, `page/background-tile.png`
  is `theme/tile_saucers.png`; the values in `page/settings.md`. The user said itch.io was down: nothing in this chat
  needed it after the layout read. The dev server was stopped at the end.
- Hand-over for chat 3: handoff-size 2976 of 6000.

### Chat 3 (2026-12-13, Fable 5.2, high effort; opened by the user, TOR-Q67)

- **Facts checked at the start:** model and effort match the header; no `README.md`; itch.io loads again (18:45).
  `image-pipeline` was not run: chat 3 makes no picture.
- **Read:** the brief, `metrics.md`, Sushi Parade's README, page text and settings (the pattern), `rules.md` section 7,
  player 1's session, Synty's licence on syntystore.com in the built-in browser, the web rulebook's titles (330) and
  37 entries. Two `reader` helpers (146k and 156k tokens) gathered the README's facts; with chat 3's own checks they
  are in `docs/drafts/TOR-T29-readme-facts.md`.
- **Found:** the game ships two Synty packs, Farm and Meadow Forest, so TOR-T29-Q10's line names both (a question for
  the user); the shipped music is made in code, not by ACE-Step; no event of its own marks a quit after a lost race;
  the middle bot takes 1st in 99.1% or more of races in both arms, so the A/B switch bites only on players who fail
  levels (the race batch rerun, 20,000 races a cell, the same first places as TOR-T30's).
- **The zip:** HEAD's build holds the same 73 files as the draft's zip of 0f6c0b7 (pass: 73 same with `.vite/` left
  out; fail: with the manifest counted, exit 1). No new zip.
- **The product note** drafted: `docs/product-note.md`; `check_text.py` 0 issues, the audit's three targets met.
- Stopped at the quiet zone (263k, the chat-size hook) before the question round: the humanizer's skill and the
  sources read whole filled the chat. No code under `src/` or `tools/`: tests and tsc not rerun. No read of the diff:
  docs only.
- Hand-over for chat 3b.
- **Chat 3b** (2026-12-13, Fable high; one `reader` helper, 57k tokens, for the licences):
  - The round: TOR-T29-Q16 to Q22, each with `design-lenses`. `image-pipeline` not run: no generated picture.
  - The licences read at their sources (`docs/research/model-licences.md`); the helper's copies searched (pass:
    `license: apache-2.0` in the 4B card; fail: `license: mit` in the same card, 0 hits).
  - **Found:** the race screenshot's countdown read 44h 59m, which the game cannot show (a 24 h window): retaken at
    21h 59m with the kit's `page_shots.mjs` on the preview build (pixel compare against the old shot: one box, the
    prize and countdown row; against shot 5: 646,799 pixels, the fail case).
  - The note's three sample sizes recomputed from their assumptions: 100 tries give 9.8 points at 95%; 1,570
    sessions an arm with the spread equal to the average; 1,374 races an arm for 30% against 35%. They hold.
  - The texts: `README.md` (3,138 words), `page/page-text.md`, the YouTube text; the note 694 words by `wc`, about
    560 of prose (949 before). `check_text.py` 0 issues on the four files; `audit_text.py`: no sentence over 25
    words, passive 7%, 0% and 7%, Flesch 76, 83 and 80; `readme_links.py`: 35 links into the repo, 0 missing (fail
    case: a link to a missing file, exit 1). `npm test` 476 of 476, `tsc` clean.
  - The README's facts were opened at their sources by this chat (the closed tickets' lines, the code, `usage.py
    table`); what it could not check it left out (the events' count, the first cut-outs' redo).
  - Not done: the user's read, the thumbnail's pick, the fresh read, `web-text`'s entry list, the close. The user's
    request for the GitHub side came past the quiet zone (262k): in the hand-over.
- **Chat 3c** (2026-12-13, Fable high; helpers: two `checker` reads, 163k and 62k tokens, one `reader`, 73k):
  - Model and effort match the header. Skills run: grilling, design-lenses, writing-check, web-text,
    browser-game-kit; `image-pipeline` not (the thumbnail is a cut frame); the humanizer skill not loaded (the
    shared rules file read, `check_text.py` on every text).
  - The round: four questions. Answers: the texts and the strip sent as files; "Q2 - A"; "Q3 - A (B goes to the
    backlog)"; "can you do it using my Chrome?" (TOR-T29-Q24); then "the Readme's read very dull, boring and dead,
    do some research on game writing and improve it please".
  - **Read 1** (5e1ad8e..e8d509b): 9 findings, all true: 6 fixed (54 rounds, two packs, the two seconds under 50 on
    level 18, 8 chats for the cat, the note's player line and start levels, small slips), 2 to the close (the
    models' row), 1 to the user (the working days). **Read 2** (e8d509b..c938997): 5 findings: 4 true and fixed,
    1 dropped ("for phone browsers" against "a phone or a computer": the README's own pitch says phone browsers).
  - Run for the reads: `tools/race_batch.ts` again (the note's 4th or 5th column holds: 28.4, 58.7, 0.3 or less);
    `npm run bite` at 200 seeds on all 20 levels in seven parts, each "all targets met", exit 0 (the batch exits 1
    on a miss); `node --version` 24.14.0.
  - The README's small shots: `page_make.py readme` added and run. Each shot against its own screenshot scaled
    down: 2.4 to 3.5 of 255; against the next one: 42 to 68 (the fail case). The race shot's countdown box: 4.5
    against the retaken screenshot, 26.4 against the old one. The step's fail cases in a scratch copy: a stray
    file, a 1080 x 1900 shot, a missing shot, exit 1 each.
  - The page text against the rulebook (`web-text` step 4; all 37 shown again). **Met:** content-013 (rule),
    019, 021, 033, 035, 046 (practice), 064 (rule: "order" is the game's own word, `src/ui/hud.ts:237`), 066
    (practice), 070 (rule), 071 (practice), 091 (rule), 113 (rule), 114, 171, 216, 251 (practice), 253 (rule);
    navigation-020, 088, 090, 096 (practice); speed-031 (rule: YouTube's player shows the frame and the length);
    trust-027, 033, persuasion-079, type-130 (practice); for the README's pictures images-067, 068, 129
    (practice). **Bent:** content-047 (practice): the tagline has 11 words against 6 to 8 (TOR-T29-Q16); content-073
    (practice): "What is in it" lists counts, which a store page's reader looks for; content-078 (practice): the
    name is a pun (TOR-T18-Q1), the tagline is plain; content-221 (practice): AI, 3D and PC are not written out
    (conflict: WCAG technique H28 discourages relying on the title attribute); accessibility-057 (practice): the
    README's alt texts run to 15 to 25 words, since they carry what each shot shows (conflict: W3C words a linked
    logo by where it leads). **Does not apply:** content-079, content-092 (rule: easy material, where its study
    found little difference), navigation-093.
  - The rewrite: the opening, "What is in the game", "The week in short", the measured table's lead. `check_text`
    0 issues; no sentence over 25 words, passive 7%, Flesch 78; `readme_links.py` 35 links, 0 missing; the numbers
    before and after compared: 53 gone (meant), 0.4 and 0.8 new.
  - Before the repo goes public: files ever added, by extension: no FBX, GLB, glTF or blend (the same search finds
    `art/audio/game/own.bin`). Five pictures with "texture", "terrain" or "atlas" in their names looked at: game
    shots and the image tool's own swatches. The other pictures: not looked at.
  - Stopped past the quiet zone (262k, the chat-size hook) with the user's second read, the upload and the close
    open. `npm test` and `tsc` not rerun: the only code change is `art/sheets/TOR-T29/page_make.py`.
- **Chat 3d** (2026-12-13, Fable high; no helper):
  - Model and effort match the header. No question round: the user's three answers came with the start line
    (TOR-T29-Q25 to Q27), so grilling, design-lenses, web-text and image-pipeline were not run. Skills run:
    `browser-game-kit` (its `web-forms.md`, `yt_description.py`, `readme_links.py`), `writing-check`'s
    `check_text.py` on the README.
  - The trailer in the user's Chrome: the draft "trailer" (0:24, video id `zvi-5_LfClE`) opened by "Edit draft" in
    a tab of the chat's own; the title and the description set whole with `insertText`, the thumbnail given to the
    dialog's file input (121 KB), "No, it's not made for kids", then Unlisted and Save. Read back on the edit page
    after a reload: the title, the description the same as `page/settings.md`'s (738 characters; the same compare
    said "not the same" on the box's 739 characters with its closing line break, the fail case), Unlisted, not
    made for kids, Gaming, the thumbnail. Signed out, `yt_description.py --full zvi-5_LfClE`: the title, the
    channel, 738 characters in 7 lines, both links clickable (shown cut, as YouTube draws them), exit 0; with a
    wrong id "not read, This video is unavailable", exit 1 (the fail case). The tab was closed. Not touched: Paid
    promotion, AI use, playlists, comments, remixing.
  - The link went into `README.md` (beside the play link, "watch the 23 second trailer": `ffprobe` gives
    23.41 s), `page/settings.md` and `page/README.md` (7608a37).
  - The close's checks: `npm test` 476 of 476; `tsc --noEmit` clean; `readme_links.py` on `README.md`,
    `page/README.md` and `docs/product-note.md`: 35 links into the repo, 0 missing; `check_text.py README.md`:
    0 issues; `never_words.py scan --history`: nothing found in the checkout or its history (2 words). The last
    three are tools run unchanged. `src/`, `public/`, `index.html`, `vite.config.ts` and `package.json` have no
    change since 2ccb9c0, so the zip on the draft stands.
  - The README's numbers from `usage.py table` at the close (204 chats, $1514.08, 143.1 h: model 83.9, tools 20.4, user 38.8; 5.9 h of breaks left out; 33 tickets, $45.33 a ticket; chat 3d is in them up to that run only). The models' row counted again from the
    table's model column: Opus in 195 chats, Fable in 12, both in 5 of them (a Fable chat with Opus helpers, or a chat switched on the way), Haiku in 11, Sonnet alone in 2 chats that name no ticket; 195 + 12 - 5 + 2 = 204. Opened in the chat logs: in all 11 chats Haiku is in the helpers' files only; of the 5 with both, 3 are this ticket's Fable chats with Opus helpers and 2 (dd943697, 3cc4e1b4) are Opus chats with 9 Fable replies each. The README's row now says Sonnet ran 2 short chats, not helpers.
  - `docs/drafts/TOR-T29-readme-facts.md` deleted, as its own first lines ask.
  - No fresh read: 3c3f070..HEAD changes documents only (`git diff --stat`: 7 files, all `.md`).
  - **The ticket's chats** (`metrics.md`; wall minutes, then model/tools/user; peak context): chat 1 (17c39909) 18 min, 13/3/2, 266k; chat 2 (54caec17) 22 min, 14/4/4, 280k; chat 2b (62a06416) 26 min, 16/8/2, 273k; chat 2c (d0f51c27) 23 min, 17/3/3, 259k; chat 3 (e759aa5f) 8 min, 7/1/0, 287k; chat 3b (5fcb90cd) 14 min, 13/1/0, 289k; chat 3c (92330f92) 20 min, 16/1/2, 300k; chat 3d (33433f0c) 7 min, 6/2/0, 214k. Chat 3d's row is as it stood when the table was written.
  - **After the close, the same chat** (the user: "1, 2 and 3 done, please check. I also need a social preview for
    GitHub"). Read signed out, by `curl`, the kit's scripts and headless Chrome:
    - **itch.io** (`https://iantutunaru.itch.io/catvaders-from-mars`, 200; the draft's old address answers 302):
      the title, the tagline, Released, HTML5, Action, the ten tags, "A few minutes", English, the three inputs,
      AI Disclosure with Code, Graphics, Sounds and Text, the theme's four colours and its tile, the banner, the
      cover as the link picture, five screenshots, the trailer's embed (`zvi-5_LfClE`), comments on, no payment
      words, the frame 390 x 844. The description's text is `page/page-text.md`'s word for word (1,910 characters
      compared; a copy with one word changed compares as different, the fail case), with its five headings, three
      lists, four bold lead-ins and two links. Two shots of the live page looked at (1280 wide and a phone's
      width); in the built-in browser "Run game" loaded the game in itch.io's frame and level 1 drew. Not read:
      the fields only the edit page shows (pricing's own field, the fullscreen button, the embed's switches).
    - **GitHub:** the repo is public; description, website and the eight topics as drafted (GitHub's API);
      `origin/main` is 12f1328, the close's commit; the profile's six pins are `Project-Tornado-3D` first, then
      the five kept, `Mini-Jam-193-Hunters` gone; the profile README's new entry is there with the play link and
      the trailer's link. The repo's link picture was GitHub's generated one, hence the social preview.
    - **YouTube:** the title, the description and both links as before; the watch page's data says
      `"isUnlisted":true` (Sushi Parade's public trailer reads `false` by the same fetch, the pass case of the
      pair), category Gaming. Told to the user.
    - **The social preview's options:** `social.html` and `social.ts` beside the cover's page, shot by
      `frame_shot.mjs` at 1280 x 640 (A 6 pictures, B and C 4 each; `?opt=X` never gets ready, the fail case), the
      sheet by `social_sheet.py` (9cbd9fe). The chat passed its quiet zone (261k, the chat-size hook) before the
      sheet was ready: the pick is the hand-over's.
    - **The read of the diff** (12f1328..9cbd9fe, the three new files; a `checker`, 42k tokens): 2 findings. 1
      true and fixed: `social.ts` measured the logo before its font was asked for, so option A's logo sat 3.8 px
      right of its place (291.8 against 288, read in the page); the logo is now built first and measured once
      the font is there, as `banner.ts` does: 287.8, the three options shot again and the sheet made again. 1
      dropped: the tile is 160 x 160 (read with PIL), as `social.html`'s comment says. `tsc` clean.
  - **After chat 3d, in the stage close's chat (TOR-T36, Fable):** the user picked and uploaded option A (TOR-T29-Q29); the picture copied to `page/github/social-preview.png`, its row in `page/README.md` and its line in `page/settings.md`; GitHub's link picture and YouTube's visibility read back signed out (`"isUnlisted":false`; chat 3d's read of the same page gave `true`, the fail case); the hand-over above rewritten to what is open.
