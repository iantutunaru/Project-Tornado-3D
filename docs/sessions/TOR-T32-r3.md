# TOR-T32 round 3: the game as it ships, measured where a player can get (~@TOTAL@ min, Safari then Chrome; the phone lies still for most of it)

## Why

Round 2 showed that the two ways of drawing less (off screen not sent, back faces off) bring the phone to the bar almost
everywhere; both are now on in the game. The last misses came from the biggest saucer stood over a part of the map no
player sees that way: every thing still standing, the biggest size on levels that never reach it. You chose to measure
what a player can meet (TOR-T32-Q15): the test bot now plays each level first, the way a slow player does, up to the
biggest size that level reaches in play, and only then the saucer stands still. Counted on the PC this way, no spot of the
20 levels draws more than the phone handled in round 2 (@TOPLINE@), so the trees stay as they are (TOR-Q60).

This round measures that on the phone: each level played by the bot, then its spots, then 30 s holds at the heaviest
spots. You start one page and leave the phone alone. Then you fly level 20 for a minute and a half from a fresh start,
to feel whether anything stutters, and a short list runs in Chrome.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list): https://192.168.10.18:4444 .
- The phone **off its charger** (a charging phone runs warmer), charged above 60%, on the same Wi-Fi as the PC.
- **Low Power Mode off** (Settings, Battery): with it on, the phone draws at most 30 pictures a second.
- **Tailscale off** for the round: Settings, **VPN**, switch it off if it shows Connected. Back on in R6.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), and every
  incognito tab in Chrome (tabs button, the incognito side, close each).
- Copy each address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop and tell
  the chat which row.
- At the bottom left, small white text reads `t32-3-a · iOS-Safari-... · sent N`. Its middle part changes as the page moves on
  (`t32-3-scan01` to `t32-3-scan20`, then the holds `t32-3-h..`, then `t32-3-a2`). `NOT SENT` anywhere: note the name beside it.
- On each page the saucer first flies by itself for a few seconds to a minute (the bot playing), then stands still: that is
  how the list should look.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | **Three settings changed for the round** (each put back in R6). (1) Settings, **Display & Brightness**, **Auto-Lock**: note what it is now, then **Never**, so the screen stays on while nobody touches it. (2) Control Centre (swipe down from the top right): note whether the **Portrait Orientation Lock** (a padlock in a round arrow) is on, then turn it **on** (the tile turns white with the padlock in colour), so the picture never turns sideways on the table. (3) Control Centre, **Focus**: note whether a Focus is on, then **Do Not Disturb** on, so no banner or call covers the game. | The old Auto-Lock value, whether the lock was on and whether a Focus was on, e.g. `30 seconds, lock on, focus off`. |
| R2 | Safari, tabs button, **Private**, **+**. Paste https://192.168.10.18:4444/?rows=3&seq=0&round=t32-3&test&fresh&noclock . Level 6 opens and the saucer flies by itself. Check the white text says `t32-3-a` and, within a few seconds, `sent`. Then lay the phone **flat on the table, face up, its top edge away from you**, and leave it for **about @R2MIN@ minutes** (start a timer on another device or glance at the clock). Don't touch it, don't lock it, don't switch apps. The page reloads itself @R2ROWS@ times: level 6, levels 1 to 20, a few levels again, level 6 again. At the end it stops on `Paused` with `all rows done` in the white text: **don't tap it**, just read the text. | `done` if you find `all rows done`, and roughly how many minutes it took. If after **@R2CUT@ minutes** there is no `all rows done`: the name in the white text at that moment, or what Safari shows instead (an error page has no white text). |
| R3 | In the same private tab, paste https://192.168.10.18:4444/?round=t32-3-fly&test&level=20&noclock&fresh . Level 20 opens with the small saucer. **Start flying as soon as the map shows**, and play for **about a minute and a half**, as you would: swallow what you can, grow, cross the map. | Did it feel smooth? `smooth`, or the jerks you could point to: how often, and what you were doing. Did anything look wrong (a model missing, a hole, something flickering)? `no`, or what and where. |
| R4 | **Chrome**, tabs button, the incognito side, **+**. Paste https://192.168.10.18:4444/?rows=3c&seq=0&round=t32-3c&test&fresh&noclock . Level 6 again; the white text says `t32-3c-a` and names Chrome. Lay the phone on the table as in R2 and leave it **about @R4MIN@ minutes**; the page reloads itself @R4ROWS@ times and stops on `Paused` with `all rows done`: don't tap it. | `done` if you find `all rows done`; if after **@R4CUT@ minutes** there is none, the name in the white text. |
| R5 | In the same incognito tab, paste https://192.168.10.18:4444/?round=t32-3c-fly&test&level=20&noclock&fresh . As R3, in Chrome: start flying at once, about a minute and a half. | `smooth`, or the jerks you could point to; anything that looked wrong. |
| R6 | **Undo:** close the private tab in Safari and the incognito tab in Chrome; Auto-Lock back to the value from R1; the Portrait Orientation Lock off again if it was off; Do Not Disturb off unless a Focus was on before; Tailscale back on if you use it. | `done`. |
| R7 | Anything, any row | Anything odd: a page that looked broken, a warning, `NOT SENT`, the phone warm or hot when you picked it up. |

Reply in one line, e.g. `R1 30 seconds, lock on, focus off · R2 done, @R2MIN@ min · R3 smooth, no · R4 done · R5 smooth, no · R6 done · R7 nothing`.

## Undo

R1's three settings and Tailscale are put back in R6. Closing the private and incognito tabs forgets the game's state;
nothing is written anywhere else.

## Automatic (done)

## Results
