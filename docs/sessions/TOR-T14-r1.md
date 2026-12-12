# TOR-T14 round 1: the farmers' motion and the frame rate, on the iPhone 13 (~15 min, Safari)

Rewritten for the phone in chat 4 (TOR-T14-Q13); the PC version of this list was never played.

## Why

Until now the farmers stood still and hopped when the saucer came near. They now move, with the clips you picked on
the motion page. The old man kneels and digs with his small trowel, the woman waters with her can, and the boy pulls
plants. When a farmer sees the saucer, they turn to it and wave both arms over their head, and this wave replaces the
hop. While the beam lifts them, they flail.

A farmer's ride up the beam is short, under half a second at the first size. Blended in at the usual speed, the
flail would hardly show, so it now snaps in fast. R5 and R6 show you both speeds one after the other.

Every farmer on a level moves, near or far, and they are still drawn together, so the number of drawing steps the
phone does each frame is the same as before (measured on the PC on level 20: the same in six views). The phone does
more work for each farmer's shape, though. R1 and R2 measure the frame rate on the phone on level 20, the level with
the most farmers (48), with the game playing itself: R1 on the game as it was before the farmers moved, from a
second address, and R2 on the game as it is now. Level 20 already ran a little below the bar when you flew it by hand
in TOR-T23's round 3, so only the difference between the two runs is the farmers' motion. The phone warms up over
R1, which can only slow R2, the new game, so a tie between them is a fair result. The chat brings you what the two
runs show and what follows from them.

The farmers' shadows have not changed yet: each one is still the shadow of a farmer standing with arms down, so it does
not kneel, wave or flail with them. On level 20, with its low sun, the shadows are long plain bars. This is known, so
you don't need to report it.

## Where to start

- The PC's two servers must be running: https://192.168.10.18:4445 for R1 only, and https://192.168.10.18:4444
  (the chat says so when it hands you this list). This round uses ports **4445** and **4444**, not 4443. The PC's authority you trusted in TOR-T12's round 4 is still on the phone,
  unless you have removed it since; no step installs anything.
- The phone upright, on the same Wi-Fi as the PC, charged above 30% or on its charger. Low Power Mode off (Settings,
  Battery).
- **Tailscale off on the phone for the round:** Settings, **VPN**, switch the VPN off if it shows Connected. Before
  R1, check that it no longer shows Connected (it can reconnect by itself). Switch it back on after R8.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then
  **+**: the whole round runs in this one private tab.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- **No warning should show on any row.** If a warning shows ("This Connection Is Not Private"), or "the network
  connection was lost": do not accept or retry; stop the round there and tell the chat which row, with a screenshot.
- At the bottom left, small white text reads `t14-1... · iOS-Safari-... · ...`. It says `sent N` once the PC has the
  log; `NOT SENT`: stop and tell the chat at once.
- **If the buildings, trees or tractors show black, or no models show at all: stop and tell the chat which row.**
- `Paused` when you come back from copying a link is the previous row's page: don't tap it, paste the new link.
- At the start of a row the saucer may hold still over bare ground for a moment until the farm's models appear;
  that is expected.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4445/?round=t14-1o&test&bot=mid&level=20&noclock&again&fresh (port **4445**: the game as it was before the farmers moved; they stand still and hop), then **2 min 20 s**. This row plays itself: do not drag. So the phone does not lock, tap the game once about every 20 seconds just above the white text at the bottom left (not the browser's bar below it), lifting straight off without sliding. Time it with the Clock app's timer, started just before you paste the link, and don't leave Safari while it runs (leaving it pauses the game). After a win an `Order filled!` card and then the race's screen show, and the level starts again by itself; leave them, and skip your tap while they show. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R1 yes`) |
| R2 | Straight after R1, go to https://192.168.10.18:4444/?round=t14-1f&test&bot=mid&level=20&noclock&again&fresh (port **4444**, the game as it is now, the farmers moving; every row after this one uses 4444 too). Then **2 min 20 s**, exactly as R1: no drag, a tap about every 20 seconds, the timer. | No warning, the models in colour, and does the white text say `sent`? (e.g. `R2 yes`) |
| R3 | Go to https://192.168.10.18:4444/?round=t14-1a&fresh&level=1&noclock . Level 1 opens. Tap the farm once, quickly, for the sound. Before you slide, look at the farmers around the fields: each one is busy at a job, and no two move in step. The farmer up and to the right of the saucer is already waving, because the saucer is in sight; judge the others. | Do they read as farm work at this size: `reads`, or which one does not (the old man digging, the woman watering, the boy pulling)? |
| R4 | Slide the saucer slowly toward one farmer and stop just short of them, the beam's ring not touching them. On the way in they turn to you and, about half a second later, raise both arms and wave; between waves the arms rest down for about a second and a half. Then slide away: a moment later they go back to work. | The wave: `reads`, `starts too far`, `starts too late`, or what looks off. |
| R5 | Still on level 1, drive straight over a farmer. The beam lifts them, and on the way up they throw out their arms and legs before they vanish into the saucer. Do it on two or three farmers. (Level 1 ends once you have 5.) | The flail on the way up: `seen`, `too short to see`, or `not seen`. |
| R6 | Go to https://192.168.10.18:4444/?round=t14-1b&fresh&level=1&noclock&flailblend=0.25 . This is the same level with the flail blended in at the usual speed, so it comes in more slowly on the way up. Lift two or three farmers. | Which flail do you want, the fast one (R5) or this softer one (R6)? `fast` or `soft`. My pick is `fast`, since a lift is the moment the game should show most strongly. |
| R7 | Go to https://192.168.10.18:4444/?round=t14-1c&fresh&level=20&noclock . Level 20 has 48 farmers. Fly around the farm for a minute, past the yards and the fields, and lift a few. | Any farmer that looks broken: dark or black, stretched, a tool floating away from a hand, sinking into the ground, popping as they switch moves. `none`, or where. |
| R8 | Anything | Anything odd: a stutter you could point to (when: right after the load, at a restart, late in R1 or R2), a farmer still hopping from R2 on (in R1 they hop, as before), a farmer who never stops waving, `NOT SENT`, a warning. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 reads · R4 reads · R5 seen · R6 fast · R7 none · R8 nothing`.

## Undo

Nothing this round.

## Automatic (done)

- Draw calls on level 20, before the clips (b8c6e19, in a scratch copy) and after (5256cf0), in the dev build at
  390x664 with `__game.info()`: the same in all six views (79 at the start and at step 1, 131 at step 3, 196 at step
  5, 101 and 90 at two step 2 points); triangles 13,590 more in every view (the tools in hand), one texture more (the
  clip texture); the geometries held vary with load timing (+3, 0, 0, +2 in the second round check's four views). The two builds read differently (the triangles), so the measure reads the build it
  was pointed at.
- Builds: 4444 serves `dist`, the build of 5256cf0 (the tree clean but for this file, `.claude/launch.json` and the ticket, none of them build inputs); 4445
  serves a scratch copy's build of b8c6e19 (the last commit before this ticket's code; no `farm_clips.bin`). Each
  server's `index.html` matches its own build folder (one checksum each, the two different). The certificate covers
  192.168.10.18 and checks against `.cert/ca.cer` on both ports; a test POST to each port's receiver wrote its file
  (4445's into the scratch copy: R1's file is copied into the project's `docs/sessions/events/` right after the round, before it is read).
- This ticket's tests and the project's checks: `npm test` 393 of 393, `npx tsc --noEmit` clean (round check). The
  tests' fail cases were shown in chat 3 (the run log).
- `ready_check.mjs` over http (headless Chrome does not trust the phone's authority): on 4181 with R2's, R3's and R6's
  queries, and on 4182 (the b8c6e19 build, served over http for this check) with R1's: no error, no failed request;
  it fails on a closed port. `play_check.mjs` with `tools/play_check.json` on 4181: all 122 passed.
- The b8c6e19 build's bot run with R1's query, headless at 390x664 for 49 s: plays, `sent 4`, no clip file loaded.
- Round check, first run: nothing stopped the round; 3 findings, 3 fixed (the Why promised held poses as the answer to
  a miss, which would not cut the phone's work, and a miss could not be put on the clips: R1, the baseline run, added;
  the checks of this build missing here; Done when 4 still on level 9). It confirmed: at level 1's start the farmer up
  and to the right of the saucer is the only one in sight of it and waves, the others work in different poses; the
  wave rises 0.53 to 0.60 s in, holds 1.57 to 1.70 s, rests 1.47 to 1.60 s; the bot run on level 20 wins at 41, 83
  and 126 s, each win the card, the race's screen and the level again, `sent 27`; `&flailblend=0.25` reaches the
  player in the served bundle and nothing else changes it.
- Round check, second run (on the fixes): 6 findings, 6 fixed (R1's file to be copied into the project; the order of
  the two runs, now the baseline first so the warming phone can only slow the new game; a row number in the ticket's
  hand-over; the geometry count; this list's "tree clean"; the Goal's 38). It ran both builds' bot runs for 150 s
  headless at 390x664: the same timeline second for second (wins at 41, 83 and 125 s), `sent 28` in both, only the
  new one loading `farm_clips.bin`.
- Cannot tell, left for the round: the frame rate on the phone (R1, R2); whether the work, the wave and the flail
  read at about 19 points, and fast against soft (R3 to R6); farmers at size steps 2 to 5 and in lifts on level 20
  (R7, only start views were shot); whether the phone still trusts the authority (the same file it used on
  2026-12-11).

## Results (2026-12-12, the iPhone 13 in Safari 27.2, one private tab)

The user's line: "R1 - yes, sent / R2 - reads / R3 - reads / R4 - reads / R5 - too short to be seen, however that's ok
as it's a necessary state (being beamed up) / R6 - fast / R7 - all good / R8 - all good". R2's answer ("reads") is not
one of its row's answers: R2's file arrived, with its log sent (below); the chat read it back to the user. Files, all
sent: `events/2026-12-12T10-10-29_t14-1o` (R1, copied from the b8c6e19 build's scratch folder), `10-13-34_t14-1f`
(R2), `10-16-47_t14-1a` (R3 to R5), `10-17-22_t14-1b` (R6), `10-17-56_t14-1c` (R7), each with its frames file.

| Row | Came back | What it settles |
|---|---|---|
| R1 | yes, sent | The b8c6e19 build, the bot on level 20, 171 s, four tries (`fps_read.py`): the first try misses the bar (56.1 fps over its first 30 s, worst second 7, the 332 ms load stall); tries 2 to 4 meet it (58.6, 58.8, 58.6 over their first 30 s, worst seconds 53 to 54; whole tries of 40 s 58.1 to 58.5). Screen rate 58.43 Hz, 35 frames over 25 ms (`jitter_read.ts`). |
| R2 | reads (see above) | The clips build, the same run straight after R1, 178 s: the first try misses the bar (56.0, worst second 26, a 376 ms stall at 2.3 s, in the load); tries 2 to 4 meet it over their first 30 s (58.1, 58.3, 58.2, worst seconds 52 to 55) and miss it over each whole 40 s try (57.8, 57.7, 57.6). Screen rate 58.06 Hz (0.37 Hz, about 0.1 ms a frame, under R1's, on a phone 3 min warmer), 35 frames over 25 ms, as R1. The clips' cost is small and inside the bar's 30 s window; the first try's miss is the load's, in both builds. |
| R3 | reads | The work reads at phone size (level 1 won in this page). |
| R4 | reads | The wave reads. |
| R5 | too short to be seen, "ok as it's a necessary state" | The flail is not seen at step 1; the user keeps it as it is. |
| R6 | fast | The fast flail blend stays: TOR-T14-Q14; `&flailblend` removed. |
| R7 | all good | No broken farmer on level 20. By hand, 63 s: 56.3 fps, worst second 16, screen 57.57 Hz (TOR-T23's hand flight of level 20 on 2026-12-11, before the clips: 59.10 Hz; different flights and sizes, so not a comparison). |
| R8 | all good | Nothing odd. |
