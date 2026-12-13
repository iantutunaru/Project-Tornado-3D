# TOR-T28 Technical polish and the release check

**Model:** Opus, high effort. **Size:** 2 chats (the known faults fixed; the release check with its phone round). 1 chat (TOR-Q61).
**Depends on:** every build ticket the user keeps in the release (TOR-Q23). **Settles:** that the build meets the
bars of criteria 4, 5, 12, 13 and 14, with the known faults fixed.
**Touches:** any file a fault's fix needs (it runs alone), `tools/`, `docs/sessions/`, this file, its row in
`docs/tickets/README.md`.
**Skills:** `browser-game-kit`, `frame-budget`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

**Since TOR-Q61 (2026-12-13):** one chat. Of the known faults below, only the bundle's retry is fixed, and a
`tools/play_check.json` row on the looks is added (the index's Notes); the user sent the others to the backlog
(TOR-T28's chat writes their lines in `docs/design/backlog.md`). The release check stays whole.

The user's "further technical polishing" (the planning chat, 2026-12-10), read as: the faults already known, and
the checks a release needs.

**Known faults (the backlog and the index's notes):**

- A models bundle that never arrives holds the level for good: retry, then a short message with a retry button.
- Sight under a two-row goal bar (`HUD_TOP` in `src/sim/sight.ts`), half settled by TOR-T24: the bar is one row on
  all ten levels and ends at 50 px at 390 x 616, as sight assumes. Open: on taller screens the arrow shows for a thing just below the bar
  (the backlog's line).
- The build script's unused terrain paths (`tools/synty_build.py`, `tools/bundle_check.ts`,
  `tools/synty_models.json`), with a compare of the bundle before and after.
- Anything the tickets before this one wrote into the index's Notes.

**The release check:** playable within about 3 s and the load within about 15 s on a slowed phone (the kit's load
check); the build's size against about 15 MB; pause and mute when hidden and inside a frame, as itch.io embeds
it; no debug UI and no placeholder art on any screen; progress saved between visits; the frame bar on the iPhone
13 in Safari and Chrome on the heaviest levels of 1 to 20; the itch.io zip and its check.

## Done when

1. Each known fault is fixed with a test or a check that has a pass case and a fail case, or is sent to the
   backlog by the user.
2. The release check's numbers are in the run log, each with the run that gave it.
3. The user's phone round passed; the zip's check passes.
4. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A short question round (what stays out); one phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T28-Q1 | **A models bundle that does not arrive: retried, then a message with Try again** (2026-12-13, the user: "agreed"). The game fetches the bundle itself; a download with no new bytes for 10 s counts as failed, with no limit on the whole download (a slow link that works needs 30 s or more). Two retries by themselves, after 2 s and 5 s; then the pause panel's plate says the farm did not load, to check the connection, with a Try again button that fetches again without a reload (the save and the screen stay). The cat's poses take the same retry; the farmers' clips stay optional. A switch behind `?test` fails each download's first N tries, for the play check and the phone round. No new art: the pause plate. Pillar 3; Schell #63 Feedback, ch. 15. |
| TOR-T28-Q2 | **The spike pages leave the release build** (2026-12-13, the user: "agreed"). `npm run build` builds the game page only; the spikes still open on the dev server (TOR-T01-Q7: measured and done). The zip loses Babylon's script and `farm_patch.glb`, an unpacked Synty patch (the brief: models packed in a binary bundle), and drops from 22 MB to about 11 MB. No lens bites. Not taken: the spikes in a production build. |
| TOR-T28-Q3 | **TOR-T12-Q74's load bars stand** (2026-12-13, the user: "agreed", on the read-back): criteria 13 (about 3 s) and 5 (about 15 s) are measured by the phone round's cold first visits on the iPhone 13 over Wi-Fi, Safari and Chrome, to the first drag; the kit's slowed 4G runs and the build's size go in the run log as numbers for TOR-T29's README, not bars. This replaces the ticket's "on a slowed phone". No lens bites. Not taken: a bundle cut to about 2.5 MB to meet 15 s on the 4G stand-in. |
| TOR-T28-Q4 | **The frame test runs on an itch.io draft the user uploads** (2026-12-13, the user: "agreed", option A): the release zip as a draft, seen only by the user; on the phone, inside itch.io's own frame, swipe away, lock, switch tabs, scroll out, and one tap back; those rows are what the user sees and hears, since the page there cannot send files. The rest of the round (cold first visits, progress after closing the tab, the forced load failure, a short play of levels 18 and 20 in each browser) runs on the PC's preview server with files. TOR-T29 later turns the draft into the page or deletes it. Pillar 4 and the vision's hiring reviewer. Not taken: a local stand-in host page. |
| TOR-T28-Q5 | **The UI's pictures fetched once the game is playable** (2026-12-13, the user: "Q1 - A", from round 1's R7 note: a card's first flight and the race's screen showed gaps the first time). Every picture the style sheets name (the kit's frames, icons and plates, the dens, the mock ad, the race's art), with the plates' and the hats' pictures, is fetched in the background right after the playable mark and held, so a screen's first look is whole. The build is no bigger, but every visit now downloads all of them, also those of screens it never opens (the mock ad, the race): about 0.3 MB more for a visit that opens nothing else (headless Chrome, round 2's check): the question said "nothing more is downloaded", which the read of the diff showed untrue; told to the user with round 2. In this chat, with its checks both ways, a fresh read and a short phone check. Pillar 4; Schell #63 Feedback, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: the backlog. |
| TOR-T28-Q6 | **The first second after the load stands outside TOR-Q06's frame bar** (2026-12-13, the user: "Q2 - A"): the bar's 30 s windows leave out the first second after the level becomes playable; the one long frame of 300 to 410 ms there, before the first tap (its cause not measured), is the load's own. No backlog line (offered, not asked for). Pillar 3; Schell #62 Transparency, ch. 15. Not taken: a fix ticket. |

## Handoff

**Done (chat 3):** TOR-T28-Q5 and Q6; the UI's pictures fetched once playable (8ff312b, 6883883, 0f6c0b7), each check
both ways, the read of the diff (4 of 4 fixed), the full play check 200 of 200 on 0f6c0b7's build, the zip
`dist-zip/project-tornado-3d-0f6c0b7.zip` (`zip_check.py` passes); round 2's checklist `docs/sessions/TOR-T28-r2.md`,
two round checks (7 and 5 findings, all fixed), handed to the user. Run log, chat 3.

**Left, in this order:**

1. **Round 2's results** into `docs/sessions/TOR-T28-r2.md` (a Results section, as r1): the user's line; `fps_read.py`
   and the `pictures` and `card_fly` events of `docs/sessions/events/*t28-r2s*` and `*t28-r2c*` (when the pictures were
   in against the first card's flight; the first seconds against round 1's). A row that failed: a fix list to the user
   (guided-session, section 5), in a fresh chat if this one is past its size.
2. **Done when, with their proofs,** into this file: 1 (the bundle's retry, tested; the rest sent to the backlog by
   TOR-Q61; R7's pictures, TOR-T28-Q5), 2 (the numbers: run logs of chats 1 to 3, both rounds' Results), 3 (rounds 1
   and 2 passed; the zip's check on 0f6c0b7), 4 (tests 476, tsc, the play check 200, the reads of chats 2 and 3).
3. **The close** by the tickets README, rule 6: Size ran 3 chats, or 4 if chat 4 closes (1 planned by TOR-Q61);
   `usage.py table --write`; the index row done and the next ticket (TOR-T29: the draft at
   https://iantutunaru.itch.io/t28-test now holds 0f6c0b7's zip, its to keep or delete, TOR-T28-Q4); the ticket to
   `closed/` (`git mv`, paths fixed).

**Gotchas:** chat 2's still hold (`?fresh` saves nothing; the kit's `release` step after an aborted request throws; a
level whose models arrive while paused becomes playable once resumed; the zip is git-ignored; the play check's block
rows fail on the dev server). New: a play-check run reads the event log by position, so a new event in play breaks it
(the `pictures` and `card_fly` events are logged only with `?round`); in today's Chrome every CSS style rule has a
`cssRules` list, so a walk of the style sheets reads each rule's own `style` and then its nested rules.

**Start line:** **Model:** Opus, high effort. `Read docs/tickets/TOR-T28-polish-release-check.md and do it.`

## Run log

### Chat 1 (2026-12-13, Opus 5.5, high effort, under the coordinator)

- Facts checked against the code: the bundle loads in `src/view/scene.ts` with `GLTFLoader.loadAsync`, a failure only logged;
  a first visit opens on level 1, so the level never starts; a stalled download never fails. `vite.config.ts` built the
  TOR-T01 spike pages into `dist/` (Babylon's script 1.1 MB, `farm_patch.glb` 6.7 MB): `dist/` 22 MB (`du -sh`).
- Question round: TOR-T28-Q1 to Q4, all "agreed".
- **The spikes out** (969d39e): `dist/` 22 MB before, 11 MB after (`du`); `find dist` shows no `farm_patch` or Babylon file
  after, both before. The dev server still serves `/spikes/index.html` (200).
- **The retry** (9d274d0): `src/platform/download.ts` (stall timer, retries, `failTries`, `readFailLoads`),
  `src/ui/loadFail.ts` (the pause plate's message), `GameView.loadModels`, `parseBundle` in `models.ts`. In the browser:
  `?test&fresh&failloads=3` logged three failed tries of each download at 0, 2 and 7 s, then the message; Try again made
  the level ready in 459 ms; a plain load ready at about 1 s with no failed try and no console error. The message's head
  balanced on two lines (`text-wrap: balance`, a screenshot).
- **Checks, each shown both ways:** `download.test.ts`, 7 tests, pass; on a scratch copy each of 7 breaks (no re-arm per
  chunk, no stall timer, status ignored, one retry fewer, waits swapped, failTries per call, failloads without `test`)
  failed its test; the stall test has a 2 s limit of its own, since without the timer it hung. Play check's three new runs:
  15 of 15 on the release build (port 4180); on a build of d8e0d58 with the straw hat moved to 7 stars (port 4182), every
  new row failed (the looks with the hat at 6 still passed: the replay reached 6 stars, so that break was too small; at 7
  they failed). The tap bar row's measure gave `load-retry 60.0x30.0` with the button shrunk, empty at its size.
- `npm test` 474 of 474 (467 and the 7 new), `tsc` clean, 9 s.
- **The build's size** (`build_size.mjs dist --page index.html`, the build of 9d274d0's code): the first load 10.676 MB raw,
  6.491 MB gzip, 5.806 MB brotli (`farm_kinds.glb` 4.79 MB, `farm_clips.bin` 2.08 MB, the game's script 0.91 MB); `dist/`
  10,716,544 bytes (`du -sb`). Criterion 14's bar is about 15 MB.
- Backlog: lines for the build script's terrain paths, the high bot on level 9, the notch by the cat's ear; the `HUD_TOP`
  line marked sent there (TOR-Q61). Index Notes marked.
- **Full play check** (`play_check.mjs` with `tools/play_check.json`, `--limit 900`, on the preview build of 9d274d0's code,
  port 4180): all 192 passed, no page errors.
- **Load** (`load_check.mjs "http://localhost:4180/?test&fresh"`, headless Chrome, CPU 4x slower, cache off, 390x844 at 3x;
  the kit's playable is the first drawn frame of a playable level): no network slowing, 3 runs, 2.82, 2.48, 2.62 s, median
  2.62 s; `target4g` (150 ms, 1.6 Mbps), 1 run, 42.27 s; `slow4g` (562.5 ms, 1.44 Mbps), 1 run, 48.01 s (TOR-T12 round 3's
  build: 60.1 s). 8.106 MB crossed the wire to playable, 9.702 MB in all (the sounds after). Numbers for TOR-T29's README,
  not bars (TOR-T28-Q3); criteria 13 and 5 wait for the phone round.
- Stopped at the quiet zone (260k to 270k); the hand-over above.

### Chat 2 (2026-12-13, Opus 5.5, high effort, under the coordinator)

- **The zip, first** (`npm run build` of b091d09, `itch_zip.py`, `zip_check.py`): 6,469,485 bytes, 73 files, 10.706 MB
  unpacked; no spike, Babylon or `farm_patch` file in it; the rules hold and the game reaches `ready` from a nested
  folder. Fail case: the same files under `game/` in a scratch zip, "RULE BROKEN: no index.html at the zip's root".
  Replaced by e2dadf9's zip below.
- **Every screen** (6ed6920): `art/sheets/TOR-T28-screens.json`, 5 runs, 20 shots (`play_check.mjs --shots`, port 4180,
  b091d09's build): 10 of 10 rows passed, no page errors; the sheet `TOR-T28-screens.jpg` (`tools/contact_sheet.py`).
  The first run's wait for the race's results failed (a race with no level finished in it lapses with no results,
  TOR-T05-Q24); a lost level 2 was added and it passed. Read whole and with every shot's top and bottom edges cropped at
  full size: no debug text, no status line, no placeholder art (the album's `?` cards are its locked cards; "Demo ad"
  and "No payment taken" are the mock screens' own words).
- **The read of the diff** (`checker`, `git diff d8e0d58..b091d09`, about 72k tokens): 6 findings, 6 true, 5 fixed in
  e2dadf9, 0 passed on, 0 dropped; the sixth (nothing tests the game's own load steps apart from the play check) is
  answered by the two new play-check rows. Fixed, each shown both ways: (1) the farmers' clips were fetched with no stall
  timer, and the level waits for them, so a stalled clips download held the level for good with no message: now one try
  with the stall timer (a play-check row holding `*farm_clips*` with no answer: playable on the fixed build, never on the
  build before, 25 s); (2) a bundle that arrives but does not parse gave no message: now the message, and Try again
  downloads it afresh (a scratch server answering the bundle with random bytes when the link has `badbundle`: the message
  on the fixed build, a console error only before); (3) the pause panel, added after the message, covered it when the
  page was hidden: the message now sits above it (a row: pause, then a tap on Try again: it runs on the fixed build; before,
  the tap landed on the pause panel); (4) a bad status left its body open (`download.test.ts`: passes; with the cancel
  line removed, it fails); (5) two play-check names claimed counts they do not check (renamed). Part of (4), the branch
  for a response with no body, keeps one stall timer for the whole read: true, not changed, since a fetched file always
  has a body in a browser. Two kit notes: a `release` step after the page aborted the held request throws in the kit
  (`Fetch.continueRequest: Invalid InterceptionId`), and the run's end lets held requests go by itself, so the row has
  none; a level whose models come in while the game is paused becomes playable only once it is resumed.
- **Checks on e2dadf9:** `npm test` 474 of 474, `tsc` clean; the full play check (`--limit 900`, port 4180): all 197
  passed, no page errors, 10 min 22 s (the build before the fixes: 192 of 192 on the scenario as it stood).
- **The zip** (the build of e2dadf9's code): `dist-zip/project-tornado-3d-e2dadf9.zip`, 6,469,500 bytes, 73 files,
  10.706 MB unpacked; `zip_check.py` passes (the game `ready` from a nested folder); `dist/` 10,716,594 bytes (`du -sb`).
  The older zip was deleted so it cannot be uploaded.
- **The round's checklist** `docs/sessions/TOR-T28-r1.md` (`guided-session`): round check run 1, 4 findings, 4 fixed,
  1 open (whether the draft's page scrolls the game half out on the user's screen); run 2 on the rows the fixes touched,
  4 findings, 4 fixed (the summary in the checklist's Automatic (done)). Handed to the user with the server on 4444 (https)
  and 4180.
- **Round 1** (the user, about 30 min; `docs/sessions/TOR-T28-r1.md`, Results): every row passed. Cold first visits
  playable at 1.37 s (Safari) and 1.15 s (Chrome); levels 18 and 20 averaged 58.8 to 59.2 fps in both browsers, with
  the first second after each load at 7 to 21 fps and one second of 47 by a win on Safari 18; `failloads=3`: the message
  at 8 s, Try again, playable at 9.8 s; progress kept after closing the tab (home on level 3); inside itch.io's frame
  on the iPhone and the PC: silent, Paused and one tap back each time; fullscreen on the PC fits. The user's note on
  pictures that come in late the first time goes to the next chat's question round.
- Stopped at the quiet zone (260k); the hand-over above. The servers on 4180 and 4444 stopped.

### Chat 3 (2026-12-13, Opus 5.5, high effort, under the coordinator)

- Question round (`grilling`, `design-lenses`): TOR-T28-Q5 (R7's late pictures: fix now) and TOR-T28-Q6 (the first second
  after the load is the load's own), both the recommendation. Facts checked first: the kit's frames, icons, plates, the
  dens, the mock ad and the race's art are CSS backgrounds (`src/ui/style.css`, `meta.css`, `src/race/race.css`) or
  pictures loaded on first use (`plates.ts`, `hatPictures.ts`); nothing fetched them ahead; about 0.6 MB in all (round 2's check), 21.4 MB as
  pixels (PIL, every file's size). Two kit files no code names (`kit/star.webp`, `kit/trophy.webp`), so the fetch list is
  read from the page's own style sheets, not a folder glob, which would have put them into the build.
- **The fix:** `src/ui/warmPictures.ts` (`cssUrls`, `pagePictures`, `PictureWarmer`), started at the playable mark beside
  the sound in `src/main.ts`; `PLATE_URLS` and `HAT_URLS` exported from `plates.ts` and `hatPictures.ts`; `?test` notes any
  picture a style sheet or the code fetches after the warm-up (`state().pictures.late`); `&warm=0` fetches nothing early.
- **Checks, each shown both ways:** `warmPictures.test.ts`, 2 tests, pass; on a scratch copy a reader that skips quotes
  failed the first, one that reads a line's first `url()` only failed both. Play check's new run (port 4180): 4 of 4 on
  the release build; with `&warm=0`, 3 of 4 failed, its late list the card frames, the race's banner, tubes, crews,
  medals and clock, and on home the close, the note, the album's frames and the lock: R7's note, measured. The first run
  of the row counted the tab's icon as late and tapped inside home's half second after a close: both fixed (the watch
  counts only `css` and `img` fetches; 700 ms waits).
- `npm test` 476 of 476, `tsc` clean; the full play check (`--limit 950`, port 4180, the build of this code): all 200
  passed, no page errors, 10 min 51 s. Committed as 8ff312b.
- **The read of the diff** (`checker`, `git diff 9e1e646..8ff312b -- src tools`, about 65k tokens): 4 findings, 4 true,
  4 fixed, 0 passed on, 0 dropped (its line numbers were off, each claim held against the code): (1) the warm-up ran
  inside the frame that marks the game playable, so a throw there stopped the loop for good: now in a task of its own,
  in a try; (2) "nothing more is downloaded" was untrue: every visit downloads all the UI's pictures (about 0.3 MB more, round 2's check), so
  the comment and TOR-T28-Q5 say so, and the user is told with round 2; (3) the watch missed a picture off the list
  fetched before the warm-up ended: it now starts with the warm-up and leaves out the list's own by name; (4) a group
  rule was read twice. Its three cannot-tells: Safari's draw of a fetched but undecoded picture (round 2 shows it), the
  warm-up's cost in the first seconds (round 2's fps events), and the row's screens (the upgrades, the chooser and the
  looks added to the row). The fix of (4) at first read no style rule's own text (in Chrome every style rule has a
  nested `cssRules`), 7 pictures asked: the row failed on it, and the walk now reads a rule's own declarations, then its
  nested rules. After the fixes: the row 4 of 4, with `&warm=0` 3 of 4 failed; `npm test` 476 of 476, `tsc` clean.
- The round check's events (6883883): `pictures` and `card_fly`; in every run they shifted the event log a play-check run
  reads by position (2 rows failed on the time upgrade's run), so both are logged only with `?round` (0f6c0b7): with it,
  playable 892 ms, pictures 940 ms (55 asked), the first card 1781 ms; without it, neither (the probe; its events file
  deleted). The zip of 0f6c0b7: 6,470,259 bytes, 73 files, `zip_check.py` passes; the older zips deleted.
- **Round 2's checklist** (`docs/sessions/TOR-T28-r2.md`): round check run 1, 7 findings, 7 fixed; run 2, 5 findings, 5
  fixed (among them the size: the warm-up adds about 0.3 MB to a visit that opens nothing else, headless Chrome, not the
  0.9 MB first said). The full play check on 0f6c0b7's build: 200 of 200, 10 min 42 s. Handed to the user with the
  servers on 4180 and 4444. The quiet zone reached (260k) before the round: the hand-over above.
