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
  the chat's start. Checked 2026-12-09 (chat 1): all hold; the unlit ground is drawn in `src/view/scene.ts` lines
  65, 69 and `src/view/ground.ts` line 91 (`MeshBasicMaterial`), and `look.ts` line 42 only says so.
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

## Handoff

Starts from this file. It may run beside TOR-T12's chat 1, in its own worktree.

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T13-lighting-research.md and do it.`

## Run log
