# TOR-T15 The light with a shadow under the saucer only

**Model:** Opus, high effort. **Size:** 1 chat (TOR-T12-Q92).
**Depends on:** TOR-T12 (done: the Farm's models, the light L2r, round 5's frame bar). **Settles:** the Farm's light:
plain daylight (L1) with a soft or faint shadow under the saucer and none under the things, or today's L2r.
**Touches:** `src/view/light.ts`, the blob shadows in `src/view/scene.ts`, `art/sheets/`, `docs/sessions/`, this file,
its row in `docs/tickets/README.md`.
**Skills:** `browser-game-kit`, `design-lenses`, `mattpocock-skills:grilling` for a question round.

## Goal

Round 5 of TOR-T12 showed the user L1 (flat light, no soft shadows) beside today's L2r, and the user preferred L1: the
same soft shadow under every thing makes the map harder to read, since a fence and a tractor get the same shadow. The
user asked for only the saucer to keep a soft or a light shadow (TOR-T12-Q92). Build those options, show them on a
sheet beside today's light, build the pick, and check it on the phone.

## Facts checked when this ticket was written (2026-12-10, TOR-T12 chat 27)

- **The looks** (`src/view/light.ts`): `L1` has `ao: false`, `blobs: null`, `ramp: false`; `L2` has `ao: true` and
  `blobs: { opacity: 0.38, stretch: 1 }`; `L2r` is L2 with `ramp: true` (TOR-T13's soft warped ramp); `DEFAULT_LOOK`
  is `'L2r'` (TOR-T12-Q24, Q90, Q93). `?look=L1|L2|L2r|L3|L4` switches the light.
- **The blob shadows** (`src/view/scene.ts`): one `InstancedMesh`, one slot a thing and the last slot the saucer's
  ("slot i for object i, the last slot the saucer's"); the saucer's blob is sized from the beam's radius
  (`beam * 0.55`) and none falls in L3, where the saucer's real shadow does. With `look.blobs` null no blob is built,
  the saucer's included.
- **On the phone** (TOR-T12 round 5, `docs/sessions/TOR-T12-r5.md`): L1 on level 10 met the frame bar on 5 of 5 levels
  after the first at 59.9, with 0.2% of frames over 20 ms; L2r on level 10 59.4 to 59.7, 0.6%.
- **What L1 changes besides the blobs:** no baked ambient occlusion (`ao`), no ramp, a brighter hemisphere and sun;
  TOR-T12's light sheet: 13.6% of the pixels differ by more than 8 at level 10 step 1 (TOR-T12-Q90).

## Done when

1. **Start facts:** the facts above checked again against the code.
2. **The options in the game**, behind a switch: L1 with the saucer's soft blob; L1 with a fainter saucer blob; today's
   L2r. Whether the ambient occlusion stays with L1 is put to the user in the question round, on the sheet if it
   changes the look.
3. **The sheet** at phone size: levels 3 and 10 at steps 1 and 5 (step 5 is where floating things would show most);
   the user picks; the pick logged and built as the default; `npm test`, `tsc` and the play check pass; no change
   under `src/sim/`, `src/bot/`, `src/race/`, `src/meta/`.
4. **The phone check:** the frame bar on level 10 in Safari with the pick (a `guided-session` checklist, checked by
   `round-checker` first), as TOR-T12's round 5 measured it.
5. **Close** by the ticket rules, with the fresh read of the diff.

## User steps

- Pick on the sheet (on the PC).
- A short phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T15-Q1 | **The light is L1s: plain daylight (L1) with the soft blob under the saucer alone, no baked shade** (2026-12-10, chat 1, the user: "Q1 - B", on `art/sheets/TOR-T15-light.png` and `-light-close.png`), in place of TOR-T12-Q24's L2r. Seen: the faint blob (C) differs from the soft one only under the saucer (0.06% of the pixels, `shot_diff.mjs`, level 10 step 1) and nearly vanishes inside the beam at phone size; the baked shade (D, E) changes 8.4% of the pixels at level 10 step 1, mostly darker eaves and corners on the buildings; L2r against B 13.5%. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (one shadow, the saucer's, marks it where a shadow under every thing carried nothing); Sellers ch. 8, "Providing Feedback" (cut parts when overloaded). Not taken: A, today's L2r; C, the faint blob; D and E, with the shade. |

## Handoff

Not started. The phone still holds TOR-T12's local authority until the user removes it (TOR-T12-Q76); while it is on,
the https preview on 4443 works for the phone round (`docs/sessions/TOR-T12-r5.md`, Where to start). Once removed, a
phone round needs the authority installed again (`docs/sessions/TOR-T12-r4.md`, R1).

**Model:** Opus, high effort.
`Read docs/tickets/TOR-T15-saucer-shadow-light.md and do it.`

## Run log
