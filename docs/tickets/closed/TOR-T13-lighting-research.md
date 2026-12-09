# TOR-T13 Lighting research: how light carries a picture, and what of it fits a phone

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** none (it builds on `docs/research/mobile-3d.md`, B3 "Shadows and lights" and B6 "Material cost",
TOR-T07). **Settles:** which lighting techniques carry over to flat-coloured low-poly models seen from above in the
browser, what each costs on the iPhone 13, and two to four lighting set-ups for TOR-T12's sheet 2.
**Touches:** `docs/research/lighting.md` (new), this file, its row in `docs/tickets/README.md`.
**Skills:** `frame-budget`, `design-lenses`, `mattpocock-skills:grilling` for the question round.

Why: the user's idea in TOR-T12's question round (2026-12-09): some games still hold up years later because of
how they used light; the user's example is "Stalker" from 2007, as the user named it. Research first, as usual.

## Goal

Answer four questions from sources, each claim with its source and its label ([V], [S], [I], [C], NOT FOUND):

1. What that game's lighting does, technique by technique (what is baked, what is live, how the time of day and
   the weather change the light, how contrast and colour are used), and why it has aged well.
2. Which of those techniques carry over to flat-coloured low-poly models seen from a three-quarter top-down
   camera, where no texture detail catches the light.
3. What each one costs in Three.js r187 on the iPhone 13 at the frame bar (TOR-Q06), read with
   `docs/research/mobile-3d.md` B3: a live shadow draws its casters again, r187 has no soft shadow map, baked
   light and blob shadows are the cheap forms. A number not found is labelled NOT FOUND, never guessed.
4. Two to four lighting set-ups for the Farm, each as a row: what the player sees, the technique, the expected
   phone cost, what it costs to build. Candidates the round named: times of day, and the saucer's beam as a light
   at dusk.

The research is done when the four questions are answered and the known-gaps list is written; an item outside
them is looked into only if a plausible result would change a set-up.

## Facts checked when this ticket was written (2026-12-09)

- **The principle, not the mood** (TOR-T13-Q1): the Farm's base look stays sunny (TOR-T12-Q3: soft daylight,
  nothing near black); darker set-ups enter only as options on the sheet.
- **Light must leave room for the markers** (TOR-T12-Q6): the goal marker and the lift cue are picked on sheet 3,
  on the picked look, so a set-up says how much brightness and colour it leaves for them.
- **The game today** (`docs/research/mobile-3d.md`, "What the game does today", read 2026-12-07): no shadows, no
  tone mapping, pixel ratio 2; the ground is drawn unlit (`src/view/look.ts`). Check these against the code at
  the chat's start. Checked 2026-12-09 (chat 1), again after TOR-T12's chats 1 and 2: all hold; the unlit ground
  is drawn in `src/view/scene.ts` lines 79, 83 and `src/view/ground.ts` line 91 (`MeshBasicMaterial`), and
  `look.ts` only says so.
- **Look B** (TOR-T02-Q15) already names soft lighting, baked ambient occlusion and a toon light ramp; this
  research says which of them to build and how.

## Done when

1. `docs/research/lighting.md` answers the four questions, every claim with its source and label, and ends with
   a known-gaps list.
2. The set-ups table (question 4) is put to the user in a question round; the ones that go on TOR-T12's sheet 2
   are logged as `TOR-T13-Qn`, and TOR-T12's file gets the list.
3. Close by the ticket rules. No fresh read of a diff: the ticket changes only research and ticket files.

## User steps

- Answer the question round on the set-ups.

## Decisions

| Id | Decision |
|---|---|
| TOR-T13-Q1 | **The research is after the lighting's principle, not its mood**: light and shadow carry the picture instead of texture detail. The Farm's base look stays sunny, and darker set-ups appear only as options on TOR-T12's sheet 2. Why: light must not use up the brightness and colour that mark the goal and what the beam can lift. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: the mood (dark, heavy contrast, weather) as the game's look. The user, 2026-12-09, in TOR-T12's question round. |
| TOR-T13-Q2 | **A second research pass before the set-ups' question round**: games whose light was designed for readability, with primary sources (Team Fortress 2's "Illustrative Rendering" paper first), and why the 2007 game aged well beyond its light (art direction, landmarks; sound only as a backlog line). Why: the user compared the first pass with a general web summary, which named location design and sound, and asked for more research; the TF2 paper could change the toon ramp question. Not taken: answer the round on the first pass and add only the backlog line. The user, 2026-12-09, chat 1 ("Yes, research first"). |
| TOR-T13-Q3 | **All four set-ups go on TOR-T12's sheet 2**: L1 plain daylight, L2 soft sun with baked shade, L3 L2 with real shadows from what moves, L4 golden hour to dusk (an option only, TOR-T13-Q1). If L3 is picked and misses the frame bar in TOR-T12's phone round, L2 is its fallback. Why: L1 is the baseline (look A, TOR-T02-Q15), and a look is picked only on something seen (the code profile's visual picks). Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: L1 and L2 only (about half a chat less to build). The user, 2026-12-09, chat 1. |
| TOR-T13-Q4 | **Look B's toon ramp is TF2's soft warped ramp**, shown beside smooth L2. Why: TF2 built it because hard shading loses the light's variation (Mitchell, Francke, Eng, NPAR 2007, section 5.1), and on flat-faced low poly hard bands merge neighbouring faces into one tone. Pillar 2; Schell #66, ch. 15. Not taken: no ramp; hard bands; both kinds. The user, 2026-12-09, chat 1 ("B"). |
| TOR-T13-Q5 | **L4's lit disc under the beam is exactly the lifting reach, inside the ring.** Why: players read any effect as meaning, so a wider glow would be read as the reach. Pillar 2; Sellers ch. 8, "Providing Feedback"; Schell #62 Transparency, ch. 15. Not taken: a wider, softer glow. The user, 2026-12-09, chat 1 ("A"). |
| TOR-T13-Q6 | **A light-based lift cue goes to TOR-T12's sheet 3 as one candidate**: things the beam can lift now get a little more light or warmth than the rest; decided on sheet 3, not here. Why: Nintendo found things drawn in the background's style could not be picked out (Iwata Asks, Skyward Sword, part 6, page 4), and a change on the thing itself reads faster than an icon. Pillar 2; Sellers ch. 4, "Player Behaviors and Cognitive Load". Not taken: leave sheet 3's candidates as they were. The user, 2026-12-09, chat 1. |

## Handoff

Done: Done when 1 to 3 met on 2026-12-09 in chat 1. Nothing open in this ticket. What it hands on:

- **TOR-T12's sheet 2** draws L1 to L4 (TOR-T13-Q3 to Q5) from `docs/research/lighting.md`, section 4; the list is
  in TOR-T12's Done when 6. The light values there are computed starting points, tuned by eye on the sheet.
- **TOR-T12's sheet 3** gets one light-based lift cue candidate (TOR-T13-Q6; its Done when 7).
- **TOR-T12's phone round** measures the picked set-up; no shadow, spot light or toon cost on an iPhone was found
  (the research's known gaps 1 to 3: the costs, the trees' vertex colours, the window swatches).
- **Backlog**: sound as an atmosphere channel; a time of day per level (after sheet 2's pick).

**Next:** TOR-T12's chat 3 (the ground cover and backdrop, then sheet 2), in its own chat. **Model:** Opus, high effort.
`Read docs/tickets/TOR-T12-farm-synty.md and do it.`

## Run log

### Chat 1 (2026-12-09)

- Opened on Fable 5.2; the first message stopped on the model mismatch with the header, and the user switched the
  chat to Opus 5.5 before any work (the rest of the chat ran on Opus).
- Ticket facts checked against the code (all hold; the unlit ground's file corrected), again after TOR-T12's chat 1
  landed on main (`53c8b42`), and after its chat 2 (`6b79d64`); this branch rebased onto each, and the user asked
  for the merge into main at the close.
- First pass: two `reader` agents, the 2007 game's lighting (155,124 tokens) and stylised low-poly lighting and
  phone costs in three.js (104,486 tokens); this chat read three r187's source (toon, hemisphere, light map, fog,
  spot cookie, shadow material) and the TOR-T01 patch's vertex data, and computed face brightness from three's
  formulas. Set-ups L1 to L4 written; a first question round put.
- The user compared the first pass with a general web summary and asked for more research (TOR-T13-Q2). Second
  pass: two `reader` agents, light designed for readability (TF2's paper, Valve's 2006 notes, Riot, Nintendo,
  Mirror's Edge; 117,975 tokens) and why the 2007 game aged well beyond its light (98,754 tokens). Claims marked
  [V] re-read in the readers' saved copies.
- Question round on the set-ups: TOR-T13-Q3 to Q6. TOR-T12's file got the list; two backlog lines.
- Close: no fresh read of a diff (only research, ticket, backlog and index files; the ticket's Done when 3).
  Usage table: this chat $11.97, peak context 252k, 34 wall minutes (22 model, 0 tools, 12 user). Durations line
  rewritten (median 34, longest 152 over 31 chats). Checks: no long dash in the changed files (the search finds one
  in a scratch file); `git diff --check` clean.
