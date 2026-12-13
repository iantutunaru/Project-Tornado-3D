# Backlog

Candidate changes for the user to accept; none is a decision until it is pulled into a ticket. Each line: the idea,
where it came from, and its cost in chats where known.

- **Pulled into the stage's remaining tickets** (TOR-Q31, 2026-12-10; each line below stays as its record): the
  lift juice that fakes physics (TOR-T19, TOR-Q25); the smooth grow on step-up, the set piece at a level's end and
  turning by a short slide (TOR-T23); stars or grades on a win (TOR-T30, TOR-Q27); level wins pay credits and home
  shows the balance, the race's prizes against the price plan, the fail card's line by progress, the wordless start
  cue, the edge arrow's look and sight under a two-row goal bar (TOR-T24, TOR-T25); one `audio running` event and
  sound as an atmosphere channel (TOR-T26); a models bundle that never arrives (TOR-T28); rival curators, now rival
  cat crews (TOR-T18); a time of day per level (TOR-T22, for levels 11 to 20);
  the town in POLYGON Mini City as a second setting, after release (TOR-Q49; its patch design is in
  `docs/research/map-rules.md`).
- **A delivery beat at a level's end** (the planning chat, 2026-12-10, with TOR-Q24): the saucer hands the cargo to
  the client and it is counted into credits, pay plus surplus; the place for the "double it" ad. Pillar 4. Offered
  to TOR-T25's question round. Cost: inside that ticket [I].
- **The goal as a client's order slip** (the planning chat, TOR-Q24): the goal bar reads as the client's order.
  Pillar 2. Offered to TOR-T24's pick rounds. Cost: inside that ticket [I]. Done in TOR-T24 (TOR-T24-Q26).
- **A rising pitch on quick lifts in a row** (the planning chat): sound only, no rule change. Pillar 1. Offered to
  TOR-T26's question round. Cost: a few lines [I]. Done in TOR-T26 (TOR-T26-Q5).
- **The cat in the dome reacts** (the planning chat, TOR-Q24): it cheers at a size step and sulks on the fail card.
  Pillar 1. Taken into TOR-T03 on 2026-12-10 (TOR-T03-Q1, Q3).
- **Hazards** (things that shrink or push the saucer). TOR-T02-Q1, Q4: out of the week; the clock is the only fail.
  Cost: not sized.
- **Rivals inside a level** (other saucers competing for the same things). TOR-T02-Q1. Cost: not sized.
- **AI-painted ground, wall and roof panels** (look option C), from text prompts only. Synty said yes on
  2026-12-07 (TOR-Q21): pulled into TOR-T12's sheet 2, beside looks A and B.
- **Rivals that move in real time** over the race window, as live-game races do. Not taken in TOR-T02-Q8 (a short
  visit would barely see them move); a live game might want it. Cost: inside the event module, small.
  Watch line (TOR-T05-Q26): a leader can stop playing and be paid 1st on time; if "levels per session during a race"
  shows leaders stopping, this is the fix.
- **Level wins pay credits, and home shows the balance**: credits are saved since TOR-T05 chat 3 but only the race's
  prize goes into them (TOR-T05-Q23); `winCredits` (src/meta/economy.ts) is paid nowhere and no screen shows a
  balance. For the meta screens' ticket (the shop, upgrades), with the balance's look in its pick round. Cost:
  inside that ticket [I].
- **The race's prizes against the price plan** (TOR-T05-Q7): a racer who takes 1st in every race, as a practised
  player always does, owns all 15 upgrade levels after level 17 instead of 18, up to 2 levels ahead of the plan the
  clocks were fitted with, on 8 of 20 levels (`node tools/race_prizes.ts`; TOR-T05 chat 4, with races ending at
  levels 6, 12 and 18 since TOR-T05-Q25). For the shop's ticket: smaller prizes, or
  prices fitted with the race counted. Cost: inside that ticket [I].
- **Album extras**: trading, rarities, sets. TOR-T02-Q16 keeps the album to one screen. Cost: not sized.
- **One try of a hosted service's rig and walk** for the hero. The brief ("Art"): local tools only inside the week.
  Cost: one chat.
- **A small server that collects anonymous events** from the public page. The brief ("The product note").
  Cost: not sized.
- **Lift juice that fakes physics**: a lifted thing tips, sways and spins on its way up the beam, a too-big one rocks harder, so a lift reads as weight without a physics engine. The user, TOR-T04-Q2. Cost: inside the juice work (rules section 10), no extra chat [I].
- **The fail card's line by progress**: "So close. One more go?" shows even with nothing of the goal collected; a line
  that reads the goal's progress (close, halfway, a fresh start). Seen in TOR-T04 chat 3's view check. Cost: a few
  lines with the web-text skill, inside a UI ticket [I]. Done in TOR-T24 (TOR-T24-Q5).
- **The goal marker's look**: the grey box draws the goal's things white (no class's colour), a placeholder; the
  final marker (a tint, an outline, a bobbing icon over each) is a look for a pick round with the Synty models.
  TOR-T04 chat 3. Cost: inside pick round 1 or the HUD ticket [I]. Player 1 (TOR-T04-Q31, Q33): "sometimes it was
  hard to understand what to collect", "objects being highlighted in white is something that can be better".
  Pulled into TOR-T12's sheet 3 (TOR-T12-Q6).
- **One `audio running` event, not two**: the sound's unlock logs its state at creation and again from the context's
  state change, so a round's file shows `audio running` twice. Seen in TOR-T04 chat 5's round check 1. Cost: a few
  lines, inside the sound pass [I]. Done in TOR-T26: one event a change of state.
- **A smooth grow on step-up**: the beam, ring and saucer change size in one jump on the tick the saucer steps up
  (drawing between ticks smooths the movement only, TOR-T07-Q11); an eased grow over a few frames would read as a
  power-up. A look, picked with the juice work. Cost: a few lines in `src/view/scene.ts`, about a quarter chat [I].
- **A line in the product note on the touch-down frame**: on the iPhone 13 with iOS 27.2, a finger touching down
  costs the page one frame (518 of 527 taps in TOR-T07's round 1; WebKit bug 273336), and no page-side cure is
  known (`docs/research/mobile-3d.md`, A4); drawing between ticks places the frame after it correctly. TOR-T07-Q14.
  Cost: one sentence in the product note. Done in TOR-T29: the line is in the README's table "What was measured"
  (its row "Touch"), not in the product note, which was cut to the race alone (TOR-T29-Q20).
- **The squashed picture of TOR-T07's round 1, link B**: the user saw the picture "stretched/distorted" (squashed,
  as if the screen's proportions were wrong) in one run; the page saw no resize and the same viewport as every
  other run, and it did not show again in round 2's six runs (TOR-T07-Q14). Cause unknown; worth a look only if it
  comes back (a screenshot then). Cost: not sized.
- **A wordless start cue on level 1**: if first-time players stall on level 1's title (no text since TOR-T04-Q29), an
  animated finger that drags across the screen until the first drag. Waits for player 1's first question
  (`docs/playtests/TOR-T04-player1.md`). Cost: a few lines and one look to pick, inside a UI ticket [I]. Player 1
  dragged first 8.2 s after the game showed, against the 5 s predicted (TOR-T04-Q31). Stays here until a playtest shows
  first-timers stalling (TOR-T24-Q5).
- **Liftable things read as liftable** (TOR-T04-Q32): player 1 said the "Silo on last level was taller than the
  UFO", while the sim lifts by the beam's width against the footprint (TOR-T04-Q2). Options: the saucer hovers
  higher as it grows; the beam lights what it can lift; too-big things wobble on contact (already in the view).
  Check: a shot at step 5 beside a silo. Picked with the Synty pass, on the real models. Cost: half a chat and a
  pick sheet [I]. Pulled into TOR-T12's sheet 3 (TOR-T12-Q6).
- **A size goal in place of the landmark goal**, Katamari's main goal (grow to a size by a time): Katamari's designer
  dropped a "roll up this one object" goal because growing became a mere process on the way to it (Takahashi's
  postmortem, `docs/research/level-design.md` question 7), against rules.md section 4's goal type (c). TOR-T06-Q4
  keeps the landmark, in sight; if player 2 still treats landmark levels as a search, this is the next candidate.
  Cost: a goal type in the sim and a HUD readout, about half a chat [I].
- **Stars or grades on a win** (Schell ch. 13, "Balance Type #2", layers of challenge): a low grade still passes,
  a skilled player replays for the top one; would give the leftover-seconds bonus a face. TOR-T06's research.
  Cost: inside a UI ticket, small [I].
- **Easier retries for a player about to leave** (Ascarza's field trial: easier puzzles for players likely to leave
  raised retention; against it Rogers lvl 13: automatic easing insults many players): for example after the third
  fail on one level, an offered (not silent) easier try. TOR-T06's research. Cost: not sized.
- **Scenery between patches** from the scenery packs (the user, TOR-T08-Q3): trees, hedges and rocks on the grass
  and along lanes, as windbreaks (two sides of a farmstead) and hedges edge real farms (`docs/research/layout.md`,
  F4); whether the beam lifts them, and how a player tells, is decided with the Synty pass (pillar 2: what can be
  lifted reads at a glance). Cost: inside the Synty pass, one question [I]. Settled in TOR-T12-Q7: ground cover
  inside the world, trees and rocks past its edge, from the Meadow Forest pack.
- **Trees and rocks as liftable kinds** (TOR-T12-Q7, not taken there): scenery inside the world that the beam
  lifts at some size step, so everything on screen is liftable in the end. New kinds in the sim and the level
  table, so the clocks are refitted. Cost: about 1 chat and a refit [I].
- **Walking farmers** (TOR-T14-Q2): people who walk between patches would be moving targets, a rule change with a
  refit of the clocks; TOR-T14 keeps them working in place. Cost: not sized.
- **The windmill's sails turn slowly** (TOR-T14-Q7): level 15's landmark reads as a working mill and its motion
  draws the eye to the goal. The sails split from the mill in `tools/synty_build.py` and spin in the view. Cost:
  part of a chat that holds `tools/synty_build.py` and `src/view/` [I].
- **The first try's stall on level 20 at a page's load** (TOR-T14 round 1, 2026-12-12): the bot's first try misses the frame
  bar in both builds, before the clips and with them (56.1 and 56.0 fps over its first 30 s, worst seconds 7 and 26,
  stalls of 332 and 376 ms about 2.3 s in), and the next three tries meet it. A lead for TOR-T32, which measures the frame
  bar. Cost: inside TOR-T32.
- **The farmers' shadows follow their clips** (TOR-T14's hand-over): each farmer still casts the standing arms-down hull's
  shadow (`src/view/scene.ts`, `keptHull`), a long bar under level 20's low sun; round 1 did not raise it. The outline
  cue (`&cue=outline`, not the default) draws the standing farmer's outline too (`outlineGeometry`; TOR-T14's read of the diff). Cost: part of a
  chat in `src/view/` [I].
- **A set piece at a level's end**, as Katamari's ball becomes a constellation: the landmark's lift as the level's
  finish. TOR-T06's research. Cost: inside the juice work [I].
- **Turning by a short slide**: the drag's anchor trails the thumb when the thumb moves past a radius from it (a
  floating stick that follows), so a sharp turn or a reversal needs a short slide instead of sliding back across
  the first touch point. The user, TOR-T09 round 2, R2: "too slow on turns" (TOR-T09-Q11). Cost: 1 chat with its
  phone round [I].
- **The edge arrow's look** (TOR-T10-Q6): the arrow that points to the nearest goal thing (TOR-T06-Q9, TOR-T10-Q3,
  Q4) is a plain placeholder from TOR-T10; its look is made with the rest of the art and picked on a sheet of 2 to 4
  options at phone size (the code profile, visual picks). Cost: inside the art pass's pick rounds, no extra chat [I]. Done in TOR-T24 (TOR-T24-Q27).
- **The high bot in sparse worlds**: on row variants with fewer patches it won less than the middle bot at the same clock (level 10 at 0.6 times the patches: high 30% against middle 78%; level 6 at 0.6: 55% against 73%; seeds 1 to 40, TOR-T10 chat 3). The committed rows are not affected (high 100% on both peaks), but the race batch (TOR-T05) and any sparser city row would meet it. Probe with the `bot-ai` skill's before and after measure. Cost: half a chat [I].
- **Sight under a two-row goal bar**: with two goal chips (levels 3, 7, 8) the chips wrap and the bar is 82 px tall,
  but sight (`HUD_TOP` in `src/sim/sight.ts`) assumes 50 px, so a goal thing 18.6 to 20.9 m up and within about 3.7 m
  either side of the saucer sits behind the second chip yet counts as in view, and no arrow shows for it. None stands
  there at the start (round check 2, TOR-T10 chat 5). Fix: chips side by side, or sight that reads the bar's height
  per level. The other way round on taller screens (TOR-T10's fresh read): `HUD_TOP` is a share of the 616 px view, so on
  the iPhone's 699 px view or a desktop window a goal thing just below the real bar counts as out of view and the arrow
  shows while it is visible; the page's arrow could read the bar's real height (the bot's seat keeps the strict share). Cost: under a chat [I].
  The two rows are gone with TOR-T24 (one row, TOR-T24-Q4); the taller screens stay open: sent here by the user, not fixed in
  TOR-T28 (TOR-Q61).
- **A peak for practised players beyond the clock**: the peaks (levels 6 and 10) are set by the clock so they bite a
  first-timer (TOR-T10-Q8), and the experienced user found them no harder than their neighbours (TOR-T10 round 1, R4
  and R5; TOR-T10-Q18). A peak a practised player also feels would need more than time: a bigger goal, a goal thing
  further out, or the race's pressure (Sellers ch. 4, the expert effect). Waits for player 2 (TOR-T11). Cost: a
  question round and a refit, about 1 chat [I].
- **Barrels and hay bales as liftable kinds** (TOR-T12-Q34, not taken there): Synty's yard props (barrels, hay bales, sacks) as small loose kinds the beam lifts, so the yards fill as the demo scene's do. Changes the sim's kinds, the bot's batches and the level table (outside TOR-T12). Sellers ch. 4, "Internal State"; Schell #66, ch. 15: a new kind needs its own size class and colour to read. Cost: a question round and a refit, about 1 to 2 chats [I].
- **Furrow rows that follow the crop grid** (TOR-T12-Q15): Synty's `SM_Env_Dirt_Rows_01` under the fields would make
  them richer, but the sim's crop rows (`src/sim/place.ts`, `cropRows`) do not line up with its ridges, so crops sit
  across them (sheet 1, `art/sheets/TOR-T12-sheet1.png`, the ground panel). Rows drawn by the view from each field's
  crop rows, or ridges stretched to the row spacing, would fix it. Cost: under a chat, plus its triangles on the
  phone [I]. Pulled into TOR-T12 as painted furrows along each field's crop rows (TOR-T12-Q35).
- **Sound as an atmosphere channel**: an ambient bed by setting and time of day (birds and wind on the Farm, crickets
  at dusk), as the 2007 game names an ambient sound set for each weather hour (`docs/research/lighting.md`, section
  1, "Beyond the light"). From the user's comparison with a web summary in TOR-T13 (TOR-T13-Q2); Schell #66, ch. 15:
  sound can carry mood the light must not spend. Cost: not sized.
- **A time of day per level**: the Farm's levels at different hours (morning, noon, golden hour), one row of light
  colours each, as the 2007 game blends hand-made colour sets by the hour (`docs/research/lighting.md`, sections 1
  and 2). Waits for TOR-T12's sheet 2 pick. Sellers ch. 7, "Habituation and Utility": a change of look across
  levels against sameness. Cost: a light table and a column in the level table, under half a chat [I].
- **Rival curators** (TOR-Q22, not taken there): the race's simulated rivals as curators of other alien
  conglomerates' museums, in the race's and the HUD's text, so the race has the collectors' fiction too. Pillar 4;
  Sellers ch. 4, "Internal State". Cost: a small part of the ticket that writes those texts [I].
- **A models bundle that never arrives** (TOR-T12 chat 24, round check 3 of round 4): since TOR-T12-Q79 the level
  waits for the farm's models, so a failed download holds the level for good with the clock stopped, and only a
  `models:` console error (an `error` event in a round's file) says why; before Q79 the level ran until its first lift
  and then stopped. Fix: retry the download, then a short message with a retry button. Pillar 3 (every fail has a
  cause the player can see). Cost: a small part of a chat [I].
- **A jagged, PSP-era look as a style** (TOR-T12-Q94, from round 5's R7: the user, "I don't mind the jagged edges give
  like a PSP-era vibe, so might actually lean into that look more as an experiment"): edge smoothing off, and perhaps a
  lower drawing resolution scaled up with crisp pixels. A sheet at phone size of today's look, `&aa=0`, and the lower
  resolution, judged on whether thin things (fences, crops at step 5) still read while the camera moves. Round 5: `aa=0`
  on level 10 59.9 to 60.0 against 59.4 to 59.7. A risk to pillar 2: jagged thin edges flicker in motion [I]; Sellers
  ch. 8, "Providing Feedback". Cost: about 1 chat [I].
- **A long frame where the first touch starts the sound** (TOR-T15 round 1, 2026-12-10): on the iPhone 13 in Safari
  the first touch of a page gives one frame of 149 to 236 ms, at the moment the sound's `audio` event goes from
  suspended to running (`docs/sessions/TOR-T15-r1.md`, Results; round 5's R2 had one of 228 ms at its first touch).
  It cost level 10's second try the frame bar (worst second 44). Look at it with the sound work: start the audio
  context earlier or off the frame, measured in a phone round. Pillar 3 (a stall the player feels on the first
  tap). Offered to TOR-T26. Cost: inside that ticket, or about 1 chat with its phone round [I]. Seen again in TOR-T24's round 3
  (216 ms). That round also had one page with 29 frames in its second second, frames of 204 and 352 ms with no finger down, so not
  this fault: cause unknown, seen once. TOR-T26 makes the context ahead of the touch: 67 to 136 ms in its round 1
  (`docs/sessions/TOR-T26-r1.md`); shorter, not gone, and no more work was asked for. TOR-T32's round 3 (2026-12-13): Safari 46 ms,
  Chrome 342 ms (with one of 89 ms at the touch down), so in Chrome the first second of play drew 35 frames
  (`docs/sessions/TOR-T32-r3.md`, Read; TOR-T32-Q17 left it here: the game may play differently on itch.io). Round 4
  (2026-12-13): Safari 433 ms (the second drew 30 frames), Chrome 179 ms; the user felt both flights as smooth
  (`docs/sessions/TOR-T32-r4.md`, Read).
- **A long frame early in a level's play in Safari** (TOR-T32 round 3, R3, 2026-12-13): level 20 flown from a fresh start
  had frames of 145, 62 and 58 ms in its first 15 s of play, then none over 25 ms; the game's own step in the 145 ms frame
  was 2 ms and no mark is near it, and on the PC no shader program is linked in play: cause not known. The user felt it as
  "mostly smooth". Pillar 3. Measure it again on the itch.io page before any work (TOR-T32-Q17). Cost: unknown, a trace
  first [I]. Round 4 (2026-12-13) saw it in Chrome: about 4 s into play frames of 92, 161 and 172 ms with the game's step at
  1 ms and no mark near (that second drew 38 frames); none in Safari past the first touch. The user: "smooth".
- **A pull upgrade** (TOR-T16's change list, candidate 8; TOR-T19-Q7): a wider pull edge as a fourth upgrade, as one
  hole game's magnet power-up. It goes past the set upgrades and the price plan TOR-T30's refit rests on. Pillar 4.
  Cost: an upgrade row, the price table and a refit, about 1 chat [I].
- **Too-big things lean toward the beam** (TOR-T16's change list, candidate 4; TOR-T19-Q6): drawn only, never a
  slide, beside today's wobble and yellow. Pillar 2. Offered to TOR-T23 (things that react). Cost: inside that
  ticket [I].
- **Things still rising at a win or a fail hang in the air** (TOR-T19's read of the diff, chat 3): the sim stops at
  the end, so a thing caught mid-rise stays up under the card, swaying. Not a one-line view change: the end needs a
  look of its own (taken, or dropped as a sink), a pick. Pillar 2. Fits TOR-T23's set piece at a level's end. Cost:
  part of a chat [I].
- **The fail card's line when the player leads the race** (TOR-T03's read of the diff, 2026-12-11; TOR-T03-Q11 asks for "what changed"): a rival that
  draws level is not told, the card says only "You still lead the race", and so it does in a race just opened with everyone at 0. Idea: the small second
  line says it, "Zib is level with you" or "Nobody has a win yet". In `failNews`, `src/race/news.ts`, with its words in the agreed list. Cost: a few
  lines inside another ticket that touches the race or the cards (TOR-T25).
- **Tests for the pack's refusals** (TOR-T35's read of the diff, chat 2): `tools/glb_pack.py` refuses skins,
  animations, morph targets, positions not in floats, a primitive with no positions and a mesh no node uses, each shown
  to fail once by hand; `tools/glb_pack.test.ts` already builds a made-up bundle, so a case per refusal would keep them
  from coming undone, and one for `tools/shots_same.mjs`'s shot in one folder only. Cost: part of a chat inside any
  ticket that touches the bundle's build.
- **Warm the looks' picture renderer before the first open** (TOR-T27 round 1, R4): on the iPhone 13 the first saucer
  picture took 629 ms (the renderer's first use), the next three 17 to 19 ms, so `Looks` showed about 0.75 s after the tap; the user
  saw no stutter. Drawing one picture while home is idle would hide it. Cost: a few lines in `src/ui/looks.ts`, inside any ticket that
  touches home or the looks [I].
- **The build script's unused terrain paths** (TOR-T12's read of the diff, chat 27; sent here by the user, TOR-Q61): `tools/synty_build.py`
  still holds the ground and road roles' code (`keepX`, `recolour`, `recolourOnto`), `tools/bundle_check.ts` its `ground` check and
  test, `tools/synty_models.json` its `recolourOnto`, though TOR-T12-Q65 took Synty's terrain and roads out and no model list uses
  them. Removing them needs `npm run kinds` into a scratch file and a compare with today's bundle. Nothing the player sees. Cost: under
  half a chat [I].
- **The high bot does not win some runs of level 9 within 600 s** (TOR-T30 chat 1, a lead; sent here by the user, TOR-Q61): its 95% time
  to win is 36 s against the middle bot's 22 s (`npm run bite -- --fit`, seeds 1 to 200), and the race's high rivals win 95 to 97%
  from starts 5 and 8 where the middle rivals reach 99 to 100%. Not traced: where it stalls (`tools/stuck_probe.ts` on level 9,
  high). It moves no clock (the peaks judge the high bot; level 9 is a build-up). Pillar 3. Cost: under half a chat [I].
- **A notch by the cat's ear in the cheer** (TOR-T25 round 1's check, 2026-12-11; sent here by the user, TOR-Q61): a few pixels
  open in some frames between the arm's, the ear's and the head's outlines; the user named nothing in round 1. A fix is in the
  cheer's art (`art/hero/pack.py`), not a patch, since the arm and the head move apart. Cost: under half a chat [I].
- **Long frames on a tap on the screens' buttons, Chrome on the iPhone 13** (TOR-T28 round 2, measured, cause not
  measured): on a first visit, 9 of 11 finger downs on the win card's, the race's and home's buttons had a long frame within
  2 frames (up to 192 ms), and level 1 showed two seconds of 48 fps (round 1's visit: none under 50 from the third second).
  One run; Safari's seconds stayed at 51 or more. Look first: a frame profile of a tap on Continue and on the race's Next
  level (`frame_profile.mjs`), then the iPhone. Cost: 1 chat with a phone round.
- **Out of this project** (TOR-T36-Q2, 2026-12-13; the user: "that's not for this project to tackle"). **The
  other profiles after the release** (TOR-T29-Q23, 2026-12-13; the user: "B goes to the backlog"): the itch.io
  profile's "Newest" line, the YouTube channel's description and links, and LinkedIn (About, Featured, Projects,
  Experience) name Sushi Parade alone. Each live page is read as it stands first, and the texts need the page's and
  the trailer's final links; the pattern is Sushi Parade's `page/settings.md` and its SB-T22. Cost: 1 chat, after
  the page is live.
