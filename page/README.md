# The itch.io page's pictures and texts

What the user uploads to the game's itch.io page (TOR-T29). The assistant uploads nothing (`AGENTS.md`, Safety).

| File | What | Made by |
|---|---|---|
| `cover.png` | the cover, 630 x 500 (itch.io's recommended size) | `art/sheets/TOR-T29/cover.html?opt=D`, shot by `cover_shots.mjs` at 2x and scaled down (TOR-T29-Q6) |
| `cover@2x.png` | the same cover at 1260 x 1000, for sharp screens; either may be uploaded | the same shot, unscaled |
| `screenshots/1-level-1-old-farmer.png` to `5-order-filled.png` | the five screenshots, in upload order, 1080 x 1920 (TOR-T29-Q8, Q13): level 1, level 12's tractor, level 20's barn, the race panel, the win card | `python art/sheets/TOR-T29/page_make.py screenshots`, from the pick sheet's WebPs (`art/sheets/TOR-T29/shots/`) |
| `trailer.mp4` | the gameplay video, take A: level 20 with the high bot, 23.4 s, 1920 x 1080, the game's own sound, no cut and no captions (TOR-T29-Q9, Q14); not in git (`.gitignore`), the user uploads it to YouTube for itch.io's video field | `python art/sheets/TOR-T29/page_make.py trailer`, copied from `art/sheets/TOR-T29/takes/L20.mp4` (made again by `tab_video.mjs`, then `takes_make.py`) |
| `gameplay.gif` | six seconds of the trailer's game for the README: the greenhouse, the silos, the barn lifted; 300 x 532, 12 frames a second, 5.2 MB | `python art/sheets/TOR-T29/page_make.py gif` |

To make the cover again: run the dev server (`npm run dev`, port 5180, or 5181 in a worktree), then
`node art/sheets/TOR-T29/cover_shots.mjs <out folder> http://localhost:5180 D` and scale `D.png` to 630 x 500.
Its pieces: the game's own logo (`src/ui/parts.ts`, `gameName`), the cheering cat cut from `art/hero/pilot/cheer.png`
(`art/sheets/TOR-T29/pieces/cat_cheer.webp`), and a shot of level 7 in play (`pieces/play_L7.webp`, from
`art/sheets/TOR-T29/play_shots.mjs`). The farm in the shot is Synty's (credit on the page and in the README).

The page's theme and banner are picked in chat 2c (TOR-T29-Q12); the page's text is chat 3's (TOR-Q67).
