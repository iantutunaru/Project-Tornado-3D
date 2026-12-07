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
- Before a round, a headless play-through (`browser-game-kit`, `play_check.mjs`) on the preview server, so the
  round starts from a build that plays.

## Tools between rounds

none yet

## References to compare with

The user's look references: `art/references/README.md` (five screenshots, TOR-Q10; the files in
`art/references/screens/`, out of git). What must survive from them: none yet.

## Before a round

none yet

## Checklists and results

none yet

## Writes and undo

none yet

## Safety

none yet

## Overrides

none yet
