# TOR-T04 round 3: player 1 plays the grey box, then Chrome's resume on your iPhone (~25 min)

## Why

Player 1 is the first person who has never seen the game. They play it on their own phone for about ten minutes
with no help, so we learn three things (`docs/playtests/TOR-T04-player1.md`): whether they start without being
told how, whether they can tell what is small enough to swallow, and whether the pace keeps them playing. The
game sends its own record of what happened to the PC (each level started, won or failed, and how long it took), so
you only write down what the record cannot see: their face and their words. The title over level 1 no longer says
"Drag to fly": level 1 is meant to teach without text, and this is the first test of that.

After player 1 is done, two minutes on your own iPhone in Chrome check the one thing round 2 left open: that the
game comes back after a trip to the home screen. Round 2's Chrome record showed the pause and not the return.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- Player 1's phone joined to your Wi-Fi (the same network as the PC). Sound on if they like; it is not asked about.
- Keep a sheet of paper or a notes app beside you for the marks in R2.
- At the bottom left of the game, small white text reads `p1 · <their browser> · ...` (dimmed to grey while the
  pause screen is up). It says `sent N` when the PC has the record; `NOT SENT` means the PC got nothing: tell the
  chat at once.
- The game remembers a phone's earlier visits, so each address must open in a fresh private tab: if it opens on a
  screen with a **Play** button instead of the title over level 1, close every private (incognito) tab in that
  browser and start the row again (if player 1 already holds the phone, take it back before they tap Play).
- Do not drag on player 1's screen yourself: their first drag starts the clock and is what question 1 measures.
- **Player 1's address:** `http://192.168.10.18:4180/?round=p1`
- **Your Chrome address (R6):** `http://192.168.10.18:4180/?round=r3`

## Rows

### Player 1

| Row | Where | What to bring back |
|---|---|---|
| R1 | On player 1's phone, close any private tabs, then open a new one (Safari: the tabs button, then **Private**, then **+**; Chrome: the menu, then **New Incognito Tab**). Type player 1's address but do not tap Go yet. Say to them only: "This is a little game. Play it as you would any game you just found. I can't help or answer questions while you play; I'll stop you after about ten minutes." Then tap Go and hand the phone over at once (question 1 counts from the moment the game shows). Over their shoulder you should see "Tiny Tornado" over a green field with yellow and white dots, and nothing else to read in the middle. | Does the white text at the bottom left say `sent` after a second or two, and which browser does it name? |
| R2 | As soon as they hold the phone, start a 10-minute timer. Say nothing more. If they ask something, say "do whatever you think" and mark it C. For each moment, write a letter, the level shown at the top left, and a few words: **C** confused (did not know what to do or what was happening), **S** surprised (good or bad), **F** frustrated (wanted to do something and could not), **B** bored (waiting, nothing to do), **T** steered at something too big to swallow. | Your marks as written, e.g. `L1 C stared at the title 4 s · L3 F "why won't it take the box"`. |
| R3 | At 10 minutes, or earlier if they stop by themselves, ask before you take the phone back: "Do you want to keep playing, or stop here?" | Their answer word for word, and if they stopped before 10 minutes, at what minute and what they said. |
| R4 | Ask them to go to the home screen (swipe up from the bottom edge, or press the home button), then open the browser again. "Paused, tap to continue" may show; leave it. | Does the small text at the bottom left (dimmed under the pause screen) say `sent` (any number)? |
| R5 | Read these seven questions out in this order. Type each answer word for word. Do not explain or add to a question; if they ask what you mean, read it again. 1. What was the most frustrating moment? 2. What was your favourite moment? 3. Was there anything you wanted to do and couldn't? 4. If you had a magic wand, what would you change? 5. What were you trying to do? 6. How would you describe this game to a friend? 7. Were there any moments when you couldn't tell what you could swallow and what was too big? | The seven answers, numbered. |

### Your iPhone 13, Chrome (after player 1 has gone)

| Row | Where | What to bring back |
|---|---|---|
| R6 | Sound on: the ring/silent switch on the side set to ring (no orange showing), volume up. Chrome: close every incognito tab first (round 2's are still open otherwise), then the tabs button, the incognito side, **+**. Type your Chrome address and go; the white text should name Chrome and the title should be over level 1. Play level 1 to its win card (on "Time's up" tap Retry until you win it), then tap **Next level**. Drag a little so level 2's clock runs, note the clock at the top right, then go to the home screen for about 5 seconds and tap Chrome to come back (if a card showed before you left, tap its button, drag again and leave again). Tap the "Paused, tap to continue" screen once and lift a few things for a few seconds. | Did "Paused, tap to continue" show with the clock where you left it, and after your tap did play go on with the blips? Does the small text at the bottom left say `sent`? |
| R7 | Anything | Anything odd on either phone: a stutter, a sound that played while paused or was missing, the record not sent. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply with
R1, R4, R6 and R7 in one line, and R2, R3 and R5 as written, e.g.
`R1 yes, iOS Safari · R4 yes · R6 yes · R7 nothing`, then `R2: ...`, `R3: ...`, `R5: 1. ... 2. ...`.

## Automatic (done)

- Build: `npx vite build` of commit 309179f's sources; preview server `tor-preview` on port 4180, listening on
  the network; the PC's Wi-Fi address 192.168.10.18.
- The fresh read of the ticket's whole change (`checker`) found 13 things; the fixes in 309179f are listed in the
  ticket's run log. Among them, the title over level 1 shows the name only (TOR-T04-Q29), and a visit after a
  first one now opens on home even with no level won (TOR-T04-Q5).
- `npm test`: 29 pass.
- `ready_check.mjs` on `http://localhost:4180/?test`: exit 0, no script error, console error or failed request.
- `play_check.mjs` with `tools/play_check.json` (headless Chrome, 390x844): all 18 passed, exit 0, in 51 s. Its two
  new checks, each with its proof: "a later visit opens on home, also with no level won" passed on this build and
  failed on the build before the fix (screen "play", 1 of 4 failed, exit 1); "the log holds resume" passed here and
  failed on a scratch scenario with no resume call (2 of 8 failed, exit 1).
- Round check 1 (`round-checker`; its own build of 309179f, headless Chrome with an iOS user agent and real touch,
  its own receiver): 6 found, 6 true, 6 fixed: question 1 counted the hand-over (R1 now taps Go as the phone is
  handed over); a second load on the same storage opens on home since 309179f (fresh private tabs, and what to do
  on a Play screen); R6 had no sound setup; the status line is dimmed under the pause screen; question 2's "by
  level 3" is read from the levels beside the T marks; R6 says what to do if a card shows before leaving. It found
  as holding: R1's screen and the line `p1 · iOS-Safari-27.2 · sent 1`; a hidden page pauses and sends (pause,
  session_end, sound suspended); R6's whole path with a `resume` reaching the receiver, the clock held for 7 s and
  no jump after the tap (its fail case, no hide: no overlay, no pause or resume); no question primes the player;
  the files hold every number the three predictions need. Cannot tell from the PC: Chrome on iOS itself (WebKit's
  touch on the pause screen, the return from home); a finger held down through the home swipe.
- Round check 2 (the rows and items the fixes touched): 1 found, 1 fixed: the Play-screen fallback now says to
  take the phone back before player 1 taps Play. It found as holding: R1's new order (the title only, `p1 · ... ·
  sent 1` after 2 s); a second load on the same storage shows home with Play, a first visit the title; the status
  line grey but readable under the pause screen, and the clock too; R6's buttons and path; R2 one observation; the
  playtest file's questions 1 and 2. Cannot tell from the PC: Safari's private tab on player 1's phone; the phone
  reaching the server over Wi-Fi (the PC gets HTTP 200 from 192.168.10.18:4180).

## Results (2026-12-07, player 1's phone, then the user's iPhone 13 in iOS Chrome 158)

The user's reply, as written: `R1 - yes, Chrome` · R2: "overall, there were a couple of issues, especially with
the speed of the craft (it was too slow and didn't feel like piloting a UFO), then sometimes it was hard to
understand what to collect and some levels were too hard overall. Also UI could probably be better as 2D squares
for objects and objects being highlighted in white is something that can be better for sure" · R3: "Player was
frustrated in the end" · `R4 - all good` · R5: "1. When level couldn't be completed. 2. When collecting items and
passing levels. 3. Move faster. 4. Better graphics. 5. Trying to move faster or collect more objects. 6. Collect
items as you go. 7. Yes, in the beginning and Silo on last level was taller than the UFO" · `R6 - yes. yes sound
came back too. yes, sent 10` · `R7 - no`. The files, read with a scratch summary script and `fps_read.py`:
`docs/sessions/events/2026-12-07T17-01-44_p1_iOS-Safari-26.6.1.json` (player 1),
`2026-12-07T17-16-14_r3_iOS-Chrome-158.0.8127.86.json` (R6).

- **Player 1's play** (arm B, drawn at random): 10 min 44 s, levels 1 to 7, 7 wins and 11 fails. Level 1 won on
  the first try in 22.72 s; 2 in 8.93; 3 failed once (step 4, goal 12/12 crops, 7/8 fences), then won in 26.1; 4
  failed 3 times (goal 0/1 barn), then won with 2.42 s left; 5 won with 0.18 s left; 6 won in 34.25; 7 failed 6
  times (goal 0/1 silo; steps 4 and 5) until the 10 minutes ran out. Every Retry came 0.8 to 2.8 s after its fail.
  The page went to the home screen 2.5 s after the last fail (R4): the file ends with that `pause` and
  `session_end` (644 s); nothing from the return reached it, against the user's "all good" for R4 [open, minor].
- **What the batch says about it:** the grey box has no shop, so player 1 played with no upgrades, while the
  clocks from level 4 are fitted to the upgrades a player is expected to own (TOR-T04-Q11). With no upgrades the
  low bot wins level 4 27% and level 7 1%, the middle bot 87% and 56% (the bite batch, 200 seeds, chat 6). Player
  1's 1 win in 4 tries on level 4 and 0 in 6 on level 7 sit near the low bot's no-upgrade rates [I].
- **Start:** playable at 1,100 ms (cold, a first visit); first drag at 9,333 ms, 8.2 s after the game showed. The
  sound unlocked at 6.2 s from the page's start, which needs a touch lifted off the screen: a touch without a drag
  came first, about 5.4 s after the game showed, from player 1 or the hand-over [I].
- **Frame bar met** on player 1's phone: 641 s of play, average 59.9, worst second 54, 112 frames over 34 ms (one
  every 5.7 s, as in the user's r2 touch play), longest gap 95 ms. Player 1's browser: the file names iOS Safari
  26.6.1 (no Chrome mark in its user agent, `iPhone OS 18_7`), against the user's "Chrome" [C].
- **Chrome's resume, settled (TOR-T04-Q19):** level 1 won in 7.42 s, level 2 started; `pause` at 26.22 s left,
  sound suspended; back after the trip, the tap's `resume` at 26.22 s left and the sound `running`; play went on to
  a second trip (pause at 22.92) and a third return. Round 2's missing resume was the user leaving R8's path (the
  trip came after level 3's win card, round check 1), not Chrome.
- **A stray file:** `2026-12-07T17-16-14_r2_iOS-Chrome-158.0.8127.86.json`, two events of round 2's frame-run link,
  loaded in the same second as R6's page: Chrome reopened a round 2 tab [I]. Not read further.
