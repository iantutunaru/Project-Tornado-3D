# The page's settings

The itch.io draft that becomes the game's page (TOR-T29-Q11): project id 5599437, address
`iantutunaru.itch.io/t28-test`, edit page `https://itch.io/game/edit/5599437`. Read back in the user's Chrome on
2026-12-13 (TOR-T29 chat 2b), changing nothing: the **As read** column is what the draft holds now. The **To set**
column is filled as TOR-T29 settles each field; an empty cell is not settled yet. The page's text, the title, the
address and the Synty credit are chat 3's (TOR-Q67).

## The edit page, from the top

| Field | As read (2026-12-13) | To set |
|---|---|---|
| Title | t28 test | chat 3 (TOR-T29-Q11) |
| Project URL | `t28-test` | chat 3 (TOR-T29-Q11) |
| Short description or tagline | empty | chat 3 |
| Classification | Games | Games |
| Kind of project | HTML | HTML |
| Release status | Released, "Project is complete, but might receive some updates" | |
| Pricing | $0 or donate, suggested donation $2.00 | |
| Uploads | `project-tornado-3d-0f6c0b7.zip`, 6 MB, uploaded today at 5:01 PM, "This file will be played in the browser" ticked | kept: its 73 files are the same, byte for byte, as `npm run build` of 2ccb9c0 (TOR-T29 chat 3; `src/` differs from 0f6c0b7 in one comment). A commit that changes `src/` needs a new zip (`itch_zip.py`, `zip_check.py`) |
| Embed options | Embed in page; Manually set size | kept (TOR-T29-Q11: they passed TOR-T28's round in itch.io's frame) |
| Viewport dimensions | Width 390, Height 844 | kept |
| Mobile friendly | on; Orientation: Portrait | kept |
| Automatically start on page load | off | kept |
| Fullscreen button | on | kept |
| Enable scrollbars | off | kept |
| SharedArrayBuffer support | off | kept |
| Description | empty | chat 3 |
| Genre | No genre | |
| Tags | none | |
| AI generation disclosure | neither Yes nor No chosen | |
| App store links | all empty | |
| Custom noun | empty | |
| Community | Discussion board | |
| Visibility & access | Draft | the user, when publishing |

## Pictures and video

| Field | As read | To set |
|---|---|---|
| Cover image | none | `cover.png` (TOR-T29-Q6) |
| Banner and background (in Edit theme) | none | `banner.png`, `background-tile.png` (TOR-T29-Q15) |
| Gameplay video or trailer | empty | the YouTube link of `trailer.mp4`, which the user uploads (TOR-T29-Q9, Q14) |
| Screenshots | none | the five in `screenshots/`, in their numbered order (TOR-T29-Q13) |

## Metadata (the tab "Metadata", its page "Classification")

| Field | As read | To set |
|---|---|---|
| Input methods | empty | |
| Average session duration | the box shows "A few seconds" (its first choice; whether it was ever saved cannot be told from the page) | |
| Multiplayer support | empty | |
| Player count | Min 1, Max 1, "This is a single-player game" | |
| Languages | empty | |
| Accessibility | empty | |
| Has sensitive content | off | |

## The theme ("Edit theme" on the page itself)

As read from the page's own theme style: itch.io's default. BG `#eeeeee`, BG2 white, text `#222222`, link and
button `#fa5c5c`, button text white, font Lato; no banner, no background picture.

To set: T1 Night with the saucer pattern (TOR-T29-Q15), picked on `art/sheets/TOR-T29/theme/themes_pc.png`. The editor's
names as Sushi Parade's `page/settings.md` records them (`..\Project Sushi Belt`, read only): BG, BG 2, Text, Link, and under
"More options..." Headers, Buttons; the images Banner, Background.

| Field | To set |
|---|---|
| BG | `#0f1f38`, with `background-tile.png` as Background, Repeat Both (the pattern runs on behind the banner only when the tile is set as the Background with its default position) |
| BG 2, the column behind the text | `#1b2a45` |
| Text | `#e9edf1` (12.2:1 on BG 2) |
| Link | `#ffd23a` (9.9:1 on BG 2) |
| Buttons | `#ffd23a`; the sheet drew the button's text `#1b2433` (10.8:1); whether itch.io has a field for the button's text, or picks it itself, is not known |
| Banner | `banner.png` (1920 x 600; itch.io shows it 960 px wide, `max-width: 100%`, read on Sushi Parade's page) |
| Font | left as it is (Lato) |
| Screenshots (LAYOUT) | Sidebar: on Sushi Parade's page "Auto" hid the screenshots, since the game is embedded (Sushi's SB-T12-Q21) |
