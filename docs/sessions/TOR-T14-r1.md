# TOR-T14 round 1: the farmers' motion in the game, on the PC (~10 min, Chrome)

**Not played:** the user asked for this round on the phone instead (TOR-T14-Q13); chat 4 rewrites this list for the iPhone 13.

## Why

Until now the farmers stood still and hopped when the saucer came near. They now move, with the clips you picked on
the motion page. The old man kneels and digs with his small trowel, the woman waters with her can, and the boy pulls
plants. When a farmer sees the saucer, they turn to it and wave both arms over their head, and this wave replaces the
hop. While the beam lifts them, they flail.

A farmer's ride up the beam is short, under half a second at the first size. Blended in at the usual speed, the
flail would hardly show, so it now snaps in fast. R3 and R4 show you both speeds side by side.

The farmers' shadows have not changed yet: each one is still the shadow of a farmer standing with arms down, so it does
not kneel, wave or flail with them. On level 20, with its low sun, the shadows are long plain bars. This is known, so
you don't need to report it.

This round asks whether the three moments read in play. The frame rate on the phone is the next round, in chat 4.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). Every address in this round has port
  4183.
- Chrome on the PC. Make the window narrow and tall, like a phone held upright (or press F12, then the phone button at
  the top left of the panel, and pick any phone).
- Paste each address into the address bar. Each one starts a fresh game on the level it names, with a 99 minute
  clock.
- Steer by dragging on the game as usual.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to http://localhost:4183/?fresh&level=1&noclock . Level 1 opens. Before you drag, look at the farmers around the fields: each one is busy at a job, and no two move in step. The farmer up and to the right of the saucer is already waving, because the saucer is in sight; judge the others. | Do they read as farm work at this size: `reads`, or which one does not (the old man digging, the woman watering, the boy pulling)? |
| R2 | Drag the saucer slowly toward one farmer and stop just short of them, the beam's ring not touching them. On the way in they turn to you and, about half a second later, raise both arms and wave; between waves the arms rest down for about a second and a half. Then drag away: a moment later they go back to work. | The wave: `reads`, `starts too far`, `starts too late`, or what looks off. |
| R3 | Still on level 1, drive straight over a farmer. The beam lifts them, and on the way up they throw out their arms and legs before they vanish into the saucer. Do it on two or three farmers. (Level 1 ends once you have 5.) | The flail on the way up: `seen`, `too short to see`, or `not seen`. |
| R4 | Go to http://localhost:4183/?fresh&level=1&noclock&flailblend=0.25 . This is the same level with the flail blended in at the usual speed, so it comes in more slowly on the way up. Lift two or three farmers. | Which flail do you want, the fast one (R3) or this softer one (R4)? `fast` or `soft`. My pick is `fast`, since a lift is the moment the game should show most strongly. |
| R5 | Go to http://localhost:4183/?fresh&level=20&noclock . Level 20 has 48 farmers. Fly around the farm for a minute, past the yards and the fields, and lift a few. | Any farmer that looks broken: dark or black, stretched, a tool floating away from a hand, sinking into the ground, popping as they switch moves. `none`, or where. |
| R6 | Anything | Anything odd: a stutter, a farmer still hopping, a farmer who never stops waving. |

Reply in one line, e.g. `R1 reads · R2 reads · R3 seen · R4 fast · R5 none · R6 nothing`.

## Automatic (done)

- This ticket's tests: `node --test src/view/clips.test.ts src/view/react.test.ts src/view/models.test.ts`, 15 of 15;
  `npx tsc --noEmit` clean. The new tests were shown to fail: eight broken copies in a scratch folder (the hop kept,
  nearness never set or never cleared, no wave hold, the flail at the usual blend, work restarting from its start,
  every farmer in step, the blend length ignored) each fail their own test; the restored copy passes. After the round
  check, a bound on the flail's blend (under the others' and under a third of the 0.38 s lift): passes at 0.08 s, fails
  with the blend set to 0.25 s in a scratch copy.
- The production build (`npx vite build`) carries `farm_clips.bin`; `ready_check.mjs` on
  `http://127.0.0.1:4183/?test&fresh&level=20`: no error, no failed request.
- In the dev build on the PC (port 5181), level 20: the woman waters, then waves with both arms up when the saucer
  stops 3 m off, then flails on the way up. A frame-by-frame record of her lift: taken at about 250 ms; with the fast
  blend the flail shows from about 70 ms. Draw calls: not measured; each farmer model is one part in the bundle (read
  from its JSON), drawn by one clip mesh, as before.
- `play_check.mjs` with `tools/play_check.json` on 4183: all 122 passed.
- Round check (`round-checker`): 5 findings, 5 fixed (the farmer waving at level 1's start, the shadows, the flail
  blend's test, the wave's rest, the lift's length). A second check on the fixes: 3 findings, 3 fixed (two table rows
  cut in two, the wave starting about half a second in with a rest of about a second and a half, the waving farmer up
  and to the right of the saucer); `npm test` 393 of 393 there. Cannot tell, left for the round: the flail in play (too short for
  headless shots; the chat's frame record above); draw calls before and after, not measured (chat 4 reads
  `renderer.info` in the phone round).
