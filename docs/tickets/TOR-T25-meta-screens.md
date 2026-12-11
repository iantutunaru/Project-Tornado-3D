# TOR-T25 Home, shop, upgrades, the mock ad, settings and the album

**Model:** Opus, high effort. **Size:** 3 chats (home, credits and upgrades with their round; the shop, the ad,
settings and the album with their round; the read of the diff and the close).
**Depends on:** TOR-T24 (the kit). **Settles:** the meta: every screen of `docs/design/rules.md` sections 6 and 8
built in the kit, credits paid and spent, the rewarded ad's two moments.
**Touches:** `src/ui/` (while TOR-T23 runs beside it, not `pilot.ts`, nor the lines of `src/main.ts` that make the 3D
view and pass it events: TOR-Q54), `src/meta/` (not the clocks' plan in `economy.ts` without a decision), `src/main.ts`,
`src/analytics/`, `tools/play_check.json`, `tools/price_table.ts`, `tools/race_prizes.ts`, `art/sheets/`,
`docs/design/rules.md`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `src/main.ts`
with TOR-T26 and `src/meta/` with TOR-T30, so it never runs beside one of them.
**Skills:** `design-lenses`, `web-text`, `browser-game-kit`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

The user's "finish home screen + shop" (the planning chat, 2026-12-10), and what criteria 4 and 10 still need:

- **Home:** level start, the race's card, upgrades, shop, album, settings, the credits' balance. The cat shows on
  home too, big (TOR-T03-Q1, Q9): its pictures are in the game, and the facts below say how to draw it.
- **Credits:** a level win pays them (`winCredits` is paid nowhere today); the win card shows the pay.
- **Upgrades:** start size, speed, extra time, five levels each, bought with credits. From here on a build plays
  with the upgrades the player owns, not the expected ones (TOR-T10-Q1's stand-in ends).
- **The mock shop:** credit packs at made-up prices, with a "no payment taken" screen. No real payment.
- **The mock rewarded ad:** double credits on the win card; "+15 s, keep going" once a try on the fail card; a
  mock ad screen; logged as an event.
- **Settings:** two volume sliders, Sound and Music, saved: all the way down is off, a tap on the icon mutes and brings
  back (TOR-T26-Q12). The volumes are built (`Volumes` in `src/audio/volumes.ts`: `set` while dragging, `keep` on release,
  `toggle` for the icon); a purchase sounds with `sound.play('buy')`.
- **The album:** one screen; a card flies in the first time the beam takes a kind of person.

Offered to the round from the backlog: the delivery beat at a level's end (the cargo handed to the client and
counted into credits, with the "double it" offer there), and the race's prizes against the price plan.

## Facts checked when this ticket was written (2026-12-10)

- `src/meta/save.ts` saves `unlocked` and `credits`; only the race's prize goes into credits (`src/main.ts`,
  `collect()`); no screen shows a balance.
- `buildUpgrades(level, upsNone)` in `src/meta/economy.ts` gives every build the expected upgrades; `?ups=none`
  plays with none.
- The backlog: a racer who takes 1st in every race owns all 15 upgrade levels after level 17, not 18
  (`node tools/race_prizes.ts`).
- The play check is `tools/play_check.json` on the preview server (44 of 44 at TOR-T12's close; 48 of 48 at TOR-T24's).
- The kit's `Race over` has been judged on the PC only (TOR-T24-Q30): this ticket's phone round carries a row for it under Safari's bars, with
  a level finished in the race first (`docs/sessions/TOR-T24-r3.md`, R4b).
- TOR-T26 left two spots unheard and unfelt on the phone, so this ticket's round carries them: home's music for a full minute (it
  starts over at 48 s), and the tick on a button in Chrome (`docs/sessions/TOR-T26-r2.md`, Results).

**From TOR-T03's close (2026-12-11), what the cards and the race do now:**

- **After a level** (TOR-T03-Q11; `src/main.ts`): `raceAfterLevel` sets `cardOpens` ('race', 'results' or null); every button goes through `goOn`. A win: the
  card alone, `Continue` opens the race's screen (`showRace`, `RaceScreens.showTurn`), its `Next level` plays; with no race news the card's button is
  `Next level` itself. A fail: the card with one line (`showNews`, words in `src/race/news.ts`), `Retry` in one tap, or the results first when the race ended.
- **The cards stand in the middle of the screen** (TOR-T03-Q12): the heading, the line, the cat and the button are one block, 406 px tall on a win, so what this
  ticket adds to a card makes the block taller, and the button moves down by half of it. The race's line on a fail card stands in place of the order's line.
- **A double tap goes through both** because the race's button lies on the card's: `showRace` reads the card's height (`Hud.cardTall`, heading to the main button's
  lower edge) into `--race-tall`, and the race's box, also in the middle, is made that tall plus its own padding (`src/race/race.css`). The main button must stay the
  card's last thing: one under it moves the middle away from what `cardTall` measures. A race box taller than the screen (a phone on its side) stands on its lower edge,
  its button in reach; the play check reads that and each card's button spot (`mainAt`), so a card that grows changes those numbers in `tools/play_check.json`.
- **The cat on a card** (`src/ui/hud.ts`, `cardRoom` and `cardWindow`) is 236 px tall, gives way on a screen too short for the card
  and is left out under 60 px. For home: `CatView` (`src/ui/catView.ts`) draws the cat with its den at any size; `REACTIONS` in `src/ui/pilot.ts` holds its moods.
- **On home the cat stands still:** `pilot.frame` runs in a level only, and today's title covers the saucer. A cat that shows on home needs that call each frame
  there, or it never blinks.
- The fail line while the player leads is a candidate in `docs/design/backlog.md` (its last line).

## Done when

1. Each screen above is on the page in the kit and reached from home; the play check walks each one.
2. Credits: a test with a pass case (a win pays the base, the level's part and the leftover seconds; an upgrade
   costs its price and is saved) and a fail case (the same test on today's code, where a win pays nothing).
3. The ad's two moments log their events with the A/B arm; "+15 s" works once a try.
4. Each slider's volume, off included, holds after a reload.
5. The user has played through home, a purchase, both ad moments and the album on the iPhone 13.
6. `npm test`, `tsc`, the play check and the read of the diff are done.

## User steps

A question round; two rounds on the phone.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
