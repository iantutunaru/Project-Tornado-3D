# TOR-T20 round 2: the lower silo in the game, on the PC (~3 min)

## Why

In round 1 you said the silo looks too tall even against the largest saucer. It was 15.2 m tall and the biggest saucer
flies at 13 m. You picked 10.5 m on the sheet; that silo now stands in the game. Only its height changed: the same two
towers on the same spot, with a piece of the plain wall taken out of the middle, so nothing is squashed.

## Where to start

- On the PC, Chrome or Edge, one window, taller than wide is fine. The PC's server is running (the chat says so when it
  hands you this list).
- Open each address in the same tab. The clock at the top reads about 99:00 and does not run out.
- Hold the mouse button down on the game and move the mouse to fly. A click outside the game pauses it: click the game
  once to go on.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | http://localhost:4180/?test&fresh&level=10&noclock&stage=0,-9,2 . Level 10 with a small saucer (the second size) in the farm's yard: the silo is the pair of towers up and to the left, the red barn up and to the right. Don't fly yet. | The silo beside the barn: `fine`, `still too tall`, or `too low`? |
| R2 | http://localhost:4180/?test&fresh&level=10&noclock&stage=-18,-15,5 . The same level with the biggest saucer beside the silo (it stands to the saucer's right). Look at the two, then fly over the silo: it goes up in about half a second and a `Level 10 done!` card covers it. To see it again, reload the address (not the card's button). The tops of the towers pass through the saucer for the second half of the rise; the barn's roof does it too. | The silo against the biggest saucer, and going up into it: `fine`, or what looks off? |
| R3 | Anything | Anything odd: a seam or a smear on the towers, a shadow in the wrong place. |

Reply in one line, e.g. `R1 fine · R2 fine · R3 nothing`.

## Undo

Nothing: the round only reads, and neither address touches your saved progress.

## Automatic (done)

- Build: `npx vite build` with the silo at 10.5 m and the fixes of the read of the diff; server `tor-preview` (4180).
- The silo: `npm run kinds` gives it 10.5 m on the same footprint, every other model unchanged; a cut that runs through
  vertices stops the build; `bundle_check` passes on the new models and fails on the ones before (15.24 m).
- Looked at in headless Chrome at phone size: the start of level 10, the biggest saucer beside the silo and over it.
- The ticket's tests 148 of 148, `tsc` clean.
- The bot never sticks on the fixed sim: `tools/stuck_probe.ts`, levels 1 to 10, 200 seeds, three skills, 6,000 runs won,
  none stuck (with nothing to run it now fails). `play_check.mjs` on 4180: all 44.
- Round check (`round-checker`): 3 found, 3 fixed in this list. (1) At level 10's own start a wide PC window cuts the
  silo's tops off: R1 opens further up the yard. (2) The take lasts under a second, then the card covers it: said, with
  how to see it again. (3) The tops pass through the saucer as they rise (the tall silo did it more, the barn does it
  too): said. Held: only the silo's geometry changed; the drag in R2 takes it and the card shows; 126 random flights
  on levels 1 to 10 never entered a wall or passed the edge (with the walls off: 5.8 m deep). Cannot tell: whether the
  height feels right (R1, R2).
- Second check, R1 and R2 as rewritten: both hold at 390x844, 480x1000 and 1600x900; one wording in R2 corrected.

## Results (2026-12-10, the PC)

| Row | The user's words | What it settles |
|---|---|---|
| R1 | "fine" | 10.5 m stands beside the barn (TOR-T20-Q14) |
| R2 | "fine, but all lifting animations need to be refined as items sometimes pass through the saucer when they get to the top spot. Perhaps scale object down as it flies upwards and get closer to being collected?" | the silo against the biggest saucer holds; the rise of every thing goes to TOR-T23 (its part 6, with the cause) |
| R3 | "none" | |
