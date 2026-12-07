# Level design and progression: how such games build levels, and our 10 Farm levels rated

TOR-T06 (`docs/tickets/closed/TOR-T06-level-research.md`), 2026-12-07. Labels (the shared rules, "Research"): **[V]**
verified (the page or book was opened and the claim read there), **[S]** search snippet only, **[I]** inference,
**[C]** sources conflict, NOT FOUND.

## Done means

A finite list of questions (below), each answered from at least two sources or marked NOT FOUND, with a known-gaps
list at the end. An item outside the list is looked into only if a plausible result would change a rating or a
proposed change (the impact rule).

## The questions

1. **Teaching:** how does a level teach a new idea without text, and how is the goal read from the world?
2. **The curve:** what shape does difficulty take over a level sequence (steady rise, sawtooth with rest levels, a
   hard level before a reward or a new world)?
3. **The clock:** how tight is a level's time limit, and how does that change across levels?
4. **New things:** when does a new kind of thing, size step or goal type arrive?
5. **How long an idea lasts:** how many levels a new idea is used before the next (introduce, develop, twist,
   combine)?
6. **Authored feel:** what makes a level and a sequence feel designed rather than random?
7. **Eat-and-grow games:** how do games of this genre build their levels: goal types, clocks, what reads as
   swallowable, how the world is laid out from small to big?
8. **Speed:** how does movement speed relate to size and to feel in these games?
9. **Measuring difficulty:** how do mobile studios set and check a level's difficulty from data (win rates, tries
   per level, where players quit)?
10. **Different players:** how does one level sequence serve players of different skill (retries, help, easier
    options)?

## The answers

How the sources were read: three helpers read the books (extracted to a scratch folder, never the repo), the web
on eat-and-grow games, and the web on casual and arcade level design; web pages came through a fetch tool that
summarises, and every quote that matters was asked for word for word. This chat then checked 22 of their claims
against the books' text, the pages and the paper (Schell's sawtooth and first levels, Spy Hunter, Rogers's order of
mechanics, Fullerton's Halo door, the Katamari postmortem's five passages, Hole.io's ring and wobble, Linehan et
al.'s six findings, Wooga's level types, King's timers and hard levels): all 22 held. [V] below means the source
was opened and the claim read there, by this chat or a helper. Book ideas are in our own words; book citations
follow the design-lenses skill (`Schell #N`, `Rogers lvl N, «section»`).

Sources, cited by short name below:

- **Schell**: Jesse Schell, *The Art of Game Design* (2019). **Rogers**: Scott Rogers, *Level Up!*, 2nd ed., in
  Russian (2023). **Fullerton**: Tracy Fullerton, *Game Design Workshop*, 5th ed. **Sellers**: Michael Sellers,
  *Advanced Game Design* (2017). Private reading copies, not in git (`<setup>/research/game-design/README.md`).
- **Linehan**: Linehan, Bellord, Kirman, Morford, Roche, "Learning curves: analysing pace and challenge in four
  successful puzzle games", CHI PLAY 2014,
  https://cora.ucc.ie/server/api/core/bitstreams/764eb125-34e4-4e9d-a2d4-0fbc89bb2cb9/content
- **Takahashi**: Keita Takahashi, "Postmortem: the singular design of Namco's Katamari Damacy" (2004),
  https://www.gamedeveloper.com/design/postmortem-the-singular-design-of-namco-s-katamari-damacy-2004-
- **Hayashida**: interview with the director of Super Mario 3D Land,
  https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director
- **Wooga**: GDC 2014 talk on Jelly Splash, reported at
  https://www.pocketgamer.biz/gdc-2014-wooga-on-using-the-fuuu-factor-to-hit-the-top-of-the-app-store/
- **King 2024**: GDC 2024 talk, reported at
  https://mobilegamer.biz/how-king-defines-a-good-candy-crush-saga-level-and-why-it-constantly-prunes-the-bad-ones/
- **King 2026**: interview, https://www.pocketgamer.biz/competitive-or-casual-designing-candy-crush-with-a-spectrum-of-flavours/
- **Royal Match teardown**: https://www.gamigion.com/royal-match-level-design-insights/ (third party; how the data
  was gathered is not stated)
- **Ascarza**: Ascarza, Netzer, Runge, field trial on personalised difficulty, International Journal of Research in
  Marketing (2025), https://business.columbia.edu/sites/default/files-efs/citation_file_upload/Personalized_games.pdf
- **Juul**: Jesper Juul, "Fear of failing?", https://jesperjuul.net/text/fearoffailing/

### 1. Teaching

- The goal must be understood at once, or players lose interest (Schell ch. 14, "Puzzle Principle #1: Make the Goal
  Easily Understood") [V]. The first level or two are kept very simple, since learning the controls and the goal is
  challenge enough, and early wins build confidence (Schell ch. 13, "Balance Type #2: Challenge vs. Success") [V].
- A new idea is first met where the player cannot fail, one idea a stage (Hayashida: "start with a very clear
  concept on a stage") [V]. Linehan finds a new skill comes in through a simple puzzle, and that "upon the
  presentation of a novel skill the difficulty of the level is reduced" [V].
- Fix a stuck spot by shaping the scene, not by adding text: Halo's testers stuck at a door were moved by a timed
  explosion and a floor mat pointing to the real exit (Fullerton ch. 11, "Insurmountable Obstacles") [V]. Show a
  new thing before the player gets it (Rogers lvl 13, «Невообразимое богатство») [V].
- A hyper-casual publisher's case study: many users spent over 500 s on level 1 because they did not understand the
  goal; a simpler level 1 fixed it (https://supersonic.com/?p=81673) [V, helper only, not spot-checked].
- **Answer:** the first level shows its goal things in the first screen, in a safe space, with one idea; each new
  idea arrives in an easier level than the one before it. Two or more sources: yes.

### 2. The curve

- A sawtooth, not a straight climb: challenge rises, a reward eases it, then it rises again; Schell's "tense and
  release" (Schell ch. 10, "Focus") [V]. Linehan finds the same in Portal: puzzles grow harder "before suddenly
  becoming much easier at distinct points" [V]. Interest rises in peaks with dips and ends on a climax (Schell #69
  Interest Curve, ch. 16) [V].
- Mobile puzzle games name the parts: Wooga's build-up levels climb to blocking levels (lose rate "up to 95
  percent") with relief levels in the valleys after them [V]. King: "crazy hard levels never pay off, at least in
  the long term" (King 2024) [V]. A teardown of Royal Match counts a hard level near position 5 and a super-hard one
  at 9 in each block of 10, an easy bonus level at 10, and no hard level before level 39; normal levels take about
  1.2 attempts, hard 1.6, super-hard up to 2.5 [V, one third-party source].
- Avoid "clumping", too many new things at once; check the sequence on a beat chart, one column a level (Rogers
  lvl 4 and lvl 9, «Бит-чарт») [V].
- **[C] on failing early:** Wooga says players must "lose, and lose early on" [V]; Schell's first levels are simple
  [V], Royal Match puts no hard level before 39 [V], and Ascarza's trial with over 300,000 players found that easier
  puzzles for players about to leave raised both play and long-term retention [V]. Juul: players who failed some
  and then finished rated a game highest, and those who called it too hard rated it lowest [V].
- **Answer:** a rising sawtooth: build-up, a peak, a relief level after it; the first levels are not peaks.

### 3. The clock

- Katamari Damacy keeps a clock on most stages; its designer could not "make the game fun without a time limit",
  and some missions have none (Takahashi) [V]. Its stages' targets roughly double while the clock grows from 6 to 25
  minutes (a guide's per-stage list, one stage cross-checked; https://www.mejoress.com/?p=47636) [V, one source and
  one cross-check]; the comet bonus times sit at about half the clock [S].
- Hole.io's round is a fixed 2 minutes (https://en.wikipedia.org/wiki/Hole.io; https://gamepix.com/play/hole-io)
  [V]; a mobile hole game with level goals runs 30 s levels and sells 3 to 5 s more as an upgrade (store reviews,
  https://apps.apple.com/app/hole-and-fill/id6447110104) [V, reviews only].
- King removed timed levels from Candy Crush: strict time limits did not fit the core experience, and "not all
  players are equally able to react or respond at the same speed" (King 2026) [V]. King also finds that the longer a
  level is, the less likely it is fun (King 2024) [V].
- Spy Hunter's beginners could not lose in the first ninety seconds (Schell ch. 13, "Balance Type #7") [V].
- How much slack a clock should leave, and whether it should tighten across levels: **NOT FOUND** in any source.
- **Answer:** a clock is normal in this genre and a fixed length is common; the sources give no slack figure, so
  ours stays measured by the bot and real players [I]. Katamari raises difficulty by the target more than by the
  clock [I, from the per-stage list].

### 4. New things

- Rogers's order (lvl 12, «Музыка механик»): plain moving and collecting; one mechanic, repeated; a second, alone,
  then combined with the first; a threat; and last a familiar element used in a surprising way. Few mechanics, many
  combinations [V]. One new thing at a time, not too often (Rogers lvl 7) [V].
- Linehan: skills are "introduced separately", practised, then combined with earlier ones; Lemmings introduces all
  basic skills in its first 7 levels, then practises them for 23 more [V].
- The Royal Match teardown counts 11 new blocks over levels 1 to 91, about one every 8 levels [V, one third-party
  source]. In Katamari, collect-a-kind goals arrive after the third size stage [I, from the order of its
  achievements, https://steamcommunity.com/stats/848350/achievements].
- **Answer:** one new thing a level at most, introduced alone, then combined; never several at once.

### 5. How long an idea lasts

- Hayashida's four steps for one idea in one stage: learn it, develop it, a twist, then show mastery [V]; Engadget's
  summary of Super Mario 3D World puts one stage at about five minutes
  (https://www.engadget.com/2015/03/17/super-mario-3d-world-design/) [V, secondary].
- Lemmings orders levels so each reuses the last one's skills "with a single added skill" (Linehan) [V]. A system
  used fewer than three times is not worth building; rest a mechanic between uses (Rogers lvl 9 and lvl 12) [V].
- **Answer:** an idea earns at least three uses: introduced, developed, then combined or twisted. In ten levels that
  fits three or four ideas, not ten [I].

### 6. Authored feel

- Each level has one stated idea: one concept a stage (Hayashida) [V], a mission per level (Rogers lvl 9, «Все, что
  я знаю про дизайн уровней, я узнал в Диснейленде») [V], a level as "a mini-story" in match-3
  (https://www.gamigion.com/match-3-level-design-principles/) [V, helper only].
- Landmarks pull the player through the space (Rogers lvl 9, «Секция про карты, памяти Гэри Гайгэкса»; Schell ch. 18,
  "Indirect Control Method #4: Visual Design") [V]; a line of collectibles points the way (Rogers lvl 13) [V].
- Map and objects designed together: Katamari's designer "carefully considered the map design and object placement
  to work together" (Takahashi) [V]; its stages widen in scope, house, outside, town, world (stage names,
  Steam achievements page) [V]. Donut County's puzzles are tied to the place and the person who lives there
  (https://www.psu.com/news/interview-ben-esposito-donut-county-raccoons-holes-peter-molydeux) [V, helper only].
- Random content needs an underlying logic: City of Brass's "random" levels did not feel random or fun until each
  had one (https://gamedeveloper.com/design/why-procedural-levels-were-better-than-handmade-ones-for-i-city-of-brass-i-)
  [V, helper only]. Rogers asks of mini-games whether progression is designed or random (lvl 12) [V].
- **Answer:** one idea a level, a layout that belongs together and leads from small to big, and a landmark that
  pulls the eye. Two or more sources: yes.

### 7. Eat-and-grow games

- **Goals:** Katamari's main goal is a size by a time, with collect-a-kind stages beside it
  (https://en.wikipedia.org/wiki/Katamari_Damacy) [V]; Hole.io's is the biggest hole or the share of the map eaten
  (Wikipedia; GamePix) [V]; the mobile hole game collects N of listed items (store page) [V].
- **A one-object goal was turned down:** Katamari's team thought of a level objective of rolling up one particular
  object and dropped it, because growing would become "a mere process of reaching this goal" (Takahashi) [V, one
  primary source]. Our landmark levels are such a goal (TOR-T02-Q6).
- **What can be swallowed:** Hole.io shows a ring for the way to the next size, and too-big things wobble
  (GamePix) [V]; Katamari shows a size chart and zooms out at size steps (Wikipedia; Takahashi) [V]. Our grey box
  has both (rules.md section 3).
- **The goal shown in the world** rather than the HUD: **NOT FOUND**.
- **Layout from small to big:** Katamari opens new areas as the ball grows (Wikipedia) [V]; Hole.io's park of small
  things near the start serves early growth (PocketGamer's guide) [V, one source; the gradient is [I]].

### 8. Speed

- Bigger is slower in the competitive ones: agar.io ("The more mass a cell has, the more slowly it will move",
  https://en.wikipedia.org/wiki/Agar.io) [V]; bigger is faster in a progression one: Hungry Shark World's top speed
  rises by shark tier (PocketGamer) [V]. Katamari: **NOT FOUND**; Hole.io: sources conflict [C].
- Hole games sell speed as an upgrade (the store page above) [V].
- **Our numbers** (`tuning.ts`): speed 5, 6.75, 8.5, 10.25, 12 m/s against a view of 9, 13, 19, 28, 38 m, so on
  screen the saucer crosses 0.56, 0.52, 0.45, 0.37 and 0.32 of the view's radius a second: it slows on screen as it
  grows. With a zooming camera a world speed that rises less than the zoom reads as slowing down [I; indie remakes
  of Katamari report the same, search snippets only].
- **Answer:** the genre has no single rule; ours slows on screen with each step, one possible cause of "too slow"
  [I], to be felt, not argued.

### 9. Measuring difficulty

- King measures wins, losses and attempts per level, time to pass and time to abandon (King 2024) [V]. A
  hybrid-casual publisher turns fail rate into attempts (50% fail is two attempts on average) and tries new levels on
  a small audience first (https://blog.say.games/posts/how-to-work-with-difficulty-in-hybrid-puzzles-so-players-dont-leave--but-stay-and-pay)
  [V, helper only]; another calls level drop-off the most important metric (Supersonic) [V, helper only].
- Target win rates or first-try pass rates from a studio: **NOT FOUND** (King, Rovio and the publishers say they
  publish none; only unsourced posts give "1 to 3 tries" or "over 90% on levels 1 to 5") [S].
- **Answer:** studios measure attempts and drop-off per level and keep their targets private; the Royal Match
  teardown's 1.2 / 1.6 / 2.5 attempts is the only figure found (question 2).

### 10. Different players

- Rising levels balance themselves, since skilled players clear early ones fast; layers of challenge (grades,
  stars) let a low grade pass while skilled players aim higher; test with novices and experts both (Schell ch. 10
  and ch. 13, "Balance Type #2") [V]. Set the bounds by the best and newest players and balance for the middle,
  raising difficulty by level (Fullerton ch. 10, "Balancing for the Median Skill Level") [V].
- Give a hint when the game sees a player stuck (Fullerton ch. 11, "Insurmountable Obstacles") [V].
- **[C] on lowering difficulty by itself:** Rogers calls automatic lowering insulting to many players (lvl 13,
  «Возлюби игрока своего») [V]; Ascarza's trial found that easier puzzles for players likely to leave raised
  retention [V].
- A designer who has played a level many times needs far more challenge than a new player (Rogers lvl 13) [V]: the
  user, who built the levels, beat the middle bot on level 1; player 1, new, played near the low bot.

## Our 10 Farm levels: the numbers

Sources: the rows (`src/sim/levels.ts` at commit ca38897); the bite batch, 200 seeds (seeds 1 to 200), run in this
chat: `npm run bite` (win rates with no upgrades and with the upgrades expected per level; all 18 targets met, as
in TOR-T04 chat 6), `npm run bite -- --fit` (times with the expected upgrades) and `npm run bite -- --fit --upgrade
0,0,0` (times with no upgrades: the same levels' times rise, 38.2 to 40.1 s on level 4, while levels 1 to 3, which
own none, stay the same); the user's round r2 (`docs/sessions/events/2026-12-07T16-*_r2_iOS-*.json`, no upgrades
on sale); player 1's round (`docs/sessions/events/2026-12-07T17-01-44_p1_iOS-Safari-26.6.1.json`, a first visit,
no upgrades on sale). "Goal step" is the size step that lifts the goal's biggest kind. "New" lists kinds placed for
the first time. Win rates low / middle / high bot; times are medians (p50) in seconds.

| Level | Goal | Goal step | New kinds | World (half, things) | Clock on screen, no upgrades | Wins, no upgrades | Wins, expected upgrades | p50 times, no upgrades | The user (r2) | Player 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 farmers | 1 | farmer, crop, bucket | 22 m, 59 | 40 | 100 / 100 / 100 | same | 16.2 / 13.6 / 6.1 | 7.15, 7.15 | 22.72 |
| 2 | 6 crates | 2 | crate, fence | 28 m, 114 | 30 | 100 / 100 / 100 | same | 10.5 / 7.5 / 6.0 | 12.6, 9.5 | 8.93 |
| 3 | 12 crops + 8 fences | 2 | scarecrow, cart | 32 m, 132 | 40 | 100 / 100 / 100 | same | 17.1 / 14.0 / 12.7 | 34.1, 20.07 | failed (12/12, 7/8 fences), then 26.1 |
| 4 | the barn | 5 | tractor, shed, house, greenhouse, barn | 56 m, 237 | 43 | 27 / 87 / 100 | 46 / 95 / 100 | 46.2 / 40.1 / 39.1 | 39.6 | failed 3 times (step 4, 5, 5; no barn), then 40.58 |
| 5 | 4 tractors | 3 | none | 44 m, 191 | 27 | 4 / 64 / 86 | 54 / 96 / 100 | 30.8 / 26.3 / 22.3 | failed (2/4, step 4), then 25.72 | 26.82 (0.18 s left) |
| 6 | 11 farmers + 4 sheds | 3 | none | 46 m, 197 | 48 | 18 / 44 / 98 | 46 / 77 / 100 | 55.1 / 49.2 / 40.5 | not played | 34.25 |
| 7 | the silo | 5 | silo | 58 m, 244 | 43 | 1 / 56 / 94 | 51 / 83 / 100 | 49.3 / 42.3 / 38.0 | not played | failed 6 times (step 4, 4, 4, 5, 4, 5; no silo); stopped at 10 min |
| 8 | 4 houses + 5 carts | 4 | none | 54 m, 192 | 45 | 0 / 16 / 67 | 33 / 75 / 100 | 56.3 / 50.9 / 39.3 | not played | not reached |
| 9 | 5 greenhouses | 4 | none | 64 m, 145 | 50 | 1 / 35 / 100 | 44 / 78 / 100 | 62.8 / 52.4 / 43.1 | not played | not reached |
| 10 | the barn | 5 | none | 62 m, 162 | 45 | 0 / 28 / 16 | 10 / 74 / 99 | 64.2 / 53.5 / 56.3 | not played | not reached |

Facts read from the code beside the table:

- **The middle bot's slack:** with the expected upgrades it wins levels 1 to 3 with 21.9 to 26.3 s left (more
  than half the clock), and levels 4 to 10 with 4.0 to 7.6 s left (the batch's last column). The fit rule
  (`levels.ts` header) sets levels 1 to 3 at 1.4 times the middle bot's slowest win, 4 and 5 at its 90th
  percentile, from 6 at its 72nd.
- **Every level starts at step 1** (`startStep: 1` in every row), and every level is a uniform random scatter in
  rings by size class: `place.ts` puts each kind's clusters at a random angle and distance, class 1 from 0.12 of
  the half width out, class 5 from 0.6, and a row's `far` kinds from 0.55. No fields, yards, roads or groups that
  belong together.
- **No goal thing is in view at level 1's start:** farmers are `far`, so at least 0.55 x 22 = 12.1 m out, and the
  camera shows 9 m at step 1 (`tuning.ts` `viewRadius`). The same holds on level 2 (crates from 15.4 m) and level 3
  (fences from 17.6 m, 13 m view at step 2).
- **No cue points to the goal:** nothing in `src/view` or `src/ui` draws a direction to an unseen goal thing.
- **The landmark** is one thing placed at a random angle, at least 0.6 of the half width out, while the camera
  shows 38 m at step 5 and 28 m at step 4. Measured on the placed layouts (`place()` on each row, this chat): the
  barn 56.2 m from the start on level 4, the silo 34.8 m on level 7, the barn 44.2 m on level 10; the nearest goal
  thing on level 1 at 12.8 m (view 9 m), level 2 at 16.2 m, level 5 at 26.2 m, level 9 at 35.8 m. (The same run
  finds level 3's nearest crop at 4.9 m, so it does report near things.)

## Our 10 Farm levels rated

Against the answers above and the `design-lenses` skill's lenses that bite here: **Schell #69 Interest Curve** and
the sawtooth (ch. 10, 16), **Rogers's order of mechanics** (lvl 12, «Музыка механик») and his warning on clumping
(lvl 4, «Бит-чарт»), **Schell's Puzzle Principle #1**, the goal easily understood (ch. 14), and **Challenge vs.
Success** (Schell ch. 13). Pillars from `docs/design/vision.md`. Each line: what it teaches, the numbers (from the
table), the rating.

1. **Level 1, 5 farmers.** Teaches the drag and the lift. Clock 40 s; bots 100% at 6 to 16 s; the user 7.15 s,
   player 1 22.72 s (first drag at 8.2 s). One idea, an easy clock: right (Challenge vs. Success). But no goal
   thing is in the first screen (nearest farmer 12.8 m, view 9 m), so the goal is read from the top bar, not the
   world: fails Puzzle Principle #1 and pillar 2. Player 1's "hard to understand what to collect, in the beginning"
   fits [I].
2. **Level 2, 6 crates.** Teaches step 2 (crates and fences are too big at first). Clock 30 s; bots 100%; the user
   12.6 and 9.5 s, player 1 8.93 s. One new idea: right. The crates sit outside the first screen (16.2 m) again.
3. **Level 3, 12 crops + 8 fences.** Teaches the mixed goal. Clock 40 s; bots 100% with 26 s to spare; the user
   34.1 and 20.07 s, player 1 failed at 12/12 and 7/8, then 26.1 s. The idea is right (a second goal type on kinds
   already known), but the bots' slack misleads: real players took 1.4 to 2.4 times the middle bot's median, the
   widest gap of any level, with the fences placed far out. The bot remembers what it saw and sweeps for it; a person
   searches worse [I].
4. **Level 4, the barn.** Should teach the landmark goal. Clock 43 s; no upgrades 27 / 87 / 100%; the user 39.6 s,
   player 1 failed three times (twice at step 5, the barn not found), then 40.58 s. The worst level by every lens:
   five new kinds and three new size steps at once (clumping, against Rogers's order), the first landmark goal, and
   the clock's slack drops from more than half to 6 s in one level (a cliff, not a sawtooth). The barn stands 56.2 m
   out, past even the step 5 view, so the level ends in a search, not a climb; it shows the very thing Katamari's
   designer warned of when he dropped a one-object goal (Takahashi).
5. **Level 5, 4 tractors.** Develops step 3. Clock 27 s, the shortest from level 4 on; no upgrades 4 / 64 / 86%;
   the user failed at step 4 with 2 of 4, then 25.72 s; player 1 26.82 s with 0.18 s left. After the hardest level
   comes a goal one size class lower but the tightest clock: neither a relief level nor a peak (Schell #69). The goal
   steps back from 5 to 3, so the ladder runs backwards.
6. **Level 6, 11 farmers + 4 sheds.** Combines step 1 and step 3. Clock 48 s; no upgrades 18 / 44 / 98%; player 1
   34.25 s, faster than the high bot's median with no upgrades (40.5 s). A sound "combine" level by Rogers's order;
   no new idea, so it could be a relief level, yet with no upgrades the middle bot wins less than half.
7. **Level 7, the silo.** Repeats level 4's idea three levels later. Clock 43 s; no upgrades 1 / 56 / 94%; player 1
   failed six times (step 4 or 5 every time, the silo never lifted) and stopped at 10 minutes, frustrated. A second
   peak with no relief before it; the silo is in view at step 5 (34.8 m) but player 1 reached step 5 only twice in
   six tries. The nearest thing to Wooga's "blocking level", placed where a first-time player meets it within 10
   minutes; King's "crazy hard levels never pay off" applies.
8. **Level 8, 4 houses + 5 carts.** First use of step 4 as a goal (houses have stood there since level 4). Clock
   45 s; no upgrades 0 / 16 / 67%: the hardest level of the ten without upgrades. A new idea in a build-up level:
   acceptable by Linehan's pattern only if the level is easier than the one before; it is harder.
9. **Level 9, 5 greenhouses.** Develops step 4 in the sparsest world (0.89 things a 100 m², against 3 on levels 1
   to 3). Clock 50 s; no upgrades 1 / 35 / 100%. A clear one-idea level; its twist (a sparse, wide world) is not
   stated anywhere a player sees.
10. **Level 10, the barn.** The finale, a third landmark. Clock 45 s; no upgrades 0 / 28 / 16%. A finale that
    tests what the player already knows is one of Rogers's three boss types (lvl 11) [V]; right in place, but the
    barn stands 44.2 m out, a search again. The high bot loses to the middle bot here with no upgrades (16 against
    28%, median 56.3 against 53.5 s): a bot finding, not a level one (`balance-check`, step 4).

**Overall:** the parts are sound (three goal types brought in one at a time, a size ladder, a table and a placement
script), and the order and the layout are what read as random: the goal's size step runs 1, 2, 2, 5, 3, 3, 5, 4, 4,
5 instead of climbing; level 4 brings in almost everything at once; the clock goes from loose to tight in one level
and stays tight with no relief; goal things start out of sight on the first levels; landmark levels end in a search;
and every layout is an even random scatter with nothing that belongs together. Against the upgrades the grey box
does not sell, levels 4 to 10 are far harder than their targets (no upgrades: the middle bot wins 16 to 87%). None
of this needs the level design rethought from the ground up: it needs a new order, new targets and a placement
script with structure, within the rules as they stand [I]. So the next chat can stay on Opus (TOR-T04-Q23).

**Matching the bot to real players** (TOR-T04-Q3, moved here by TOR-T04-Q20): no single bot matches either player.
Player 1, new, sits near the low bot on levels 1 to 3 (22.72 s against the low bot's 95th percentile of 23.8 on
level 1; 26.1 s against 23.7 on level 3, after a fail) and beats every bot on level 6. The user, who built the
game, beats the middle bot on level 1 and trails it on levels 2 and 3. Both lose most against the bots where the
goal things start out of sight (levels 1 to 3, the landmarks) [I]. Two players are too few for a rule; a reading
of player 2 is needed before any band is set on it.

## Known gaps

1. How much slack a clock should leave, and whether it should tighten across levels: NOT FOUND (question 3).
2. Target win rates or first-try pass rates from a studio: NOT FOUND; only one third-party teardown's attempt
   counts (questions 2, 9).
3. A goal shown in the world rather than the HUD, in this genre: NOT FOUND (question 7).
4. Katamari's speed against size: NOT FOUND; Hole.io's: sources conflict (question 8).
5. Katamari's per-stage clocks rest on one guide with one stage cross-checked; the comet times are snippets.
6. A landmark as a final goal rests on one primary source, and it argues against (question 7).
7. Not reached: GDC Vault talks, Iwata Asks (certificate error), Daniel Cook's Lostgarden essays (404),
   Linehan's appendix data, Fullerton's level-design passages in ch. 3 and 12, Schell's lenses of Skill, Reward,
   Punishment, Visible Progress and Help in full.
8. Helper-only claims (read by a helper, not spot-checked here) are marked "helper only".
