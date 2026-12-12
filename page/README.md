# The itch.io page's pictures and texts

What the user uploads to the game's itch.io page (TOR-T29). The assistant uploads nothing (`AGENTS.md`, Safety).

| File | What | Made by |
|---|---|---|
| `cover.png` | the cover, 630 x 500 (itch.io's recommended size) | `art/sheets/TOR-T29/cover.html?opt=D`, shot by `cover_shots.mjs` at 2x and scaled down (TOR-T29-Q6) |
| `cover@2x.png` | the same cover at 1260 x 1000, for sharp screens; either may be uploaded | the same shot, unscaled |

To make the cover again: run the dev server (`npm run dev`, port 5180, or 5181 in a worktree), then
`node art/sheets/TOR-T29/cover_shots.mjs <out folder> http://localhost:5180 D` and scale `D.png` to 630 x 500.
Its pieces: the game's own logo (`src/ui/parts.ts`, `gameName`), the cheering cat cut from `art/hero/pilot/cheer.png`
(`art/sheets/TOR-T29/pieces/cat_cheer.webp`), and a shot of level 7 in play (`pieces/play_L7.webp`, from
`art/sheets/TOR-T29/play_shots.mjs`). The farm in the shot is Synty's (credit on the page and in the README).

The store page's screenshots, the capture and the page's text come in TOR-T29's chat 2, from the released build.
