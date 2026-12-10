# TOR-T24 The UI kit and the HUD: two pick rounds

**Model:** Opus, high effort. **Size:** 2 chats (one a pick round: the brief's rounds 2 and 3); 4 (TOR-T24-Q6).
**Depends on:** TOR-T18 (the name and the word list). **Settles:** the look of every button, card, chip and icon,
and the level's HUD (goal, clock, size meter, edge arrow), picked on sheets at phone size and built.
**Touches:** `src/ui/`, `src/race/race.css` (so the race's picked screens keep to the kit), `index.html` (the
page's title), `art/references/README.md` (the Hole.io screens' rows, TOR-T24-Q7), `art/sheets/`, `art/generated/`, `art/training/` (the style model's licence list, TOR-T24-Q6), this file, its row in `docs/tickets/README.md`.
**Skills:** `image-pipeline`, `browser-game-kit`, `design-lenses`, `web-text`, `mattpocock-skills:grilling`.

## Goal

The user's "finish UI" (the planning chat, 2026-12-10). Before the first sheet the user's references are asked
for and what must survive from them is named here (the code profile; TOR-Q10's five screenshots are listed in
`art/references/README.md`). Round 1: the kit's style on a sheet of two to four options with every screen at
phone size. Round 2: the HUD and the icons in the picked style. Then the picks are built.

Offered to the rounds from the backlog: the goal as a client's order slip, the edge arrow's look, the wordless
start cue on level 1, the fail card's line by progress.

## Facts checked when this ticket was written (2026-12-10)

- The HUD and the cards are `src/ui/hud.ts` (164 lines) and `src/ui/style.css` (48 lines): plain placeholders.
  The title and home still read "Tiny Tornado" (`src/ui/hud.ts:55`, `:58`).
- The race's screens were picked in TOR-T05 (TOR-T05-Q15 to Q18; `art/sheets/TOR-T05-race-screens.html`): the kit
  must hold with them, and the button's yellow stays the screen's one call to action.
- The image tool needs the GPU; the sheet's background is `#d2d6db` and its output folder `art/generated`
  (`AGENTS.md`, Image tool). No Synty art goes into it (`AGENTS.md`, Safety).
- The win card shows "Level N done!" and the seconds to spare; the fail card "Time's up" and one fixed line
  (`src/ui/hud.ts:100` to `:115`).

## Done when

1. The user's references are named here with what must survive from them.
2. Two sheets are picked: the kit, then the HUD and icons.
3. The picks are built: the HUD, the cards, the title and home in the kit, the name from TOR-T18 on screen.
4. Every tap target's size is measured on the page at the iPhone 13's screen size and meets the bar the question
   round sets, and the play check passes.
5. The read of the diff is done.

## User steps

The references; two sheet picks; a look at the built screens on the phone.

## Decisions

| Id | Decision |
|---|---|
| TOR-T24-Q1 | 2026-12-10. **The kit's art is AI-made** (the user's "B"): panels, button frames and icons come from the image tool, cut out and used as images; every word stays text drawn in code on top (the model cannot letter, `image-pipeline` pitfalls). Pillar 2; Sellers ch. 4, "Player Behaviors and Cognitive Load" (an icon reads faster than text). Not taken: A, all in code (CSS and SVG); C, a code kit with AI-made pictures only for the goal's kinds, the coin and the prize. Cost named to the user: game 1's UI art ran 14 chats against 2 to 3; the real count is reported after sheet 1. |
| TOR-T24-Q2 | 2026-12-10. **Sheet 1 shows every screen at 390 x 664 over real screenshots of the Farm** (the user's "A"): title over level 1, home with the race's card, the HUD in play, the win card with the climb, the fail card, the race's results, the pause, and one sample card of TOR-T25 (an upgrade row with a price button). The race keeps its picked layouts (TOR-T05-Q15 to Q22) and takes the kit's colours and type; the yellow stays the one call to action, cyan the player's; the kit spends neither the goal's colour nor the size classes' colours. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: B, a plain green backdrop. |
| TOR-T24-Q3 | 2026-12-10. **The tap target bar** (the user's "A"): every tap target at least 44 x 44 CSS px; each screen's main button (Play, Next level, Retry) at least 56 px tall and 200 px wide; measured on the page at 390 x 664 (Done when 4). Pillar 3; phone-021 (practice), forms-100 (practice); Schell #62 Transparency, ch. 15. Not taken: 48 x 48; WCAG AA's 24 x 24. |
| TOR-T24-Q4 | 2026-12-10. **The HUD's top bar stays one row, at most 50 px** (the user's "A"), so two goal chips sit side by side at 390 px and sight's `HUD_TOP` (50 / 616, `src/sim/sight.ts`) stays true; **the size meter stays the ring on the ground**, no HUD bar; the ring's colours may be restyled in chat 2, after the rebase, if sheet 2 shows a clash with the kit. Pillars 1 and 2; Rogers lvl 10, "State on the model"; Rogers lvl 8, HUD placement; Sellers ch. 4, the fast drives out the slow. Not taken: B, a bar that grows and a HUD size bar, sight fixed later. |
| TOR-T24-Q5 | 2026-12-10. **The backlog's offers** (the user: "agreed"): the fail card's line by progress is built here (the three lines of TOR-T18-Q5); the goal as the client's order slip and the edge arrow's look are options on sheet 2; the wordless start cue on level 1 stays in the backlog until a playtest shows first-timers stalling. Pillar 3; Schell #63 Feedback, ch. 15; Fullerton ch. 11, "Insurmountable Obstacles". |
| TOR-T24-Q6 | 2026-12-10. **A style model of the game's own, trained on CC0 space and alien pictures, paints the kit** (the user: "train a model on cc0 alien/space images and then generate UI?"; then "A" and "C"). Inside this ticket (Q7b A): this chat finds the pictures, the user picks the set, the training runs in the background (about 2 hours of GPU, AI-Art-Pipeline's AI-T02: 116.5 min for 2,000 steps on 38 pictures), and sheet 1 carries its options. The set (Q7c C, read back as "C"): candidates of both kinds, sci-fi UI pieces and space or alien art, CC0 only, nothing marked no-AI or made with AI (AI-Art-Pipeline's rules, AI-T01-Q7), on a contact sheet; the user picks one consistent group. Downloads only on the user's OK of a named list. The pictures and the model stay out of git; the set's licence list is committed. Size raised from 2 to 4 chats [I]. TOR-T26 waits longer for the GPU. Pillar 2; Schell #66, ch. 15 (one style across every piece). Not taken: B, a ticket of its own (TOR-T31); C, no training (the base model and AI-Art-Pipeline's `aiapaint`, step 750, a hand-painted medieval props style); Q7's first offer, `aiapaint` in one or two options. |
| TOR-T24-Q7 | 2026-12-10. **The UI's references are the user's 12 Hole.io screenshots, ref-13 to ref-24** (the user: ref-3 to ref-5 "are not mobile games, our screenshot from hole.io is a better reference"; then the list of what must survive, "Agreed"). What must survive: (1) chunky glossy shapes with depth, a light top highlight and a darker bottom lip, a thick cream rim round the big buttons; (2) heavy rounded type, white with a dark outline and drop shadow, big headings yellow with an orange outline; (3) the HUD one compact row at the top with the centre clear: a round clock dial whose ring empties, a pill bar with the count inside, a round settings button; the size readout small by the player's thing; (4) icons as small rendered-looking objects, money in a pill with a "+"; (5) the goal line as a translucent dark banner, its key words in colour; (6) the win card without a panel: a big heading over the dimmed world, the reward as an object with its number, a bar to the next unlock, one big button low where the thumb reaches; (7) edge arrows as small coloured triangles at the screen's edge. Not carried over: Hole.io's colour roles (its main button is green; ours stays yellow as the one call to action, cyan the player's, TOR-T05-Q15), its splash art, logo, city and monster themes. Replaces round 1's offer of ref-3 to ref-5 (The Sims 4, Mario Party Jamboree). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Rogers lvl 8, "Icons" and HUD placement. |
| TOR-T24-Q8 | 2026-12-10. **The contact sheet's downloads: all 28 preview pictures** of rows 1 to 4, 6 to 20 (the user's "A"), 11.06 MB, from kenney.nl, opengameart.org, img.itch.zone, quaternius.com and unluckystudio.com, into a scratch folder outside the repo; row 5 has no preview on its page. A process question: no lens bites. Not taken: B, without row 7's three 1.4 MB previews; C, only the glossy groups judged from the pages' words. |
| TOR-T24-Q9 | 2026-12-10. **Sheet 1's options are three paintings of one kit** (the user: "agreed"): A, glossy toy, the trained model prompted to the Hole.io look (TOR-T24-Q7); B, alien tech, the trained model with a metal rim, glass face and a dimmed cyan glow; C, the control, the base model on the same prompts without the style model. Every option shows the eight screens of TOR-T24-Q2 with the same pieces and words. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Rogers lvl 8, "Icons". Not taken: D, AI-Art-Pipeline's `aiapaint` (hand-painted medieval props). Replaces chat 1's open Q9 (K-A to K-D). |
| TOR-T24-Q10 | 2026-12-10. **The style model trains on pzUH's glossy casual GUI** (G1; the user: "agreed"): rows 4 (Free Game GUI) and 5 (Candy Button Pack, kept only where it matches) and the Casual Game Button Pack; one author, one look, chunky and glossy with a top highlight, dark outline and darker lip (TOR-T24-Q7 point 1), icon objects for point 4; space comes from the prompts. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: G2, G1 with sujit1717's buttons and bevouliin's UFO (three hands); G3, khurdbeen's Flat Casual UI (flatter); G4, Kenney (flat). The contact sheet showed pzUH's alien ships (row 17) in another look. |
| TOR-T24-Q11 | 2026-12-10. **G1's three packs are downloaded** (the user: "yes"): `Files_1.zip` 18.9 MB (row 4), `Files.zip` 8.7 MB (the Casual Game Button Pack), `FreeCandyButtons_0.zip` 6.9 MB (row 5), all opengameart.org, into `E:/AI/train/tor-t24-sources/`, outside the repo; each kept pack's licence goes into `art/training/README.md`. A process question: no lens bites. |
| TOR-T24-Q12 | 2026-12-10. **`torui` paints the kit at step 1250** (the user: "agreed"; from the sample sheet, `E:/AI/train/tor-t24/sheets/samples/torui.jpg`): steps 1000 to 1250 carry the whole look of TOR-T24-Q7 point 1 (a thick cream rim, a top highlight, a darker lip) and still follow the prompt; from 1500 the set takes over (the "banner panel" turns into a ribbon in all three columns, the coin gains a "$", the clock numerals). Step 1000 is the fallback if 1250 reads too heavy. Pillar 2; Schell #66 Channels and Dimensions, ch. 15. Not taken: 250 to 750 (thin or missing rims, flatter), 1500 to 2000. |
| TOR-T24-Q13 | 2026-12-10. **The kit's typeface is picked on sheet 1 between Fredoka and Lilita One** (the user: "agreed"): both downloaded with their `OFL.txt` from github.com/google/fonts (`Fredoka[wdth,wght].ttf` 159,184 bytes, `LilitaOne-Regular.ttf` 28,092 bytes), a switch on the page; the build cuts the picked one to Latin with `fonttools` (installed with pip when needed). Pillar 2; Sellers ch. 4, "Player Behaviors and Cognitive Load"; TOR-T24-Q7 point 2. Not taken: 'Arial Rounded MT Bold' (on Windows only with Office, so many desktop reviewers see a fallback), Nunito Black (277 KB, softer). |
| TOR-T24-Q14 | 2026-12-10. **The panels' base is dark navy `#16243a`, a little translucent** (the user: "agreed"): at least 24 from every size class's colour by `palette_check.py` (the closest `#7a4ab0`, 24.1 protan; the check's fail case, `#e0903a` against `#ff9a3c`, 2.4), far from the goal's white; white type with its dark outline reads on it. Judged on sheet 1 at the pick; a change there remakes one picture per option. Pillar 2; Schell #66, ch. 15 (no colour does two jobs). Not taken: deep teal (next to the player's cyan), cream (next to the goal's white). |
| TOR-T24-Q15 | 2026-12-10. **Sheet 1's three options all lean sci-fi** (the user: "our UI/HUD kit should lean into sci-fi not just arcarde", then "S1"): A, space toy, `torui`'s chunky gloss (TOR-T24-Q7 point 1) on sci-fi shapes (cut corners, panel seams, small rivets, a cyan light strip); B, alien tech, a polished metal rim, a glass face, a dim cyan glow, hex shapes and alien emblems without letters, at a lighter `torui` strength if full strength turns it to candy (said on the sheet); C, the base model on A's prompts without the style model. Replaces TOR-T24-Q9's A (glossy toy). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Rogers lvl 8, "Icons". Not taken: S2, the arcade A kept beside two sci-fi options without the control; S3, a hologram HUD of thin lines and flat panels (drops point 1, weak over a sunny farm). |

## Handoff

**After chat 4 (2026-12-10), for chat 5.** Done: the 27 kit pictures re-cut by two-background matting (the
hand-over's item 1; [`matte.py`](../../art/generated/tor_t24_kit/matte.py), the kit's
[README](../../art/generated/tor_t24_kit/README.md)), wired into [sheet 1's page](../../art/sheets/TOR-T24-sheet1.html);
[cuts-after.jpg](../../art/sheets/TOR-T24/cuts-after.jpg) against
[cuts-before.jpg](../../art/sheets/TOR-T24/cuts-before.jpg). Round 1's checklist is written and checked once:
[`docs/sessions/TOR-T24-r1.md`](../sessions/TOR-T24-r1.md). Chat 4 stopped at its quiet zone (264k) before handing
the round to the user, so the user has not seen the new cuts yet.

Left, in order:

1. **Before the round:** start the worktree's dev server on 5181 (`npx vite --host --port 5181 --strictPort`, a
   local launch entry taken out at the end), and run the `round-checker` once more on what the check's fixes
   touched (the faces' 80 % ring, the 50 to 90 % stretch, the feathered switch; R1 and R4's new text): the second
   check run of the round (guided-session, "The check").
2. **Sheet 1's pick**, round 1: send the checklist's rows in full with the page's link
   (http://localhost:5181/art/sheets/TOR-T24-sheet1.html, `?screen=N`, the Type links) and cuts-after.jpg
   (SendUserFile, proactive). The questions and recommendations, grilling format, each with pillar and lens:
   Q1 (R2) the option: **A**, its yellow the loudest on every screen (saturation A 0.99, B 0.64, C 0.94) and its
   cream rim and gloss carry TOR-T24-Q7 point 1, sci-fi through the shapes (Pillar 2; Schell #66 Channels and
   Dimensions, ch. 15; Rogers lvl 8, "Icons"); B is the most sci-fi but its yellow is paler and its frame busier; C
   is flatter and blotchier (coin, round button). Q2 (R3) the type: **Fredoka**, its open letters read better at
   the HUD's small sizes and it needs no renaming (Lilita One's OFL reserves its name) (Pillar 2; Sellers ch. 4,
   "Player Behaviors and Cognitive Load"). Q3 (R4) the panels: **the plan's `#16243a`, a little see-through, set in
   code at the build** (A's drawn `#242f47` is only 21.0 protan from the purple class, under Q14's 24) (Pillar 2;
   Schell #66, ch. 15). Log the answers as TOR-T24-Q16 on.
3. Open after the check, said in the checklist: C's dial has a 1 px dark ring on light grounds; A's sound icon keeps
   a small light grey shadow patch; the buttons sit about 2.5 CSS px inside their 9-slice box. Fix only if the user
   asks in R1 or R5 (a remake through ComfyUI, `make_matte_jobs.py` with the piece's name, about a minute).
4. Then sheet 2 (the HUD and the icons) and the build. **Size:** 6 chats now [I] (chat 5 the pick, chat 6 sheet 2,
   chat 7 the build is likelier: the size is raised again at the pick if so).

**Gotchas.** The edit ("the same picture, only the background changed to flat pure black/white", base model, seed
11) keeps square pieces in place but redraws a wide canvas smaller and shifted: pad to a square first. Glossy faces
come back relit a few levels (white faces darker on black), so raw alpha reads 0.8 to 0.95 on solid parts; the
script's stretch and ring handle it. `sprite_check.py edge` flags every soft edge, so it cannot judge glows: judge by
eye at 3x on navy, grey and green. The backdrops show Synty art: never feed them to the image tool. ComfyUI is
stopped; GPU free for TOR-T26.

**Start line.** **Model:** Opus, high effort. `Read docs/tickets/TOR-T24-ui-kit-hud.md and do it.`

## Run log

**Chat 1, 2026-12-10** (Opus 5.5, high effort; a coordinator's worktree, `claude/tor-t24-9ef8f5`, cut at 92997b9).

- **Set-up (TOR-Q36):** HEAD was `main`'s 92997b9; `.worktreeinclude` brought `art/synty-converted/` (all eight
  files named, plus `sheet1.glb` and `.json`) and `.cert/`, nothing copied; `npm ci` and `npm run build` passed.
- **Facts checked:** `src/ui/hud.ts` 164 lines, "Tiny Tornado" at 55 and 58, the cards' words at 100 to 115;
  `src/ui/style.css` 48 lines; nothing to correct. The size meter is the ring in `src/view/scene.ts` (TOR-T19's file).
- **Skills:** `design-lenses` (readability and round references), `mattpocock-skills:grilling`, `web-text` (the
  rulebook's phone-021, phone-022, forms-100 read for the tap bar), `image-pipeline` (`check --for generate`:
  ready; pitfalls read), `browser-game-kit`.
- **Rounds:** round 1, Q1 to Q6; round 2, Q7 to Q9 (Q7 answered with the user's own idea, a model trained on CC0
  space art; Q9 open); round 3, Q7b, Q7c and the Hole.io references; round 4, what must survive. Logged as
  TOR-T24-Q1 to Q7. The user's first answer to Q1 named ref-3 to ref-5 and AI-Art-Pipeline's model; both were
  replaced in later rounds.
- **The style model's facts:** AI-Art-Pipeline's `aiapaint` (step 750 at 1.0, AI-T02-Q14) learned from
  hand-painted medieval props, some under CC BY (that project's `data/licence-list.tsv`); training took 116.5 min
  for 2,000 steps on 38 pictures (AI-T02 run log). `E:/GameDev Assets/UI` is Synty POLYGON: never training data.
- **The hunt:** one reader agent (124,907 tokens, 29 tool calls, 10.5 min): 19 CC0 candidates and 9 left out, pages
  only. Four of its facts were checked again against its saved pages (Kenney's licence and support page, Aurora's
  disclosure, Rawdanitsu's CC0 tag); all held.
- **The Hole.io screens:** the user's 12 uploads saved as `art/references/screens/ref-13` to `ref-24` (git-ignored,
  `git check-ignore` checked) and listed in text in `art/references/README.md`.
- **`?test&nohud`:** checked by shots of level 1 at 390 x 664 on the dev server (port 5181): without `nohud` the HUD
  shows, with it none; levels 5 and 10 shot the same way (scratch only).
- **No read of the diff yet:** the code change is two lines of test-only code; the ticket's one read covers the whole
  diff at its end (the code profile). Peak context about 266k (the chat-size hook); work minutes at the close, from
  `usage.py`.

**Chat 2, 2026-12-10** (Opus 5.5, high effort; a coordinator's worktree, `claude/tor-t24-c2-31e2a2`, cut at 2c8d0a6).

- **Set-up (TOR-Q36):** HEAD was 2c8d0a6; `.worktreeinclude` brought `art/synty-converted/` (the eight files, plus
  `sheet1.glb` and `.json`) and `.cert/`; the git-ignored `art/references/screens/` was copied from the main checkout
  (`git check-ignore` checked); `npm ci` and `npm run build` passed.
- **Round 1:** Q1 (the 28 previews, 11.06 MB, sizes from HEAD requests) and Q2 (sheet 1's options) as TOR-T24-Q8 and
  Q9. The 28 downloaded (11,057,848 bytes) into the scratch folder; a contact sheet, `contact_sheet.py`, 300 px.
  **Round 2:** the group and its downloads, TOR-T24-Q10 and Q11; the three zips (34.5 MB) into
  `E:/AI/train/tor-t24-sources/`, unpacked with a guard on paths (none refused).
- **The set:** the packs' PNG pieces are about 180 px; MuPDF draws their SVG gradients black (stars, coins, ribbon
  shadows); the `.ai` files are PDF and draw right once the flat backdrop rectangle drawn first is turned into no
  paint, which also keeps the soft shadows off the backdrop's pink. 42 pieces picked from 439 (no words, no brand
  logos, varied subjects), rendered at 4x and shrunk to 448 px on 512 x 512 `#d2d6db`; a padding of 4 % let two
  panels' neighbouring titles in, 1 % does not (looked at). The Candy Button Pack left out (146 px pieces; its vector
  sheet draws as one shape). **Checks:** `make_set.py` rebuilt the set into a scratch folder: 42 names, the largest
  pixel difference 0, the captions the same (pass); its backdrop guard on an already-cleaned sheet stopped with exit
  1 (fail case).
- **Training:** `prepare_training.py` (42 pictures captioned) then `run_training.py torui --limit-min 180`, started
  18:24 in the background with ComfyUI stopped; ended 20:28, rc=0, 124.9 min (`logs/runs.log`): eight saves, steps
  250 to 2,000 (`torui.safetensors` is step 2,000), 54 samples; the sample sheet made, not yet looked at.
- **Sheet 1's page:** backdrops shot with `shot.mjs` at 390x664@3 on the worktree's dev server (5181): level 1, level
  1 with the HUD (for comparison), level 5 with the mid bot, level 10; the page looked at in the pane (screens 1 and
  2 of option A, the CSS stand-ins).
- **No read of the diff yet:** the ticket's one read covers the whole diff at its end; `make_set.py` is code and is in it.

**Chat 3, 2026-12-10** (Opus 5.5, high effort; the same worktree, `claude/tor-t24-c2-31e2a2`, from 38a2693).

- **Round 1:** the step pick and the chat's questions (Q12 to Q14); the user's note "lean into sci-fi" mid-turn,
  then Q15. The step sample sheet was sent to the user before the round.
- **Fonts:** `Fredoka[wdth,wght].ttf` 159,184 bytes and `LilitaOne-Regular.ttf` 28,092 bytes, the sizes the GitHub
  listing gave, with their `OFL.txt`.
- **Pictures:** `torui_1250` copied into ComfyUI's `loras/tor/`; a 2-job test (coin, 9.6 and 5.1 s); round 1, 72
  jobs (A, B, B at strength 0.6, C), all done; B at 1.0 kept metal and glass, so 0.6 was not used. Sound icon
  re-made twice (the second after the user's note with a picture of the standard glyph); gear re-made on navy.
  Picks in `art/generated/tor_t24_kit/picks.json`.
- **Cuts:** `cutout.py`'s flood fill kept the model's grey drop shadow (a pale crescent under the dial, seen at 2x on
  the page); `holefill.py` took the tool's outline and filled its holes (the dial's edge ring went from grey, dE 6.8
  against the sheet's grey, to its cream, dE 12.7; the gear's from 3.3 to its outline, 39.0); the user then found
  the cuts still rough (the hand-over's item 1). Not shown to fail for the user's points: the re-cut is chat 4's.
- **Checks:** `finals.py` rerun from its repo folder rebuilt all 27 kit pictures byte for byte; `speaker.py` the same
  `speaker_init.png`. The HUD row measured in an iframe for each option and font (the hand-over's numbers); the
  failing case was the shot before `white-space: nowrap`, two-line chips.
- **No read of the diff yet:** the ticket's one read covers it at the end; `holefill.py`, `finals.py`,
  `make_jobs.py` and `speaker.py` are code and are in it. Servers stopped, ComfyUI stopped, the local launch entry
  taken out. Peak context about 270k.

**Chat 4, 2026-12-10** (Opus 5.5, high effort; the same worktree, `claude/tor-t24-c2-31e2a2`, from a63452c; under the
coordinator run of 2026-12-10 evening, TOR-T20's chat 3 beside it in the main checkout).

- **Re-cut by two-background matting** (the hand-over's item 1): a 4-job test (B's gear on navy, C's pause on grey)
  kept the outline and closed the cracks at once, so the matting model was not needed and its download not asked.
  Then 54 edits (27 picks x black and white, seed 11, the base model, about 10 s each), and the three wide buttons
  again padded square (edited at 1024 x 512 they came back 22 px off and smaller; `matte.py`'s guard stopped them).
  Fixes found by looking at 3x: a haze floor from the border (crops had spread to the whole canvas), the pick's own
  pixels inside the solid object (an orange speckle on C's button face), lone specks cleared by a 33 px average
  (C's round crop), the black edit's pale halo cleared on A and C below 50 % alpha (at 90 % it bit into C's frame).
  B's panel face stays 91 % opaque (Q14's "a little see-through").
- **Checks:** the drift guard, pass case the real pairs (all 27, exit 0), fail case A's coin edit shifted 4 px
  (exit 1); a rerun of `matte.py` and `finals.py` rebuilt the 27 finals byte for byte (md5); `sprite_check.py edge`
  does not fit (it flags every soft edge, glows included), so the cuts were judged by eye on navy, grey and green
  (`art/sheets/TOR-T24/cuts-before.jpg`, `cuts-after.jpg`). The page shows the new pictures on screens 3, 4 and 7.
