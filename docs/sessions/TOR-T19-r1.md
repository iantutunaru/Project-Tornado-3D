# TOR-T19 round 1: four ways the beam takes things, blind, on the PC (~15 min)

## Why

Today the beam takes a thing the instant the thing is under it. This ticket changes that: a thing in the beam
slides to the beam's middle and rises, and the bigger it is against the beam, the longer it takes to rise. Things
smaller than you still go up as you fly over them; a thing your own size takes longest, and on some versions you
stay over it for a moment. If you fly off before it is up, it can drop back to the ground with a small bounce, and you
can come back for it (the rise picks up from where it was). Things on the way up tip, sway and spin, and shrink
into the saucer at the top.

Four versions of this sit behind four links, A to D, in an order fixed in the code. They differ only in their
numbers. The chat tells you which letter was which after you pick. A version that is too slow can still be fine to
pick if it felt right: the level clocks are fitted to the pick later, in another ticket, so this round runs with no
clock.

A correction to the question round: on one version, the farmers on level 1 need a short stop too (about half a
second, against about a third of a second to fly straight over one), not only the things from the second size up.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- Chrome or Edge on the PC, one window, not maximised: about half your screen, taller than wide is fine. Keep that
  window for the whole round and open each address in the same tab.
- You fly by holding the mouse button down on the game and moving the mouse; the saucer flies the way you drag and
  stops when you let go. To stay over a thing, let go of the mouse while the beam is over it.
- A click outside the game (in the chat, the address bar) pauses it: "Paused, tap to continue". Click the game once
  to go on.
- The clock at the top reads 99:00 (99:02 on level 6) and does not run out in this round: take your time.
- At the bottom left, small white text reads `t19-A · Chrome-...` (the row's letter; `Edge-...` in Edge). It says
  `sent N` once the PC has the log. `NOT SENT` anywhere in it means the PC got nothing: tell the chat at once.
- Each link is played twice, in two rows: first level 1 until you win (beam up 5 farmers, the tall figures; fly
  around and take other small things too for about 20 s before the fifth), then level 6 until you take the barn (it
  stands up the screen; you need the biggest size for it, and that is where the long rises are).
- The rows go C, A, D, B on purpose. Follow the rows' order.
- On a win card, the button reads **Next level** but starts the same level again: don't click it, open the next
  address instead. The card's large "s to spare" number is the 99-minute clock. A race card or race results may
  also show on the win card: ignore them and open the next address.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Link C, level 1: http://localhost:4180/?round=t19-C&pull=C&level=1&noclock&again until you win. | The small things: `easy` or `fiddly`? |
| R2 | Link C, level 6: http://localhost:4180/?round=t19-C&pull=C&level=6&noclock&again until you take the barn. | The big takes: `too slow`, `right` or `too quick`? |
| R3 | Link A, level 1: http://localhost:4180/?round=t19-A&pull=A&level=1&noclock&again until you win. | `easy` or `fiddly`? |
| R4 | Link A, level 6: http://localhost:4180/?round=t19-A&pull=A&level=6&noclock&again until you take the barn. | `too slow`, `right` or `too quick`? |
| R5 | Link D, level 1: http://localhost:4180/?round=t19-D&pull=D&level=1&noclock&again until you win. | `easy` or `fiddly`? |
| R6 | Link D, level 6: http://localhost:4180/?round=t19-D&pull=D&level=6&noclock&again until you take the barn. | `too slow`, `right` or `too quick`? |
| R7 | Link B, level 1: http://localhost:4180/?round=t19-B&pull=B&level=1&noclock&again until you win. | `easy` or `fiddly`? |
| R8 | Link B, level 6: http://localhost:4180/?round=t19-B&pull=B&level=6&noclock&again until you take the barn. | `too slow`, `right` or `too quick`? |
| R9 | Thinking back over R1 to R8 | When something dropped back to the ground after you flew off: did it feel like your own miss? `yes`, `no`, or `none dropped`; add a letter if one link felt different. |
| R10 | Fly any link's level 6 address again if you need to compare. | Your pick, and a second if one came close (two letters, best first). The phone round flies these two. |
| R11 | Anything | Anything odd: a thing that rose or dropped in a way that looked wrong, a thing that went up you did not mean to take, things piling up, a stutter, `NOT SENT`. |

Reply in one line, e.g.
`R1 <easy/fiddly> · R2 <slow/right/quick> · R3 ... · R8 ... · R9 <yes/no/none> · R10 <letter>, then <letter> · R11 nothing`.

## Automatic (done)

- Build: `npx vite build` of commit a660c8d's sources (the four versions, 3ef886b); preview server `tor-preview`
  on port 4180.
- `ready_check.mjs` on `http://localhost:4180/?test&pull=A..D&level=6&noclock` (each letter) and on
  `?test&level=1&noclock`: no script error, console error or failed request.
- `play_check.mjs` with `tools/play_check.json` on `http://localhost:4180/`: all 44 passed (the old rule, no
  `?pull`). The variants' own checks are 3ef886b's `src/sim/pull.test.ts` (9 tests) and the bot's hold test: they
  pass today (with the other bot tests, 19 of 19); in chat 1 each mutant of the rule (a variant turned into the old
  rule, no fall-back, no commit, no edge, no slide and five more) was caught (the ticket's run log).
- Round check 1 (`round-checker`, 4180 read-only, links without `round=`): 10 found, 10 fixed. (1) "A thing your
  own size needs you to stay over it" held on one version only: reworded. (2) Level 6's clock reads 99:02 (the
  time upgrade): said. (3) The win card can carry a race card or results: said. (4) R1 to R4 each asked two places
  and three things: split into eight rows. (5) The rows' order changed. (6) The correction named "the slowest version", which would tell the user which letter that is: now "one
  version"; its numbers hold (a rise of 0.47 s, the hand-over's 0.46 was a rounding slip, against a 0.36 s pass).
  (7) "Whether a thing past halfway up still drops" announced one version's rule: removed. (8) A click outside the
  game pauses it: said. (9) The level 1 links with `pull=` were not checked: the checker loaded all eight links
  clean (right level and goal, "Farmers 0/5" and "Barn", the variant in `level_start`, nothing on screen naming
  it). (10) `npx tsc --noEmit` failed with 8 errors in `tools/noclock_probe.ts` (chat 1's probe, dynamic imports):
  static imports now, tsc clean, the probe runs. Held: each letter measured against the code (a barn staged at size 5; the times go into the
  results after the pick); `&again` keeps the level and the card
  reads Next level; the slide, the squared rise, the drop at 3 times the speed, the return picking up the rise, the
  tip, sway, spin, shrink and bounce, true in all four. Cannot tell: the feel and the frame rate on the user's PC;
  the race state in the user's Chrome.
- Round check 2 (the fixed parts, by reading, with four runs): 5 found, 5 fixed. (1) The round check 1 summary
  itself gave each letter away: cut to what names no letter. (2) "Small things still go up as you fly over them"
  clashed with the correction: now "things smaller than you", true on all four. (3) "On the slower versions" did
  not fit one of them: now "on some versions". (4) The level 6 rows still asked two things: the drop question is
  its own row (R9), asked once over all four. (5) The probe's name check let an inherited name such as `toString`
  through: now `Object.hasOwn`. Held: the eight links, the order, 99:02, the race card line, the pause line, the
  probe's output the same as before (`r10c 2`, the old and new copies print the same 10 lines), tsc clean. Cannot
  tell: whether a click in Chrome's address bar pauses the game.

## Results (2026-12-10)

The user's reply: "R1 - a bit fiddly · R2 - too slow · R3 - a bit fiddly · R4 - better than R2, needs something to
be as good as "things falling into the hole" feel · R5 - just right · R6 - perfect · R7 - worse than R5 · R8 - a bit
slow · R9 - yes · R10 - no need · R11 - nothing", with: "Also with a hole, the objects just fall down into it, so
player's don't have to try so hard, here we must do something similar."

| Row | Link (read after the reply) | The user | The events file |
|---|---|---|---|
| R1 | C, r10 (longest rise 1 s) | a bit fiddly | level 1 won twice, 13.6 and 9.0 s |
| R2 | C, r10 | too slow | level 6 won, 52.7 s |
| R3 | A, r15 (1.5 s) | a bit fiddly | level 1 won, 11.6 s |
| R4 | A, r15 | better than R2; needs the feel of things falling into a hole | level 6 won, 61.9 s |
| R5 | D, r05 (0.5 s) | just right | level 1 won, 7.5 s |
| R6 | D, r05 | perfect | level 6 won, 35.4 s |
| R7 | B, r10c (1 s, finishes past half) | worse than R5 | level 1 won, 10.1 s |
| R8 | B, r10c | a bit slow | level 6 won, 35.6 s |
| R9 | all | a drop felt like their own miss: yes | (drops are not logged) |
| R10 | | no need (no compare flown) | |
| R11 | | nothing | |

Every file logs its letter on `level_start` (C, A, D, B as the rows), Chrome 158 on the PC, 115 to 171 fps (the
PC's screen rate; the frame bar is the phone's). Settles: D is the only version the user rated right on both
levels. Still open: the pick and the runner-up as decisions (R10 named no letters), and what the remark about a hole
asks for; the feel on the phone.
