# TOR-T37 round 1: the star row on a short clock (~6 min, the PC's browser)

## Why

You found that on some levels you could not get fewer than 3 stars, even with the clock nearly out. The stars counted
seconds played against times fitted on a longer clock, one with the Extra time upgrades the level expects. With fewer
of them, the clock ran out before the 3-star time.

Now, when your clock is shorter than that, the star times shrink with it: each keeps its share of your clock. With the
Extra time upgrades the level expects, or more, nothing changed. The win card's line under the stars names your own
3-star time, and it names **Extra time** too while you own fewer of them than the level expects.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). Every address in this round has
  port 4180 and opens in a fresh save, so your own save is not touched.
- Any browser on the PC, the window upright and narrow or wide: both work.
- The row of three stars sits by the clock at the top. The clock starts at your first slide and shows whole seconds.
- At the bottom left, small white text reads `t37-r1 ...`, and `sent N` once the PC has the log.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to http://localhost:4180/?fresh&level=20&ups=none&round=t37-r1 . Level 20 opens on a 24 s clock with three stars by it. Slide once, then eat nothing (or very little) and watch the stars and the clock until the level is lost. | What the clock reads when each star pops (grows, then falls away): expected 4, then 3. A reading one lower, as the star finishes falling, still passes. Or `stays 3`. |
| R2 | Go to http://localhost:4180/?fresh&level=20&ups=plan&round=t37-r1 . Same level with all the upgrades the level expects: a 34 s clock. Slide once and watch again until the level is lost. | What the clock reads when each star pops: expected 5, then 3. |
| R3 | Go to http://localhost:4180/?fresh&level=12&ups=3/3/0&round=t37-r1 . Level 12 with Speed 3, Start size 3 and no Extra time: a 19 s clock. Slide once and play normally: a win here almost always comes with 1 to 5 s left, under 3 stars. If the card shows 3 stars and no line, tap **Play again**, then **Play again** on the race screen that opens, and start eating a few seconds later (the next win's card shows **This run** and **Best before**). A lost level: tap **Retry**, not the +15 s ad. | The line under the stars on the win card. Expected: `3 stars: win within 13 s. Speed, Start size and Extra time get you there.` |
| R4 | Anything odd in these three levels: the star row, the clock, the card. | `nothing`, or what. |

Reply in one line, e.g. `R1 4, 3 · R2 5, 3 · R3 as written · R4 nothing`.

## Automatic (done)

- `npm test && npx tsc --noEmit`: 480 pass, tsc clean (chat 2, on the commit of this round).
- The headless play-through, `tools/play_check.json` on this build: all 203 rows passed, 42 runs, 11 min.
- New row in `tools/play_check.json`, "a short clock pulls the star row inside it": level 20 with no time upgrade drops
  to 2 stars at 3.3 to 3.6 s left and to 1 at 1.9 to 2.15 s (the clock reads 4 and 3). Passed on this build; failed on the build before the fix
  (`d1e70cf`, a scratch worktree): the row stayed at 3 until the clock ran out.
- Level 5's row (the high bot's 3-star win with no Extra time) passes with the shorter 3-star time (25.5 s on 33 s).
- `ready_check.mjs` passes on the three addresses above (with `?test`).
- The round check: two runs, 7 findings, all true and fixed, none open. Run 1: the clock shows whole seconds rounded up, so R1 reads 4 and 3, not 3.5 and 2; R3 asked for a win with 7 s, which the level does not allow; the links lacked `&round=`; this section was unfilled; a comment in `src/meta/stars.ts` on `&noclock` was wrong (the bundle is unchanged by it, same hash). Run 2: a star takes 0.6 s to fall, so R1 accepts a reading one lower; a first win opens the race screen, so R3's Play again takes two taps. Cannot tell: how a person reads a falling star against the clock, which is this round's question.

## Results

(after the round)
