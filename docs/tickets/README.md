# Tickets

One file per ticket, `TOR-Txx-<slug>.md`; a ticket that is `done` or `dropped` moves to `closed/` (SU-Q166), and
its row here links it there. **One ticket = one chat**; a ticket bigger than a chat continues in
more chats under the same id, never cut down. Decisions behind the tickets are in `docs/decisions/`; a ticket
links the ids. The shared rules and the code profile apply as well; these are the ticket mechanics (SU-Q30).

Status: `open` (dependencies not met), `ready` (can start), `active`, `held` (paused by the user), `done`,
`dropped` (with the reason).

## Rules for every ticket chat

1. **Start.** Read the ticket and the decisions its dependencies logged. Every dependency is `done`, and no active
   ticket is still changing its output; if one is, the choice (start now and rework once, or wait) goes to the
   user. Set the ticket `active` here.
2. **Scope.** This ticket only. Anything else found goes into this index's Notes or a new ticket; what the
   user reports in a round of this ticket is first offered as fix now or backlog (the code profile, SU-Q378).
3. **Roadmap changes.** A chat may update later tickets' facts, dependencies and size, and split a ticket, logged
   in a decision. A change to what the user will see or has decided goes to the user first. A result that breaks
   the plan stops the chat there and goes to the user before any downstream work.
4. **Side by side.** Two tickets may run at the same time only when both files have a `**Touches:**` line and
   the two lists do not overlap, leaving out the files the project's Coordinator list names as shared (each
   ticket changes only its own part of those); the second runs in its own worktree, merged when it closes.
5. **One source per fact.** The ticket file holds the full result and the run log; its row here holds the status
   plus at most one short line with the ids. The hand-over sits above the run log and replaces the one before
   it; its size and how a continuing chat reads it: the shared rules, "Budget" (SU-Q349).
6. **Close.** Decisions under the ticket's own ids (`TOR-Txx-Q1`, ...) in the ticket file or a decision log; the
   ticket `done` here; every ticket now `ready` marked; a one-line recommendation for the next. The Size column
   keeps the first estimate and the close writes the actual beside it ("1 chat; ran 2"). The run log gives each
   chat's peak context and each helper's tokens, and the line of the read of the diff where the code profile asks
   for one (SU-T19). The close runs `python "<setup>/tools/usage.py" table --write`, which rewrites the table in
   `metrics.md` (committed with the close); from that table it writes its chats' work minutes in the run log and
   rewrites the Coordinator list's Durations line (a ticket chat's median and longest wall minutes, from the
   table's `wall` column over the chats that name a ticket, how many chats, the source and date, the full check's
   time); any `none yet` or `not measured` in `AGENTS.md`'s lists or the sessions notes that the ticket made
   untrue is replaced. The file moves to `closed/` (`git mv`) and every path to it is fixed (the
   cleanup dry run's `docs` section shows a broken one). Commit; the user pushes and picks the next ticket.
7. **Stage close.** When a stage's last ticket is merged, a fresh chat runs the `stage-close` skill. The next stage
   starts after the user approves its ticket list.

## A ticket file

```markdown
# TOR-Txx <title>

**Model:** <model and effort, from the tiers in the rules: e.g. Opus, high effort | Fable, high effort,
because ... | Sonnet, medium effort>. **Size:** <n chats>.
**Depends on:** <ids or none>. **Settles:** <what is known or built when it is done>.
**Touches:** <the files and folders it may change>.
**Skills:** <the skills its chat runs before the first question round, or none>.

## Goal
## Done when
## User steps
## Decisions
| Id | Decision |
|---|---|
## Handoff
## Run log
```

A ticket that adds a check names, under **Done when**, the case it must pass and the case it must fail (SU-T20).

A ticket's **Size** counts one chat per build step with its round (the code profile, SU-Q368), and also: the
question-round chat when the ticket will then build unattended (by a coordinator), and a close chat when the ticket
parks at a step outside a chat (a merge, a pull request, the user's look). agent-setup's Stage 4 left these out of
its first sizes: 13 chats sized, 25 ran (SU-T33, SU-T35-Q2). The fresh read of the diff, its fixes and the round
check are the last chat's own step, counted in the Size: a build still going at the quiet zone stops there and hands
them to the next chat (as SU-T28-Q11 did), and does not squeeze them in. In agent-setup's Stage 4, 11 of 20 build
chats peaked above 250k, each ending on that step (SU-T33, SU-T35-Q3). A ticket whose build rests on trials not yet
run is sized for its first chat only (the trials and the round); that chat writes the Size of the rest, and until
then the Size reads `1 chat, the first only`. In agent-setup's Stage 5, two tickets sized before the parts of the
tool they built on had been tried ran 6 chats against 2 and 3 against 1; the four on known ground held, 5 sized and
5 ran (SU-T38-Q4, SU-T41-Q5, Q7).

## Stage 1: the five-day build

| Ticket | What | Depends on | User steps | Model | Size | Status |
|---|---|---|---|---|---|---|
| [TOR-T01](closed/TOR-T01-phone-check.md) | Phone check: one Synty block converted to GLB, the same scene in two 3D libraries, measured on the iPhone 13 against the bars; the user picks the library | none | question round, open both pages on the phone, pick | Opus, high | 2 chats; ran 2 | done (TOR-Q06, TOR-Q07; TOR-T01-Q1 to Q12, TOR-Q13, TOR-Q14: Three.js) |
| [TOR-T02](closed/TOR-T02-question-round.md) | Question round: vision and pillars, theme (tornado or UFO beam), core rules and the fail rule, the event's open points, the A/B setting, the meta; the next tickets | TOR-T01 | question rounds | Opus, high | 1 chat; ran 1 | done (TOR-T02-Q1 to Q19, TOR-Q15: UFO beam and credits, TOR-Q16) |
| [TOR-T03](closed/TOR-T03-hero-check.md) | The hero: a saucer built in code with a see-through dome, a 2D cat pilot inside with four reactions, a call window with its face | TOR-T02; the build chat TOR-T24 merged | sheet pick, motion page pick, phone round | Opus, high | 1 chat, the first only; likely 3 [I]; 4 (chat 1) [I]; 5 (chat 4); 6 (chat 5); 7 (chat 6); 8 (chat 7); ran 8 | done (TOR-Q44; TOR-T03-Q1 to Q12: the cat a puppet with faces in the kit's painting, the saucer built in code with its see-through dome, the call under the clock, the win and the race on separate screens, the cards in the middle; three phone rounds passed, the frame bar met; the AI 3D chain is TOR-T31; next: TOR-T25 and TOR-T23 side by side, both now ready, TOR-Q50) |
| [TOR-T04](closed/TOR-T04-grey-box.md) | Grey box: the core loop in primitives, the bot and the clock's bite, the race module (or split to TOR-T05), the phone bars, player 1 | TOR-T02 | question round, phone round, player 1's session | Opus, high | 1 chat, the first only; 6 in all (TOR-T04-Q4, chat 3); ran 6 | done (TOR-T04-Q1 to Q33: the core loop, the bite batch, the phone bars met, player 1; next: TOR-T06 and TOR-T07 side by side, TOR-T04-Q22) |
| [TOR-T05](closed/TOR-T05-race.md) | The race: its own module (imports nothing outside its folder), rivals from the bot's win rates, the A/B setting; the screens on the game's page | TOR-T04 chat 4; chat 2 also TOR-T04 merged | question round, pace pick, PC round | Opus, high | 2 chats; 3 (chat 1, SU-Q383); 4 (chat 3); ran 4 | done (TOR-T05-Q1 to Q27: the module, the race batch, the look picked, the screens on the page with credits and the prize, a race with no level played lapses and the next race opens on the next win; PC rounds r1 and r2 passed; next: TOR-T03) |
| [TOR-T06](closed/TOR-T06-level-research.md) | Level and progression research: how such games build levels, the 10 Farm levels rated against it and the design lenses, a change list; the table rebuild sized | TOR-T04 | question round, change list round | Opus, high | 1 chat; ran 1 | done (TOR-T06-Q1 to Q16: the order climbs the size ladder, a sawtooth, goals in sight, patches, the edge arrow, the bands by role; next: TOR-T08 beside TOR-T07) |
| [TOR-T07](closed/TOR-T07-smoothness.md) | Smoothness and mobile 3D: research, then measure the felt jitter on the iPhone, then fix; the optimisation methods for the Synty art | TOR-T04 | question round, phone rounds | Opus, high | 2 chats; 3 (TOR-T07-Q5); ran 3 | done (TOR-T07-Q1 to Q15: the cause was the sim's 0/2 ticks drawn as they came; the view now draws between ticks, smooth on the iPhone in both browsers, frame bar met; merged into main, 2026-12-07; next: TOR-T09, now ready, beside TOR-T08) |
| [TOR-T08](closed/TOR-T08-layout-research.md) | Layout research: how farms, towns and suburbs are laid out and how games turn that into levels; the Farm's patch design for the rebuild, a city draft | TOR-T06 | question round | Opus, high | 1 chat; ran 1 | done (TOR-T08-Q1 to Q6: the landmark up the screen in the first screen, the open-court farmstead, grass and lanes between patches, ground tints, the city from an edge park, greenhouses on 9 and the silo on 10; next: TOR-T09) |
| [TOR-T09](closed/TOR-T09-speed-feel.md) | Speed by feel: a faster flat speed, a constant on-screen speed and momentum behind `?speed=`, flown on the phone; the user picks | TOR-T06, TOR-T07 | question round, phone round | Opus, high | 1 chat; ran 1 | done (TOR-T09-Q1 to Q11: four variants flown, on the PC and then the iPhone; the speed keeps two thirds of the view's radius a second at every step, 6 to 25.3 m/s; the other variants removed; turning by a short slide to the backlog; next: TOR-T10, now ready) |
| [TOR-T10](closed/TOR-T10-table-rebuild.md) | Table rebuild: the new Farm order, patches, goals in sight, the edge arrow, expected upgrades in test builds, the bands by role, the clocks refitted | TOR-T08, TOR-T09 | question round, ground tints sheet, court sheet, phone round | Opus, high | 7 chats (raised from 2 in chat 1, from 4 in chat 2, from 5 in chat 4, from 6 in chat 6); ran 7 | done (TOR-T10-Q1 to Q22: the ten rows from the patch design, goals in sight, the edge arrow, the bands by role, the clocks fitted and confirmed; two phone rounds passed; next: TOR-T05; TOR-T11 held to the stage's end, TOR-Q18) |
| [TOR-T11](closed/TOR-T11-player2.md) | Player 2 on the rebuilt game: the low bot's match, the bands, the arrow and the goals in sight | TOR-T10 | question round, player 2's session | Opus, high | 1 chat; ran 0 | dropped (TOR-Q62: player 2's session cancelled for time; TOR-T29's note keeps player 1 alone, n = 1) |
| [TOR-T12](closed/TOR-T12-farm-synty.md) | The Farm in Synty models: the 13 kinds as models at the sim's footprints, the world's look (pick round 1's world half), the city pack, the goal marker and the lift cue, the frame bar with the real art | TOR-T10; chat 2 also TOR-T13 | sheets 1 to 3, phone round | Opus, high | 4 chats; 28 (raised in chats 1 to 26); ran 27 | done (TOR-T12-Q1 to Q94: the Farm in Synty models, look B and L2r, the dressing thinned with painted spots, the goal marker B, the frame bar met on the iPhone 13 in Safari and Chrome; next: TOR-T15, while the phone holds the test authority) |
| [TOR-T13](closed/TOR-T13-lighting-research.md) | Lighting research: how light carries a picture, what of it fits flat-coloured models on a phone, two to four lighting set-ups for TOR-T12's sheet 2 | none | question round | Opus, high | 1 chat; ran 1 | done (TOR-T13-Q1 to Q6: two research passes, L1 to L4 on TOR-T12's sheet 2, TF2's soft ramp, a light-based lift cue for sheet 3; next: TOR-T12's chat 3, the ground cover and backdrop, then sheet 2) |
| [TOR-T14](closed/TOR-T14-people-motion.md) | People's motion: Mixamo clips carried onto the Synty farmers, seen moving and measured on the phone; or poses from the clips | TOR-T12 chat 1 | question round, motion page, phone round | Opus, high | 1 chat, the first only; 3 (chat 1); 4 (chat 2); 5 (chat 4); ran 5 | done (TOR-T14-Q1 to Q15: Mixamo clips carried onto the farmers, baked into a texture and played on the graphics chip, the farmers still batched; work, wave and flail picked on the motion page; round 1 on the iPhone 13 passed, the clips inside the frame bar's window; next: TOR-T33, then TOR-T27) |
| [TOR-T15](closed/TOR-T15-saucer-shadow-light.md) | The light with a shadow under the saucer only: L1 with the saucer's soft or faint blob against L2r on a sheet, the pick built and measured on the phone | TOR-T12 | question round, sheet pick, phone round | Opus, high | 1 chat; 2 (chat 1); ran 2 | done (TOR-T15-Q1 to Q4: the light L1s, the saucer's blob alone, the crisp-edged disc; the frame bar met on level 10; next: TOR-T24 beside TOR-T19) |
| [TOR-T16](closed/TOR-T16-genre-feel-research.md) | Genre feel research: how games of the hole kind handle the pull, aim, obstacles, stars, the size-up moment and juice; a change list for TOR-T19, T20, T23 and T30 | none | question round, read the change list | Opus, high | 1 chat; ran 2 | done (TOR-Q30; TOR-T16-Q1 to Q6: the genre's games for the research, ideas past a decision reported and marked, text sources and the user's Hole.io round; `docs/research/genre-feel.md` with the change list, TOR-T20's candidate 4 struck; next: TOR-T18 beside TOR-T15, then TOR-T19) |
| [TOR-T17](closed/TOR-T17-map-research.md) | Map research: why the levels read as a blob; placement rules measured on real farms, villages and towns where UFO culture is strong; a change list for the Farm and the town's patch design | none | confirm the places, question round, a sheet | Opus, high | 1 chat; 2 (chat 1); ran 2 | done (TOR-T17-Q1 to Q8: the places, the method, the scale, roads first with plots along them, fields filling the land, woods and a sharp edge, the town's design, the sketch's look; TOR-T21 waits on TOR-T20 too; next: the coordinator's queue, TOR-T18 and TOR-T15) |
| [TOR-T18](closed/TOR-T18-name-fiction-sources.md) | The name's check ("Catvaders from Mars!"), the fiction's word list, sound and music sources with licences, whether the phone can vibrate | none | question round | Opus, high | 1 chat; ran 1 | done (TOR-T18-Q1 to Q5: the name stays, the word list, TOR-T26's sources, no iPhone haptics; TOR-T24 and TOR-T26 depend on nothing else, so they can start, their rows left to the coordinator, TOR-Q33; next: the coordinator's queue) |
| [TOR-T19](closed/TOR-T19-pull-and-aim.md) | Pull and aim: things slide to the beam's centre and rise over a time by size, as variants the user flies; the bot plays it | TOR-T16 | question round, PC round, phone round | Opus, high | 2 chats; 3 (chat 1); ran 3 | done (TOR-Q25; TOR-T19-Q1 to Q11: the pull D, r05, picked on the PC and the iPhone, the frame bar held; the bot wins levels 1 to 10 under it; next: TOR-T20, now ready) |
| [TOR-T20](closed/TOR-T20-scale-sheds-bumping.md) | Scale, sheds and bumping: the things' sizes against each other, a shed in the outhouse's place, buildings that block until lifted, the bot steers round | TOR-T16, TOR-T19 | question round, sheet pick, PC and phone round | Opus, high | 3 chats; 7 (chat 1: 4; chat 2: TOR-T20-Q11; chat 5: 6; chat 6: 7); ran 7 | done (TOR-Q26; TOR-T20-Q1 to Q14: scale C, the Shelter as the shed, buildings block until lifted with no ring, the bot rounds them, the silo at 10.5 m; two rounds passed; the bump and things passing through the saucer go to TOR-T23, the clocks to TOR-T30; next: TOR-T21, now ready) |
| [TOR-T21](closed/TOR-T21-farm-map-rebuild.md) | The Farm's ten levels laid out by TOR-T17's rules | TOR-T17, TOR-T20 | question rounds, two sheet picks, two phone rounds | Opus, high | 3 chats; 4 (chat 1); 5 (chat 2); 6 (chat 4); 7 (chat 5); 8 (chat 6); 9 (chat 7); 11 (chat 8); 12 (chat 10); ran 12 | done (TOR-T21-Q1 to Q15: roads first, farms along them, fields and woods over the rest, dark land past the wall, baked shadows; round 2 passed, the frame bar held in play; standing still at the biggest size is TOR-T32's; next: TOR-T22) |
| [TOR-T22](closed/TOR-T22-farm-levels-11-20.md) | Levels 11 to 20: ten more farm and rural levels on the Farm's models and placement | TOR-T21 | question round, sheet pick, phone round | Opus, high | 2 chats [I]; 3 (chat 1); 4 (chat 2); 5 (chat 3); 6 (chat 5); ran 6 | done (TOR-T22-Q1 to Q15: two waves of five levels, orchards, the windmill as level 15's landmark, scarecrows in the fields; round 2 passed, the frame bar counted as met with level 20's flight left to TOR-T32; next: TOR-T03) |
| [TOR-T23](closed/TOR-T23-saucer-feel.md) | Saucer feel: tilt and sway, the beam's effects, the size-up moment, things that react, turning by a short slide; view only | TOR-T16, TOR-T19, TOR-T20, TOR-T03 | question round, two flying rounds, a light sheet, phone round | Opus, high | 3 chats; 6 (chat 2); 7 (chat 6); ran 7 | done (TOR-Q50, TOR-Q54; TOR-T23-Q1 to Q22: the calm lean and bob, turning by a short slide, the soft beam, the lift's dust and flash, the sucked-in rise, the size-up pop, things that react, the bump's thud with the camera's shake, the light per level on 11 to 20, the win's card a second late with the win saved at once; three phone rounds passed, the frame bar met in play; next: TOR-T30, ready) |
| [TOR-T24](closed/TOR-T24-ui-kit-hud.md) | The UI kit and the HUD: the brief's pick rounds 2 and 3, built | TOR-T18 | references, two sheet picks | Opus, high | 2 chats; 4 (TOR-T24-Q6); ran 10 | done (TOR-T24-Q1 to Q30: the alien tech kit painted by the project's own style model, Fredoka, the order slip with the goals' pictures, the bubble arrow, the race and every card in the kit; round 3 passed on the iPhone, the frame bar met; next: TOR-T26, then TOR-T25, now ready) |
| [TOR-T25](closed/TOR-T25-meta-screens.md) | Home, credits, upgrades, the mock shop, the mock ad, settings, the album | TOR-T24 | question round, two phone rounds | Opus, high | 3 chats; 4 (chat 1); 5 (chat 3); 6 (chat 5); ran 6 | done (TOR-T25-Q1 to Q20: home over the cat's den, a win's pay and the upgrades bought with it, the mock shop, the mock ad's two moments, settings, the album of 16 cards; round 1 passed on the iPhone; the read of the diff's double taps fixed, the green mark before the first Upgrades screen to the user in Notes; next: TOR-T30, now ready, once TOR-T23 is rebased) |
| [TOR-T26](closed/TOR-T26-sound-music-haptics.md) | Sound, music and haptics, picked on a listening page | TOR-T18 | question round, listening picks, phone round | Opus, high | 2 chats; 3 (chat 1); 4 (chat 3); 5 (chat 4); 7 (chat 5); 8 (chat 7); ran 8 | done (TOR-T26-Q1 to Q28: the B-movie music written in code, the softer sounds, the tap hint and the iPhone's tick on buttons; round 2 passed, two spots left to TOR-T25's round; next: TOR-T03, then TOR-T25) |
| [TOR-T27](closed/TOR-T27-customization.md) | Saucer looks and cat hats unlocked by stars | TOR-T30, TOR-T25, TOR-T23; the hats TOR-T03 | question round, sheet pick | Opus, high | 1 chat; 3 [I] (chat 1); 4 [I] (chat 3); 5 [I] (chat 4); ran 5 | done (TOR-Q29; TOR-T27-Q1 to Q14: three saucer looks and three hats on one star ladder, 5 to 50, the Looks screen from home in layout A, the win card's line with a picture, every unseen look marked, the looks' words on the word list; round 1 on the iPhone 13 passed, violet with the crown no worse than teal on level 20; next: TOR-T32) |
| [TOR-T28](TOR-T28-polish-release-check.md) | Technical polish (the known faults) and the release check | every build ticket kept in the release | question round, phone round | Opus, high | 2 chats; 1 (TOR-Q61: the release check, the bundle's retry, the looks' play check row; the other faults to the backlog) | open |
| [TOR-T29](TOR-T29-page-readme-note.md) | The icon and cover, the store page, the README, the product note | chats 2 and 3 TOR-T28; chat 1 (the cover) none, beside TOR-T32 (TOR-Q63); TOR-T18 | two sheet picks, read the texts, publish | Opus, high | 3 chats | open (chat 1 done: the cover, D, TOR-T29-Q1 to Q6; chats 2 and 3 wait for TOR-T28) |
| [TOR-T30](closed/TOR-T30-stars-refit.md) | Stars inside the clock, and one refit of every clock and the race's table | TOR-T19, T20, T21, T22; the cards TOR-T25 | question round, phone round | Opus, high | 2 chats; 3 (chat 2: the phone round past the quiet zone); ran 3 | done (TOR-T30-Q1 to Q12: the bots' stop, the twenty clocks and the race's table refitted, stars in the game; round 1 passed, "too hard" kept for player 2; next: TOR-T34) |
| [TOR-T31](closed/TOR-T31-hero-3d-chain.md) | The AI 3D chain on the hero (picture, 3D model, rig, motion), timed against a 4 hour stop: the hero check as TOR-T03 held it until 2026-12-10 | TOR-T03 | question round, own images, look at the sheet, decide | Opus, high | 1 chat, the first only | dropped (TOR-Q62: the chain is not run; the README says so) |
| [TOR-T32](TOR-T32-frame-rate.md) | The frame rate: what costs the frames, measured on the phone and cut, so the bar holds with the biggest saucer standing still too | TOR-T27 | two phone rounds, a pick if a cut can be seen | Opus, high | 1 chat, the first only; likely 3 [I]; 4 [I] (chat 1); 5 [I] (chat 2); 6 [I] (chat 3); 8 [I] (chat 5); 9 [I] (chat 6); 8 [I] (TOR-Q60: chat 7 the played stand and scan, the trees only if more spots than level 20's are heavy; chat 8 round 3 read and the close); 9 [I] (chat 7: level 18's spots go to the user); 11 [I] (chat 9, round 3); 13 [I] (chat 9, TOR-T32-Q18); 14 [I] (chat 11); 13 [I] (chat 12) | active (TOR-T21-Q15; chat 1: the stand link, round 1 read: the models cost the frames, not the pixels; chat 2, TOR-T32-Q1: research, the loss follows the vertices sent, not the draws, `docs/research/mobile-3d.md` C; chat 3, TOR-T32-Q2 to Q7: `&cull=list|chunk` and `&faces=front` built behind switches, the GPU timer in round frames; chat 4, TOR-T32-Q8 to Q11: M2 as built (B, back faces off everywhere), round 2's lists `&rows=2|2c` and checklist `docs/sessions/TOR-T32-r2.md`; chat 5, TOR-T32-Q12 to Q14: round 2 read, the list way and back faces off on by default, the chunk way removed, the cards' pictures drawn at the load, the last gap closed by thinning the foliage at the biggest saucer on a sheet; chat 6, TOR-T32-Q15: the cards' pictures at half the cost, the trees 12 to 25% of the miss spots, the standing check measures the size each level reaches in play with what the low bot has lifted, trees thinned only where still over about 520k; next: chat 7, the played stand, the scan that way and the thinning sheet); chat 7: the played stand built (`&played`), every level scanned that way: levels 18 and 20 over 520k, level 18 beyond TOR-Q60's gate, the question in the hand-over, round 3 drafted; chat 8, TOR-T32-Q16: round 3 as prepared, holds at levels 18 and 20, the trees thinned only where the phone misses; round 3 ready, round-checked and handed to the user, read in chat 9); chat 11: the lighter models built (TOR-T32-Q19, Q20: baked by `npm run kinds`, swapped in at the biggest size, `&lite=0`), the eight heavy spots 473k to 497k after the low bot; next: chat 12, round 4 prepared and run; chat 9, TOR-T32-Q17, Q18: round 3 read, the holds at levels 18 and 20 miss in both browsers, the flight stutters to the backlog, lighter models of the big things first; chat 10, TOR-T32-Q19, Q20: the lighter models at half (B of `art/sheets/TOR-T32-lighter/`), at the biggest size on every level, 469k to 496k at the heavy spots; next: chat 11, the pick built and round 4; chat 12, TOR-T32-Q21: round 4 prepared, run and read, 1 to 2 fps gained, three holds still miss (level 20 (18, 18) in both browsers, two in Chrome), the misses accepted; next: chat 13, the close) |
| [TOR-T33](closed/TOR-T33-logo-icon-race-art.md) | The logo and the icon, better race screens, new art wherever a placeholder is left | TOR-T25, TOR-T30 (TOR-Q56), TOR-T34 (TOR-T30-Q11) | question round with references, sheet pick, phone look | Opus, high | 2 chats; 3 (chat 1); 4 (chat 2); 5 (chat 3); ran 5 | done (TOR-T33-Q1 to Q22: the logo with the cat, its ears and tail alive; the icon, the cat in its saucer on the phone and its face in the tab; the race's crews, beam tubes, banner, medals and clock; the gold star, the Restart arrow, the note, the album's frames, every ad button purple; rounds 1 and 2 passed on the iPhone 13; the download 15.01 MB raw until TOR-T35; next: TOR-T35) |
| [TOR-T34](closed/TOR-T34-replay.md) | Replay: restart in the pause and after a win, a level chooser, a replay paying only what it beats the level's best by, a line that upgrades bring stars | TOR-T30 | question round with a sheet, phone round | Opus, high | 2 chats [I]; 3 (chat 2: the build past the quiet zone); ran 4 | done (TOR-T34-Q1 to Q16: the chooser, Restart in the pause and Play again, a replay paying only its gain and moving no race, the warning and its tick; rounds 1 and 2 passed on the iPhone 13; next: TOR-T33) |
| [TOR-T35](closed/TOR-T35-download-size.md) | The download's size: the models' atlases as WebP and their geometry in compact numbers, the ground's textures as WebP; nothing on screen changed | TOR-T33 | phone look | Opus, high | 1 chat [I]; 2 (chat 1); ran 2 | done (TOR-T35-Q1 to Q3: build 14.98 to 10.48 MB raw, about 4.5 MB free under criterion 14 for TOR-T27; no change seen on the iPhone 13, the frame rate no worse; a new card's flight shows its picture at full size again; next: TOR-T27) |

### The order from TOR-T16 on (TOR-Q31)

The date is open: the user decides along the way when to stop and publish (TOR-Q23). First sizes come to 35 chats
with the open TOR-T03, T11, T14 and T15 and the stage close [I].

Two lanes that share no files, for a coordinator's pairs. **The rules lane** runs one ticket after another, since
each changes what the clocks were fitted to: TOR-T19, T20, T21, T22, then TOR-T30's one refit. Between them a
build's clocks are out of fit: rounds fly with `&noclock`. **The screen lane** is everything else. Each ticket's
Touches line names the tickets it never runs beside.

| Step | Rules lane | Beside it |
|---|---|---|
| 1 | TOR-T16 (research) | TOR-T17 (research) |
| 2 | TOR-T18 (research) | TOR-T15 |
| 3 | TOR-T19 | TOR-T24 |
| 4 | TOR-T20 | TOR-T26, then TOR-T25's first chat |
| 5 | TOR-T21 | TOR-T25's rest |
| 6 | TOR-T22 | TOR-T03's build, then TOR-T23 |
| 7 | TOR-T30 | TOR-T23's rest |
| 8 | TOR-T34 (TOR-T30-Q11), TOR-T33, TOR-T14, TOR-T35 (TOR-Q59), TOR-T27, TOR-T32, TOR-T28, TOR-T11, TOR-T29, the stage close | one at a time |

One GPU: TOR-T03's cat pictures, TOR-T24's image tool and music made for TOR-T26 take turns. TOR-T03's first two
chats (sheet 1 and the motion page) touch only `art/` and `docs/sessions/`, so they can move to any step where the
GPU is free; its build changes the saucer's drawing and the cards, so it runs after TOR-T24's merge and before
TOR-T23 (TOR-Q44, TOR-T03-Q6). TOR-T31, the AI 3D chain, is held and in no step.

## Notes

- **The build script's unused terrain paths** (TOR-T12's read of the diff, chat 27): `tools/synty_build.py` still
  holds the ground and road roles' code (`keepX`, `recolour`, `recolourOnto`), `tools/bundle_check.ts` its `ground` check
  and test, `tools/synty_models.json` its `recolourOnto`, though TOR-T12-Q65 took Synty's terrain and roads out and no
  model list uses them. Removing them needs `npm run kinds` into a scratch file and a compare with today's bundle. Cost:
  under half a chat [I].
- **The stage's remaining tickets are not listed yet** (TOR-Q20, 2026-12-09): the city's levels, the meta screens,
  the hero's half of pick round 1 and the UI rounds, juice, audio, the page, the README and the product note have
  no ticket. A planning chat lists them with sizes; the user then sets the new date. Cost: 1 chat. Done on
  2026-12-10: TOR-T16 to TOR-T30 (TOR-Q23 to TOR-Q31); the date stays open (TOR-Q23).
- **Synty credit wording** (found in TOR-T01, for the page and README ticket): `AGENTS.md` says to credit Synty
  on the page and in the README. The licence (https://syntystore.com/pages/one-time-purchase-licence, as at 9 July
  2026) never asks for credit, and forbids using Synty's name "in connection with any product" except as the EULA
  permits. Whether a plain attribution line counts as such a use is not read [I]; the ticket that writes the
  page and README settles the wording with the user. Cost: inside that ticket, no extra chat.
- **Pick round 1's sheet, from TOR-T02** (TOR-T02-Q14, Q15): beside the Farm, both city packs (POLYGON City and Mini City; the assistant's lean is POLYGON City, same proportions as the Farm); two looks, A (Synty as it comes, plain lighting) and B (palette recoloured by script toward the references, soft lighting, baked ambient occlusion, a toon light ramp), each with its phone frame rate measured; look C waits on Synty's answer to `docs/drafts/synty-ai-textures.md`. The hero candidates are saucer and pilot variants (TOR-Q15). Cost: inside pick round 1's ticket.
- **The frame sender, for the grey box** (TOR-T01's fresh read): `spikes/shared/run.ts` logs `playable` with the tick's start time, before the first frame is drawn, so Three's time leaves out its first `render` (where it compiles its shaders) while Babylon's includes that work; and each run's first second counts one frame too many (60 vsync frames come to just under 1000 ms, so the 61st lands in it; about +0.03 fps on a 30 s average). The spikes stay as measured (TOR-T01-Q7); the grey box's copy logs `playable` after the first frame with `performance.now()`, counts seconds by frame timestamps, and gets its own pass and fail case. Also cosmetic, spikes only: the Three page spins props with a yaw past 90 degrees the other way. Cost: inside the grey box ticket, no extra chat. Done in TOR-T04 chat 5 (`src/platform/frameRate.ts`, `playable.ts`); the spikes' copy stays as measured.
- **Alpha clip in `tools/farm_patch.py`** (TOR-T01's fresh read): leaves and fences ask for `blend_method = "CLIP"`, which Blender 4.5's glTF exporter may not write as `MASK` (not tested: TOR-T01's patch uses no clip material; its GLB holds `PolygonFarm_01_A` opaque and Glass and Water as `BLEND`). The art ticket that converts the levels reads each material's `alphaMode` from its GLB. Cost: inside that ticket.
- **The kit's round receiver** (TOR-T01's fresh read): agent-setup's `browser-game-kit/scripts/round_receiver.mjs` has the hole fixed here in `tools/round_receiver.mjs` (the fresh read's fix commit): a body with `kind: ".."` wrote one folder up, and a frames file took appends with no cap, from any device on the Wi-Fi. Fixed in agent-setup by SU-T45 (2026-12-07, merged as agent-setup's pull request 57), which also closes three holes this copy still has: a `kind` such as `CON` or `NUL` makes a folder Explorer cannot remove; a deeply nested body is blown up by the indented write (200 KB became 12.5 MB); and nothing limits how much one server run writes, since each POST with a new `round` or `loadedAt` makes a new file (the kit now stops at 200 MB). The next ticket that touches `tools/round_receiver.mjs` copies the kit's file back over this one (the kit's `SKILL.md`, step 4). Cost: inside that ticket. Done in TOR-T04 chat 5: `tools/round_receiver.mjs` is the kit's fixed file.
- **A studio named in the research** (TOR-T07's fresh read): `docs/research/mobile-3d.md` line 110 cites a GDC 2018
  talk on frame timing by its studio's name; AGENTS.md's Safety list forbids naming any studio without the user's
  OK. The user decides: keep it, or cite the talk by author and title only (recommended). Cost: one line. Done: cited by
  author and title only, the user's yes (2026-12-07).
- **The farms' OSM numbers in `map-rules.md`** (TOR-T17's read of the diff, 2026-12-10): `osm_measure.py` counted
  whole roads that only touch the 10 km square, and whole wood polygons, against the square's area. Fixed in
  `tools/map_research/` (`self_check.py` fails the old scripts), and rerun on the same extracts: Elmwood has 107 km of
  road outside the village, not 183 (1.1 km a km2, not 1.9; 60% on the compass lines, not 66), crossing to crossing a
  median 407 m, not 785 (quartiles 124 and 1,529 m), woods 36 km2 of the 100, not 56 (no woods relations there);
  Kelly has 117 km, not 204 (1.2 km a km2, 43%), median 592 m, quartiles 240 and 1,407. So rule 1's Wisconsin
  crossings run about 0.4 to 1.5 km apart, not 0.8 to 1.6, and rule 4's Elmwood wood is 36%. The towns' figures
  hold (Roswell 131 m in the core, quartiles 124 and 152; 124 outside, not 120; McMinnville's east-west parallel
  spacing 79 m, north-south 84, quartiles 69 and 91, not 85, 73 and 91). Also: map-rules.md line 160 and rule 2
  call the 120 clusters "farmsteads", which the measure does not tell apart from other groups (line 157 says so);
  `sketch.py`'s level 6 puts holdings 3 to 7 m apart, where M2 says 5 to 34 (the sketch only, which TOR-T17-Q8
  took as direction). No decision quotes the moved numbers (TOR-T17-Q3 to Q8 rest on the scale and the play rules).
  The user decides whether `map-rules.md` takes the corrected numbers before TOR-T21 builds from it (recommended).
  Cost: a few lines, inside TOR-T21 or a short chat.
- **The green mark before the first Upgrades screen** (TOR-T25's read of the diff, 2026-12-11): `showMarks()` in `src/main.ts`
  lights the mark whenever an upgrade can be paid for, so the win card that leads to the Upgrades screen's one showing by itself
  already carries it on its home button; TOR-T25-Q2 says the mark comes after that screen. The user decides: keep it, or light
  the mark only once `metUpgrades` is set (one line, recommended, since it is what Q2 says). Cost: minutes, inside any ticket that touches `src/main.ts`. Taken into TOR-T30 (TOR-Q57, the user's yes, 2026-12-11).
- **The high bot does not win some runs of level 9 within 600 s** (TOR-T30 chat 1, a lead): its 95% time to win is 36 s against the middle bot's 22 s (`npm run bite -- --fit`, seeds 1 to 200), and the race's high rivals win 95 to 97% from starts 5 and 8 where the middle rivals reach 99 to 100%. Not traced: where it stalls (`tools/stuck_probe.ts` on level 9, high). It moves no clock (the peaks judge the high bot; level 9 is a build-up). Cost: under half a chat [I].
- **A notch by the cat's ear in the cheer** (TOR-T25 round 1's check, 2026-12-11): a few pixels open in some frames between the arm's,
  the ear's and the head's outlines; the user named nothing in round 1. A fix, if ever wanted, is in the cheer's art (`art/hero/pack.py`),
  not a patch, since the arm and the head move apart. Cost: under half a chat [I].
- **No play_check row on the looks** (TOR-T27's hand-over, 2026-12-12): `tools/play_check.json` checks no part of the looks; the
  ladder is in `npm test`, and the screen, the win card's line and the wear were checked by hand and headless in TOR-T27 chats 3 and 4
  and on the phone in its round 1. A row (reach 5 stars, see the line, open `Looks`, wear the straw hat) would keep them from coming
  undone. Cost: part of a chat [I], inside the page ticket or any that touches the looks.
