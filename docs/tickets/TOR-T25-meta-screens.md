# TOR-T25 Home, shop, upgrades, the mock ad, settings and the album

**Model:** Opus, high effort. **Size:** 4 chats (chat 1, the facts and the round's questions; the
round, its sheet, home, credits and upgrades with their phone round; the shop, the ad, settings and the album with their
round; the read of the diff and the close), raised from 3 by chat 1.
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

**Checked by chat 1 (2026-12-11), where the text above was short or wrong:**

- **No way home from a level.** `goHome()` (`src/main.ts`) runs once, when a later visit opens. Cards and the pause lead only on, so a first
  visit never sees home, and would never see an upgrade, until the page is reloaded.
- **The levels need the upgrades.** `npm run bite -- --seeds 40 --levels 1-10` (clocks stale until TOR-T30), wins with none bought / with the
  plan's: the middle bot 65 / 95% on level 6, 20 / 100% on 8, 25 / 100% on 10; the low bot 20 / 55% on 5, 0 / 30% on 8. The batch exits 1:
  5 of its 27 targets miss, which is TOR-T30's work.
- **The first upgrade is in reach after level 2** (172 credits at the plan's pace, price 120; `node tools/price_table.ts`).
- **The album as worded holds one card.** `farmer` is the only kind marked `person` in `src/sim/kinds.ts` since the town went (TOR-Q49). It is
  drawn from three models (an old man, a woman, a boy; `tools/synty_models.json`), by the thing's number in `src/view/scene.ts` (`variant`). There are 14
  kinds in all; `kindPicture` (`src/view/kindPictures.ts`) already draws each one's picture.
- **"12 s to spare" and the pay disagree by a second:** the card rounds up (`showWon`), `winCredits` rounds down.
- **"+15 s" needs files outside Touches:** a method in `src/sim/sim.ts` (a failed level goes on), and in `src/race/race.ts`, since a fail gives every rival its
  turn at once. TOR-T23 touches neither.
- **A quit is never counted as a fail:** `rules.md` section 7 says it is, but only a level's own end calls `race.levelEnded`.
- The kit has one button picture (yellow) and no pill or slider; the icons for home, shop, album, ad, gear, plus, coin, size, speed and time are in
  `src/ui/kit/`. The cat's den behind it is 640 x 640 (`src/ui/pilot/den.webp`), soft if it fills a phone's screen at 3x; its source is
  `art/hero/cats/cabin_den.png`.

## Round 1, ready to ask (not asked yet)

Written by chat 1. Ask it as it stands, in the grilling format, with the sheet of Q1, Q2 and Q4 beside it. Once answered, each answer goes into Decisions as
`TOR-T25-Qn` and this section goes. Q8 to Q11 are built in the chat after, but are asked now.

- **Q1, home's layout** (on the sheet). A: credits with a "+" and the gear on top, the name, the cat in its window, Play, the race's card, and a row of
  Upgrades, Shop, Album at the bottom. B: as A, but the three upgrades are bought right there, in a row of tiles under Play, and the cat gets smaller. C: as A, but
  the whole screen is the cat's den with the cat big in front, no field behind. ➡️ C if the den holds up at that size, else A: home then looks like a
  place and not like a paused level, and Play stays the one yellow thing. (Pillar 4; Schell #66 Channels and Dimensions, ch. 15.) Against it: B
  saves a tap on each purchase.
- **Q2, how a player gets to the upgrades.** A: a small home button and the credits on top of both cards, nothing else. B: A, and the first time
  an upgrade is in reach (after level 2) the Upgrades screen opens by itself once, between the win and the next level; after that a mark on the home
  button says one is in reach. C: every win leads home, as Hole.io does. ➡️ B: the levels need the upgrades (the facts above) and a first-time player
  must meet them once; it costs one tap, once. (Pillar 4; Fullerton ch. 11, "Insurmountable Obstacles".) Against it: pillar 3 wants nothing between
  two levels, which is why C is out.
- **Q3, leaving a level.** The pause gets a Home button (the gear beside it later). A: leaving counts as a lost level, so the rivals take
  their turn, as rules.md section 7 already says of a quit. B: leaving costs nothing. ➡️ A, once the clock has started; before the first
  drag it costs nothing. (Pillar 3; Schell #62 Transparency, ch. 15.) Closing the page stays uncounted: the page cannot tell it from a phone
  call.
- **Q4, the win card's pay** (on the sheet). The agreed words say "Pay +40" and "Extra cargo +12", but the second sum comes from the seconds
  left, not from cargo. A: "Pay +130" and "12 s to spare +24", then the sum flies into the credits. B: one big sum, "12 s to spare" under it. C: the
  agreed words. ➡️ A: the player sees what the seconds are worth. (Pillar 2; Schell #63 Feedback, ch. 15.) The pay counts the seconds the card shows.
- **Q5, the delivery to the client** (the backlog). A: the count on the win card is the delivery: the coins fly, about 1 s, and the button works at once. B: a scene
  of its own before the card, the cargo going down to the client. ➡️ A. (Pillar 3; Sellers ch. 7, "Habituation and Utility": a scene seen 20
  times wears out.) TOR-T23 already has the landmark's moment at a level's end.
- **Q6, buying an upgrade.** One tap buys, with no "are you sure"; a row shows five pips, what it gives now and next ("+6%, next +12%"), and its price; one out of
  reach is dimmed and its tap opens the shop. ➡️ Yes. (Pillar 2; Schell #62 Transparency, ch. 15.) Not taken: a question before each purchase.
- **Q7, the race's prizes.** First place pays the price of the next upgrade. A player who always wins races is then at most 2 upgrade levels ahead of the plan, on
  8 of 20 levels (`node tools/race_prizes.ts`). A: keep it. B: smaller prizes. C: dearer upgrades. ➡️ A: "first place is one free upgrade" is easy to
  feel, and TOR-T30 fits every clock after this. (Pillar 4; Sellers ch. 7, "Using Loops in Game Design".)
- **Q8, "+15 s, keep going" and the race.** When time runs out the rivals move and the card says so. If the player then watches the ad and wins: A, the player
  steps forward too and the rivals do not move again, so one level is one turn for everyone; a race that a rival already won stays won. B: the rivals wait until
  the player taps Retry, and the fail card can no longer say what changed. ➡️ A. (Pillar 3; Schell #62 Transparency, ch. 15.) A win after the ad pays the pay but
  nothing for seconds left, since those were the ad's.
- **Q9, the mock ad.** 5 s with a ring counting down, a made-up ad from the game's own world (the cat selling used saucers), marked as a demo. Leaving early
  gives nothing. "Double your pay (ad)" is offered on every win, "+15 s" once a try. ➡️ Yes. (Pillar 4; Schell #62 Transparency, ch. 15.) Its look: a sheet
  in the next chat.
- **Q10, what a demo purchase gives.** Three packs: 200 credits for $0.99, 600 for $1.99, 1,500 for $3.99 (all 15 upgrades cost 4,110). A: the credits
  arrive, each pack once a saved game. B: they arrive every time. C: they never arrive. ➡️ A: a reviewer sees the whole purchase work, and the levels are not emptied
  of their tension by a bottomless shop. (Pillar 3; Sellers ch. 7, "Habituation and Utility".) The line stays "No payment taken. This shop is a demo."
- **Q11, the album's cards.** People only would be one card. A: 14, one for each kind the beam can take, from the crop to the windmill. B: 16, the three farmers as three
  people. ➡️ B: the people are the joke of the game. (Pillar 4; vision.md, Tone: people and things, like trading cards.) B needs a few lines in
  `src/view/`, so after TOR-T23 or agreed with it. A new card shows in play as a picture that flies off for about 1 s, with no words and no pause; home's
  Album button counts the new ones.

**No question, only told to the user with the round:** a save from before this ticket gets the credits its won levels would have paid at the plan's
pace, so nobody meets level 8 with nothing; `?ups=plan`, `?ups=none` and `?ups=2/1/1` set the upgrades for a round or a check, and a plain
link plays with what the player owns.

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

**Open, in this order (chat 2):**

1. **The sheet, then the round.** "Round 1, ready to ask" above holds the eleven questions. Draw `art/sheets/TOR-T25-sheet1.html` first, at 390 x 664 in the real kit: the
   three homes of Q1, the win card's A and B (Q4) with the ad's button above the main one, the fail card with "+15 s", the Upgrades screen. The second button
   needs a quieter look than the yellow (a dark plate with the ad icon). Ways that work: a page on the dev server whose `.ts` imports `dress` (`src/ui/plates.ts`),
   `CatView` and `Puppet`, with `src/ui/style.css`; backgrounds `art/sheets/TOR-T24/bg-*.jpg`; shots with the kit's `shot.mjs --size`. The user's
   reference for home and the win card: `art/references/screens/ref-14` and `ref-20` (never into an image tool).
2. **Build** home, the ways home, credits, upgrades (Done when 1 and 2 for those), then the phone round.
3. The shop, the ad, settings and the album are the chat after; the read of the diff and the close the one after that.

**Gotchas:**

- The main button must stay the card's last thing, and a taller card moves `mainAt` in `tools/play_check.json` (the facts from TOR-T03). These checks also
  change: the buttons counted on home and the cards, `ups` on a plain link ("1/1/0" on level 4, the 34 s clock on level 5), and the credits after a race (180).
- `buildUpgrades` is also read by the race's prizes (twice in `src/main.ts`) and tested in `src/meta/economy.test.ts`; `expectedUpgrades` stays for the bite
  batch and `tools/race_prizes.ts`.
- On home nothing moves the cat: `pilot.frame` and `hud.showPilot` run in a level only. `src/ui/pilot.ts` is TOR-T23's; call it, do not change it.
- The phone round also carries: `Race over` under Safari's bars (a level finished in the race first), home's music for a full minute, the tick on a button in Chrome.
- `rules.md`: sections 6 and 8 only, with the decision's id, in the same commit (section 8's "sound on and off" is two sliders since TOR-T26-Q12).
- **Read little:** this ticket, `src/main.ts` lines 194 to 420 and 465 to 490, `src/ui/hud.ts`, `src/ui/style.css`, `src/meta/save.ts`, and the end of
  `src/meta/economy.ts`. Chat 1 read every file in full and was past its quiet zone before the round.
- The rules of the pair with TOR-T23 (TOR-Q53, Q54), the ports and the one phone are in the coordinator's brief.

**Start line:**

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T25-meta-screens.md and do it.`

## Run log

- **Chat 1 (2026-12-11, Opus, high):** the ticket's facts checked against the code and corrected, the round's questions written, nothing asked and nothing built.
  The chat was at 268k tokens, past the quiet zone (260k), when the last facts were in, so by the shared rules the round goes to a fresh chat. Run: `tools/price_table.ts`
  (PASS), `tools/race_prizes.ts`, and the bite batch on levels 1 to 10 at 40 seeds, 33 s (5 of 27 targets missed on today's clocks; its two upgrade sets agree on
  levels 1 and 2, where the plan has none, and differ on 5 to 10, so the switch is read). For TOR-T30: on level 4 the low bot won 85% with none and 57% with the
  plan's, the other way round; 40 seeds, cause unknown. No server was started.
