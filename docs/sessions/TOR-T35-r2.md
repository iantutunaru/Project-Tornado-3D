# TOR-T35 round 2: a new card's picture at its full size, on the iPhone 13 (~2 min, Safari)

## Why

In round 1 you saw that the card that pops up over the saucer, the first time you lift each kind of thing, showed
its picture far too small. The cause was in the card's frame from TOR-T33: its inner margin was set as a share of
the space around the card, which in the album is the card's own slot, but over the farm is the whole screen, so the
margin grew to about two fifths of the card on each side and squeezed the picture to a quarter of its width. The card
over the farm now has the same margin as in the album, and its picture fills the card's coloured window. The album
itself was right and is unchanged.

## Where to start

- The PC's server must be running: https://192.168.10.18:4444 (the chat says so when it hands you this list). Port
  **4445**, the old game, is no longer used.
- The phone upright, on the same Wi-Fi as the PC. **Tailscale off** (Settings, **VPN**) for the round, back on after
  R2.
- Close every private tab in Safari first (tabs button, **Private**, long-press **Done**, **Close All Tabs**). Then
  **+**: the round runs in this one private tab.
- Copy the address from the chat's message (long-press the link, **Copy**, paste into the address bar); don't tap it.
- No warning should show. If one does ("This Connection Is Not Private"), or "the network connection was lost": stop
  and tell the chat, with a screenshot.
- At the bottom left, small white text reads `t35-2a · iOS-Safari-... · ...`; it says `sent N` once the PC has the
  log. `NOT SENT`: stop and tell the chat.

## Rows

| Row | Do | Bring back |
|---|---|---|
| R1 | Go to https://192.168.10.18:4444/?round=t35-2a&fresh&noclock . Level 1 opens with the game's name. Tap the farm once, quickly, for the sound, then fly over the farmers and lift them. Each new kind of thing you lift (a farmer, the bucket, a pumpkin) pops up a card over the saucer for about a second before it flies off to the upper right. Watch two or three of them. The level ends once you have 5 farmers. | Does each card's picture fill the card's coloured window now (orange for a farmer, blue for a thing), about as big as in the album? `fills`, or `still small`, or what looks off. |
| R2 | Anything | Anything odd: a picture cut off at the card's edge, the card's name squeezed, `NOT SENT`, a warning. |

Reply in one line, e.g. `R1 fills · R2 nothing`.

## Undo

Nothing this round.

## Automatic (done)

- Build: 4444 serves `dist`, the build of the commit that holds this list (the fix, 83955c4, and the read of the
  diff's fixes). The flying card's padding is 8 px (9% of its 88 px), its picture box 72 by 80 px (72 by 85 for a
  farmer), against 21 by 59 before on a 390 by 664 screen (the game 373 px wide) and 18 by 58 on 390 by 844;
  the album's cards keep their 9% of the slot (7.65 px at 390 px wide, 70 by 85). Headless, level 20's bot run at
  390 by 664: the Bucket card's picture fills its window (`art/sheets/TOR-T35/card_flight_before_after.jpg`: the
  round check's shot of the old card on the left, the new one on the right).
- The check: a play check row on a new test field `flightPic` (the flying card's picture box, its shorter side)
  waits up to 8 s for 60 px or more in run 2, level 1 by the bot. Pass: the fixed build, 72 px. Fail: the same build
  with the old CSS line, 18 px, the wait never sees 60. `npm test` 402 of 402, `tsc` clean.
- Round check (one run): 4 findings, 4 fixed. R1's link held `&level=1`, which skips the title (only a first visit
  with no level shows it; headless: with it `title false`, without it `title true`); level 1's first cards are a
  farmer's (orange frame), the bucket and a pumpkin, not farmers only (now named, with both colours); this list's
  build line described the commit before the read of the diff's fixes; the old box is 18 by 58 at 390 by 844 (21 by
  59 at 390 by 664), and the margin two fifths of the card, not a third. It confirmed: the flying card's picture box
  72 by 85 for a farmer and 72 by 80 for a thing at 390 by 844 and 390 by 664, nothing cut off, "Old farmer" 67 px
  in its 72; the album unchanged (7.65 px padding, 70 by 85); cards fly about 1 s, at 1.2, 2.2 and 3.0 s for the bot;
  4444 serves the current `dist`.
- Cannot tell, left for the round: how the card looks on the phone in Safari.

## Results (2026-12-12, the iPhone 13 in Safari 27.2, one private tab)

The user's lines: "R1 - fills, all good / R2 - all good". The read-back of round 1 sent with this round (R2 and R4
`sent` only, read with R5's `all good` as no difference seen) got no answer of its own; round 1's R5 asked by name
for a model or picture blurrier, blockier or a different colour and came back `all good`, so that answer stands for
"no change seen" (the ticket's run log says so). File: `events/2026-12-12T16-33-31_t35-2a` with its frames file
(sent; level 1 by hand, first tap at 2.3 s, 10 s of windows). A second file, `16-33-26_t35-1q`, is round 1's R4 tab
loading again as Safari was reopened, not a row.

| Row | Came back | What it settles |
|---|---|---|
| R1 | fills, all good | A new card's picture fills its window on the phone (TOR-T35-Q3 done). |
| R2 | all good | Nothing odd. |
