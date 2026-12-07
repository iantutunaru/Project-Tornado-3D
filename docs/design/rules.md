# Rules

The game's rules as decided in TOR-T02 (`docs/tickets/closed/TOR-T02-question-round.md`, `TOR-T02-Q1` to `Q19`)
and the brief's acceptance criteria. A rule change is a decision with a new id, edited here in the same commit
(TOR-Q16); a measured result is recorded in the ticket that measured it. Numbers marked *starting guess* are tuned
in the grey box (TOR-T04) by the bot, never by feel.

## 1. World and camera

- Two settings: the Synty Farm (levels 1 to 10) and a Synty city (levels 11 to 20); which city pack, POLYGON City
  or Mini City, is picked on pick round 1's sheet (TOR-T02-Q7, Q14).
- Camera: three-quarter top-down, follows the saucer, zooms out at each size step so bigger things fit
  (TOR-T02-Q3).
- Portrait. How a wide screen shows it: the grey box's question round (TOR-T04).

## 2. Controls

- Relative drag: touch anywhere and drag; the direction runs from the first touch point, like a floating stick.
  Fixed speed; the saucer stops on release. Mouse: hold and drag, the same (TOR-T02-Q3).

## 3. The beam and growth

- The beam's width is the saucer's size. It lifts things at or below the saucer's size step; a too-big thing
  wobbles when the beam touches it (TOR-T02-Q5).
- About five size steps a level (*starting guess*). Every object has a size class. A ring meter shows the way to
  the next step; each lift fills it (how much per object: a *starting guess*, set in the grey box).
- Size resets at each level's start; the start-size upgrade raises it.
- Everything is lifted whole; people wave and flail and turn up as a card or in a glass pod; nobody is hurt, no
  wreckage (TOR-T02-Q17).

**The size ladder** (TOR-T02-Q19; exact model lists from the packs in the art ticket):

| Step | Farm | City |
|---|---|---|
| 1 | crops, buckets, people | bins, people |
| 2 | fences, crates, the scarecrow | benches, signs |
| 3 | tractors, carts, sheds | cars |
| 4 | houses, greenhouses | small shops, houses |
| 5 (landmark) | the barn or silo | city hall or church |

## 4. Goals, winning and failing

- Three goal types, brought in one at a time, then mixed (TOR-T02-Q6): (a) collect N of one kind; (b) collect
  several kinds; (c) grow big enough to lift the landmark.
- A level is won the moment its goal is met; leftover seconds pay bonus credits. It fails when the clock runs out.
  Retry is one tap (TOR-T02-Q4; criterion 2).
- No hazards (backlog).

## 5. Levels and difficulty

- 20 levels: 1 to 10 Farm, 11 to 20 city; more only if the week has room (TOR-T02-Q7; criteria 2, 11).
- Level 1 teaches without text: goal "beam up 5 farmers", a generous clock, only step 1 things near the start
  (TOR-T02-Q6, Q19; criterion 1).
- Length: levels 1 to 3 short (the middle bot plays level 1 in about 14 s, TOR-T04 run log); from level 6 clocks of
  45 to 60 s, so the hiring reviewer meets the race, an upgrade and the ad within about 5 minutes (TOR-T04-Q9).
- Levels come from a table, one row a level (setting, goal, clock, start size, seed), and a placement script. The
  README says the count scales by adding rows (criterion 11).
- **The clock's bite** (TOR-T02-Q18, *starting guesses*): a bot plays every level at three skill levels over many
  seeds. Levels 1 to 3: the middle bot always wins, with no upgrades. From level 6: the middle bot wins 60 to 85%
  first try, the low bot fails at least 30%, the high bot wins at least 95%, each with the upgrades a player is
  expected to own at that level (the price table's plan, TOR-T04-Q11): later levels build that help into their
  clocks, so a purchase is felt and the clock still bites (TOR-T02-Q12). A price change means fitting the clocks
  again. If the low bot almost never fails, the clock is fixed before anything is built on it.
- **The bot's skills** (TOR-T04-Q3, Q8): reaction delay, steering noise and how far ahead it plans. The low bot
  picks the best thing nearby; the middle bot weighs the patch around a target; the high bot also weighs what it
  lifts on the way and where it can go next. The game's skill is route choice: the beam lifts whatever it passes, so
  steering precision alone barely separates players (TOR-T04 run log).

## 6. Meta

- Currency: **credits** (TOR-Q15).
- Credits per win: a base that grows with the level plus the leftover-seconds bonus (TOR-T02-Q12): 50, plus 20 for
  each level past the first, plus 2 a leftover second (TOR-T04-Q13).
- Upgrades, 5 levels each: start size, speed, extra time; at full a whole step's start, +30% speed, +10 s
  (TOR-T04-Q11). Prices come from a price table a script prints, not from feel: a player who wins every level
  first try with no ads affords the first upgrade level after level 2 and owns all 15 around level 18 of 20; each
  level costs more than the one before (TOR-T04-Q12).
- Rewarded ad, mock screen, both moments: double credits on the win screen; "+15 s, keep going" once per try on
  the fail screen. Logged as an event (criterion 10).
- Mock shop: credit packs at made-up prices, with a "no payment taken" screen.
- Card album: the first time the beam lifts a kind of person, a card flies into the album; one screen
  (TOR-T02-Q16).
- **Cut order** if the week runs short (the brief's list with TOR-T02-Q16's album put second, so the second
  setting moves from third to fourth): more AI 3D pieces, the card album, an edited trailer, the second setting,
  shop decor. Never cut: the event, analytics with the A/B switch, the first-play tests, the product note, the
  hero's chain or its scripted fallback.
- Progress saves locally between visits (criterion 4).

## 7. The race (the event)

- 4 simulated rivals, 5 racers; the first to win 5 levels takes 1st (TOR-T02-Q9).
- It starts right after the player's first level win. A 24 hour window with a visible countdown.
- Rivals move per level played: each time the player finishes a level, won or lost, every rival takes a turn
  whose chance to win comes from the bot's win rate at that rival's skill level (TOR-T02-Q8). The screens say
  the rivals are simulated (criterion 16).
- When someone reaches 5 or the window ends: a results screen with the place and the prize; a new race starts on
  one tap.
- Prizes: credits for 1st, 2nd and 3rd, amounts from the price table (TOR-T02-Q10).
- Where it shows: a race button on the home screen (place and countdown); on the win screen a strip where the
  player's marker steps forward and the rivals take their turns.
- The A/B switch changes the rivals' pace: A at the bot's middle skill, B at a faster one; a first visit is put in
  A or B at random, 50/50, and keeps it, `?ab=A|B` sets it (TOR-T04-Q15); it rides on every logged event. Metric: levels played per session during a race. Guardrail: players who quit after
  losing a race (TOR-T02-Q11; criterion 17).
- Its own module: it needs two signals from the host, "a level was finished" (every rival takes a turn,
  TOR-T02-Q8) and "a level was won" (the player steps forward); the brief named only the second. It imports
  nothing from the 3D code, and a test fails if it does. Its screens are HTML over the game. Its
  state is saved (criteria 16, 19).

## 8. Screens

How a first visit reaches play (criterion 13: the first action on the first screen; the vision: the first
action is play) is the grey box's question round (TOR-T04). Screens: title, home (level start, race button, upgrades, shop, album, settings), level (HUD: goal, clock, size meter),
win, fail, mock ad, mock shop, upgrades, album, race (intro, progress, results), settings (sound on and off).
No placeholder art and no debug UI in the release (criterion 4).

## 9. Analytics

Local event log (criterion 6): level start, fail, complete; session length (from the page's opening to its being
hidden or closed, TOR-T04-Q18); the rewarded ad; the race's own events
(start, a step, end with place, quit after a lost race). Every event carries the A/B arm (criterion 17).

## 10. Juice

Hit feedback on every lift, particles, sound and music, camera shake at a size step, haptics on phones
(criterion 3). Pauses and mutes when hidden, resumes cleanly (criterion 12).
