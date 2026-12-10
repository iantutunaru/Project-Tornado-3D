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

- **2026-12-10, chat 1** (Opus 5.5, high, as the header; run under the coordinator's second pair, beside TOR-T18).
  Skills run: `browser-game-kit`, `design-lenses`, grilling, `guided-session`. Start facts checked against the code:
  all held (`L1` `ao: false`, `blobs: null`, `ramp: false`; `L2` AO and blobs 0.38/1; `L2r` with the ramp; the default
  `L2r`; one blob `InstancedMesh`, slot i a thing's and the last the saucer's at `beam * 0.55`, none in L3). Built
  (`c6a5325`): `blobs.things` (false: the saucer's blob alone, `blobSlots()` gives 1 slot), `L1s` (L1 with the soft
  blob, 0.38) and `L1f` (0.2), `&ao=1|0` over any look. Tests: two new in `light.test.ts`, failed on a scratch copy
  with `&ao` ignored, `blobSlots` at n+1 and L1f's opacity at L1s's (2 of 8), pass on the file. Sheet: `shot.mjs` on
  the build, 20 shots at 390x844@3 (levels 3 and 10 at steps 1 and 5, staged at 0,0 by `&stage=`, A to E:
  L2r, L1s, L1f, L1s and L1f with `&ao=1`), `contact_sheet.py` into `art/sheets/TOR-T15-light.png`, close-ups
  (a scratch crop script) into `-light-close.png`; `shot_diff.mjs` at level 10 step 1: L1s against L1f 0.06%, against
  L1s with the shade 8.42% (level 3 0.71%, level 10 step 5 3.89%), L2r against L1s 13.48%. The pick TOR-T15-Q1, B
  (`77bf895`, the default; the default test failed on a copy with L2r, 1 of 8). `npm test` 181 of 181, tsc clean;
  `ready_check` clean and the play check 44 of 44 on the build of `77bf895`. No change under `src/sim/`, `src/bot/`,
  `src/race/`, `src/meta/`. Round 1's checklist `docs/sessions/TOR-T15-r1.md`.
