# The itch.io page's pictures and texts

What the user uploads to the game's itch.io page (TOR-T29). The assistant uploads nothing (`AGENTS.md`, Safety).

| File | What | Made by |
|---|---|---|
| `cover.png` | the cover, 630 x 500 (itch.io's recommended size) | `art/sheets/TOR-T29/cover.html?opt=D`, shot by `cover_shots.mjs` at 2x and scaled down (TOR-T29-Q6) |
| `cover@2x.png` | the same cover at 1260 x 1000, for sharp screens; either may be uploaded | the same shot, unscaled |
| `screenshots/1-level-1-old-farmer.png` to `5-order-filled.png` | the five screenshots, in upload order, 1080 x 1920 (TOR-T29-Q8, Q13): level 1, level 12's tractor, level 20's barn, the race panel, the win card | `python art/sheets/TOR-T29/page_make.py screenshots`, from the pick sheet's WebPs (`art/sheets/TOR-T29/shots/`) |
| `trailer.mp4` | the gameplay video, take A: level 20 with the high bot, 23.4 s, 1920 x 1080, the game's own sound, no cut and no captions (TOR-T29-Q9, Q14); not in git (`.gitignore`); on YouTube at `https://youtu.be/zvi-5_LfClE`, the link for itch.io's video field | `python art/sheets/TOR-T29/page_make.py trailer`, copied from `art/sheets/TOR-T29/takes/L20.mp4` (made again by `tab_video.mjs`, then `takes_make.py`) |
| `gameplay.gif` | six seconds of the trailer's game for the README: the greenhouse, the silos, the barn lifted; 300 x 532, 12 frames a second, 5.2 MB | `python art/sheets/TOR-T29/page_make.py gif` |
| `banner.png` | the banner that stands in for the title, 1920 x 600 (itch.io shows it at 960 x 300): the game's logo and the cheering cat on the page's own pattern, drawn in the phase itch.io draws the page's tile, so no edge shows (TOR-T29-Q15) | `node art/sheets/TOR-T29/frame_shot.mjs page/banner.png http://localhost:5180 banner.html 960x300 2 "?bg=saucers"` on the dev server |
| `background-tile.png` | the pattern behind the page, repeated: a saucer, a cat's head, a saucer, a cat's head on the night blue, 160 x 160 | `python art/sheets/TOR-T29/tiles.py <folder>`, its `tile_saucers.png` |
| `youtube/trailer-thumbnail.jpg` | the trailer's YouTube thumbnail, 1280 x 720: its frame at 13.0 s (TOR-T29-Q22) | `ffmpeg -ss 13.0 -i page/trailer.mp4 -frames:v 1 -vf scale=1280:720:flags=lanczos -q:v 2 page/youtube/trailer-thumbnail.jpg` |
| `github/social-preview.png` | the repo's social preview on GitHub, 1280 x 640, 774 KB (GitHub wants under 1 MB): option A, the logo and the cheering cat on the page's pattern with level 1 and level 20 (TOR-T29-Q28, Q29); the user uploaded it | on the dev server, `node art/sheets/TOR-T29/frame_shot.mjs page/github/social-preview.png http://localhost:5180 social.html 1280x640 1 "?opt=A"`; it draws from `screenshots/`, so run it again whenever a screenshot is made again |
| `readme/shot-1.jpg` to `shot-5.jpg` | the five screenshots at 432 x 768 for the README, which shows shots 1, 2 and 4 at 216 px wide beside the GIF | `python art/sheets/TOR-T29/page_make.py readme`, scaled from `screenshots/`; run it again whenever a screenshot is made again |
| `page-text.md` | the page's title, tagline and description, with notes for filling the description box (TOR-T29-Q16) | written by hand (TOR-T29 chat 3b) |
| `settings.md` | every field of the itch.io edit page: as read from the draft, and what to set, the theme included | written by hand (TOR-T29-Q11, Q15, Q18); the trailer's YouTube fields and description are in it too |

To make the cover again: run the dev server (`npm run dev`, port 5180, or 5181 in a worktree), then
`node art/sheets/TOR-T29/cover_shots.mjs <out folder> http://localhost:5180 D` and scale `D.png` to 630 x 500.
Its pieces: the game's own logo (`src/ui/parts.ts`, `gameName`), the cheering cat cut from `art/hero/pilot/cheer.png`
(`art/sheets/TOR-T29/pieces/cat_cheer.webp`), and a shot of level 7 in play (`pieces/play_L7.webp`, from
`art/sheets/TOR-T29/play_shots.mjs`). The farm in the shot is Synty's (credit on the page and in the README).
