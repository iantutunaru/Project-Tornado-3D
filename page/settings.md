# The page's settings

The itch.io draft that becomes the game's page (TOR-T29-Q11): project id 5599437, address
`iantutunaru.itch.io/t28-test`, edit page `https://itch.io/game/edit/5599437`. Read back in the user's Chrome on
2026-12-13 (TOR-T29 chat 2b), changing nothing: the **As read** column is what the draft holds now. The **To set**
column is filled as TOR-T29 settles each field; an empty cell is not settled yet. The page's text is in
`page-text.md`; the decisions behind the rows are TOR-T29-Q6 to Q24, in the ticket.

## The edit page, from the top

| Field | As read (2026-12-13) | To set |
|---|---|---|
| Title | t28 test | `Catvaders from Mars!` (TOR-T29-Q16) |
| Project URL | `t28-test` | `catvaders-from-mars` (TOR-T29-Q16); the draft's address `t28-test` stops working |
| Short description or tagline | empty | Beam up the whole farm: every lift makes your saucer bigger. (TOR-T29-Q16) |
| Classification | Games | Games |
| Kind of project | HTML | HTML |
| Release status | Released, "Project is complete, but might receive some updates" | kept |
| Pricing | $0 or donate, suggested donation $2.00 | No payments (TOR-T29-Q18) |
| Uploads | `project-tornado-3d-0f6c0b7.zip`, 6 MB, uploaded today at 5:01 PM, "This file will be played in the browser" ticked | kept: its 73 files are the same, byte for byte, as `npm run build` of 2ccb9c0 (TOR-T29 chat 3; `src/` differs from 0f6c0b7 in one comment). A commit that changes `src/` needs a new zip (`itch_zip.py`, `zip_check.py`) |
| Embed options | Embed in page; Manually set size | kept (TOR-T29-Q11: they passed TOR-T28's round in itch.io's frame) |
| Viewport dimensions | Width 390, Height 844 | kept |
| Mobile friendly | on; Orientation: Portrait | kept |
| Automatically start on page load | off | kept |
| Fullscreen button | on | kept |
| Enable scrollbars | off | kept |
| SharedArrayBuffer support | off | kept |
| Description | empty | the text in `page-text.md` |
| Genre | No genre | Action (TOR-T29-Q18; itch.io has no Arcade genre) |
| Tags | none | Arcade, Casual, Cats, Aliens, Low-poly, 3D, Touch-Friendly, Singleplayer, Cute, Short (TOR-T29-Q18) |
| AI generation disclosure | neither Yes nor No chosen | Yes: Graphics, Sounds, Text & Dialog, Code (TOR-T29-Q18); the statement box left empty, the description says how AI was used |
| App store links | all empty | left empty |
| Custom noun | empty | left empty |
| Community | Discussion board | Comments (TOR-T29-Q18) |
| Visibility & access | Draft | the user, when publishing |

## Pictures and video

| Field | As read | To set |
|---|---|---|
| Cover image | none | `cover.png` (TOR-T29-Q6) |
| Banner and background (in Edit theme) | none | `banner.png`, `background-tile.png` (TOR-T29-Q15) |
| Gameplay video or trailer | empty | `https://youtu.be/zvi-5_LfClE` (TOR-T29-Q9, Q14); its fields on YouTube are below |
| Screenshots | none | the five in `screenshots/`, in their numbered order (TOR-T29-Q13) |

## Metadata (the tab "Metadata", its page "Classification")

| Field | As read | To set |
|---|---|---|
| Input methods | empty | Mouse, Touchscreen, Smartphone (TOR-T29-Q18) |
| Average session duration | the box shows "A few seconds" (its first choice; whether it was ever saved cannot be told from the page) | A few minutes |
| Multiplayer support | empty | none |
| Player count | Min 1, Max 1, "This is a single-player game" | kept |
| Languages | empty | English |
| Accessibility | empty | left empty: nothing of it was measured (TOR-T29-Q18) |
| Has sensitive content | off | kept off |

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

## As published (read signed out on 2026-12-13, TOR-T29 chat 3d)

The page is live at `https://iantutunaru.itch.io/catvaders-from-mars`. Read from the public page: the title, the
tagline, the description (the same words as `page-text.md`), Action, the ten tags, the AI disclosure's four boxes,
"A few minutes", English, the three inputs, comments, the theme's colours, tile and banner, the cover, the five
screenshots, the trailer's embed, the 390 x 844 frame, and the game running in it. Not read, since only the edit
page shows them: pricing's own field, the fullscreen button, the embed's other switches. On GitHub the repo is
public with the About box, the pins and the profile README's entry as drafted below.

## YouTube

The trailer is on the user's channel at `https://youtu.be/zvi-5_LfClE` (video id `zvi-5_LfClE`, 0:24): the user dropped
`trailer.mp4` into YouTube Studio, and the assistant set the fields in the user's Chrome on 2026-12-13 (TOR-T29-Q24,
chat 3d; the shape is Sushi Parade's, TOR-T29-Q16, Q22). **As read** is YouTube Studio's edit page after a reload;
the title, the description and its two links were also read signed out by the kit's `yt_description.py`.

| Field | To set | As read (2026-12-13) |
|---|---|---|
| Title | Catvaders from Mars! Gameplay trailer | the same |
| Description | the text under this table; no hashtags, no chapters | the same, 738 characters; both links clickable for a signed-out viewer |
| Visibility | Public | Public: the user switched it, and a signed-out fetch of the watch page later on 2026-12-13 reads `"isUnlisted":false` (it read `true` at chat 3d's check; TOR-T29-Q24) |
| Made for kids | No | "No, it's not made for kids" |
| Category | Gaming | Gaming (the channel's default; not touched) |
| Thumbnail | `youtube/trailer-thumbnail.jpg`, 1280 x 720: frame A, the trailer at 13.0 s (TOR-T29-Q22, picked on `art/sheets/TOR-T29/thumb/TOR-T29-thumbs.jpg`) | uploaded; the edit page shows it |
| Paid promotion (under "Show more") | the user's to answer | neither Yes nor No chosen; the video saved without it |
| AI use (under "Show more": a real person made to say or do something, altered footage of a real event or place, a realistic-looking scene that did not occur, music that is the video's main focus) | the user's to answer | neither Yes nor No chosen; the video saved without it |

**The description:**

```
Catvaders from Mars! is a lift and grow arcade game. You fly an alien cat's saucer over a farm, and every lift makes the saucer bigger.
Play it free in your browser, on a phone or a computer: https://iantutunaru.itch.io/catvaders-from-mars

This is level 20, the last one, in one take: a greenhouse, two silos and the barn. The game has 20 levels, upgrades and a 24 hour race against simulated rivals.

I made it in 7 days with AI. A coding agent wrote the code, and an image model on my own PC drew the cat and the interface. The 3D farm models are POLYGON Farm and POLYGON Nature Biomes Meadow Forest by Synty Studios, bought and used under Synty's licence.
The code and my build notes: https://github.com/iantutunaru/Project-Tornado-3D
```

## GitHub

Drafts for the user to set (TOR-T29-Q23); the shape is Sushi Parade's, read on GitHub on 2026-12-13. As read then:
the repo `iantutunaru/Project-Tornado-3D` is private, its About box is empty and it has no topics. The page's and
the YouTube text's links to the repo work once the user makes it public (Settings, General, the Danger Zone).

**The repo's About box** (the gear beside "About" on the repo's page):

| Field | To set |
|---|---|
| Description | Catvaders from Mars! A 3D lift and grow arcade game for the browser, built with AI |
| Website | `https://iantutunaru.itch.io/catvaders-from-mars` |
| Social preview (Settings, General, "Social preview", Edit, Upload an image) | `github/social-preview.png`, 1280 x 640: option A (TOR-T29-Q29). As read on 2026-12-13, signed out: the repo page's link picture is this file |
| Topics | `ai-assisted-development`, `arcade-game`, `browser-game`, `html5-game`, `hybrid-casual`, `threejs`, `typescript`, `vite` (Sushi Parade's eight, with `threejs` and `arcade-game` in place of `phaser` and `puzzle-game`) |

**The profile** (`https://github.com/iantutunaru`):

| Field | To set |
|---|---|
| Pinned, in this order | `Project-Tornado-3D` first, then the pins as they are: `Project-Sushi-Belt`, `Frogxel3D_HTML`, `All-That-Glitters-Is-Gold`, `property-listing-pipeline`, `2D-Space-Shooter`. Six is GitHub's limit, so `Mini-Jam-193-Hunters` gives way (the user, chat 3d: "You can replace MiniJam Entry with this project") |
| Profile README (`iantutunaru/iantutunaru`) | a new first item in the list "Built with an AI coding agent", the text under this table |
| Bio, URL, social accounts | as they are |

```
- [Project-Tornado-3D](https://github.com/iantutunaru/Project-Tornado-3D): Catvaders from Mars!, a 3D lift and grow arcade game for phone browsers with 20 levels and a 24 hour race against simulated rivals, built in 7 days. The repo holds every ticket, decision and cost. [Play it in the browser](https://iantutunaru.itch.io/catvaders-from-mars) or [watch the trailer](https://youtu.be/zvi-5_LfClE).
```
