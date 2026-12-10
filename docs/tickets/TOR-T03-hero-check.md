# TOR-T03 The hero: a saucer built in code, a 2D cat pilot in its dome

**Model:** Opus, high effort. **Size:** 1 chat, the first only; likely 3 [I] (sheet 1 and its pick; the motion
page and its pick; the build with the phone's frame round, the read of the diff and the close), TOR-T03-Q6.
**Depends on:** TOR-T02 (the theme, TOR-Q15); the build chat also on TOR-T24 merged (the cards and the HUD it adds
to). **Settles:** what the saucer and its pilot look like and how the cat reacts, picked by the user on a sheet and
on a motion page, and built into the game.
**Touches:** chats 1 and 2: `art/hero/` (the sketch, the cat's pictures and their job files, a `README.md`),
`art/generated/`, `art/sheets/`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`; they use the GPU,
so they never run beside a chat that uses the image tool or makes music (TOR-T24, TOR-T26). The build chat adds
`src/view/saucer.ts` and its test (new), the saucer's lines in `src/view/scene.ts`, in `src/ui/` the call
window and the cat on the win and fail cards, and their calls in `src/main.ts` (TOR-Q46); it never runs beside TOR-T14, TOR-T23, TOR-T25 or TOR-T27, nor beside
any chat that holds `src/view/scene.ts` or `src/ui/`.
**Skills:** `image-pipeline`, `frame-budget`, `browser-game-kit`, `design-lenses`, `guided-session`,
`mattpocock-skills:grilling`.

**Changed on 2026-12-10 (TOR-Q44):** this ticket was the hero check, a timed run of the local AI 3D chain. Time is
short and the chain is not set up, so the user changed it: the saucer is built in code with a see-through dome, and
the hero inside is a 2D picture of the cat, with reactions. The chain's check, with its facts and questions as they
stood, is [TOR-T31](TOR-T31-hero-3d-chain.md), held.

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

## Handoff

## Run log

- **The planning chat that rewrote this ticket** (2026-12-10, Fable, not one of the coordinator's ticket chats):
  two question rounds, the facts above checked against the code, TOR-T31 written from this ticket's earlier text,
  the sketch saved. No code changed.
