# Rules

The game's rules as decided in TOR-T02 (`docs/tickets/closed/TOR-T02-question-round.md`, `TOR-T02-Q1` to `Q19`)
and the brief's acceptance criteria. A rule change is a decision with a new id, edited here in the same commit
(TOR-Q16); a measured result is recorded in the ticket that measured it. Numbers marked *starting guess* are tuned
in the grey box (TOR-T04) by the bot, never by feel.

## 1. World and camera

- One setting: the Synty Farm and the rural land round it, on all 20 levels (TOR-Q49; the town is in the backlog).
- The day goes on across the levels (TOR-T23-Q19): midday on 1 to 10, a warm afternoon on 11 to 15, the golden hour on 16 to 19,
  the sunset on 20 (`LEVEL_LIGHT`, `src/view/light.ts`); drawn only, the light never hides what can be lifted.
- Camera: three-quarter top-down, follows the saucer, zooms out at each size step so bigger things fit
  (TOR-T02-Q3).
- Portrait. How a wide screen shows it: the grey box's question round (TOR-T04).

## 2. Controls

- Relative drag: touch anywhere and drag, like a floating stick. The direction runs from a point that starts at the
  first touch and follows the finger, never more than 60 px behind it, so a turn back needs a short slide
  (TOR-T23-Q2, Q12). Fixed speed; the saucer stops on release. Mouse: hold and drag, the same (TOR-T02-Q3).
- **The speed keeps one pace on screen** (TOR-T09-Q10): at every size step the saucer crosses two thirds of the
  view's radius a second, so it gets faster in metres as it grows (6, 8.67, 12.67, 18.67, 25.33 m/s at steps 1 to 5)
  and the ground goes by at the same pace while the camera zooms out. Picked by feel from four variants (the old
  table 5 to 12 m/s, a faster flat speed, this one, momentum) on the PC and then on the iPhone (TOR-T06-Q7, Q11; TOR-T09). Every
  clock is fitted to it in the table rebuild (TOR-T10).

## 3. The beam and growth

- The beam's width is the saucer's size. It lifts things at or below the saucer's size step; a too-big thing
  wobbles when the beam touches it (TOR-T02-Q5).
- **The pull** (TOR-Q25; TOR-T19-Q1 to Q6, Q10, picked on the PC from four variants). A thing the beam can lift
  starts to rise once its centre is within the beam's radius plus a quarter of its own radius. While it is in the
  beam it slides to the beam's centre (1.5 beam radii a second) and rises; at the top it is taken. Its rise time is
  0.5 s times (its radius over the beam's, against a share of 5/8) squared, at most 0.5 s: the barn and the silo at
  step 5, the house at step 4 and the fence at step 2 take about the full 0.5 s, the class 1 things 0.09 to 0.23 s at
  step 1, and anything one class smaller is well under a pass, so small things are taken in passing. A thing that leaves the beam sinks 3 times faster than it rose and lands where the
  slide left it, however far up it was (no point of no return); a beam that comes back picks the rise up from
  there. Things in the beam pass through each other. Too-big things never slide; they wobble as before. The view
  tips, sways and spins a rising thing, shrinks it into the saucer in about 0.15 s, and drops a fallen one with a
  small bounce (TOR-T19-Q8). The numbers are in `src/sim/tuning.ts` (`TUNING.pull`); every clock still has the
  instant lift's fit until TOR-T30.
- **Buildings block** (TOR-Q26; TOR-T20-Q5 to Q8). A shed, house, greenhouse, barn, silo or windmill stops the saucer until the
  saucer has the step that lifts it; machines, fences, people and the loose things beside a building never do. The
  saucer's disc (half the beam's radius) stops at the building's walls, a box turned as the building stands, and slides
  along them. A wall never pushes or shrinks the saucer. What marks a blocking building is the lift tint
  it lacks and, as the beam reaches it a moment before the stop, the too-big yellow wobble (a dark ring on the ground
  was flown and dropped). The walls
  are `kindBox` in `src/sim/tuning.ts`. The windmill stops the saucer at its tower's legs only (`kindLegs`, TOR-T22-Q13): the ground under
  its wheel and tail is open (the yellow wobble starts there well before the stop and repeats), and the two smallest saucers are seen through it there, as through a tree (TOR-T22-Q14).
- **Each kind has its own size** (TOR-T20-Q9): its real proportion inside its size class, never bigger than the
  smallest kind of the class above, so the size ladder holds (`kindRadius` in `src/sim/tuning.ts`).
  The silo pair is lowered to 10.5 m, under the biggest saucer's 13 m (TOR-T20-Q14; the silo's "lower" in
  `tools/synty_models.json`). The windmill, level 15's landmark, has the barn's footprint (1.64 times its model) and its tower
  shortened to 12 m in all, its wheel left round (TOR-T22-Q2; "shorten" in the same file).
- About five size steps a level (*starting guess*). Every object has a size class. A ring meter shows the way to
  the next step; each lift fills it (how much per object: a *starting guess*, set in the grey box). Each step needs
  1.5 times the lifts the grey box set, so a step lasts about 6 s at TOR-T09's speed, not 4 (TOR-T10-Q7; the
  points are in `src/sim/tuning.ts`).
- Size resets at each level's start; the start-size upgrade raises it.
- Everything is lifted whole; people wave and flail and turn up as a card or in a glass pod; nobody is hurt, no
  wreckage (TOR-T02-Q17).

**The size ladder** (TOR-T02-Q19; exact model lists from the packs in the art ticket):

| Step | Farm |
|---|---|
| 1 | crops, buckets, people |
| 2 | fences, crates, the scarecrow |
| 3 | tractors, carts, sheds |
| 4 | houses, greenhouses |
| 5 (landmark) | the barn, the silos or the windmill |

## 4. Goals, winning and failing

- Three goal types, brought in one at a time, then mixed (TOR-T02-Q6): (a) collect N of one kind; (b) collect
  several kinds; (c) grow big enough to lift the landmark.
- A level is won the moment its goal is met; leftover seconds pay bonus credits. It fails when the clock runs out.
  Retry is one tap (TOR-T02-Q4; criterion 2).
- **Stars** (TOR-Q27; TOR-T30). Any win gives 1 star; 3 stars for a win within the middle bot's 90% time, 2 stars within
  halfway between that time and the fitted clock, both in seconds played; a win after the "+15 s" ad is 1 star; the level
  still fails when the clock runs out (TOR-T30-Q4, Q5). The times are fitted with the time upgrades a level expects: on a
  shorter clock (fewer of them) each mark keeps its share of the clock, the table's mark times the player's clock over the
  fitted one, so the row drops before the clock ends; on the fitted clock or a longer one the table's marks stand, so the
  time upgrade buys stars only up to the count expected (TOR-T37-Q5; `docs/research/star-marks.md`). The win card fills
  the stars one by one, home shows the total, the best per level is kept, and in play a row of three stars by the clock
  loses one as its time passes (TOR-T30-Q6). A save from before the stars counts 1 for each level won (TOR-T30-Q7). Stars unlock
  saucer looks and cat hats (TOR-Q29; TOR-T27).
- **Replays** (TOR-T34). Any open level can be played again from the chooser (section 8) for more stars. A win card with
  fewer than 3 stars says under the pay "3 stars: win within N s. Speed and Start size get you there faster.", N the
  player's own 3-star mark in whole seconds, rounded down; the second sentence left out once both upgrades are full
  (TOR-T34-Q6). While the player owns fewer time upgrades than the level expects it names Extra time too: "Speed, Start
  size and Extra time get you there.", or "Extra time gets you there." once Speed and Start size are full (TOR-T37-Q6).
  The pause has Restart beside Home: once the clock has started it is a lost level for the race, as Home is, before that
  it costs nothing (TOR-T34-Q4).
- No hazards (backlog).

## 5. Levels and difficulty

- 20 levels, all farm and rural land (TOR-Q49; rows 11 to 20: TOR-T22); more only if the week has room (TOR-T02-Q7; criteria 2, 11).
- **Built in the table rebuild** (TOR-T06, built in TOR-T10): the rules below marked TOR-T06 replaced the old ones;
  `src/sim/levels.ts` and the bite batch hold the rebuilt rows and the bands by role.
- **The order climbs the size ladder** (TOR-T06-Q1, Q2): levels 1 to 5 each bring one new size step, the first
  landmark comes on level 5 or 6, the rest recombine what the player knows and end on a landmark finale. Difficulty
  is a rising sawtooth: teach levels easy for a first-time player, build-up levels between, peaks (6, 10, 15 and
  the finale, 20), each but the last followed at once by a relief level (TOR-T22-Q4). Every level starts at step 1.
- **The Farm's level list** (TOR-T06-Q12):

  | Level | Goal | Teaches | Role |
  |---|---|---|---|
  | 1 | 5 farmers, some in the first screen, only step 1 things | the drag and the lift | teach |
  | 2 | 6 crates; fences and crates in view, too big at first | the first size step | teach |
  | 3 | crops and fences | the mixed goal | teach |
  | 4 | 3 tractors, in a farmstead patch | step 3 | build-up |
  | 5 | 3 houses | step 4 | build-up |
  | 6 | the barn, in sight, a trail leading to it | the landmark goal | peak |
  | 7 | farmers and sheds | nothing new | relief |
  | 8 | houses and carts | steps 3 and 4 combined | build-up |
  | 9 | greenhouses in a wide, sparse world | a twist on step 4 | build-up |
  | 10 | the silo, in sight | everything | peak |
  | 11 | 14 farmers and 5 scarecrows, a small orchard farm | the first order for scarecrows | relief |
  | 12 | 6 tractors and 4 carts, machine yards on two side roads | step 3 alone | build-up |
  | 13 | 5 houses, a village along one road | nothing new | build-up |
  | 14 | 6 greenhouses and 10 crates, an estate in corn | steps 2 and 4 combined | build-up |
  | 15 | the windmill by the road, in wheat | the one new thing of the ten | peak |
  | 16 | 60 crops and 14 fences, the smallest map of the ten | nothing new | relief |
  | 17 | 4 houses and 8 sheds, a few farms in deep woods | finding the way between farms | build-up |
  | 18 | 6 houses and 10 farmers, houses along both roads, orchards (7 and 20 before TOR-T30-Q2) | nothing new | build-up |
  | 19 | 7 greenhouses and 7 tractors, an estate on two side roads | steps 3 and 4 combined | build-up |
  | 20 | the barn and the silos, the biggest map | two landmarks in one goal | peak, the finale |

  Levels 11 to 20 (TOR-T22-Q1 to Q8) are two waves, each peak followed by a relief level. Each but level 17 grows its own mix on its empty
  fields (`grows` in `src/sim/levels.ts`: corn, wheat, bare soil or orchards, whose trees the beam cannot lift; levels 1 to
  10 keep corn, wheat and bare alike), and level 17 alone has no fields along its roads (`woods`), so it covers less than
  M3's 45%. On every level the scarecrows stand in the
  fields, none on a stony yard (TOR-T22-Q9, Q12). A goal asks for two kinds at most. Their clocks are fitted in TOR-T30, with the other ten.

- **Seeing the goal** (TOR-T06-Q4, Q6, Q9): on levels 1 to 3, and on each level that brings a new kind, some of the
  goal's things stand in the first screen; a landmark is in sight from the start with a trail of ever bigger things
  leading to it; after 1.5 s with no goal thing in view an arrow at the screen's edge points to the nearest one
  the saucer can lift now, or the nearest of any size while it can lift none, and goes the moment one comes into view
  (TOR-T10-Q3, Q4; the bot gets the same arrow; its look picked with the art, TOR-T10-Q6). Level 1 teaches without text (criterion 1).
- **Layout** (TOR-T06-Q5, Q10; TOR-T08-Q1 to Q6; laid out anew in TOR-T21): the placement script lays the roads first,
  then the farms along them, then fields over the land that is left (`docs/research/map-rules.md`, M1 to M8). A road
  runs across the whole world under the start; bigger worlds have one or two more up the screen. Patches of one farm stand
  side by side, small to big away from the start, and no big patch stands nearer than its ring. Each field's pumpkins
  stand as a block at its road end with corn behind them; the other fields grow corn, wheat, an orchard or nothing, and none of it
  can be lifted (TOR-T21-Q1, Q5). The patch library is in `docs/research/layout.md`, "The Farm's patch library". A
  landmark's farmstead (an open court: house, yard, barn across it; on level 15 the windmill by the road and the house behind, on level 20 no
  house) stands across the road from the start, the landmark
  in the first screen, with a machine yard and a yard beside it (TOR-T08-Q1, Q2). Greenhouses first appear on level 9,
  the silo on level 10 (TOR-T08-Q6).
- Length: levels 1 to 3 short; from level 6 clocks of 25 to 40 s, so each size step registers while levels stay short
  and the hiring reviewer meets the race, an upgrade and the ad within about 5 minutes (TOR-T10-Q7, replacing
  TOR-T04-Q9's 45 to 60 s, set before TOR-T09's speed); a relief level may run down to 20 s (TOR-T30-Q3).
- Levels come from a table, one row a level (setting, goal, clock, start size, seed), and a placement script. The
  README says the count scales by adding rows (criterion 11).
- **The clock's bite** (TOR-T06-Q13, replacing TOR-T02-Q18's bands as TOR-T04-Q11 set them; *starting guesses*): a
  bot plays every level at three skill levels over 200 seeds, each with the upgrades a player is expected to own at
  that level (the price table's plan, TOR-T04-Q11), so a purchase is felt and the clock still bites (TOR-T02-Q12).
  The low bot stands for a first-time player, the middle bot for a practised one (TOR-T06-Q3).

  | Role | Low bot wins | Middle bot wins | High bot wins |
  |---|---|---|---|
  | teach (1 to 3) | at least 98% | 100% | |
  | build-up (4, 5, 8, 9) | 70 to 90% | at least 95% | |
  | relief (7) | at least 90% | 100% | |
  | peak (6, 10) | 35 to 55% | at least 95% | at least 95% |

  The peaks' clocks are set so the low bot wins 40%: they bite a first-time player, and a practised one clears them (TOR-T10-Q8, replacing TOR-T06-Q13's middle band of 60 to 85%; the two bots' times barely overlap, so no clock met both).

  A price change or a speed change means fitting the clocks again. Until the shop exists, every build gives the
  expected upgrades, so playtests meet the levels as fitted; `?ups=none` plays with none (TOR-T06-Q8, TOR-T10-Q1).
- **The bot's skills** (TOR-T04-Q3, Q8): reaction delay, steering noise and how far ahead it plans. The low bot
  picks the best thing nearby; the middle bot weighs the patch around a target; the high bot also weighs what it
  lifts on the way and where it can go next. The game's skill is route choice: the beam lifts whatever it passes, so
  steering precision alone barely separates players (TOR-T04 run log). Between two thinks a low or middle bot whose
  target is in reach, and whose heading would not take it before it is past, holds still on it until the next think, as a
  player stops on a thing (TOR-T30-Q1); the high bot's planned flights already cost holds in, so it stops so only when it
  falls back to a single target (TOR-T30-Q9).

## 6. Meta

- Currency: **credits** (TOR-Q15).
- Credits per win: a base that grows with the level plus the leftover-seconds bonus (TOR-T02-Q12): 50, plus 20 for
  each level past the first, plus 2 a leftover second (TOR-T04-Q13), the seconds as the clock and the win card show
  them, rounded up. The card shows the two sums apart, and they fly into the credits as coins in about 1 s: that is the
  delivery to the client (TOR-T25-Q4, Q5). A save from before the upgrades got what its won levels would have paid (TOR-T25).
- A replay pays only what its pay beats the level's best by; the best kept is the pay before the ad, and the ad doubles what
  is paid now; with nothing to pay the card shows no ad. Its card reads "This run", "Best before" and "Pay +N". So a level
  never pays more in all than its best run, twice that with ads, and the price table stands (TOR-T34-Q2). A save from
  before the best pay counts the plan's pay for each level with stars.
- Upgrades, 5 levels each: start size, speed, extra time; at full a whole step's start, +30% speed, +10 s
  (TOR-T04-Q11). Prices come from a price table a script prints, not from feel: a player who wins every level
  first try with no ads affords the first upgrade level after level 2 and owns all 15 around level 18 of 20; each
  level costs more than the one before (TOR-T04-Q12).
- Buying an upgrade: one tap on its price, no question first; a row shows five pips, what it gives now and next, and the
  price, dimmed when out of reach (TOR-T25-Q6). A level is played with the upgrades the player owns.
- Rewarded ad, mock screen, both moments: double credits on the win screen; "+15 s, keep going" once per try on
  the fail screen. Logged as an event (criterion 10). It runs 5 s and closes by itself, the reward at once; closed early it
  gives nothing and can be started again (TOR-T25-Q9, Q14). The 15 s wait for the next slide; the race's rivals moved at the
  fail, a win after it steps the player alone and pays nothing for seconds left (TOR-T25-Q8).
- Mock shop: 200, 600 and 1,500 credits for $0.99, $1.99 and $3.99, each pack once a saved game, with a "No payment taken"
  box that pays the credits (TOR-T25-Q10, Q15).
- Card album: 16 cards, one for each kind of thing and the farmer as three people; the first time the beam lifts one, its card flies
  off in play, in a lost level too. One screen; a card not held is a dark outline (TOR-T02-Q16, TOR-T25-Q11, Q17).
- **Cut order** if the week runs short (the brief's list with TOR-T02-Q16's album put second, so the second
  setting moves from third to fourth): more AI 3D pieces, the card album, an edited trailer, the second setting
  (cut on 2026-12-11, TOR-Q49), shop decor. Never cut: the event, analytics with the A/B switch, the first-play tests, the product note, the
  hero (since TOR-Q44 a saucer built in code with a 2D cat; the AI 3D chain is held, TOR-T31).
- Progress saves locally between visits (criterion 4).

## 7. The race (the event)

- 4 simulated rivals, 5 racers; the first to win 5 levels takes 1st (TOR-T02-Q9).
- It starts right after the player's first level win. A 24 hour window with a visible countdown.
- Rivals move per level played: each time the player finishes a level, won or lost, every rival takes a turn
  whose chance to win comes from the bot's win rate at that rival's skill level (TOR-T02-Q8). The screens say
  the rivals are simulated (criterion 16). All 4 rivals at the arm's pace, each with its own random stream; on a
  level the player wins, the player steps forward first, so a tie goes to the player; the opening win does not
  count; a quit after a level started counts as a fail; past the table's last row its rate repeats (TOR-T05-Q2 to
  Q5, Q8).
- A replay does not move the race: the race counts the newest open level (level 20 again once all are won); a level won
  before and below it is a replay, and its win, loss, quit or restart is no turn and opens no race (TOR-T34-Q1). While a
  race runs and the level counts, Restart or Home in the pause once the clock has started first warns "This counts as a
  lost level in the race.", with the action, Cancel and a "Don't ask again" tick the save keeps when the player goes ahead,
  not with Cancel (TOR-T34-Q4, Q11). A Restart whose lost level ends the race goes home, where the results show (TOR-T34-Q10).
- When someone reaches 5 or the window ends: a results screen with the place and the prize; its one tap pays the
  prize, and the next race starts on the player's next level win (TOR-T05-Q25). A race in which the player finished
  no level lapses quietly when its window ends: no results, no prize (TOR-T05-Q24). A leader who stops playing is
  paid on time; the rivals still move only on finished levels (TOR-T05-Q26).
- Prizes: credits for 1st, 2nd and 3rd, amounts from the price table (TOR-T02-Q10): 1st the price of the cheapest
  next upgrade the player then faces, 2nd half, 3rd a quarter, rounded to 10 (TOR-T05-Q7). The window's end is
  saved; a window that ended while the page was closed shows its results on the next visit (TOR-T05-Q6).
- Where it shows: a race button on the home screen (place and countdown); after a won level's card a screen of its own,
  where the player's marker steps forward and the rivals take their turns; on the fail card one line (TOR-T03-Q11).
- How the screens look (the sheet `art/sheets/TOR-T05-race-screens.html`; TOR-T05-Q15 to Q18): on home, a card under
  Play with the race's name, the place, the wins out of 5 and a countdown chip; a tap opens the race panel (the strip
  with Close). The strip is a climb: five columns, the player's first and set apart in its own colour with "You",
  each racer a small saucer that rises one step a win to a finish line at the top, the prizes for 1st to 3rd and the
  countdown under it; on the race's screen after a win the player's saucer steps first, then each rival steps up or shows
  a miss, about 2 s in all, and its button works at once. The results screen is a medal: the place as a big gold, silver or
  bronze disc (a plain grey one for 4th and 5th), the prize under it, the finishing order small below, one button
  that pays the prize ("Continue" with no prize). Every race screen has the goal line, and
  under it, as a smaller note, that the rivals are simulated (TOR-T05-Q22). After the win that opens a race,
  its screen shows the climb at 0 under "The Saucer Race starts now" (TOR-T05-Q21). A race that ends on a won level plays
  the final turn on its screen, then the results replace it; their button pays and goes on to the next level. A race
  that ends by time on home has its results there, and their button stays on home (TOR-T05-Q20, Q25). The prize goes into saved credits; no screen shows a balance until the meta screens (TOR-T05-Q23). The rivals are alien saucer pilots with made-up names (TOR-T05-Q14). The player's
  colour is not the button's yellow, which stays the screen's one call to action.
- **After a level** (TOR-T03-Q11, which replaced the climb on the cards of TOR-T05-Q16, Q19 and Q20): the win card opens about a second after the win, while the
  saucer takes the last thing with a big flash (TOR-T23-Q8, Q20; the win, its unlock, its coins and the race's turn saved on the frame of the win, TOR-T23-Q22; the fail card at once, TOR-T23-Q21, what hangs in the air dropping under it), stands alone and its Continue
  opens the race's screen, the climb in the panel home uses, its button where the card's was. The fail card stays alone with its
  one-tap Retry and says in one line, in place of the order's own (TOR-T03-Q12), who leads, what changed and the player's place; that turn's moves are played on the next race screen. A race
  that ends on a lost level shows its results at the Retry tap, and their button starts the same level again. The cards and every
  race box stand in the middle of the screen (TOR-T03-Q12).
- The A/B switch changes the rivals' pace: A at the low bot's win rate, B's rivals fail half as often as the low
  bot (TOR-T05-Q1, Q11, replacing TOR-T02-Q11's middle skill, which wins every level since TOR-T10); each rival
  climbs its own ladder, from the level the player plays next when the race opens, one level a win (TOR-T05-Q10); a first visit is put in
  A or B at random, 50/50, and keeps it, `?ab=A|B` sets it (TOR-T04-Q15); it rides on every logged event. Metric: levels played per session during a race. Guardrail: players who quit after
  losing a race (TOR-T02-Q11; criterion 17).
- Its own module: it needs two signals from the host, "a level was finished" (every rival takes a turn,
  TOR-T02-Q8) and "a level was won" (the player steps forward); the brief named only the second. It imports
  nothing from the 3D code, and a test fails if it does. Its screens are HTML over the game. Its
  state is saved (criteria 16, 19).

## 8. Screens

How a first visit reaches play (criterion 13: the first action on the first screen; the vision: the first
action is play) is the grey box's question round (TOR-T04). Screens: title, home (level start, race button, upgrades, shop, album, levels, settings), level chooser, level (HUD: goal, clock, size meter),
win, fail, mock ad, mock shop, upgrades, album, race (intro, progress, results), settings (two sliders, Sound and
Music, TOR-T26-Q12).
Home is the cat's den, the cat big in front: the credits and the settings on top, the name, Play with the level, the
race's card, then Upgrades, Shop, Album and Levels, four tiles across (TOR-T25-Q1, TOR-T34-Q7). Levels opens the
chooser: all 20 levels in a grid, 4 across, on one screen, each open one with its number and best stars, the newest open one
a gold ring, the locked ones dimmed with a lock; a tap on an open tile plays it (TOR-T34-Q8). Every win card has a quiet
"Play again" between the ad and the main button; a race's screen that the win opens comes first, and its button then
starts the same level (TOR-T34-Q3). After a replay's win the main button is "Levels", back to the chooser, unless the level
after it is not won yet, which it plays ("Next level", or "Continue" with the Upgrades screen first); after the last level's
first win it is "Levels" too; a first win keeps "Next level" or "Continue" (TOR-T34-Q5, Q9, Q13). The win card has no cat; the
fail card keeps it (TOR-T34-Q12). Nothing paid, no coins fly (TOR-T34-Q14). Ways home: a small button on both cards, and one in the pause;
leaving a level once its clock has started counts as a lost one, before that it costs nothing (TOR-T25-Q3). The Upgrades
screen opens by itself once, the first time a win leaves an upgrade in reach, between the win and the next level; after
that a green mark on the home button and on home's Upgrades says one is in reach (TOR-T25-Q2). Opened by itself, its button takes no tap
for the first half second (TOR-T25-Q20). Home's Album shows the number of new cards.
No placeholder art and no debug UI in the release (criterion 4).

## 9. Analytics

Local event log (criterion 6): level start, fail, complete; session length (from the page's opening to its being
hidden or closed, TOR-T04-Q18); the rewarded ad; the race's own events
(start, a step, end with place, quit after a lost race). The meta's (TOR-T25-Q19): a level left once its clock has started (`level_quit`), the Upgrades screen opened
(`upgrades_open`), an upgrade bought (`upgrade_buy`), the ad shown, finished and closed early with its moment, `double` or `plus15`
(`ad_shown`, `ad_finished`, `ad_closed`), the shop opened (`shop_open`), a pack taken (`shop_pack`). Every event carries the A/B arm
(criterion 17).

## 10. Juice

Hit feedback on every lift, particles, sound and music, a small camera shake on a hard bump into a building
(TOR-T23-Q13), haptics on phones (criterion 3). A size step pops the saucer with a ring of light; small things near the beam
tremble and tip toward it, people turn and hop, a thing too big leans toward it, and a bump tips the saucer and shakes the
building, all drawn only (TOR-T23-Q15). Pauses and mutes when hidden, resumes cleanly (criterion 12).
