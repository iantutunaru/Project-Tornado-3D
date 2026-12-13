# TOR-T03 The hero: a saucer built in code, a 2D cat pilot in its dome

**Model:** Opus, high effort. **Size:** ran 8; 1 chat, the first only, likely 3 [I] (TOR-T03-Q6); 4 in all (chat 1:
sheet 1 made, its pick left to chat 2) [I]; 5 (chat 4: the round waits for the phone); 6 (chat 5: TOR-T03-Q11); 7 (chat 6: TOR-T03-Q12); 8 (chat 7: the read, the look and the close stood past its quiet zone): the pick and the motion page; the motion page's pick and the build; the
phone round, the read of the diff and the close.
**Depends on:** TOR-T02 (the theme, TOR-Q15); the build chat also on TOR-T24 merged (the cards and the HUD it adds
to). **Settles:** what the saucer and its pilot look like and how the cat reacts, picked by the user on a sheet and
on a motion page, and built into the game.
**Touches:** chats 1 and 2: `art/hero/` (the sketch, the cat's pictures and their job files, a `README.md`),
`art/generated/`, `art/sheets/`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`; they use the GPU,
so they never run beside a chat that uses the image tool or makes music (TOR-T24, TOR-T26). The build chat adds
`src/view/saucer.ts` and its test (new), the saucer's lines in `src/view/scene.ts`, in `src/ui/` the call
window and the cat on the win and fail cards, and their calls in `src/main.ts` (TOR-Q46). Chat 5 adds, for TOR-T03-Q11, `src/race/`,
`tools/play_check.json`, `docs/design/rules.md` (section 7) and `docs/research/name-and-sources.md`; chat 6 `tools/sound_check.json`,
`docs/design/backlog.md` and a few lines in TOR-T23's and TOR-T25's files. It never runs beside TOR-T14, TOR-T23, TOR-T25 or TOR-T27, nor beside
any chat that holds `src/view/scene.ts` or `src/ui/`.
**Skills:** `image-pipeline`, `frame-budget`, `browser-game-kit`, `design-lenses`, `guided-session`,
`mattpocock-skills:grilling`.

**Changed on 2026-12-10 (TOR-Q44):** this ticket was the hero check, a timed run of the local AI 3D chain. Time is
short and the chain is not set up, so the user changed it: the saucer is built in code with a see-through dome, and
the hero inside is a 2D picture of the cat, with reactions. The chain's check, with its facts and questions as they
stood, is [TOR-T31](TOR-T31-hero-3d-chain.md), dropped on 2026-12-13 (TOR-Q62).

## Goal

The user's proposal, with their sketch (`art/hero/references/sketch-2026-12-10.png`): "generate the 3D model of
saucer through code and put a transparent dome, and inside we will have a 2D image of the hero (which we can
animate and have several reactions/emotions off)".

1. **The saucer** is built by the game's own code when the level loads: a profile spun round its axis, with a
   see-through dome (TOR-T03-Q4). No model file.
2. **The cat** is a grey alien crossed with a cat (TOR-T03-Q5), drawn by the image tool from the user's sketch and
   text prompts.
3. **Where the cat is seen** (TOR-T03-Q1): small in the dome, where only its pose changes; big on the win and fail
   cards; and in a call window that slides onto the screen at three moments of a level.
4. **Four reactions**, each with one cause (TOR-T03-Q3).
5. **How the cat moves** is picked from four ways shown moving side by side (TOR-T03-Q2).

## Facts checked when this ticket was rewritten (2026-12-10)

- **Today's saucer** is one cylinder (`src/view/scene.ts`, line 197), scaled to half the beam's radius, spinning
  round its axis, lifted to a height by size step (`SAUCER_HEIGHT`). The beam is a see-through cone with
  `depthWrite` off; with the dome and the cat's picture there are three see-through things, so their draw order is
  set by hand.
- **The camera** looks down at 58 degrees with a 50 degree field of view and never turns (`src/sim/sight.ts`,
  `CAMERA`). A picture that always turns to the camera (a sprite) is seen from the front, so the cat reads as
  looking up at the player. Judged on sheet 1.
- **The saucer's width on the phone:** 24, 29, 35, 41 and 45 px at size steps 1 to 5, on a screen 390 px wide.
  Computed from `beamRadius` and `viewRadius` in `src/sim/tuning.ts`, `SAUCER_HEIGHT` and the camera's distance in
  `src/view/scene.ts`, not measured on the page; the same formula puts a ground point at the view's edge on 195 px
  (half the width) and, with the view doubled, on 97.5 px. With a dome half the saucer's width the cat's head is
  about 8 to 16 px wide [I]. Chat 1 measures the saucer on the page before the sheet is made.
- **The drag starts wherever the finger lands** (`src/input/drag.ts`), so no corner of the screen is free of the
  thumb by rule. The top row is one row of at most 50 px (TOR-T24-Q4) and the order slip takes 210 to 229 px of
  its 390 (TOR-T24-Q26, read in TOR-T24's worktree before its merge).
- **The image tool** makes a picture from text, or as an edit of one or two reference pictures (`image-pipeline`,
  `comfy_gen.py`, a job's `refs`). Whether the edits keep the same cat from pose to pose is not known: chat 1
  tries it first.
- **The kit's painting** is the style model `torui` at step 1250, the alien tech look (TOR-T24-Q12, Q16), in
  ComfyUI's `loras/tor/` (TOR-T24's run log, read in its worktree).
- **Sushi Parade's customers** (`..\Project Sushi Belt`, read only): three mood pictures a character (`MOODS` in
  its `tools/build_sprites.py`: waiting, happy, annoyed), swapped, with breathing in code (its `rules.md`, "Life at
  rest"). No frame-by-frame animation was found there; only that script, `rules.md` and two tickets were read.
- **The download today:** the game page is 10.8 MB raw and 5.4 MB gzip (TOR-T12's close, `build_size.mjs dist`)
  against the bar of about 15 MB (criterion 14). A kit picture of TOR-T24's is 6 to 17 KB as WebP.
- **Never into the image tool:** a Synty file, a render or a screenshot of the game (TOR-Q13), or the look
  references of TOR-Q10. The sheets lay the cat over screenshots in the browser, which is not a generative tool.

## What must survive from the sketch (TOR-T03-Q5)

- The cat's head and shoulders above the saucer's rim, inside the dome.
- Two antennae with knobs, between pointed cat ears.
- Big oval eyes, all black, and a small "w" mouth.
- Smooth hairless grey skin and a large head: "grey man alien fused with a cat" (the user).
- A wide flat saucer, about six times wider than its body is tall, and a tall dome about 40% of its width (read off
  the sketch by eye).

## Done when

1. **Start facts:** the saucer's width measured on the page at each size step; one cat made twice as an edit of
   itself in two poses, to see whether it stays the same cat.
2. **Sheet 1, picked** (one pick round, standing for the hero half of the brief's round 1 and for round 4), at
   phone size:
   - three cat candidates inside the list above, in two paintings: flat colours with a bold outline, and the kit's
     alien tech painting;
   - three saucer shapes from the game's code, at game size over a Farm screenshot at all five size steps, and each
     at a 300 px close-up (TOR-T03-Q4);
   - the dome as sketched (40%) and at 60%, and the saucer's colour beside the cat (today's saucer is light grey,
     as the cat is);
   - the cat big, as on a card;
   - the call window at about 64 px in three places over real screenshots (TOR-T03-Q1).
3. **The motion page, picked:** the picked cat moving four ways side by side, each at dome size, at the call's
   size and at card size (TOR-T03-Q2):
   - the four pose pictures with motion in code;
   - a puppet of layers moved in code;
   - the two combined: the puppet with its face swapped for each reaction;
   - the cheer as drawn frames, stopped after about half a chat if the frames do not hold the cat.
4. **Built:**
   - the saucer and its dome from `src/view/saucer.ts`, with the cat in the dome;
   - the four reactions at their causes, and the flinch on a bump;
   - the call at a level's start, at a size step and for the last 5 s;
   - the cat on the win and fail cards.
5. **Checks, each with its two cases:**
   - a test on which pose each cause gives: it passes on the game's table (a size step gives the cheer, the last
     5 s the alarm) and fails on a scratch copy with two causes swapped;
   - a script that reads every job file under `art/hero/` and fails when a reference picture lies outside
     `art/hero/`: it passes on the real jobs and fails on a scratch job that names a file under
     `art/synty-converted/`.
6. **The phone:** the frame bar (TOR-Q06: an average of at least 58 fps over 30 s, no second under 50) on the
   iPhone 13 in Safari and Chrome on level 10, with the dome, the cat and a call open; the build's size read with
   `build_size.mjs` beside today's 10.8 MB.
7. **For the README** (TOR-T29): the run log gives each picture step's time and result, failures included, from
   the sketch to the moving cat; every kept picture has its job and graph beside it.
8. **Close** by the ticket rules: the read of the diff, the manual test as a `guided-session` checklist, the usage
   table.

## User steps

- Pick on sheet 1: the cat, the saucer's shape and colour, the dome's size, the call's place.
- Pick on the motion page: how the cat moves.
- The phone round.

## Notes

- **Home** shows the cat too; that is TOR-T25's screen, which takes the pictures from here.
- **The size-up moment** is TOR-T23's. Its variants use the call window in place of a bubble beside the saucer.
- **The hats** of TOR-T27 are drawn onto the cat's pictures or added as a layer of the puppet, whichever way of
  moving is picked here; a saucer look is a set of the saucer's numbers.
- **The backlog's "the cat in the dome reacts"** is taken into this ticket (TOR-T03-Q3).

## Decisions

Round 1 and round 2 of the planning chat, 2026-12-10. The project-wide one is TOR-Q44 (`docs/decisions/design.md`).

| Id | Decision |
|---|---|
| TOR-T03-Q1 | 2026-12-10. **The cat is seen in three places** (the user: "B + C (but instead we have like a telecom portrait of the cat somewhere on the screen?", then "A"). Small in the dome, where its pose changes. Big in 2D on the win card, the fail card and home (home is TOR-T25's). And in a call window, about 64 px, that slides in at a level's start, at a size step (the cheer) and for the last 5 s (the alarm, open to the end), and closes after about 2 s otherwise; its place is picked on sheet 1 from three placements. TOR-T23's size-up variants use the call in place of a bubble beside the saucer. Pillars 1 and 2; Schell #66 Channels and Dimensions, ch. 15 (the dome can carry a pose, a card a face); Sellers ch. 4, "Mental Load and the Interactivity Budget"; Schell #67½ Metaphor, ch. 15; Rogers lvl 8, placement. Not taken: the dome only; a window that is always on (it hides ground for the whole level, which the goals in sight rule would have to count as out of view, as it does the top bar). |
| TOR-T03-Q2 | 2026-12-10. **How the cat moves is picked from four ways shown side by side** (the user: "A + B + try C (we already had some success in Sushi Parade for it's customers)", then "agreed, but we can combine for example both puppets + reactions for better feel?"). The pose pictures with motion in code; a puppet of layers moved in code; the two combined, read as the puppet with its face swapped for each reaction; and the cheer as drawn frames, stopped after about half a chat. The dome gets pose pictures whatever is picked, since only a pose reads at 8 to 16 px; the pick is for the call and the cards. Pillar 2; Sellers ch. 4, "Player Behaviors and Cognitive Load". Not taken: one way fixed before it is seen moving. |
| TOR-T03-Q3 | 2026-12-10. **Four pictures and a blink, each pose with one cause** (the user: "agreed"). Idle with a blink: hovering. Cheer: a size step, and the win card. Alarm: the last 5 s of the clock, with the dial's red (TOR-T24-Q24). Sulk: the fail card. A bump against a building gets a flinch in code and no picture of its own; the rest of the bump is TOR-T23's. Pillars 1 and 3; Schell #63 Feedback, ch. 15; Sellers ch. 8, "Providing Feedback" (an effect with no single cause is read as meaning anyway). |
| TOR-T03-Q4 | 2026-12-10. **The saucer is built by the game's code at load** (the user: "agreed", after asking how detailed it would be and what it adds to the build): a profile spun round its axis, flat-shaded, with a see-through half-sphere dome; lights round the rim, legs, fins and colour bands as added parts. Its proportions and colours are numbers, so a saucer look (TOR-T27) is a set of numbers and the saucer can change at a size step. It adds a few KB of code [I], where a model file of 2,000 triangles would add about 25 to 150 KB (computed, not built); neither moves the 10.8 MB page. Confirmed on sheet 1, which shows the three shapes at game size and at a 300 px close-up: if the close-up reads too plain, the user asks for the Blender script then, at about half a chat [I]. Pillar 1 for what it allows; no lens bites the how. Not taken now: a Blender script that writes a model file (the brief's fallback wording), which adds windows cut into the hull and soft baked shade. |
| TOR-T03-Q5 | 2026-12-10. **What survives from the sketch, and sheet 1** (the user: "think grey man alien fused with a cat, so big oval black eyes, smooth skin, etc. agreed on your other points"): the list under "What must survive from the sketch"; one sheet as Done when 2 describes. The sketch is the user's own image, so the brief's "starting from the user's own images" holds; it is in git. Pillar 2, criterion 15; Rogers lvl 8, "Icons" (a clear outline). |
| TOR-T03-Q6 | 2026-12-10. **Order and size** (the user: "agreed", twice). Chats 1 and 2 run where the GPU is free; the build runs after TOR-T24 is merged and before TOR-T23, so the tilt, the bump and the rising things are flown on the real saucer; TOR-T23 gains this ticket as a dependency. Size: 1 chat, the first only, by the tickets' rule for a build that rests on trials not yet run; likely 3 chats [I], raised from the 2 of round 1 by the call, the puppet and the frames' try. Whether a coordinator takes it into a queue is the user's call. No lens bites: a process question. |
| TOR-T03-Q7 | 2026-12-11. **The cat gets the inside of its saucer behind it** (the user, while sheet 1 was being made: "can we also get a 2D background of inside the saucer (like a cabin?)"). Read as a picture behind the cat in the call window, and behind the big cat on home or a card; read back to the user, not answered yet. Three cabins and the plain navy are on sheet 1, point 7; which one and where is open. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. |
| TOR-T03-Q8 | 2026-12-11. **Sheet 1 picked** (the user, to seven numbered questions: "C", "alien tech", "S2", "60%", "teal", "A", "agreed"). The cat is C, the dumpling, in the kit's alien tech painting; the saucer is S2, the old film saucer, built in code (the close-up is not too plain, so no Blender script), with a dome 60% of its width, in teal; the call slides in under the clock, top left; behind the cat stands the den, in the call and behind the big cat on the cards and home (this settles TOR-T03-Q7). Pillar 2 (Q3: pillar 1; Q6: pillar 3); Rogers lvl 8, "Icons" and placement; Schell #62 and #66, ch. 15. Not taken: cats A and B, flat colours, S1 and S3, the 40% dome, grey, navy and red (red stands out more from the ground, but marks the last seconds and the barns), the call under the slip or bottom left, the cockpit and the glass dome. |
| TOR-T03-Q9 | 2026-12-11. **The cat moves as a puppet with faces** (the user: "Q1 - 3", then "cheer pose arms are too thick"): way 3 of the motion page, in the call and on the cards: parts moved in code, eyes and mouth swapped for each reaction. The cheer's arms get thinner in the build. The dome keeps pose pictures (TOR-T03-Q2). Pillar 2; Sellers ch. 4, "Player Behaviors and Cognitive Load". Not taken: still pictures, one face, drawn frames. |
| TOR-T03-Q10 | 2026-12-11. **Three choices of the build, confirmed on the phone** (the user: "keep", "fine, but would be better with my suggestion above", "A"). The alarm stays through a size step in the last 5 s (Pillar 3; TOR-T03-Q3: one cause a pose). The arrow's bubble stops beside the open call (Pillar 2; Rogers lvl 8, placement). The small cat on a card with the race is fine as built, but the user asks for the win and the race on separate screens: that is the next round's question. Not taken: a cheer in the last seconds, the bubble over the cat, no cat on such a card. |
| TOR-T03-Q11 | 2026-12-11. **The win and the race on separate screens, the race's leader on the fail card, the blink** (the user, after the phone round: "split the winning screen and race screen", "add blinking animation to the hero"; then "Q1 - A, Q2 - A, Q3 - A + name the race leader on the Time's up screen (and any changes like "new leader", etc.), Q4 - A, Q5 - A"; the sheet `art/sheets/TOR-T03-split.jpg`). After a win the card stands alone, its Continue opens the race's screen: the climb in home's panel, its button on the same spot, so a quick double tap goes through. After a fail the card stays alone and Retry is one tap (criterion 2); a line names who leads, what changed and the player's place; the rivals' moves of that level play on the next race screen; a race a rival wins there shows `Race over` at the Retry tap. The cat blinks wherever its eyes are open and calm or sulking, the dome included; not in the alarm or the cheer. Changes TOR-T05-Q16, Q19 and Q20 (where the climb and the results show) and the blink of TOR-T03-Q3. Pillars 2, 3, 4; Schell #68 Moments, ch. 16; Schell #63 Feedback, ch. 15; Sellers ch. 8, "Providing Feedback". Not taken: the win turning to the race by itself; the climb over the field; the race between a fail and its retry; no blink in the dome; the backlog. |
| TOR-T03-Q12 | 2026-12-11. **The cards and the race's screen after round 2** (the user: "yellow color of the buttons should be the same as text"; "should be centered horizontally and vertically on the screen"; "for events the race text would replace the text under the title, as otherwise it's too much text. (also the panel and button should be centered like others)"). Buttons take the headings' yellow (`#ffd23a`; the button's picture is about `#d7cb40`). The win card, the race's screen and the fail card each stand centred on the screen, both ways. On a fail card with race news the race's line takes the place of the text under `Time's up`; without news the text stays. Read as: the progress bar stays; nothing was said of it. To build in chat 7. Changes the cards' low button of TOR-T24-Q7, point 6. |

## Handoff

None: closed on 2026-12-11 (chat 8). What the cards, the race and the saucer do now is in TOR-T25's and TOR-T23's files ("From TOR-T03's close"); the fail line while the
player leads is in the backlog (its last line).

## Run log

- **The planning chat that rewrote this ticket** (2026-12-10, Fable, not one of the coordinator's ticket chats):
  two question rounds, the facts above checked against the code, TOR-T31 written from this ticket's earlier text,
  the sketch saved. No code changed.
- **Chat 1** (2026-12-11, Opus high, under the coordinator; peak context about 295k, no helpers):
  - **The saucer's width on the page** (Done when 1): today's disc is 24, 30, 36, 42 and 45 CSS px wide at size steps 1 to
    5, and 22.5 to 36.5 px tall, at 390 x 699; the ticket's sums said 24, 29, 35, 41, 45. Read by `box` in
    `TOR-T03-game.ts` (the game's own view; the pixels that change when the saucer is hidden); pass case these five, fail
    case nothing hidden: 0 px at each step. The new saucer S2 is 24, 29, 35, 41 and 44 px.
  - **One cat, two poses** (Done when 1): the flat C edited into a cheer and an alarm, two seeds each, stays the same cat in
    all four, judged by eye: head, ears, antennae, skin and outline hold; eyebrows, a blush and inner mouths are added.
    It held for A and B too (a cheer and a sulk each).
  - **The picture steps, for the README** (RTX 4060; seconds a picture as `comfy_gen.py` printed them): round 1, 12 first
    cats from the sketch and from words alone (about 5 to 13 s): all usable, the sketch as a reference changed little; A and
    B had long human necks. Round 2, 14: bigger heads, the poses, C in the kit's painting (4 to 16 s). Round 3, 8: A and B
    painted, C's poses painted two ways. Round 4, 10: cheers and sulks (one of A's cheers came back with broken arms).
    Round 5, 5: those painted. Round 6, 6: three cabins (4 to 8 s). 55 pictures, 23 kept with their graphs in
    `art/hero/cats/`. No Synty file, no game picture and no look reference went in: every reference is under `art/hero/`.
  - **The cut-outs:** `cut.py --check` passes all 13 on the sheet (pale rim 0.0%) and fails the same cat cut without the
    un-mixing (7.6%, exit 1).
  - **The colours against the ground** (OKLab distance x 100 to the nearest tenth of the ground in the 78 px round the saucer, the
    worst of the five places): red 16, teal 11, navy 7, light grey 6. The hull's pixels are those that differ between all
    four colours; their widths come to 23 to 44 px, the saucer's own. A first script read one point at the wrong scale and
    gave all four colours the same numbers; it was thrown away.
  - **Checks:** `npx tsc --noEmit` clean with the sheet's three scripts; the sheet's page has no missing picture.
- **Chat 2** (2026-12-11, Opus high, under the coordinator; peak context about 275k, no helpers):
  - **Sheet 1 picked** as recommended, all seven (TOR-T03-Q8).
  - **The picture steps, for the README** (RTX 4060, about 9 s a picture): round 7, 20: the three poses, four seeds each, and
    eight cheer frames, all from the painted idle. The same cat in all 20, by eye; one eyebrow left, two faint blushes. Failed: the
    sulk's eyelids came as boxes, the ears never drooped. Round 8, 18: the armless body held (1 of 3 clean); posing from the
    cheer lost the face (9 of 9 waves and stretches) and moved no arm. 38 pictures, 9 kept in `art/hero/pilot/`.
  - **From pictures to a moving cat:** `layers.py` cuts the idle into nine parts; the parts stacked give the picture back (0.08% of
    pixels off; with one ear swapped 3.4%, exit 1). Its first run joined all parts into one, and the check gave the swapped copy the
    same score as the good one: the outline was set too thin. The eyelids, the blink and the drooped ears are made in code.
  - **The nose** (the user, while the page was being made: "alarm pose is also missing it's nose (the dot)"): set back there and on
    four cheer frames; `pilot.py --noses` passes all ten pictures and fails exactly those five as they were before.
  - **The frames' try** (Done when 3) took two rounds, inside its half chat: the cat's head holds its place, but the eyes
    and the head's width change between frames; they are on the page as way 4.
  - **The motion page:** `TOR-T03-motion-check.mjs` passes (each way moves in each mood, 16 of 16; no picture missing; nothing
    cut at the canvas's edge) and fails with time held still (16 of 16 stand still) and on a copy without the margin (180 px cut).
    Looked at on a PC's and a phone's screen size in headless Chrome, not on the iPhone.
- **Chat 3** (2026-12-11, Opus high, under the coordinator; no helpers):
  - **The motion page picked:** way 3 (TOR-T03-Q9), with two remarks on the cheer: "arms are too thick", and "they are facing wrong
    directions (right arm instead of left and vice versa currently". The page turned the alarm's paw upside down and made it 1.3 times
    bigger; the game takes the two arms out of the painted cheer (`pilot.py`, `cheer_arms`), closes them where the head hid them, and
    swings them round the armpits. Looked at turned 10 degrees in and out: no gap.
  - **Built:** the saucer (four draws: hull, lamps, glass, cat), the four poses at their causes, the flinch, the call, the cat on the
    cards. Main's `farm_kinds` files copied in before the build.
  - **Checks:** this ticket's 12 tests pass (written as 20 here until chat 4: that run took in the older tests of `src/ui`); the table of causes with two swapped is refused, and so is a job whose picture lies outside
    `art/hero/` (`check_refs.py`: 9 files, 93 jobs, 75 pictures pass; 2 of 2 bad ones fail, exit 1). `npx tsc --noEmit` clean.
    Looked at in headless Chrome at 390 x 699 and 390 x 620, levels 2 and 3: the start, a size step, the won card with the race, the
    last seconds, the failed card. The saucer at size 5 on level 10 and home were looked at too.
    The page's play-through (`play_check.mjs` on the production build, 4181): 48 of 48, no page error.
  - **The build's size** (`build_size.mjs dist`, the game's page): 12.4 MB raw, 7.0 MB gzip, with main's models of levels 11 to 20
    (9.0 MB); the cat is 136 KB of it (parts 94, den 17, poses 26). TOR-T12 measured 10.8 and 5.4 MB; the bar is about 15.
  - **Not seen yet:** the flinch, the arrow beside an open call (tested as sums only), anything on the iPhone.
- **Chat 4** (2026-12-11, Opus high, under the coordinator; peak context about 320k):
  - **The read of the diff** (`checker`, 240k tokens, on `8b04348..HEAD`): 10 found, 10 true, 10 fixed (789dbd1), none passed on or dropped. The ones that
    counted: the card's cat window was 15 px tall, or stood over no room, on a short screen with the race (390 x 616 and below; now none under 60 px);
    `check_refs.py` did not read `init` and `mask` pictures (two jobs of round 2 use `init`, both inside `art/hero/`; an outside one of either now fails); two
    saucer tests compared constants (four changed copies of `saucer.ts` now fail one each). Found while proving the fixes: the motion check printed
    FAIL and exited 0; now 1. `pilot.py` rebuilt after its edit gives the same pictures.
  - **The phone round** (`docs/sessions/TOR-T03-r1.md`): written, with the build's three unasked choices in R4, R7 and R9. Level 5 with the low bot shows every
    cause but a win in one 35 s run, the same each time.
  - **The round checks** (`round-checker`, 185k tokens, then 172k): the first found 7, all settled: two in the game (046b158: the small window's
    coarse frame, the cheering cat's hanging hem), five in the rows' wording. The second found 4, all settled: one in the game (098a33e: the cheering cat lower by 5% more, its probe's own number), three in wording.
  - **Checks:** `play_check.mjs` 48 of 48 on 789dbd1; this ticket's 12 tests pass, `tsc` clean. The flinch seen frame by frame: the cat tilts for about 0.2 s.
- **Chat 5** (2026-12-11, Opus high, under the coordinator; peak context about 325k, no helpers):
  - **The phone round** played: ten rows passed, read from the phone's files (`fps_read.py`, `jitter_read.ts`); TOR-T03-Q10.
  - **The split, the leader's line, the blink** (TOR-T03-Q11): a question round on a sheet of mock-ups, then built. The dome's picture has six cells now (34 KB, 26 before).
  - **Checks:** `tsc` clean, the 41 tests of `src/race`, `src/ui` and `saucer.test.ts` pass; not shown to fail yet. Looked at in headless Chrome: the win card, the race's screen (opening, a
    turn, 390 x 560), the fail card at 699, 616 and 560; the two buttons lie on the same point (195, 596); Retry starts the level in one tap. The play-through (`play_check.mjs`, 4181): 49 of 49; it failed while its scenario still took the old one-tap way to level 2.
- **Chat 6** (2026-12-11, Opus high, under the coordinator):
  - **The rebase** onto main (TOR-T22 closed): no conflict; both sides' lines compared before and after in `rules.md`, the index, `play_check.json` and
    `name-and-sources.md`, the same. The models equal the main checkout's. The hashes named in this file and in `TOR-T03-r1.md` are the new ones.
  - **The read of the diff** (`checker`, 195k tokens, on `d23e6f2..ef993f6`): 10 found, 10 true, 8 fixed (1f07fdf), 2 passed on, none dropped. The ones that counted: a
    lost level's moves were missing from the next climb unless a climb had been seen in the same visit; `&again` closed the results when a tap had opened
    them; the sound check still took the one-tap way to level 2 (run before the fix: 1 of 16 failed). Passed on: the fail line while the player leads (the backlog);
    the cat on home does not blink (TOR-T25's file: today's title covers it, seen in headless Chrome).
  - **Shown to fail:** the tests of `news.ts`, `pilot.ts` and `saucer.ts` on 25 copies with one line broken each, all caught; the first run let one through (the lids
    snapping shut), so the blink's test got a line for it. The three new play-through scenarios fail on two builds with four lines broken.
  - **Looked at** in headless Chrome: the fail card with three leaders at 390 x 699, 664, 616 and 560 (the cat's window 236, 207, 159 and 83 px tall; a hanging
    word at 560, now balanced); a race that ends on a lost level, on the player's fifth win and on a rival's, each prize paid once; a double tap on the last card; the blink
    under the glass at sizes 1, 3 and 5.
  - **Checks:** `npm test` 326 of 326, `tsc` clean, the play-through 57 of 57, the sound check 15 of 15, all on 1f07fdf.
  - **The round check** (`round-checker`): 4 found, 4 settled, all in the checklist's wording. It ran this chat's dome script again and met no blink, then saw the blink by reading every frame: the
    script alone proves nothing, the frames looked at do.
  - **The phone round** (round 2): all seven rows passed, read from the phone's files; the first win card's frame in Chrome 62 ms, 199 in round 1. Four changes asked (TOR-T03-Q12), which chat 7 builds:
    this chat stood past its quiet zone (peak context about 315k). Helpers: 195k and 189k tokens.
- **Chat 7** (2026-12-11, Opus high, under the coordinator; peak context about 275k, no helpers):
  - **The buttons' yellow:** `build_kit.py` scales the button's face from `#dacc44` to the headings' `#ffd23a`; the other 24 pictures of the kit come out byte for byte the same.
  - **The middle:** the cards and every race box stand in the middle of the screen; home's race panel and the results too, so none stands apart. The double tap holds since the race's box takes its height from the card's
    (`Hud.cardTall`, `--race-tall`), where both stood on a fixed 70 px before. The cat keeps its size on low screens (at 390 x 560 it is 233 px tall, 83 before).
  - **The race's line** stands where the order's was on the fail card; without race news the order's line stays.
  - **Checks:** `npm test` 326 of 326, `tsc` clean, the play-through 58 of 58 (one run and five readings new), the sound check 15 of 15. The new readings fail on two builds with five lines broken
    (6 and 3 of 13) and pass on the final build (13 of 13). The first try at the broken builds never started its server (Vite's one-server lock) and was run again.
  - Stopped past the quiet zone before the read, which the tickets' rule leaves to a fresh chat.
- **Chat 8** (2026-12-11, Opus high, under the coordinator): the read, the look on the phone, the close.
  - **The read of the diff** (`checker`, 137k tokens, on `e2ca156..6c64730`): 4 found, 4 true, 4 fixed (f684c67), none passed on or dropped. The one that counted: on a page under
    about 440 px tall (a phone on its side) the race's button left the screen, since the box was centred; a box taller than the screen now stands on its lower edge. Measured at
    nine sizes before and after; upright nothing moved. The first fix (auto margins across the row) hung the box from the top, and the new reading caught it. Also: two comments'
    limits, and the fail cards' button spot now read in the play-through, since the distance from the middle alone passes a card stretched from edge to edge.
  - **Checks:** `npm test` 326 of 326, `tsc` clean, the play-through 59 of 59, the sound check 15 of 15. The two new readings fail on the build before the fix (360 px for
    321) and on a stretched card (777 for 626 and 623).
  - **The round check** (`round-checker`, 149k tokens in two runs): 3 and 1 findings, all wording, all settled; the last one also corrected round 2's row R3.
  - **The phone round** (round 3, `docs/sessions/TOR-T03-r3.md`, Results): all five rows passed; no hitch as the race's screen opens.
  - **Done when:** 1 and 2 chat 1 and TOR-T03-Q8; 3 chat 2 and TOR-T03-Q9; 4 chat 3, then TOR-T03-Q11 and Q12; 5 chats 3, 4 and 6; 6 rounds 1 and 2 (the frame bar in Safari and Chrome), the
    build's size chat 3; 7 this log; 8 the reads of chats 4, 6 and 8, rounds 1 to 3.
  - **Numbers** (`usage.py`, at the close): the table gives this ticket 10 chats: these 8, the planning chat of 2026-12-10 and the coordinator's. Work minutes (model and tools) and
    peak context of chats 1 to 8: 15 (290k), 21 (274k), 17 (292k), 39 (321k), 25 (319k), 33 (322k), 18 (275k), 27 (266k), the last one before its end.
  - **Next:** TOR-T25 and TOR-T23 side by side once this is merged (TOR-Q50).
