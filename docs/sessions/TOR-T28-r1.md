# TOR-T28 round 1: the release check on the iPhone 13 and on an itch.io draft (~30 min)

## Why

This is the last check before the page goes up. Three things only a real phone can show:

- **How fast it starts.** A first visit with nothing in the phone's cache, to the moment the farm takes your finger.
  The bar is about 3 s to playable and about 15 s for the whole load (TOR-T28-Q3). The page measures it and sends the
  times to the PC; you only play.
- **The heaviest levels hold the frame rate** in both browsers: levels 18 and 20, about a minute each.
- **The game behaves inside itch.io's frame**, as reviewers will play it: it goes quiet and pauses when you leave it,
  and one tap brings it back. For that you upload the release zip as an itch.io **Draft**, which only you can see
  (TOR-T28-Q4). There the page cannot send anything to the PC, so those rows are what you see and hear.

New since the last builds: if the farm's models fail to download, the game retries by itself twice and then shows a
message with **Try again** (TOR-T28-Q1). R3 forces that on purpose.

## Where to start

- The PC's server must be running: https://192.168.10.18:4444 (the chat says so when it hands you this list).
- The phone upright, on the same Wi-Fi as the PC. **Tailscale off** (Settings, **VPN**) for rows R1 to R6, back on
  after R6. Ringer on, volume about half, Low Power Mode off.
- **Safari:** close every private tab first (tabs button, **Private**, long-press **Done**, **Close All Tabs**).
- **Chrome:** close every Incognito tab first (tabs button, the Incognito side, **Edit**, **Close All Tabs**).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private", "the network connection was lost"): stop
  and tell the chat, with a screenshot.
- At the bottom left, small white text reads `t28-... · iOS-Safari-... · ...`; it says `sent N` once the PC has the
  log. `NOT SENT`: stop and tell the chat.

## Rows on the PC's server (iPhone 13)

| Row | Do | Bring back |
|---|---|---|
| R1 | **Safari**, tabs button, **Private**, **+** (a new private tab). Paste https://192.168.10.18:4444/?round=t28-s1 . Level 1 opens with the game's name. As soon as the farm shows, drag to fly, and play level 1 to the win (5 farmers). | `won` or `lost`, and anything you saw before the farm appeared (a blank screen, a message, a flash). Also: on the title, is the cat's face in the small square window at the top left? The times come from the file. |
| R2 | In the same private tab, paste https://192.168.10.18:4444/?round=t28-s18&test&level=18&noclock . Play as you would for **about a minute**. Then paste https://192.168.10.18:4444/?round=t28-s20&test&level=20&noclock and play about a minute again. | `smooth`, or the jerks you could point to: on which level, how often, what you were doing. |
| R3 | In the same private tab, paste https://192.168.10.18:4444/?round=t28-sf&test&level=1&failloads=3 . Wait: after about 7 s a message should say the farm did not load, with a **Try again** button. Tap **Try again**, then drag to fly. | `message, then plays`, or what happened instead. Does the message read clearly? |
| R4 | **Safari, a plain tab** (tabs button, leave Private, **+**). Paste https://192.168.10.18:4444/?round=t28-sp1&noclock . This tab keeps the game from earlier rounds, so it opens either on a level or on the home screen. If a **Race over** panel shows, tap **Collect** first. On home, note the **Level** number under the cat and tap **Play**; if it opens on a level, that is level 1. Win that level (no clock runs: take your time). Then close this tab (tabs button, the tab's **X**), open a new plain tab and paste https://192.168.10.18:4444/?round=t28-sp2 (a **Race over** panel here too: tap **Collect** first, and say so). | Does it open on the home screen with the cat in the middle, and does the Level number above **Play** say the **next** level after the one you won? e.g. `home, level 7 after 6`. Level 20 is the last: if home said 20, it stays 20 (`home, level 20 after 20`). Or what you got. |
| R5 | **Chrome**, a new **Incognito** tab. Paste https://192.168.10.18:4444/?round=t28-c1 . As in R1: drag as soon as the farm shows, play level 1 to the win. | `won` or `lost`, and anything you saw before the farm appeared. |
| R6 | In the same Incognito tab: https://192.168.10.18:4444/?round=t28-c18&test&level=18&noclock about a minute, then https://192.168.10.18:4444/?round=t28-c20&test&level=20&noclock about a minute. Tailscale back on after this row. | `smooth`, or the jerks you could point to. |

## The itch.io draft (the PC, about 5 min, before R7)

1. The file: `E:\Documents\Claude\Games for CV\Project Tornado 3D\dist-zip\project-tornado-3d-e2dadf9.zip` (6.5 MB).
2. itch.io, your **Dashboard**, **Create new project**.
3. **Title:** anything neutral, e.g. `t28 test`. **Kind of project:** HTML.
4. **Uploads:** upload the zip, tick **This file will be played in the browser**.
5. **Embed options:** **Embed in page**, **Manually set size**, Width **390**, Height **844**. Tick **Mobile friendly**
   with **Orientation** **Portrait**, and **Fullscreen button**. Leave **Automatically start on page load**,
   **Enable scrollbars** and **SharedArrayBuffer support** off.
6. **Visibility & access:** **Draft**. **Save**.
7. On the phone, open the draft's page in **Safari**, logged in to itch.io (a draft shows only to you; the log-in is
   your step). The dashboard's project, or the page's address typed in.

## Rows on the itch.io draft

| Row | Do | Bring back |
|---|---|---|
| R7 | **iPhone, Safari**, the draft's page: tap **Run game**. The game opens filling the screen, on level 1 with the game's name. Drag and play for a few seconds (the music starts with your first tap). Then: (a) swipe up to the Home Screen, wait 5 s, go back to Safari; (b) lock the phone, wait 5 s, unlock; (c) open Safari's tab overview, switch to another tab, wait 5 s, switch back. After each, tap the game once. | For each of (a), (b), (c): silent while away, **Paused** showing on return, and **one** tap brought it back? e.g. `a yes · b yes · c yes`, or what differed. |
| R8 | **PC, Chrome**, the draft's page: click **Run game** and play for a few seconds with sound on. (a) Scroll the itch.io page with the mouse wheel over the page **beside** the game until the game is out of view, wait 3 s, scroll back. If the page stops scrolling while more than half of the game still shows, make the Chrome window shorter and scroll again, and say so. (b) Click itch.io's **fullscreen button** (under the game, on the right). The click lands on itch.io's page, so the game shows **Paused**: click it once, play a moment, then press **Esc**. | (a) silent while out of view and **Paused** on return, one click brought it back? (b) did fullscreen fill the screen, did the game fit it, and did one click bring it back from Paused? |
| R9 | The screens sheet the chat sends with this list (every screen of the game, 20 shots). | Any screen with leftover test text, a placeholder picture, or something that looks unfinished? Then anything odd in any row. |

**Reply in one line,** e.g. `R1 won, nothing before, cat yes · R2 smooth · R3 message, then plays · R4 home, level 7 after 6 · R5 won ·
R6 smooth · R7 a yes · b yes · c yes · R8 a yes, b fills · R9 nothing`.

## Undo

The draft on itch.io stays a Draft for TOR-T29, which turns it into the page or deletes it (TOR-T28-Q4). The saves
the rows make live in the private and Incognito tabs (gone when closed) and in Safari's plain tab for this address,
where R4 adds up to one won level (and may move or end that tab's race).

## Automatic (done)

- **Build:** ports 4444 (https, the phone) and 4180 serve `dist`, the build of e2dadf9's code (`index.html` fetched
  from https://192.168.10.18:4444 equals `dist/index.html`; the bundle answers 200, 4,789,632 bytes). The zip is made
  from the same `dist`.
- **The zip:** `dist-zip/project-tornado-3d-e2dadf9.zip`, 6,469,500 bytes, 73 files, 10.706 MB unpacked.
  `zip_check.py`: itch.io's upload rules hold and the game reaches `ready` (the models in, level 1 with its title)
  from a nested folder shaped like itch.io's. Fail case: the same files under a `game/` folder in the zip, "RULE
  BROKEN: no index.html at the zip's root".
- **Every screen** (R9's sheet, `art/sheets/TOR-T28-screens.jpg`, its scenario `TOR-T28-screens.json` beside it):
  20 shots by `play_check.mjs --shots`, 10 of 10 rows passed, no page errors; each read whole and with its top and
  bottom edges cropped at full size: no test text, no status line, no placeholder picture. The album's `?` cards are
  the locked cards, the ad's "Demo ad" and the shop's "No payment taken" are the mock screens' own words (TOR-T25).
  Proof that the shots are of the screens named: the first run's wait for the race's results failed when the race had
  no level finished in it (no results then, TOR-T05-Q24); a lost level 2 was added and it passed. Shot on b091d09's
  build; e2dadf9 changes none of these screens' looks (it puts the load message above the pause panel).
- **The links:** headless, R2's links open levels 18 and 20 in a tab whose save has level 1 won; a later visit with
  level 1 won opens home, and Play starts level 2 (5 of 5). R4 runs without `&fresh`, which plays without saving
  (`src/main.ts`, `keep`): the round check's run of the first draft showed a win under `&fresh` left the next visit a
  first visit again.
- **The read of the diff** (a fresh reader of every change of TOR-T28): 6 findings, all true. Fixed in e2dadf9, each
  shown both ways: the farmers' clips stalling held the level for good (a play-check row: playable on the fixed build,
  never before); a bundle that arrives but is not one gave no message (a scratch server sending garbage: the message
  on the fixed build, none before); the pause panel covered the load message (a row: the tap reaches Try again on the
  fixed build, the pause panel before); a bad status left its body open (a unit test, failing without the fix); two
  play-check row names claimed more than they check (renamed). The sixth, nothing tests the game's own load steps
  apart from the play check, is covered by the new rows and the earlier ones.
- **Checks:** `npm test` 474 of 474, `tsc` clean. The full play check (`tools/play_check.json`, `--limit 900`) on e2dadf9's
  build, port 4180: all 197 passed, no page errors, 10 min 22 s.
- For comparison, chat 1's headless load on the PC (CPU 4x slower, no network slowing): playable at 2.62 s (median
  of 3). Criteria 13 and 5 are judged on R1 and R5's files only (TOR-T28-Q3).
- **Round check** (run 1): 4 findings, 4 fixed, 1 open. Fixed: R4 used `&fresh`, which never saves, so its second
  link could not show the win (now no `&fresh`, from whatever the plain tab holds; headless, a save with level 1 won:
  home, Play, level 2 won, the next visit home with level 3); R3 opened on home, where there is no drag (now
  `&level=1`; headless: the message over level 1, Try again, level 1 ready); R8's click on itch.io's fullscreen button
  pauses the game (a click on the host page blurs its frame, as Sushi Parade's round 2 saw), now said and asked; the
  cat's window on the title is square, and on home the cat sits in the middle, not in a window. Open: whether the draft's
  page scrolls far enough on your screen for less than half of the game to show (R8a now says what to do if not).
  Run 2, on the rows the fixes touched: 4 findings, 4 fixed: R4 from a save with level 20 open stays on Level 20
  after the win (the last level; headless, from 5 starting saves); a Race over panel can cover home on either R4 link
  (a days-old race, or the win that ends a running one: tap Collect first); the reply example now asks for R1's cat;
  Undo said R4 always adds a level. Nothing left open beyond run 1's.
- **Cannot tell, left for the round:** the phone's load times and frame rate; pausing and going silent inside
  itch.io's frame; whether Safari draws the cat's pictures, which now come from a downloaded file (R1, R4).
