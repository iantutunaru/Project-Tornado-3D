# TOR-T26 round 1: the sound in the game, on the iPhone 13 (~12 min, Safari, one row in Chrome)

## Why

The sounds and the two music loops you picked on the listening page are now in the game. On the page you heard them one by one;
this round is the first time they play together, while you fly. It also settles two things only the phone can: whether the sound
starts when a first visitor flies with one long drag, and whether this iPhone can give a short buzz from a web page.

## Where to start

- **This build still has the old farm maps.** The new map has its own round (TOR-T21), so here only what you hear counts.
- Every address in this round has port 4443 in it. One with 4444 is the map's round (TOR-T21): not this one.
- **The sound on:** the ringer switch on the phone's side to ring (no orange showing), the volume at about half, no
  headphones. With the switch on silent, a web page makes no sound at all.
- The phone upright, on the same Wi-Fi as the PC, Low Power Mode off. **Tailscale off for the round:** Settings, **VPN**, switch
  it off if it shows Connected. Back on after R8.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), so that R1 is a first
  visit. Then **+**: R1 to R6 and R8 run in this one private tab.
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat which row.
- At the bottom left, small white text reads `t26-1... · iOS-Safari-... · ...`, and `sent N` once the PC has the log (on R8's page
  pale green, and `sent` without a number). `NOT SENT`: tell the chat at once.
- Leaving Safari pauses the game: tap `Paused` to go on.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t26-1a . Level 1 opens with the game's name. (If it opens on home with a **Play** button instead, this tab has been in the game before: close it, open a new private one and paste again.) **Don't tap.** Put a finger down, slide, and fly with that one finger held down for about 5 seconds, then lift it and fly on with long drags until the level ends. Tap no button yet. | Music and sounds in level 1: from the `start`, only `after I lifted`, or `silent` to the end? |
| R2 | Straight on: **Next level** (level 1 lost: **Retry** until it is won, then **Next level**). Play level 2, 6 crates, and win it (lost: **Retry**). On the `Order filled!` card a brass "ta-da" plays, and as your saucer climbs in the race under it, a slide and a bell. | Did you hear the race's slide and bell apart from the brass? `yes`, `no`, or `too much at once`. |
| R3 | Go to https://192.168.10.18:4443/?round=t26-1b&fresh&noclock&level=6 . Tap the farm once, quickly: that lets the sound in. Then fly for about 2 minutes; the clock does not run out. Take crops and fences, then bigger things as the saucer grows, and a farmer or two. Early on, go to the white house, up and to the right of the start: fly right until you are just below it, then push straight up against it for 2 or 3 seconds: a low horn (too big), again about every half second while you push, and a wooden knock when you touch the wall. At the end go for the red barn, in the column of white light; when it is off the screen, a bubble at the edge points to it. It lifts once the padlock on the barn's picture at the top is gone. Lifting it wins the level. | The mix: `fine`, or what is too loud, too quiet, too often (the horn while you push?), or sounds wrong? Name the music too if it is the music. |
| R4 | Go to https://192.168.10.18:4443/?round=t26-1c&fresh&level=2 . Tap once quickly, slide a little so that the clock starts, then take your finger off and let it run out (half a minute; about halfway, tap once without sliding, so the phone stays awake). In the last 5 seconds a woodblock ticks and the music goes faster; then the fail's sound. | The last 5 seconds and the fail: `right`, `too much` or `too little`? |
| R5 | Paste R1's address again: now it opens on home, with **Play**. Tap once on the farm, away from the buttons: home's music starts. Listen for 45 seconds without touching, except one tap on the farm at about 20 seconds, so the phone stays awake; at about 33 seconds the loop starts again. | Home's music: `fine`, or what bothers: a jump or a gap where it starts again, too loud, the wrong mood? |
| R6 | Tap **Play** and fly a moment. (1) The round pause button at the top right; wait 3 seconds; tap `Paused`. (2) Swipe up to the Home Screen; wait 5 seconds; open Safari again; tap `Paused`. (3) The side button, so the phone locks; wait 5 seconds; unlock; tap `Paused`. If the level ends in between (its clock is 20 seconds), tap **Retry** or **Next level** and go on. | Each time: silent while away and while `Paused` shows, and the sound back at the tap? `yes`, or which of 1, 2, 3 not. |
| R7 | In **Chrome**, a new Incognito tab, type or paste https://192.168.10.18:4443/?round=t26-1d&level=4 . Tap once quickly and fly until you have heard a few sounds. Then swipe up to the Home Screen, with the level still running. | `yes` if it sounded and went silent at the Home Screen, or what not. |
| R8 | Back in Safari's private tab: https://192.168.10.18:4443/t26-phone.html?round=t26-1e . A page with four buttons, no sound. First check Settings, **Sounds & Haptics**, **System Haptics** is on. Hold the phone in your hand and tap each button three times. | Which of 1, 2, 3, 4 gave a short tick you could feel? 4 is a real iPhone switch, so it should. |
| R9 | Anything | Anything odd: a click or a crackle, a sound that came late, a stutter at the first touch, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 after I lifted · R2 yes · R3 farmer too loud · R4 right · R5 fine · R6 yes · R7 yes · R8 only 4 · R9 nothing`.

## Undo

Nothing to undo: the round only plays, and closing the private tabs forgets its progress. Tailscale back on after R8.

## Automatic (done)

- Build: `dist` is the build of commit a6cae67's sources, with the buzz page and the four sound files copied in. Servers: 4443
  (https, the phone) and 4181 (http, a copy of the same `dist`, the checks). The Wi-Fi address is still 192.168.10.18 (`ipconfig`).
- Each address's page and the four sound files answer 200 on 4443 with the certificate checked against our own authority; the same
  request without that authority is refused. A test file sent to 4443's receiver reached the PC (removed after).
- `ready_check.mjs` on 4181: the rows' four game links load with no error. With the round's name in the link it fails there, on
  one request only: 4181 has no receiver, so the sending itself is seen on 4443 only.
- `sound_check.mjs`: 13 of 13. Fail case (chat 3): a build whose pause no longer silences and whose volumes are stuck fails
  exactly the two silence rows.
- `play_check.mjs`: 48 of 48. The sound's tests: 10 of 10.
- Fail case (chat 4) for the row "the next level starts over the jingle": a copy without that cut reads a music share of 0.25, not
  over 0.9.
- **The round check** (`round-checker`, two runs; every row walked in headless Chrome at 390 x 664 with touch): the build holds in all
  nine rows; nine findings, seven and then two on the reworded rows, all in the checklist's wording, all fixed (R1's home page in a
  used tab, R3's way to the house and the barn, R4's and R5's waiting phone, R6's 20 second clock, small ones). The last
  two fixes, in R3, were not checked again.
- Cannot tell before the phone: R1's answer, the ringer switch, the real lock and Home Screen, the buzz, the mix by ear.
- The loops' seams in Chrome on the PC: silence at the ends 0 to 0.3 ms; the phone's own numbers come with R8.

## Results (2026-12-11, 11:25 to 11:37; files `docs/sessions/events/*t26-1*`)

| Row | The user | What the phone's files say |
|---|---|---|
| R1 | "silent until I double tap on the screen" | Agrees, in two first visits. Five touches of 0.7 to 5.3 s: not one event in them read `active: true`, and the sound stayed out. Each of the seven touches of 34 to 88 ms, over the round's pages, read `active: true` at its lift, and the sound ran 0.1 s later. So no event in a long drag can let the sound in on this phone. |
| R2 | "yes" | The race's sound played once, on level 2's win. |
| R3 | "the sound effects are too loud, they should be quiter against the overall volume level" | Level 6 won in 47 s: 165 lifts, 22 farmers, 18 horns, 6 knocks, 4 size steps. |
| R4 | "right" | R4's own page was left with 28 s on the clock, so the answer rests on R2's page, where level 2 ran out: five ticks and the fail played. |
| R5 | "some music effects sound not like music but as cats scratching on the chalkboard, which means that some levels are incorrectly set, so it will need to be redone" | Home's loop ran 27 s, so its seam was not heard. |
| R6 | "all good" | Leaving Safari stopped the sound each time. No file holds a `resume`, nor a level started from home, so the return at the tap rests on the user's word and the PC's check. |
| R7 | "yes, went silent when I went to home screen" | Agrees: level 4 won, 35 s of sounds, then suspended. |
| R8 | "3 and 4 worked" | 1 has no buzz to ask for (`vibrate` undefined); a switch under the finger gives a real tick on iOS 27.2. |
| R9 | "none" | No error in any file. |

And on the whole: "the main background musical loop are too dissymphonized and it's hard on the ear, perhaps we can regenerate or find a free one to use?"

**Measured after it:**

- **The loops are out of tune** (a scratch script on the spectrum's clear peaks). Share of the sound more than 25 cents off any note, and share
  outside the loop's own best scale: `play_1` 26% and 24%, `home_2` 26% and 12%; the cleanest of the seven takes, `play_4`, 14% and
  12%; a loop of the first browser game, 5% and 5%. Pass: a plain D minor chord, 0% and 0%. Fail: one note of it 45 cents off, 25%; a
  cluster of all twelve notes, 40% outside.
- **A gap at each loop's seam on the iPhone:** the phone decodes `play.m4a` 11.8 ms, `home.m4a` 12.8 ms and the hum 17 ms longer than Chrome
  on the PC, all of it silence at the end. The hum has that gap every 4 s.
- **The long frame where the sound starts** is still there: 67 to 136 ms in seven pages, against 149 to 236 ms before.
