# TOR-T04 round 2: the grey box on the iPhone 13 (~20 min: Safari, then Chrome)

## Why

The grey box now keeps a log of what happens (each level started, won or failed, how long the page was open) and
sends it to the PC by itself during this round, along with how many frames the phone drew each second. It also
pauses when you leave the page ("Paused, tap to continue") and plays a short placeholder blip on each lift; the
PC reads from the log that the sound is switched off while paused, and your ears check that it comes back after. This round checks, on your phone, that the game opens within about 3 seconds, keeps
to 60 frames a second on the busiest level, pauses and resumes cleanly, and it records how long levels 1 to 3 take
you, so the test bot's middle skill can be matched to a real player. Timings and frame counts come from the files the phone
sends; you only report what the page cannot see.

## Where to start

- The PC's test server must be running; the chat says so when it hands you this list.
- The phone on the same Wi-Fi as the PC. Sound on: the ring/silent switch on the side set to ring (no orange
  showing), volume up. In Control Center, Focus off is fine either way.
- Close every private tab you already have open in Safari, and every incognito tab in Chrome.
- At the bottom left of the game small white text reads `r2 · <your browser> · ...`. It says `sent N` when the PC
  has the log; `NOT SENT` means the PC got nothing: tell the chat at once.
- The blips start after the first time you lift your finger off the screen (iPhone only lets a page make sound
  after a tap). Lifts while your finger is still down on the very first drag are silent; that is expected.
- **Safari address:** `http://192.168.10.18:4180/?round=r2`
- **Frame run address:** `http://192.168.10.18:4180/?round=r2&test&bot=mid&level=7`

## Rows

### Safari

| Row | Where | What to bring back |
|---|---|---|
| R1 | Safari: tap the tabs button, then **Private**, then **+**. Type the Safari address and go. You should see "Tiny Tornado" and "Drag to fly" over level 1, as on the PC. | Did it open on level 1 with the title, and does the white text at the bottom left say `sent` (after a second or two)? |
| R2 | Play levels 1, 2 and 3 yourself, as you would play any game. On "Time's up" tap **Retry**; on a win tap **Next level**. Stop when level 3 is won (or after 5 minutes). | Did you hear a short blip on lifts (after your first finger lift)? |
| R3 | On each win card ("Level N done!", "N s to spare"), look at the clock at the top right before you tap. | Does N on the card match the seconds the clock shows (0:N)? |
| R4 | Tap **Next level** to start level 4. Drag and lift a few things so the clock runs (it starts on your first drag). Note the clock, then swipe up from the bottom edge to go to the home screen, wait about 5 seconds, and tap Safari to come back. | Did the page show "Paused, tap to continue", with the clock where you left it? |
| R5 | Tap the pause screen once, then keep playing for a few seconds. | Did play go on from where it stopped, and did the blips come back on the next lifts? |
| R6 | Type the **frame run address** in the same private tab and go. The test bot flies level 7 by itself; hold the phone or lay it face up, and do not drag for about 50 seconds, until a card shows. So the phone does not lock itself, tap the game once about every 20 seconds just above the white text at the bottom left (not the browser's bar below it), lifting straight off without sliding (a tap that does not slide does not steer). Stop tapping once a card shows: its button is in the middle. If "Paused" shows, tap it once and tell the chat. | Did a card show ("Level 7 done!" or "Time's up"), and does the white text at the bottom left say `sent`? |

### Chrome

| Row | Where | What to bring back |
|---|---|---|
| R7 | Chrome: tap the tabs button, then the incognito side, then **+** (New Incognito Tab). Type the Safari address (the same one) and go; the white text at the bottom left should now name Chrome. Play level 1 to its win card (on "Time's up" tap Retry until you win it). | Did it open on level 1 with the title, and does the white text say `sent`? |
| R8 | Tap **Next level**. Drag to start level 2's clock, then go to the home screen for about 5 seconds and come back to Chrome. Tap the pause screen once and lift a few things. | Did "Paused, tap to continue" show with the clock held, and after the tap did play and the blips come back? |
| R9 | Type the frame run address in the same incognito tab and go; no dragging for about 50 seconds until a card shows, with one tap just above the white text without sliding about every 20 seconds, stopping once a card shows, as in R6. | Did a card show, and does the white text say `sent`? |
| R10 | Anything | Anything odd: a stutter, a moment you did not know what to do, a sound that played while paused or was missing. |

A row with more than one question: `yes` when every part happened, otherwise say which part did not. Reply in one
line, e.g. `R1 yes · R2 yes · R3 yes · R4 yes · R5 yes · R6 yes · R7 yes · R8 yes · R9 yes · R10 nothing`.

## Automatic (done)

- Build: `npx vite build` of commit b72c6c2's sources; preview server `tor-preview` on port 4180, listening on the
  network; the PC's Wi-Fi address 192.168.10.18, the Wi-Fi profile Private.
- `ready_check.mjs` on `http://localhost:4180/?test`: exit 0, no script error, console error or failed request.
- `build_size.mjs dist`, the game page: 0.609 MB raw, 0.154 gzip, 0.127 brotli (Three.js 0.574 MB raw of it).
- `npm test`: 28 pass. The new ones, each also run on a scratch copy with its rule broken, where it failed: a steady
  60 Hz run counts 60 in every second, the first included (the old count gave the first second 61); no frame lost
  or doubled at a window's edge; a pause cuts the window; playable is marked after the first draw by the clock (a
  copy using the frame's timestamp failed); the A/B arm drawn 50/50 and kept (a copy always giving A failed); the
  arm on every event; a session logged once from shown to hidden; only this page load's own events are sent (a
  copy filtering by time took the old page's last pause).
- `play_check.mjs` with `tools/play_check.json` (headless Chrome, 390x844): all 16 passed, exit 0 (first visit,
  the bot's win and its `level_complete`, home on a later visit, the fail and its `level_fail`, Retry, `?ab=B` on
  the first events, a pause holding the clock for 3 s, the clock running after resume, `pause`, `resume`,
  `playable` in the log, no page errors). Its pause check's proof: the case that passed, that run; the case that
  failed, a scratch scenario with no pause call (the clock ran: 2 of 7 failed, exit 1).
- The round files: a headless run of the frame run address (`round=pc-r2&bot=mid&level=7`) sent its events file
  to the receiver (`docs/sessions/events/2026-12-07T14-31-54_pc-r2_Chrome-158.0.0.0.json`): level 7 won in 41.05 s,
  playable at 558 ms, 4 windows of 10 s; `fps_read.py` reads it as meeting the bar (headless Chrome draws
  unthrottled, about 169 a second, so this proves the file, not the phone). Its proof: the case that passed, that
  file; the case that failed, a copy with one second set to 45 (`MISSES the bar`).
- What the files will give, so no row asks for it: the load time (`playable`, ms from the page's start, first
  frame counted), the frame rate per second on level 7 in each browser, your time on each level 1 to 3 win
  (`level_complete`, `seconds`), the clock at the pause and at the resume (`pause`, `resume`), the sound's state
  changing to suspended and back (`audio`).
- Round check 1 (`round-checker`; headless Chrome with real touch input, its own receiver and build, every row
  walked): 4 found, 4 fixed: the frame run's 20 s taps could hit the win card's Next level button as level 7 ends
  at 41 s (taps now near the bottom, and stop at the card); the status line is white text, not grey; R7 now plays
  level 1 to its win card so R8's Next level is there; the Why no longer says the blip lets the pause's silence be
  heard (no lift can happen while paused; the log shows the mute). It found as holding: the line `recording` then
  `sent 1` on the exact link; the cards' seconds match the clock on levels 1 to 3; a real hidden page pauses with
  the clock held and the sound suspended, staying paused until a tap; one tap resumes with the clock running and
  blips back; a tap on the paused win card only resumes; taps that do not slide leave the bot's run unchanged
  (41.05 s both ways; with a 30 px slide it changed); the line sends again on hide; dist matches b72c6c2 and is
  served no-store. Minor, left: the unlock logs `audio running` twice.
- Cannot tell from the PC: blips heard on the iPhone; the AudioContext coming back after iOS interrupts it; Chrome
  iOS reloading the tab on return; the status line against Safari's bottom bar; auto-lock against the taps; the
  frame rate and load time (the first window holds the load: a first second under 50 is read as load, not play).
- Round check 2 (the rows and items the fixes touched, and the hand-over message): 1 found, 1 fixed: "near the
  bottom of the screen" is the browser's own bar on the iPhone (the page is 390x699 in Safari, 390x675 in Chrome,
  from round 1's files), where a tap can blur or leave the page; the taps now go just above the white text, and a
  pause during the run is told to the chat. It found as holding: taps at the game's bottom (y 790 and 838 at
  390x844, y 620 at 390x664) leave the bot's level 7 run at 41.05 s; its fail case, a tap at y 392 after the card,
  hit Next level; the card and its button sit well above the bottom; the status line, the cards and the Why match
  the code; the message holds every row word for word (a copy with R6 changed printed DIFF); the server answers on
  192.168.10.18:4180; npm test 28, ready_check exit 0.
