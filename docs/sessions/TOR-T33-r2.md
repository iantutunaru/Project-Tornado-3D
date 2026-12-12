# TOR-T33 round 2: the Settings icons (~2 min, Safari)

## Why

Round 1's R6: in Settings the music's note filled its round button to the rim, while the speaker above it sat smaller
with room around it. Now the note is drawn at the speaker's height, inside the button's inner circle. The note with its
cross (music off) is a wide picture: it is drawn as large as it fits with the same room to the rim, a little shorter
than the speaker with its cross. Nothing else changed. Before and after, at 3x:
`art/sheets/TOR-T33/settings-icons-r6.jpg`.

## Where to start

- The PC's server must be running (the chat says so when it hands you this list). The address has port 4443.
- The phone on the same Wi-Fi as the PC, Tailscale off (Settings, **VPN**); back on after R2.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**), then **+**:
  a new private tab, a first visit. Copy the address from the chat's message (long-press, **Copy**, paste); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"): stop there and tell the chat.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4443/?round=t33-2a . Level 1 opens with the logo over it: don't slide; tap the round pause button at the top right, then **Home**. On home, tap the gear at the top right: Settings. The speaker and, below it, the note on their round buttons: the same size, each with room to the button's inner rim. Slide **Music** to 0: the note with its cross, about as big as the speaker above it, a little shorter. Slide **Sound** to 0 too: both crossed, both with room to the rim. Slide both back up and close Settings. | `same size, room`, or what is not (which one is bigger, which one touches the rim). |
| R2 | Anything | Anything odd. |

Reply in one line, e.g. `R1 same size, room · R2 nothing`.

## Automatic (done)

- The fix (TOR-T33-Q22, `src/ui/meta.css`): the note in Settings' round button 34 to 25 px (it draws 22 x 25), the struck
  note 34 to 32 px (32 x 22); the speaker stays in the kit's 28 px (28 x 23, struck 28 x 25). The button's inner teal
  disk has a radius of about 19 px; at 3x the struck note's farthest white pixel is 48.8 px from the centre against the
  disk's 56.6. At 34 px the struck note's cross nearly meets the rim, so it stays a little shorter than the struck
  speaker (55 px tall at 3x against 68). Passed: the built page draws 25 x 25 and 32 x 32, each inside the disk;
  failed: the old 34 px note, its heads on the rim (the before half of `art/sheets/TOR-T33/settings-icons-r6.jpg`).
- The headless play check: all 172 passed on 9e86b13's build (the struck note at 30 px, 16:47 to 16:57).
  **All 172 passed on 7dacb9a's build, the round's.**
- The round-checker (first run): 3 found, 3 fixed: R1 said the struck note matched the struck speaker's height, which it
  did not (52 against 68 px at 3x with 30 px): the struck note went to 32 px and R1 now says it is a little shorter; a
  normal tab could hold an old save whose race ended, with the gear dimmed until Collect: the round now starts in a new
  private tab, a first visit; the speaker is above the note, not beside it. It walked R1 from a first visit (the pause
  before a slide offers Home, no warning) and from a save with levels won; `ic-note` is used only in Settings.
- The round-checker (second run, on the fixes): 1 found, 1 fixed (the message's bring-back hint). It walked R1 as now
  written from a first visit on 7dacb9a's build: room to the dark ring (about 58 px at 3x) from the farthest white
  pixel, the note 41.9, the speaker 39.8, the struck speaker 41.8, the struck note 48.9; "about as big, a little
  shorter" fair (struck note 87 x 56, struck speaker 77 x 69); the sheet's after half matches the build.
- Cannot tell: Safari on the phone.

## Results (2026-12-12, the iPhone 13 in Safari 27.2, a new private tab)

The user's line: "R1 - same size, they have room, looks good · R2 - nothing". Events file:
`docs/sessions/events/2026-12-12T15-10-08_t33-2a_iOS-Safari-27.2.json` (52 events, no error; level 1's start, the pause,
the sliders' gestures). R1 pass, R2 nothing: TOR-T33-Q22 is met.
