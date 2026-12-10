# Genre feel: the pull, aim, obstacles, stars, the size-up moment, juice

TOR-T16 (`docs/tickets/closed/TOR-T16-genre-feel-research.md`), 2026-12-10. Labels (the shared rules, "Research"):
**[V]** verified (the page, code or book was opened and the claim read there), **[S]** search snippet only, **[I]**
inference, **[C]** sources conflict, NOT FOUND; **[P]** the user's own play of Hole.io (round 1).

## Done means

The seven questions below, each answered from at least two sources or marked NOT FOUND, with a known-gaps list at
the end. The games read (TOR-T16-Q1): the hole kind (Hole.io, Donut County and the mobile level-based hole games
after them), games where a beam or vacuum lifts things, and Katamari Damacy for the size-up moment and juice only.
An item outside the list is looked into only if a plausible result would change a candidate in the change list
(the impact rule). Ideas that go past a decision are kept, marked (TOR-T16-Q2). The user's own play of Hole.io on
the iPhone (TOR-T16-Q3, `docs/sessions/TOR-T16-r1.md`) is the playtest source, added under "Round 1" when it is
back.

## The questions

1. **How things enter:** what decides whether a thing goes in, how long it takes, what a too-big thing does.
2. **Aim:** what makes aim matter, and what keeps small things easy.
3. **Obstacles:** what blocks the player, and how a blocking thing is told from one that can be taken.
4. **Grading a win:** stars or grades, what they measure, what they are spent on.
5. **The size-up moment:** what happens on screen and in sound when the player grows.
6. **Juice on every take:** the cues (motion, particles, sound, shake, haptics) and which of them carry most.
7. **The player's own body:** tilt, sway, lag, squash.

## How the sources were read

Three helpers read the web: the hole games, the beam games with the open-source rebuilds of a hole game, and the
size-up, juice, stars and craft motion. Most pages came through a fetch tool that returns a summary with quotes;
three were downloaded and read word for word. This chat then checked the claims the change list rests on: two
open-source rebuilds' code read line by line (the three.js one and the Godot one, 4 files), three PDFs read in
full (the Hicks et al. paper, the Lin et al. paper, a lecture's slides on the two juice talks), and 32 quotes on 11
pages fetched again word for word (the Katamari postmortem's 5, Newsweek's 2 on Donut County, Wikipedia's Hole.io
sentence, the Unity Learn tutorial, caniuse, Kao's study summary, GamesBeat's 6 with Donut County's designer, the
All in Hole teardown's 4, the Hole Arena review's 3, the GamePix Hole.io page's 4, the All in Hole guide's stars
line). All held. [V] below means the source was opened and the claim read there, by this chat or a helper. Book
ideas are in our own words; book citations follow the design-lenses skill.

The main sources, cited by short name below:

- **Takahashi**: Keita Takahashi's Katamari Damacy postmortem (Game Developer, 2004),
  https://www.gamedeveloper.com/design/postmortem-the-singular-design-of-namco-s-katamari-damacy-2004-
- **GamesBeat**: an interview with Ben Esposito on Donut County,
  https://gamesbeat.com/donut-county-doesnt-glaze-over-gentrification/
- **Newsweek**: https://www.newsweek.com/entertainment/video-games/donut-county-ben-esposito-gameplay-holeio-review-1092117
- **GamePix**: the Hole.io page, https://gamepix.com/play/hole-io
- **IGN wiki**: the Hole.io wiki's tips, archived 2018-09-15,
  https://web.archive.org/web/20180915081846/http://www.ign.com/wikis/hole-io/Tips_and_Tricks
- **Wikipedia**: https://en.wikipedia.org/wiki/Hole.io and https://en.wikipedia.org/wiki/Katamari_Damacy
- **Teardown**: All in Hole, https://someselectedstories.substack.com/p/teeny-tiny-teardown-all-in-hole-homa
- **Drifted**: a review of Hole Arena, https://www.drifted.com/hole-arena/
- **three.js rebuild**: https://github.com/NilsR0711/hole-io-threejs (`src/physics/SwallowSystem.ts`,
  `src/core/config.ts`), a hole game without a physics engine
- **Godot rebuild**: https://github.com/bbumjin/hole-io-game (`scripts/hole.gd`, `scripts/swallowable.gd`),
  physics-based, with its playtest notes in comments (Korean; translated here)
- **Hicks**: Hicks, Dickinson, Holopainen, Gerling, "Good Game Feel: An Empirically Grounded Framework for Juicy
  Design", DiGRA 2018, https://dl.digra.org/index.php/dl/article/view/936
- **Kao**: Kao, "The effects of juiciness in an action RPG", Entertainment Computing 34 (2020), read through its
  summary at https://www.goodreads.com/author_blog_posts/19932694-the-effects-of-juiciness-in-an-action-rpg-new-study
- **Juice slides**: Koubek's lecture slides listing the cues of "Juice it or lose it" (Jonasson and Purho, 2012)
  and "The art of screenshake" (Nijman, 2013),
  https://medienwissenschaft.uni-bayreuth.de/wp-content/uploads/GxD-10-Game-Feel.pdf

The rebuilds are hobby code, not the commercial games: they show how a hole is commonly built and what their
makers learned in play, never how Hole.io itself works.

## What the game does today

So the answers can be read against it (read in the code, 2026-12-10):

- A thing is lifted in the tick its centre is inside the beam (`src/sim/sim.ts`, the lift loop). The view then
  raises it into the saucer over 0.45 s, spinning, shrinking and pulled toward the saucer (`LIFT_SECONDS`,
  `src/view/scene.ts`).
- A too-big thing the beam touches wobbles: a 0.35 s tilt of 0.12 rad that dies away (`WOBBLE_SECONDS`), turns
  yellow, and is marked by the cue (outline or tint) while its class cannot be lifted (`src/view/cues.ts`).
- Each lift plays a placeholder blip, higher for a smaller thing (`src/audio/sound.ts`). No shake, no particles, no
  haptics. The camera eases out after a step up (TOR-T10-Q21); the beam, ring and saucer change size in one jump
  (the backlog).
- Release stops the saucer, at a fixed speed otherwise (rules.md section 2). So "holding over a thing" is a
  release.

## The answers

### 1. How things enter

- **The decider is a fit, then a fall that takes time.** Hole.io takes only things that fit its size; others are
  left alone but wobble (GamePix) [V]. A take is not instant: the IGN wiki tells players to slow down so things
  fall in rather than fall over, and early on to go a little slower to make sure they drop (IGN wiki) [V]. Hole
  Arena: a big thing must tip to go in, or it sticks on the edge (Drifted) [V]. Donut County: a large thing can sit
  half in, stuck, until the hole is jiggled (iMore, https://imore.com/donut-county-tips-and-tricks) [V].
- **How the three.js rebuild fakes it without physics** (its code) [V]:
  - A thing fits if its radius is at most 1.02 times the hole's.
  - It starts to fall once its centre is within the hole's radius plus a quarter of its own radius: a generous
    edge, the thing's centre may sit just outside the rim.
  - Once falling it is committed: a spring pulls it toward the hole's current position (stiffness 30, damping 6),
    gravity 28 units/s², it tumbles more slowly the bigger it is (1.6 / (1 + 0.5 r)) and shrinks to 0.6 of its size
    by the bottom. Nothing falls back.
  - A thing 1.02 to 1.4 times too big wobbles (0.035 rad at 14 rad/s) only while the hole's centre is under it.
- **How long a take lasts in the commercial games:** NOT FOUND. In the three.js rebuild a fall's depth grows with
  the hole (at least twice its radius), so a big hole's fall takes longer [I, from its code].
- **Big things fall faster than real.** Donut County's designer gave each object its own gravity, much stronger for
  big ones, because players were unsettled when a building fell slowly (GamesBeat) [V]; realistic physics was too
  slow and made players impatient (Newsweek) [V].
- **A too-big thing** does one of three things: wobbles in place (Hole.io, GamePix) [V]; sits on the rim (Hole
  Arena, Drifted; Donut County, iMore) [V]; blocks other things from falling in (Wikipedia [V], unsourced there;
  Pocket Gamer, "you can get jammed",
  https://www.pocketgamer.com/hole-io/hole-io-cheats-and-tips-everything-you-need-to-know-about-hole-io/ [V]).
- **Beam games:** a beam must be wide enough to cover the target (Invaders.io, https://poki.com/en/g/invaders-io)
  [V]; Kirby's inhale drags things toward him, and a longer inhale takes big things
  (https://wikirby.com/wiki/Inhale) [V]. Lift time or a slide to the centre in any beam game: NOT FOUND.
- **An interrupted pull:** in Kirby 64 an interrupted inhale loses the thing; later games take it instantly
  (WiKirby) [V]. A hole game where a thing falls back out once it has started: NOT FOUND; the three.js rebuild
  commits it [V].

### 2. Aim

- **What makes aim matter:** centring under a big thing so it tips straight in (GamePix: a building falls in when
  it drops straight, not on its side [V]; Drifted [V]); slowing down over clumps so things fall in, not over (IGN
  wiki) [V]; and the route. Donut County's designer found a bare hole boring until it started small and the player
  had to plan a path
  (https://www.pocketgamer.biz/interview/68883/i-had-way-too-much-confidence-ben-esposito-on-donut-countys-six-year-journey-through-development/;
  https://indiegamesplus.com/donut-county-developer-talks-about-the-nunances-of-hole-based-play/) [V].
- **What keeps small things easy:** anything that fits goes in (Pocket Gamer) [V]; parks full of small things are
  run through for quick points (IGN wiki) [V]; the three.js rebuild's generous edge (above) [V]. A generous edge in
  a commercial game: NOT FOUND.
- **Pull strength as a lever:** the Godot rebuild pulls things toward the centre at 26 m/s², the same for every
  mass, to give a shiver at the edge before the thing is sucked in (its code comment) [V]. All in Hole sells a
  magnet power-up that pulls things in (https://gamigion.com/hole) [V].

### 3. Obstacles

- **The hole kind does not stop the hole.** Hole.io's hole is not stopped by anything it meets (GamePix) [V] and
  cuts through buildings (IGN wiki) [V]; a too-big thing blocks other things, not the hole [I, from both].
  Katamari is the other way: bigger things are hurdles, and hitting them fast knocks collected things off
  (Wikipedia) [V]. So TOR-Q26's blocking buildings follow Katamari, not the hole games [I].
- **Hazards in the level games:** bombs to steer clear of (All in Hole, https://apps.apple.com/US/app/id6503284107)
  [V]; "blockers" (Hole Stars, https://apps.apple.com/us/app/id6747028173) [V]; coloured pieces that end the level
  (Color Hole 3D) [S].
- **Telling a blocker from a takeable thing:** colour in Color Hole 3D [S]. An outline, tint, size label or lock on
  a too-big thing in any hole game: NOT FOUND; in Hole.io the cue is the wobble itself [I].
- **Pulling what cannot be taken reads wrong.** In the Godot rebuild a starting hole dragged parked buses around the
  map; its maker stopped the pull on anything the hole cannot take, and gave things that look bigger than the hole
  only 0.12 of it, enough to nudge or tip them (its code comments) [V].
- **Things pulled to one spot jam.** In the same rebuild two things drawn to the centre pushed each other and
  stuck, whatever their size; the fix was to let things on the rim pass through each other (its code comments)
  [V].

### 4. Grading a win

- **Where hole games have stars, they grade speed.** All in Hole gives up to three stars for reaching the goal in
  the shortest time (https://www.ldplayer.net/blog/all-in-hole-tips-a-beginners-guide.html) [V]; its stars fill
  packs on a map and chests (Teardown) [V]. Voxel Hole gives 3 stars for finishing the goals before time is up
  (https://frvr.com/play/voxelholeblackholegame/) [V]. Hole Arena's stars cannot be spent anywhere (Drifted) [V].
  Hole.io's rank stars were cosmetic (IGN wiki) [V]; its solo mode scores the share of the city eaten (Wikipedia)
  [V].
- **Casual level games:** Angry Birds by birds used (https://en.wikipedia.org/wiki/Angry_Birds_(video_game)) [V];
  Cut the Rope by three stars collected in the level, needed to unlock later boxes
  (https://en.wikipedia.org/wiki/Cut_the_Rope_(video_game)) [V]. A designer's reading: one star means a pass and
  three a great round (https://gamedeveloper.com/design/gummy-drop-rethinking-the-saga-map) [V]. Lab Bunnies set
  its third star at the 90% mark of the designers' own runs, late, since every change forces a rebalance
  (https://www.gamedeveloper.com/design/phases-of-level-polish-lab-bunnies) [V].
- **The cost of star gates:** players complain of replaying for stars to pass a gate [S]; an indie postmortem
  names tuning the difficulty as the hardest part (https://haiyoooo.itch.io/icecream/devlog/237441/post-mortem-3-star-ratings)
  [V].

### 5. The size-up moment

- **The camera pulls back.** Katamari zooms out once the ball fills the screen (Takahashi) [V]; All in Hole zooms
  out as the hole grows (Teardown) [V]; Hole.io, a player's snippet only [S].
- **A ring shows the way to the next size** (Hole.io; GamePix) [V]; one source, maybe copied from old Wikipedia
  text [I]. All in Hole grows by hole levels (Teardown) [V].
- **Sound:** Hole.io's store page: the bigger you get, the louder the crunch
  (https://apps.apple.com/app/hole-io/id1389111413) [V]; [C] a 2018 review found no audio, so sound came later [I].
- **The designer's own regret:** Takahashi lists the sense of growth under what went wrong: once big, the player
  forgets having been small, and he wanted more "I've gotten so big" moments (Takahashi) [V]. A stronger, separate
  "you grew" beat than Katamari's is the lesson [I].
- **A flash, slow motion or text at a size step** in any of these games: NOT FOUND; a screen shimmer at Katamari's
  zoom rests on a book snippet [S].

### 6. Juice on every take

- **The take sound carries most.** Donut County's designer calls the sounds of things hitting the hole the most
  important in the game, heard almost all the time, like footsteps in other games (GamesBeat) [V]. Takahashi says
  the controller's vibration had a very big effect on the feel, beside the sound of each roll-up (Takahashi) [V].
- **The cues used:** points popping out of the hole (Pocket Gamer [V]; IGN wiki's "+1s" [V]); streak fireworks for
  several things in a row (Takahashi) [V]; a sound that grows with size (Hole.io store) [V]. The two juice talks list
  tweening, stretch, wobble, colour flash, particles, trails, screen shake, a pause on a hit, camera kick, more
  bass (Juice slides) [V].
- **Measure, not maximum.** Medium and high juice beat both none and extreme on every measure (Kao) [V]; developers
  say juice should direct attention, not divide it, warn of too much shake, and ask that feedback match the
  event's importance (Hicks: its framework items Exaggerate, Multimodal, Feedback Coherence) [V]. A pause on a hit
  is shown for combat (Lin et al., https://arxiv.org/abs/2208.06155) [V], not for pickups [I].
- **A take must differ from a drop.** The Unity Learn UFO tutorial notes that dropping a sheep and abducting one
  looked the same, so the player could not tell what happened
  (https://learn.unity.com/tutorial/develop-the-ar-ufo-abduction-action) [V].
- **Haptics on the iPhone:** no Safari on iOS supports `navigator.vibrate` (https://caniuse.com/vibration) [V]. The
  switch control's haptic trick worked from iOS 17.4 or 18 [C], and a library's README says Apple closed it in iOS
  26.5 (https://unpkg.com/ios-haptics@3.1.1/README.md) [V, the README; no Apple source]. So the iPhone 13 should be
  planned with no haptics [I]; TOR-T18 checks it.
- **Screen shake or particles in a hole game:** NOT FOUND.
- **Schell #64 Juiciness** (ch. 15): continuous feedback, second-order motion from the player's actions, and one
  reward given many ways at once [V].

### 7. The player's own body

- **Polish without changing the sim.** Swink calls polish what enhances interaction without changing the
  simulation underneath (Game Feel, p. 5, quoted in the Juice slides) [V]; real-time response is a loop under
  100 ms (Liz England's review of the book, https://lizengland.com/blog/review-game-feel-by-steve-swink/) [V].
  Tilt and sway drawn on the saucer add no lag while the sim's position answers at once [I].
- **How it is built:** banking eased toward the turn and levelling off when straight (Godot recipe,
  https://kidscancode.org/godot_recipes/4.x/3d/simple_airplane) [V]; a spring with three settings, speed,
  damping and response, where a response under 0 starts backwards (anticipation) and over 1 overshoots
  (t3ssel8r, as documented at https://chemicalcrux.github.io/vrc-docs/docs/code/best.crux.animator-dynamics/sources/second-order-dynamics)
  [V]; smoothing that ignores the frame rate (https://gamedeveloper.com/programming/improved-lerp-smoothing-) [V].
  Low acceleration with high friction gives slow starts and sudden stops
  (https://gamedeveloper.com/design/game-feel-tips-iii-more-on-smooth-movement) [V].
- **In the genre:** a beam game advertised floatier saucer movement (MOOnwalker Ranch,
  https://mkb0020.itch.io/moonwalkerranch) [V]. Tilt angles, sway, bob or squash numbers from any published game:
  NOT FOUND.

## Round 1: the user's play of Hole.io

The user played the current Hole.io on the iPhone 13 on 2026-12-10 (`docs/sessions/TOR-T16-r1.md`, with what the
screenshots show). Labelled **[P]** below: the user's own play, one player, one session. It adds to the answers:

1. **How things enter:** some things slide toward the hole before they fall [P]; tall buildings lie across the rim
   and then tip in [P]. So the commercial game has a pull, which the text sources did not show.
2. **Aim:** a thing aimed at stays out "very rarely" [P]: care in steering matters on big things only.
3. **Obstacles:** a too-big building over the hole turns see-through, and the hole passes under it [P]; whether a
   thing fits is read from its size against the hole, with no other mark [P]. The text sources' "never stopped"
   holds.
4. **Grading a win:** the level mode has no stars: a points goal against a clock, and a win card with confetti,
   coins and a bar toward the next island [P]. Hole skins unlock by a rewarded ad or sell for money [P].
5. **The size-up moment:** a sound, the camera pulling back, sparkles and the size label changing [P]; a "Size N"
   label with a bar under the hole shows the way to the next size, no ring in this version [P].
6. **Juice on every take:** a sound of its own for each kind of thing [P], and "+1" numbers with sparkles popping
   out of the hole [P].
7. **The player's own body:** the hole sets off at full speed almost at once and stops smoothly, a short glide [P].

## The change list

Candidates for each ticket's question round, not decisions. Each names its pillar and lens. "Goes past a
decision" marks an idea that reopens one (TOR-T16-Q2); the build ticket's round reopens it only if the user wants.

### TOR-T19, pull and aim

1. **The take starts at a generous edge.** A thing's pull starts when its centre comes within the beam's radius
   plus a share of its own radius (the three.js rebuild uses a quarter), so small things are still taken in
   passing. Round 1: Hole.io pulls some things in before they fall [P]. Pillar 3; Schell #34 Skill, ch. 12: aim is
   tested on big things, not on crops.
2. **Rise time by the thing's size against the beam, kept short.** Donut County made big things fall faster than
   real because slow ones made players impatient; TOR-Q25's time grows with size, so its top end is what to
   watch. Variants: the longest rise at about 0.5, 1 and 1.5 s [I, starting points for flying, no source gives a
   time]. Pillar 3; Sellers ch. 4, "Arousal and Performance" (the cost of waiting under the clock).
3. **A point of no return** (goes past a decision: TOR-Q25 says a thing the saucer leaves falls back). Past a share
   of its rise a thing completes even if the saucer moves off, as the hole kind commits a fall once started. A
   variant beside the decided rule, so the user feels both. Pillar 3; Fullerton ch. 3, "Rules": does a lost thing
   read as the player's fault?
4. **No pull on what cannot be taken.** A too-big thing gets a lean or shiver toward the beam, drawn only, never a
   slide, after the Godot rebuild's playtest. Pillar 2; Schell ch. 12, "Objects": things that act differently
   look different.
5. **Lifting things pass through each other.** Things drawn to the centre never push each other, so none jams.
   Pillar 3; Fullerton ch. 11, "Fun Killers".
6. **A falling-back thing reads differently from a take**: a drop with a bounce and a sound of its own, never the
   lift's. Pillar 2; Schell #63 Feedback, ch. 15.
7. **The test bot holds still over big things:** a release over the target (rules.md section 2), since today it
   only takes things in passing. Pillar 3; Schell #34 Skill, ch. 12.
8. **A pull upgrade** (goes past a decision: the upgrades are set, `src/meta/economy.ts`, and the price plan rests
   on them): a wider pull edge as an upgrade, as All in Hole's magnet. To the backlog unless the user pulls it in.
   Pillar 4; Fullerton ch. 3, "Resources".

### TOR-T20, scale, sheds and bumping

1. **Blocking is Katamari's way, not the hole kind's.** Hole.io's hole passes under everything; TOR-Q26 chose
   blocking, as Katamari's hurdles. Information for the round, not a reopening: the round may want the user to
   fly it before settling which kinds block. Pillar 2; Schell ch. 12, "Objects".
2. **The cue before contact.** No hole game marks a too-big thing; they rely on the wobble. Our game already
   outlines or tints what can be lifted (`src/view/cues.ts`); a blocking thing needs its own look before the
   saucer reaches it (TOR-Q26), and the wobble on contact stays. Pillar 2; Schell #63 Feedback, ch. 15.
3. **No knock-off on a hit.** Katamari knocks collected things off on a fast hit; TOR-T20 already rules out any
   shrink or push. Listed so it is not taken by accident. Pillar 3; Fullerton ch. 11, "Fun Killers".
4. **Struck by the user (TOR-T16-Q4).** ~~**Too-big things block other things too** (goes past a decision: TOR-Q26
   names the saucer only). Hole.io's too-big things stop others falling in; with a pull, a house in the beam could
   hold back the crops behind it. Likely not wanted [I]. Pillar 2; Schell #33 Rules, ch. 12.~~
5. **A tall thing that hides the saucer turns see-through**, as Hole.io fades a too-big building over the hole
   (round 1) [P]. With blocking, the saucer slides along such things, so a silo or barn between it and the camera
   could hide it; drawn only, it may sit better in TOR-T23 [I]. Pillar 2; Schell #61 Virtual Interface, ch. 15.

### TOR-T23, saucer feel

1. **Lean, sway and bob on the drawn saucer only**, with a spring (speed, damping, response) so it overshoots a
   little when stopping; the sim's position keeps answering at once (Swink's 100 ms). Variants: no overshoot, a
   small one, a large one. Pillar 1; Schell #64 Juiciness, ch. 15 (second-order motion).
2. **The take sound first.** The designer's ranking and Takahashi's both put the sound of a take on top; its pitch
   by size is already in. A crunch that grows with the saucer (Hole.io). With TOR-T26. Pillar 1; Schell #64
   Juiciness, ch. 15 (Hicks's "Feedback Coherence" beside it).
3. **A size step louder than a take:** the smooth grow, the camera pulling back, a sound of its own, and a short
   look back at how small the saucer was (Takahashi's regret). TOR-T23's Done when 3 (a step told from a lift with
   the sound off) stands. Pillar 1; Schell #68 Moments, ch. 16.
4. **Points or a count popping out of the beam** on each take (Hole.io's "+1s"), and a streak cue for several in a
   row (Katamari's fireworks). Pillar 1; Schell #64 Juiciness, ch. 15 (one reward many ways).
5. **Shake only at a size step, never on a take**, and juice at medium, not extreme (Kao; Hicks: direct attention,
   not divide). Pillar 2; Schell #66 Channels and Dimensions, ch. 15.
6. **No haptics on the iPhone** in the plan; `navigator.vibrate` as an extra on Android only, if TOR-T18 agrees.
   Pillar 1; Schell #66 Channels and Dimensions, ch. 15.
7. **People flee a saucer far bigger than them** (goes past a decision: TOR-T23 is view only, and fleeing moves
   things in the sim). Katamari's animals run once the ball is big enough. Drawn as looking up or waving only,
   it stays inside the ticket. Pillar 1; Schell ch. 12, "Objects".
8. **A sound of its own for each kind** (round 1: Hole.io has one per item) [P], with TOR-T26. Pillar 1; Schell #64
   Juiciness, ch. 15.
9. **A short glide on stop** (goes past a decision: release stops the saucer, rules.md section 2, and TOR-T09 flew
   momentum among four speed variants and did not keep it). Hole.io sets off at once and stops with a short glide
   [P]. A glide drawn on the saucer while the sim stops dead would put the beam off the drawn saucer [I], so it is a
   rule change or nothing. Pillar 3; Schell #34 Skill, ch. 12.

### TOR-T30, stars and the refit

1. **Stars grade speed**, as the hole games do: TOR-Q27's practised pace for 3 stars fits the genre. Pillar 3;
   Schell ch. 13, layers of challenge.
2. **A 2-star mark between them** (TOR-Q27 names 1 and 3 only): for example the low bot's median time. Pillar 3;
   Schell ch. 13.
3. **Thresholds set last, from the bots' times after the refit**, as Lab Bunnies did, since every change moves
   them. Already the ticket's order. Pillar 3; Fullerton ch. 11, Librande's sidebar "Tuning and Balance: Us vs.
   It".
4. **Stars gate nothing.** Star gates bring replay grinding; TOR-Q29's looks and hats cost stars but block no level.
   Pillar 4; Fullerton ch. 3, "Resources".
5. **Hole.io's level mode has no stars** (round 1): a win pays coins and fills a bar toward the next island, and
   hole skins are the looks [P]. Information, not a candidate: TOR-Q27 and TOR-Q29 stand, and stars for looks are
   close to Hole.io's skins. Pillar 4; Fullerton ch. 3, "Resources".

## Known gaps

1. How long a take lasts in any commercial hole or beam game: NOT FOUND; round 1 gave no time (no recording).
   TOR-T19's flown variants settle ours.
2. A generous edge in a commercial game: NOT FOUND (a rebuild's only).
3. A beam game's lift time, slide to the centre, or a too-big thing under a beam: NOT FOUND.
4. A UI mark on too-big things in any hole game: NOT FOUND.
5. Screen shake, particles, haptics or slow motion in any hole game: NOT FOUND.
6. Hole.io's ring rests on one page; the current version shows a size label with a bar instead, and its camera
   pulls back (round 1) [P]. Which version had the ring is not known.
7. Donut County: whether the hole grows smoothly or in steps is unresolved [C, mild].
8. Katamari's size-up sound and the screen shimmer: NOT FOUND and snippet only.
9. The iPhone haptic trick's dates conflict, and its end in iOS 26.5 rests on a library README, not Apple.
10. Kao's study was read through its summary: which effects made up each level of juice is not known.
11. Tilt, sway and bob numbers from a published game: NOT FOUND; they are picked by flying (TOR-T23).
12. No video was watched; every claim rests on text, code or the user's own play (one session, one player).
