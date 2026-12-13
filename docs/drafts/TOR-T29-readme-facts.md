# TOR-T29 chat 3: facts for the README and the page's text

A working file, not a text for readers. Gathered on 2026-12-13 by two `reader` helpers and by chat 3 itself.
**[V]** chat 3 read or ran it itself; **[L]** a reader's finding with its source, a lead until the writing chat
opens the line it names; **[I]** inference; NOT FOUND. Delete this file when the README is done.

## Checked by chat 3 itself [V]

- The name on screen: "Catvaders from Mars!" (`index.html:7`, TOR-T18-Q1). The store page's first line says the game
  is lift and grow, not a shooter (TOR-T18-Q1).
- The repo: `https://github.com/iantutunaru/Project-Tornado-3D`. The itch.io draft: `iantutunaru.itch.io/t28-test`.
- itch.io loaded at 18:45 on 2026-12-13 (Sushi Parade's page, the built-in browser).
- The zip on the draft, `dist-zip/project-tornado-3d-0f6c0b7.zip`, holds the same 73 files, byte for byte, as
  `npm run build` of HEAD (2ccb9c0); `src/` differs from 0f6c0b7 in one comment. Pass: 73 same with `.vite/` left
  out as `itch_zip.py` does; fail: with the manifest counted, exit 1. No new zip is needed.
- The first chat: 2026-12-07, a Monday; the first commit 2026-12-07 12:13. 2026-12-13 is a Sunday: 7 days in a row.
- `usage.py table` at 18:50 on 2026-12-13: 201 chats, $1,479.96, wall 142.4 h (model 83.3, tools 20.3, user 38.8),
  5.9 h of breaks left out, 33 tickets, $44.29 a ticket. Run it again with `--write` at the close.
- Synty's licence (syntystore.com/pages/one-time-purchase-licence, "As at 9 July 2026"), under restricted uses:
  "Use in promotional, marketing, social media, blog posts, articles, images, videos or other materials related to
  any Generative AI Programs or Products." Allowed: to put the Asset "into promotional materials (graphics, videos or
  print media) for those Products". Also: "You must not represent to anyone that you own or have created the Assets.
  You must not claim to be affiliated or in collaboration with Us." and "you must not use our name, logo or other
  media in connection with any product, service or production."
- The race batch on the released table (the product note's numbers): `node tools/race_batch.ts --rates
  docs/tickets/TOR-T05-bite-rates.json --starts 2,5,8,11,14,17`, 1.5 s, the same first places as TOR-T30's run log.
- No event of its own marks "quit after a lost race": it is read from `race_end` (place) and `session_end`
  (`src/race/race.ts:222`, `src/analytics/session.ts:25`).
- The web rulebook's entries shown for the page's text (`RB show`): content-013, 019, 021, 033, 035, 046, 047, 064,
  066, 070, 071, 073, 078, 079, 091, 092, 113, 114, 171, 216, 221, 251, 253; navigation-020, 088, 090, 093, 096;
  images-067, 068, 129; accessibility-057; speed-031; trust-027, 033; persuasion-079; type-130. The next chat shows
  them again before it cites any.

## The game as released [L]

- 20 levels, all farm (`src/sim/levels.ts:86-345`): collect on 1, 2, 4, 5, 9, 13; landmark on 6, 10, 15, 20; a mix
  on the other 10. 14 kinds in 5 size classes (`src/sim/kinds.ts:16-31`): farmer, crop, bucket; fence, crate,
  scarecrow; tractor, cart, shed; house, greenhouse; barn, silo, windmill.
- A level is won when its goal is met and lost when the clock runs out; Retry is one tap (`rules.md:78-79`). Stars
  1 to 3 (`rules.md:80-85`). A win pays 50 credits, 20 more a level, 2 a second left (`rules.md:179-180`).
- 3 upgrades of 5 levels: Start size, Speed, Extra time (`src/ui/upgrades.ts:10-12`); prices 120 to 490
  (`src/meta/economy.ts:33`). Album: 16 cards (`rules.md:199-200`). Looks: 4 saucers, 3 hats, by stars
  (`src/meta/looks.ts:17-29`).
- Mock shop: 200, 600, 1,500 credits for $0.99, $1.99, $3.99, "No payment taken" (`rules.md:197-198`). Mock ad:
  double credits after a win, or "+15 s" once a try after a fail, 5 s (`rules.md:193-196`).
- The race: `rules.md` section 7 (read by chat 3 [V]). Its name on screen: "Saucer Race" (`src/race/screens.ts:18`).
- Analytics: a local log capped at 2,000 events (`src/analytics/log.ts:27`); product events by name: level_start,
  level_complete, level_fail, level_quit, session_start, session_end, ad_shown, ad_finished, ad_closed,
  upgrades_open, upgrade_buy, shop_open, shop_pack, levels_open, looks_open, look_wear, look_unlock, race_start,
  race_turn, race_end, race_prize, playable, first_tap. The exact count is not settled: count before writing one.

## Measured [L] (all in `docs/tickets/closed/TOR-T28-polish-release-check.md` unless named)

- Download: first load 10.676 MB raw, 6.491 MB gzip, 5.806 MB brotli (`:95-97`); 8.106 MB on the wire before
  playable, 9.702 MB in all (`:105`). 14.982 MB before TOR-T35 (`TOR-T35-download-size.md:86`).
- iPhone 13, cold first visit on Wi-Fi: playable in 1.37 s in Safari, 1.15 s in Chrome (`:145-146`).
- Stand-in for a slow phone (headless Chrome, CPU 4 times slower): 2.62 s with no network slowing, 42.27 s on
  target 4G, 48.01 s on slow 4G, one run each (`:102-105`; TOR-T28-Q3: README numbers, no bar).
- Frame rate on the iPhone 13: levels 18 and 20 average 58.8 to 59.2 in both browsers; the first second after a
  load runs 7 to 21 and counts as load (TOR-T28-Q6, `:67`, `:146-147`). With the biggest saucer standing still,
  three spots on levels 18 and 20 average 57.2 to 57.6, no second under 54, accepted (TOR-T32-Q21,
  `TOR-T32-frame-rate.md:110,126-127`).
- In itch.io's frame on the iPhone and the PC: silent and paused when hidden, one tap back (`:148-149`).
- Tests: 476 of 476 (`HANDOFF.md:19`). The headless play-through: 200 of 200 checks on 0f6c0b7 (`:189`).
- Counts: 35 tickets (32 done, 2 dropped, TOR-T29 open); 54 round checklists in `docs/sessions/`; 67 project
  decisions and 575 ticket decisions; 679 commits at 2ccb9c0.
- Levels scale by rows: a row's fields in `src/sim/levels.ts:39-69`; `src/sim/place.ts` and `farmMap.ts` build the
  layout from the row and its seed; `tools/bite_batch.ts`, `bands.ts` and `row_search.ts` check and search rows.
  All 20 levels at 200 seeds: 48 parts at once in 115 s (`TOR-T30-stars-refit.md:98`). Levels 11 to 20 took 6
  chats on one day (`TOR-T22-farm-levels-11-20.md:3`).
- NOT FOUND as tested: an Android phone, Safari's 7 day storage rule, a mid-range phone. Haptics: none on iOS but a
  tick on button taps by a switch (TOR-T26-Q21); the tick in Chrome on the phone was not tested (TOR-T26-Q28).
- Left out: the town (TOR-Q49), the AI 3D chain (TOR-Q44, TOR-Q62: never run; TOR-T31's run log is empty),
  player 2 (TOR-Q62), the second host (no ticket yet), an events server, hazards, rivals inside a level (backlog).

## How AI was used [L]

- The cat (`docs/tickets/closed/TOR-T03-hero-check.md`, `art/hero/README.md`): from the user's sketch
  (`art/hero/references/sketch-2026-12-10.png`); FLUX.2 Klein 4B with the Qwen3 4B encoder in ComfyUI, with the
  style model torui_1250 from round 2 on. Chat 1: 55 pictures in 6 rounds, 23 kept, 4 to 16 s each (`:169-173`);
  chat 2: 38 pictures, 9 kept, about 9 s each (`:184-187`). Cut-outs by the project's own `art/hero/cut.py` (flood
  fill and un-mixing), not BiRefNet. `layers.py` cuts the idle into nine parts; `pilot.py` builds six poses in
  about 100 s; eyelids, the blink and the ears are drawn in code. Failures: long human necks, broken arms, a face
  lost in 9 of 9 tries when posing from the cheer, eyes changing between drawn frames (so the puppet was picked,
  TOR-T03-Q9), the cheer's arms rebuilt in code (`:171-202`). 10 chats; the cat is 136 KB of the build (`:211`).
- The UI kit (`TOR-T24-ui-kit-hud.md`, `art/training/README.md`): the style model trained on 42 CC0 pieces by pzUH
  from opengameart.org ("Free Game GUI", 28; "Casual Game Button Pack", 14), 2,000 steps in 124.9 min, step 1250
  picked (`:135-137`, TOR-T24-Q12). It drew panels, button frames and icons; every word is text in code. All 27
  first cut-outs were redone by two-background matting (`:153-156`). The trainer's name is not in the repo.
- TOR-T33: 19 pieces at 2 seeds, about 14 s each (`TOR-T33-logo-icon-race-art.md:141-144`); the logo's letters are
  Fredoka set in code; the rival crews are the cat recoloured. The mock ad's 4 backdrops and the hats: the image tool.
- Sound (`art/audio/game/CREDITS.md`): the music is two tunes written as notes and played by instruments made in
  code; ACE-Step 1.5 takes were tried and not taken (TOR-T26-Q24). Effects: 10 made in code; 8 from Kenney's Impact
  and Interface Sounds (CC0); 5 farmer voices from Soundtrack Loops (royalty-free, its EULA).
- The farmers' motion: 5 Mixamo clips carried onto Synty's skeletons by `tools/clip_carry.py` in Blender 4.5
  (`tools/clip_carry.json:21-22`); Mixamo's FAQ: royalty free, games named (`TOR-T14-people-motion.md:66-70`).
- The world: Synty POLYGON Farm (v6) and, for the green cover and the ground's textures, POLYGON Nature Biomes
  Meadow Forest (v3) (`tools/synty_models.json:6,22,122,126`; `package.json:15`). So a credit that names POLYGON Farm
  alone leaves a pack out. Converted by script in headless Blender, graded by `tools/atlas_grade.py`, no generative tool.
- Licences: three 0.187.0 MIT; Fredoka SIL OFL 1.1 (`src/ui/fonts/Fredoka-OFL.txt`). Babylon.js is in
  `package.json` for a spike only. NOT FOUND in the repo: the licence of FLUX.2 Klein 4B and of Qwen3 4B (Sushi
  Parade's README says Apache 2.0 for both, from its `docs/research/model-licences.md`: read them again). There is no
  LICENSE file. Claude models in `metrics.md`: Opus 5.5, Fable 5.2, Haiku 5.5, Sonnet 5.5 (two tiny chats).
