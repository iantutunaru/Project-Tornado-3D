# TOR-T15 The light with a shadow under the saucer only

**Model:** Opus, high effort. **Size:** 1 chat (TOR-T12-Q92); 2 (chat 1, TOR-T15-Q2); ran 2.
**Depends on:** TOR-T12 (done: the Farm's models, the light L2r, round 5's frame bar). **Settles:** the Farm's light:
plain daylight (L1) with a soft or faint shadow under the saucer and none under the things, or today's L2r.
**Touches:** `src/view/light.ts`, the blob shadows in `src/view/scene.ts`, `art/sheets/`, `docs/sessions/`, this file,
its row in `docs/tickets/README.md`; as run, also `src/view/light.test.ts`, `src/main.ts`'s light comment, `AGENTS.md`'s
Builds line and a line in `docs/design/backlog.md`.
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
6. **The saucer's shadow texture** (TOR-T15-Q2, pulled in from round 1's R2): a sheet at phone size of 3 or 4
   textures for the saucer's blob beside today's; the user picks; the pick built as the default, with a test that
   passes on it and fails on today's texture; no phone round (the same one quad).

## User steps

- Pick on the sheet (on the PC).
- A short phone round.

## Decisions

| Id | Decision |
|---|---|
| TOR-T15-Q1 | **The light is L1s: plain daylight (L1) with the soft blob under the saucer alone, no baked shade** (2026-12-10, chat 1, the user: "Q1 - B", on `art/sheets/TOR-T15-light.png` and `-light-close.png`), in place of TOR-T12-Q24's L2r. Seen: the faint blob (C) differs from the soft one only under the saucer (0.06% of the pixels, `shot_diff.mjs`, level 10 step 1) and nearly vanishes inside the beam at phone size; the baked shade (D, E) changes 8.4% of the pixels at level 10 step 1, mostly darker eaves and corners on the buildings; L2r against B 13.5%. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (one shadow, the saucer's, marks it where a shadow under every thing carried nothing); Sellers ch. 8, "Providing Feedback" (cut parts when overloaded). Not taken: A, today's L2r; C, the faint blob; D and E, with the shade. |
| TOR-T15-Q2 | **The saucer's shadow texture is improved in this ticket, a chat 2: Size 1 to 2** (2026-12-10, chat 1, the user: "Q1 - A", after round 1's R2: "definitely can improve the shadow texture under the saucer"): a sheet at phone size of 3 or 4 textures beside today's soft round falloff, the pick built as the default; then the fresh read and the close. Chat 1 held its two rounds (the sheet pick, the phone round). Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (the saucer's shadow is now the only one, so it carries one fact alone); Sellers ch. 8, "Providing Feedback". Not taken: a backlog line (B). |
| TOR-T15-Q3 | **The frame bar on level 10 in Safari with L1s counts as met** (2026-12-10, chat 1, the user: "Q2 - count as met"): 4 of 5 levels after the first, averages 59.1 to 59.9; the fifth missed by one 236 ms frame at the first touch, where the sound starts (level 3 the same, 149 ms), not by the light; that frame is a backlog line offered to TOR-T26 (`docs/design/backlog.md`). No lens bites: a measurement question. Not taken: R1 again (B). |
| TOR-T15-Q4 | **The saucer's shadow is the crisp-edged disc** (2026-12-10, chat 2, the user: "Q1 - B", on `art/sheets/TOR-T15-shadow.png` and `-shadow-close.png`): full strength out to 0.8 of its radius, then a short soft edge, at today's strength (0.38) and size (`beam * 0.55`), under L1s's saucer alone; L2r, L3 and L4 keep the soft falloff. Seen: the soft falloff (A) nearly vanishes inside the beam at every step; B reads at levels 3 and 10, steps 1 and 5, centred where the beam lifts. Pillar 2; Schell #66 Channels and Dimensions, ch. 15 (the ring shape already carries the goal and the meter, so D would blur them); Sellers ch. 8, "Providing Feedback" (an effect gets read as meaning: E's shift off the beam's middle). Not taken: A, today's soft; C, the dark core; D, the dark rim; E, the disc cast from the sun. |

## Handoff

Done; closed in chat 2 (2026-12-10). Nothing is left open: the game draws L1s (TOR-T15-Q1) with the crisp-edged disc
under the saucer (TOR-T15-Q4); the frame bar on level 10 counts as met (TOR-T15-Q3); the first touch's long frame is a
backlog line offered to TOR-T26 (`docs/design/backlog.md`). Next on the screen lane: TOR-T24, beside TOR-T19 (the
tickets README, step 3).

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
  Round 1 (`docs/sessions/TOR-T15-r1.md`): two `round-checker` runs (136k and 39k tokens), 1 and 8 found, all fixed
  (the message to the user now carries the checklist in full). Results: the frame bar on level 10 with L1s on 4 of 5
  levels after the first; the fifth missed by a 236 ms frame at the first touch, where the sound starts (`audio`
  events against the frames file's touches; level 3 the same, 149 ms); 58 of 9,606 frames over 20 ms; the saucer's
  shadow reads and nothing floats; the user asked for a better shadow texture. TOR-T15-Q2 (fix now, Size 2), Q3 (the
  bar met). A backlog line for the first-touch frame, offered to TOR-T26. Servers `tor-dev`, `tor-preview` and
  `tor-preview-https` started and stopped by this chat.
  Chat 1's numbers (usage.py, at the close): 46 work minutes, peak context 251k, $9.01; helpers the two
  `round-checker` runs above.
- **2026-12-10, chat 2** (Opus 5.5, high, as the header; under the coordinator beside TOR-T18, closed on its branch).
  Skills run: `browser-game-kit`, `design-lenses`, grilling. Built (`e1cbc5c`): the blob's picture is the look's
  (`BLOB_TEX` and `blobTexture()` in `light.ts`, `blobs.tex`), `&blob=soft|crisp|core|ring|cast` in the looks with the
  saucer's blob alone; L2, L2r, L3 and L4 keep the soft picture byte for byte. Tests: two new, failed on scratch copies
  (`&blob` reaching L2r; the soft picture at 128 texels: 1 of 10 each) and pass on the file. Sheet: `shot.mjs` on the
  build, 20 shots at 390x844@3 (levels 3 and 10, steps 1 and 5, A to E: soft, crisp, core, ring, cast) into
  `art/sheets/TOR-T15-shadow.png`; close-ups (a scratch crop script, step 1 at (430,1000)-(790,1330), step 5 at
  (405,1080)-(765,1410)) with a row of the bare pictures, made from `light.ts` itself, into `-shadow-close.png`;
  `shot_diff.mjs` against the soft picture: 0.07 to 0.41% of the pixels, all round the saucer. The pick TOR-T15-Q4, B
  (`25fcd92`, the default; its test failed on a copy with L1s at soft, 1 of 11); the default's shot at level 10 step 1
  against `&blob=crisp` 83 px (the saucer's spin), against `&blob=soft` 2,759. No phone round (Done when 6).
  Read of the diff (`git diff e57322b..HEAD`, the round's json and jsonl files left out as data): `checker`, 68,821
  tokens, 6 findings, 5 true, 5 fixed (`c750d7e`: looks and pictures by own name only, since `in` let
  `?blob=constructor` through to a crash at the level's build, with asserts that failed before the fix; L1s's strength
  read from `BLOB_TEX.crisp`; the blobs comment; AGENTS.md's `&blob=` note; the Touches line, as run), 0 passed on,
  1 dropped (TOR-T15-Q1 still says "the soft blob": the decisions are a record read in order, and Q4 logs the change).
  `npm test` 184 of 184, tsc clean; on the build of `c750d7e` `ready_check` clean (the default, and
  `?look=toString&blob=constructor`) and the play check 44 of 44. No change under `src/sim/`, `src/bot/`, `src/race/`,
  `src/meta/`. Numbers (usage.py, at the close): 17 work minutes, peak context 224k, $5.65 so far. Server `tor-preview`
  started and stopped by this chat.
