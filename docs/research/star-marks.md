# Star marks on a clock that changes (TOR-T37)

The question: TOR-T37-Q4 keeps stars in seconds played (TOR-T30-Q4) and pulls the 3- and 2-star marks inside a
player's clock when it is shorter than the clock the marks were fitted on (fewer time upgrades than expected). How far
should they be pulled? The user (2026-12-13): a fixed 3 s and 2 s before the end "sounds very arbitrary", and "we
need to measure how other games and game designers handle it".

Labels: **[V]** read on the page, **[S]** search snippet only, **[I]** inference, **[C]** sources conflict,
NOT FOUND.

**Done means:** three questions answered with sources, (1) what timed level games grade against, (2) whether a time
booster or upgrade counts toward stars, (3) what designers write about placing and spacing the marks; and the
candidate rules compared on the bots' measured win times at every clock a player can have. A source is followed up
only if a plausible answer would change which rule is picked.

## 1. What timed games grade against

- **Fixed times, the maker's own runs as the top mark.** Semi-Truck Simulator's developer set each level's three
  times by playtesting it, with their own best runs as the 3-star benchmark and a more generous 2-star time; no
  numbers or spacing rule given
  (https://monstertaggmailcom.itch.io/semitrucksimulator/devlog/1017240/about-level-stars) [V]. Lab Bunnies averaged
  its own repeated runs and put the third star at "the 90% spot", locked only once a level was stable, since any
  change to the level re-balances hops and times (https://www.gamedeveloper.com/design/phases-of-level-polish-lab-bunnies,
  Greg Holsclaw, 2012) [V]. This is the rule TOR-T30-Q4 already follows (the middle bot's 90% time).
- **Medals as ratios of the top time.** Trackmania's default medals are gold 1.06, silver 1.2 and bronze 1.5 times
  the author's own time (Openplanet's Edited Medal Checker, "existing Nadeo calculations",
  https://openplanet.dev/plugin/editedmedalchecker) [S]; one Track of the Day with an author time of 58.055 s had
  1:02, 1:10 and 1:28, which is 1.06, 1.2 and 1.5 times rounded up to the second [I, my arithmetic on the snippet at
  https://devtrackers.gg/trackmania/p/92351a6c-totd-20-05-2023-seasonal-sprint-by-evo-xlrb-discussion, S]. The page
  itself refused the fetch (402).
- **Finishing inside the clock.** Voxel Hole, a hole game: 3 stars for finishing the objectives "before time's up";
  how 1 and 2 stars are given is not on the page (https://frvr.com/play/voxelholeblackholegame/) [V].
- **Score or a share of par.** Candy Crush stars by score at the end (https://candycrush.fandom.com/wiki/Points) [S];
  a simulated playtest report grades the first clear as a share of par, 3 stars at 100% or less, 4 at 50% or less
  (https://github.com/webdevcody/clean-up-crew/issues/33) [S].

## 2. Time boosters and upgrades against stars

- **Hole Stars**, a hole game with a countdown per level, has "+15" time pickups from level 24 and a 35 s pre-level
  time boost from level 15, on 326 of 500 levels (third-party analysis of one playthrough,
  https://playtestatlas.com/insights/hole-stars-level-design-obstacles-progression) [V]; the page says nothing of
  stars, so whether the boost counts toward them: NOT FOUND.
- **Voxel Hole's** clock power-up freezes the clock rather than adding time; its effect on stars is not stated
  (frvr page above) [V].
- **Cooking Fever:** kitchen upgrades make 3 stars easier, and guides advise replaying a level after buying them
  (https://www.pocketgamer.com/cooking-fever/cooking-fever-tips-and-tricks-how-to-survive-hells-kitchen) [S]: there,
  upgrades buy stars.
- **Gran Turismo:** bronze easy for most novices, gold hard but reachable for the designer after retries
  (search snippet of https://gtplanet.net/forum/threads/how-are-the-gold-silver-bronze-target-times-set.309906; the
  page refused the fetch, 403) [S]. Car upgrades then make fixed medal times easier [I].
- A game whose marks move with the player's own extra time, or one that pulls its marks inside a clock shortened by a
  missing upgrade: NOT FOUND in eight searches. The case may be rare because most games keep the clock fixed and let
  boosters buy the stars [I].

## 3. Placing and spacing the marks

- **Spacing between tiers.** A quiz game's calibration keeps star 2 at least 1.15 times star 1 and star 3 at least
  1.08 times star 2, strictly ascending, after raw percentiles from small samples (n < 20) collapsed its tiers
  (https://github.com/dtuleski/turbo-town/pull/28) [V]. Ratios between neighbouring tiers, not fixed gaps.
- **Show the time before the stars drop.** A player's suggestion on an itch.io game: a bar that shows how much time is
  left before the stars start to drop (one of the itch.io posts 2934543, 2934362, 2934678; the snippet did not say which) [S]. The game already has it: the row of stars by
  the clock (TOR-T30-Q6).
- **Timed stars can feel like precision pressure** in a relaxed game (the same thread of itch.io posts) [S]; not this
  game's tone, which is "Short, tense, fair" (pillar 3).

## Known gaps

- No source shows a game adjusting star marks for a player's own clock length (section 2).
- Trackmania's ratios are from a search snippet and one map's arithmetic; the plugin page and source were not read.
- The Gran Turismo designer's words and the PvZ 3 "3 stars cannot be reached" thread were not read (403).

## 4. Measured: the candidate rules on the bots' win times

**Method.** `star-marks/win_times.ts` plays the test bot (`src/bot/bot.ts`) on every level, three skills, 200 seeds
(the seeds of TOR-T30's fit), with no clock, so a run's time to win does not depend on the time upgrade and one batch
serves every clock: a clock of row clock + 2 s per time upgrade (0 to 5) cuts it off. Two upgrade sets: the level's
expected start size and speed, and none. 196 s in four processes. `star-marks/stars_rules.ts` puts each candidate's
marks on every clock below the expected one (47 level and clock cells) and counts the bots' wins inside that clock at
3, 2 and 1 star; full output in `star-marks/rules_expected_upgrades.txt` and `rules_no_upgrades.txt`.
**Check:** with the expected upgrades the middle bot's 90% time rounds up to the table's 3-star time on all 20 levels
(level 7: 19.07 to 20; level 20: 28.30 to 29); with no upgrades it does not (level 20: 40.12 against 29) [V].

**Candidates** (marks in seconds played; above the expected clock all keep the table's marks except A):

- `today`: the table's marks on every clock.
- `A_left`: seconds left (TOR-T37-Q1, reopened by Q4).
- `C_fixed`: the marks no later than 3 s and 2 s before the clock's end.
- `C_prop`: the marks keep their share of the clock: the table's mark times the player's clock over the expected
  clock (Trackmania's ratios, section 1).
- `C_share`: the same share of the middle bot's wins gets each star as on the expected clock.
- `C_shareF`: `C_share`, with the 2- and 1-star spans each at least 10% of the clock (the quiz game's minimum
  spacing, section 3).

**Means over the 47 short-clock cells, expected start size and speed** [V]:

| Rule | Low bot's wins at 3/2/1 stars, % | Middle bot's wins at 3/2/1, % | Row shows 3/2/1 stars for, % of the clock | Shortest 2- or 1-star span, s |
|---|---|---|---|---|
| As fitted (the table on the expected clock, 20 levels) | 16/39/46 | 94/6/1 | 72/13/15 | 1.0 |
| today | 35/50/15 | 96/4/0 | 88/9/3 | 0.0 |
| A_left | 2/13/85 | 37/36/27 | 72/13/15 | 1.0 |
| C_fixed | 10/25/65 | 74/10/16 | 84/8/9 | 1.0 |
| C_prop | 3/16/81 | 49/31/20 | 77/11/13 | 0.7 |
| C_share | 26/34/40 | 94/5/1 | 88/6/6 | 0.0 |
| C_shareF | 5/19/77 | 53/27/20 | 78/11/11 | 1.3 |

**What it shows** [I, from the table]:

- On a short clock the bots play exactly as on the long one; the short clock only cuts off the slow runs. So no rule
  can both keep "the same play, the same stars" and make the row drop well before the clock ends: the rules that
  keep the middle bot's 94% at 3 stars (`today`, `C_share`) leave the row at 3 stars for 88% of the clock and spans
  down to 0 s; every rule that gives the row room (`A_left`, `C_prop`, `C_fixed`, `C_shareF`) takes the 3rd star from
  a third to a half of the middle bot's wins.
- `C_prop` keeps the row's proportions closest to the fitted ones (77/11/13 against 72/13/15) with no number of its
  own; `C_fixed` and `C_shareF` need one (3 s and 2 s; 10%). `A_left` is the harshest on the low bot (85% of its
  wins at 1 star).
- Level 20 with no time upgrades: the middle bot wins only 16% of its runs inside 24 s, so whatever the rule, that
  player is short of time first and of stars second.
- Not measured: real players. How many skip the time upgrade, and whether a person on a short clock plays faster
  than the bot does, is unknown; the bot never reads the clock.
