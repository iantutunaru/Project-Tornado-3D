# Guided sessions

What is particular to this project when the user does a round. Where the user tests: the game in the browser on the PC, and on the user's iPhone 13. The
`guided-session` skill gives the rest. A part that says `none yet` is written by the first round or ticket that
learns it; until then the skill's default holds.

**On a phone** (a ready-made block from the first browser game, SU-T28-Q5): keep it if the user tests a web page
or browser game on a phone, delete it if not. When a round learns otherwise, change the line here.

- Phone rounds use the production build on a preview server, never the dev server: its live-reload client reloads
  the page when its connection comes back, which a phone browser drops in the background.
- The phone reaches the PC's server at the PC's Wi-Fi address (`ipconfig`), with the server listening on the
  network (Vite: `--host`) and the Wi-Fi network's profile set to Private.
- When another chat's server holds the build folder, a round's build goes to a second folder and port of its own
  (Vite: `--outDir` and `--port` with `--strictPort`).
- A server started before a change to its config keeps the old config: restart it.
- A row's timings and runs come from files the page sends to the PC itself (the `browser-game-kit` skill's round
  receiver and readers); a row asks the user only for what the page cannot see (heard, felt, looked right).
- A link tapped in the chat opens in the phone's default browser: for a row in another browser the user types the
  address there; a page that names the browser it runs in shows whether it did.
- Each browser, and a private tab against a plain one, has its own saved game. A row that rests on an earlier row's play names the one tab
  for both links, and the events files are read for the state it needed before its answer counts (TOR-T24 round 3: `Race over`
  answered "fine" without ever showing).
- Before a round, a headless play-through (`browser-game-kit`, `play_check.mjs`) on the preview server, so the
  round starts from a build that plays.

## Tools between rounds

The `browser-game-kit` skill's scripts, run from the kit's folder by path (TOR-T01): `ready_check.mjs` on the
preview server first, then `play_check.mjs` with the game's scenario `tools/play_check.json` (TOR-T04, TOR-T10, TOR-T24, TOR-T03, TOR-T25; 20 runs, about 6 min: give it `--limit 900`, or it stops at 300 s),
`build_size.mjs dist` and `load_check.mjs`; after a phone round `fps_read.py` on each
events file. A round's link carries `?round=<name>` (the page sends its event log, with one `fps` event per 10 s,
and shows a status line); the frame run adds `&test&bot=mid&level=7` (TOR-T04-Q17). A phone left alone locks
itself and an http page cannot keep it awake: a frame run asks for a tap without sliding every 20 s (such a tap
does not steer). `tools/farm_patch.py` makes the Synty test patch again (`npm run farm`).

## References to compare with

The user's look references: `art/references/README.md` (five screenshots, TOR-Q10; the files in
`art/references/screens/`, out of git). What must survive from them: none yet. For the UI, the user's 12 Hole.io screens (ref-13 to
ref-24); what must survive from them is TOR-T24-Q7.

## Before a round

`npm run farm` (if the GLB is missing), `npx vite build`, the preview server started (`.claude/launch.json`,
`tor-preview`, port 4180), `ready_check.mjs` passing on every page the round opens, and the build matching a
commit.

## Checklists and results

Checklists in `docs/sessions/<ticket>-r<N>.md`, the user's results under the checklist's rows. The pages' round
files land in `docs/sessions/events/` (one file per page load, named by load time, round and browser), sent by
the page to the preview server's receiver (`tools/round_receiver.mjs`).

## Writes and undo

none yet

## Safety

none yet

## Overrides

none yet
