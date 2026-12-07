# TOR-T02 Question round: vision, theme, rules, fail rule, the event's open points, the meta

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** TOR-T01 (done). **Settles:** the vision (pillars, target player), the theme (tornado or the UFO
beam), the core rules the grey box builds (controls, camera, what ends a level, the fail rule, growth, goals,
levels), the event's open points (the brief's "refine" list), the A/B setting, and the meta's shape; where the
design docs live; which tickets come next.
**Touches:** this file, its row in `docs/tickets/README.md`, `docs/design/` (new: `vision.md`, `rules.md`,
`backlog.md`), `AGENTS.md` (the Game design list's Vision, Rules, Data and Backlog lines),
`docs/decisions/process.md` (project-wide lines), `docs/drafts/` (the Synty question, Q15), and new ticket files for the next tickets if Q13 says so.
**Skills:** `mattpocock-skills:grilling`, `design-lenses`.

## Goal

Settle, in question rounds, everything the brief marks "refine" for the game and the event, so the grey box can be
built on decided rules: the vision first (`AGENTS.md` lists `Vision: none yet`, and `design-lenses` judges every
mechanic against the pillars), then the theme, the rules, the event and the meta. Each answer is a hypothesis for
the grey box to test where play can test it (the fail rule with a bot first: the brief, "Levels", from game 1).

## Facts checked when this ticket was written (2026-12-07)

- `AGENTS.md`'s Game design list says `none yet` for Vision, Rules, Data, Backlog, Playtests and the rest; only
  Builds, Engine (Three.js r187, TOR-Q14), Frame budget and Frame tools are filled.
- The user's theme idea (tickets index Notes, from TOR-T01's phone round): flip the cone into a UFO's beam, same
  mechanics, a comedy about aliens collecting humans like collectible cards; the tornado may read as insensitive.
- Synty people on the disk: the Farm pack has six rigged characters (`FBX/Characters/`: five farmers and
  `SK_Chr_Scarecrow_01`); `POLYGON_Mini_City_Characters_SourceFiles_v3` has 37 (`MiniCharacter_*`). No farm
  animals in any pack on the disk (a name search for cow, sheep, pig, goat, duck, animal over every FBX found only
  props and a butcher). The Farm pack's 488 FBX entries are mostly props (341), environment (67), buildings (17)
  and vehicles (11).
- Sushi Parade's design files are the model for the docs: `docs/design/vision.md` (pitch, four pillars, target
  player and session, out of scope), `rules.md` (board, loop, levels, meta, screens, juice, analytics),
  `backlog.md`; its prices come from a price table a probe prints (`src/meta/economy.ts`, SB-T08-Q15).
- The brief's reuse files exist in `..\Project Sushi Belt\src`: `core/`, `meta/` (economy, save, progress),
  `analytics/`, `platform/pause.ts`, `audio/haptics.ts`, `fx/motion.ts`. The grey box reads each before copying.

## Questions for the first round (each with a recommendation)

Asked in the chat by the grilling format; the round is copied into the run log with the answers. Round 1 holds
the whole frontier; questions that hang on its answers (a collection screen if the theme is the UFO, the item
lists per setting, the numbers) go to round 2.

1. Pillars and the target player. 2. Theme. 3. Controls and camera. 4. What ends a level, and the fail rule.
5. Growth. 6. Goal types and the first level. 7. Levels and settings. 8. How the rivals move. 9. The race's shape.
10. Where the event shows, and the prize ladder. 11. The A/B setting. 12. The meta. 13. Where the design lives,
and the next tickets.

## Done when

1. Every question of every round is answered, each answer logged as `TOR-T02-Qn` below; project-wide ones also as
   `TOR-Qnn` in `docs/decisions/process.md`. An answer that fits two readings is read back before it is used.
2. `docs/design/vision.md`, `rules.md` and `backlog.md` written from the answers; `AGENTS.md`'s Vision, Rules and
   Backlog lines name them (Data stays `none yet` until the grey box writes the level table).
3. The frontier is empty and the user confirms the shared understanding.
4. The next tickets written if Q13 says so, their rows in the index.
5. Close by the ticket rules: a fresh read of the diff (it changes `AGENTS.md`, which every chat loads, SU-T19),
   the usage table, the hand-over.

## User steps

- Answer the question rounds.

## Decisions

| Id | Decision |
|---|---|
| TOR-T02-Q1 | **Pillars:** (1) Growth you feel: every swallow makes you visibly bigger, the world shrinks around you; (2) Read at a glance: what you can lift now, what comes next and the goal, without text; (3) Short, tense, fair: short levels against a clock, every fail has a cause you can see, retry in one tap; (4) A reason for one more level: the race and the currency pull you into the next level. A feature that serves none is cut, the idea to the backlog. **Targets:** the swipe-feed player (phone, one hand, first visit) and the hiring reviewer (5 to 10 minutes; meets the core loop, the race, an upgrade and the rewarded ad within about 5). **Out of scope:** rivals inside a level, hazards, accounts, landscape, other languages. |
| TOR-T02-Q2 | **Theme: a UFO's beam** (the user's idea): a saucer hovers over the world and its beam lifts things up; a comedy about aliens collecting people like trading cards. Same mechanic as the tornado: the beam's width is your size. The hero check gets a saucer and an alien pilot (the pilot gives the rig step a body). The on-screen name is picked in pick round 5. A card album is a round 2 question. Project-wide as **TOR-Q15**. Not taken: the tornado (tone), a whirlwind with a face. |
| TOR-T02-Q3 | **Controls: relative drag** (touch anywhere, drag to steer from the first touch point like a floating stick, fixed speed, stop on release; mouse: hold and drag). **Camera:** three-quarter top-down, follows the hero, zooms out at each size step. Not taken: follow the finger (the thumb hides the target). |
| TOR-T02-Q4 | **A level is won the moment its goal is met; leftover seconds pay bonus currency. It fails when the clock runs out.** No hazards (backlog). The grey box's bot plays every level at several skill levels and must show the clock fails a weaker player before anything is built on it; the bite target is a round 2 number. Not taken: shrinking hazards; no fail (breaks criterion 2). |
| TOR-T02-Q5 | **Growth in visible size steps (about five) per level**: every object has a size class, the beam lifts things at or below its step, a ring meter shows the way to the next step, too-big things wobble when the beam touches them. Size resets at each level's start; the start-size upgrade raises it. Not taken: smooth growth (nothing to read); size carried between levels (breaks the curve). |
| TOR-T02-Q6 | **Three goal types, brought in one at a time, then mixed:** (a) collect N of one kind; (b) collect several kinds; (c) grow big enough to lift the landmark (the level's biggest building). **Level 1 teaches without text:** one kind, a generous clock, only the smallest things near the start. |
| TOR-T02-Q7 | **Levels 1 to 10 on the Farm, 11 to 20 in the city; more only if the week has room.** First level about 30 s, later 45 to 90 s. Levels come from a table (a row a level: setting, goal, clock, start size, seed) and a placement script; the README says the count scales by rows. The second setting stays third on the brief's cut list. Which city pack (Mini City, as the brief says, or the full POLYGON City the user pointed to) is a round 2 question. |
| TOR-T02-Q8 | **The rivals move per level played:** each time the player finishes a level, won or lost, every rival takes a turn whose chance to win comes from the bot's win rate at that rival's skill level. The page says the rivals are simulated. The window still ends on a clock. Not taken: real-time pace (a 10-minute visit would barely see them move). |
| TOR-T02-Q9 | **The race: 4 simulated rivals (5 racers), first to 5 level wins; it starts right after the player's first level win; a 24 hour window with a countdown; when someone reaches 5 or time runs out, a results screen, and a new race starts on one tap.** |
| TOR-T02-Q10 | **Where the race shows:** a race button on the home screen with the player's place and the countdown; on the win screen a strip where the player's marker steps forward and the rivals take their turns. **Prizes:** currency for 1st, 2nd and 3rd; the amounts come from the price table in the meta step. |
| TOR-T02-Q11 | **The A/B switch changes the rivals' pace:** A at the bot's middle skill, B at a faster one. Metric: levels played per session during a race. Guardrail: players who quit after losing a race. Not taken: the race's length (5 against 7 wins). |
| TOR-T02-Q12 | **The meta, in credits** (the user: "we are aliens after all"): credits per win (a base plus the leftover-seconds bonus); three upgrades, start size, speed and extra time, 5 levels each, priced from a price table a script prints; the rewarded ad at both moments, double credits on the win screen and "+15 s, keep going" once per try on the fail screen; a mock shop of credit packs at made-up prices with a "no payment taken" screen. The bot runs with and without upgrades, and the clock must still bite. The brief's "coins" read as credits everywhere (TOR-Q15). |
| TOR-T02-Q13 | **Design docs in `docs/design/` (`vision.md`, `rules.md`, `backlog.md`), named in `AGENTS.md`'s Game design list** (as Sushi Parade); project-wide as **TOR-Q16**. **This chat writes TOR-T03 (the hero check) and TOR-T04 (the grey box)** after the rounds. |
| TOR-T02-Q14 | **The city setting is picked on pick round 1's sheet, both packs beside the Farm**: POLYGON City (348 models: 85 buildings, 179 props, 8 vehicles; City Characters, 20 models; the Farm's proportions) and Mini City (281 models; Mini City Characters, 37; chunkier proportions). The assistant's lean: POLYGON City, for one style (criterion 15). Reads back the user's Q7 note "we have a city pack too". |
| TOR-T02-Q15 | **Looks on pick round 1's sheet: A, Synty as it comes with plain lighting (the baseline), and B, the palette recoloured by script toward the references with soft lighting, baked ambient occlusion and a toon light ramp**; each option's phone frame rate is measured. **C, AI-painted ground, wall and roof panels from text prompts only (never from Synty art), waits for Synty's answer**: the assistant drafts the question, the user sends it; C joins a later sheet only on a yes. Not doable in the week: hand-painted whole models (the models' UVs point into a shared colour-swatch atlas, so painting means unwrapping each model again). Not allowed: textures generated from Synty textures or screenshots (TOR-Q13). From the user's question in round 2. |
| TOR-T02-Q16 | **A light card album**: the first time the beam lifts a kind of person, a card flies into an album screen; one screen, no trading, no rarities. **Cut list**: second, right after "more AI 3D pieces", so before the second setting. |
| TOR-T02-Q17 | **Tone: everything is lifted whole; people wave and flail comically and appear as a card or in a glass pod under the saucer; nobody is hurt, no crushing, no wreckage.** |
| TOR-T02-Q18 | **The clock's bite, the grey box's bot targets** (starting guesses, tuned there): the bot plays at three skill levels over many seeds; levels 1 to 3, the middle bot always wins; from level 6, the middle bot wins 60 to 85% first try, the low bot fails at least 30%, the high bot wins at least 95%. If the low bot almost never fails, the clock is fixed before anything is built on it. |
| TOR-T02-Q19 | **The size ladder**: Farm, step 1 crops, buckets and people; 2 fences, crates, the scarecrow; 3 tractors, carts, sheds; 4 houses, greenhouses; 5 the barn or silo (the landmark). City, the same ladder: bins and people; benches and signs; cars; small shops and houses; the landmark (city hall or church). Level 1's goal: beam up 5 farmers. The exact model lists come from the packs in the art ticket. |

## Handoff

Done: all five Done when are met (the run log). Open from this ticket:
- **The user sends the Synty question** (`docs/drafts/synty-ai-textures.md`, TOR-T02-Q15); look C waits on it.
- **Pick round 1's sheet** carries TOR-T02-Q14 and Q15 (tickets index Notes); its ticket is not written yet.

Next: TOR-T04 (grey box) and TOR-T03 (hero check) are both `ready` and their Touches lists do not overlap, so they
can run side by side, the second in its own worktree (the Coordinator list). TOR-T04 first: it is the critical
path to player 1 on day 2 (TOR-Q09). TOR-T03's start line: `Read docs/tickets/TOR-T03-hero-check.md and do it.`

Gotchas:
- `docs/tickets/README.md` comes back with CRLF line ends after another chat's edit; git turns them into LF on
  commit (`.gitattributes`). Edit it by script with `newline=""`.
- Two decisions were read together by the fresh read: pillar 1 now says each lift fills the meter and each step
  grows the saucer (Q1 read with Q5); the cut order puts the album second, so the second setting moves to fourth
  (Q16 after Q7). Both are in `docs/design/`; the user was told.

**Model:** Opus, high effort.

```
Read docs/tickets/TOR-T04-grey-box.md and do it. (Now `docs/tickets/closed/TOR-T04-grey-box.md`.)
```

## Run log

- Chat 1 (2026-12-07, Opus, high). Facts checked against the disk: Synty people (Farm 6 rigged characters, Mini
  City Characters 37, City Characters 20) and no farm animals in any pack (name search over every FBX); the Farm
  atlas opened (TOR-Q13): colour swatches plus a few painted panels; Sushi Parade's design and reuse files; for the
  next tickets the GPU (`nvidia-smi`: RTX 4060, 8188 MiB), `E:\AI` (ComfyUI models, SF3D, no UniRig, no TRELLIS
  node) and `spikes/shared/`.
  - Round 1, Q1 to Q13: the user agreed to every recommendation; read back: Q7's "we have a city pack too" (became
    Q14) and Q12's credits. Round 2, Q14 to Q19 (Q15 from the user's question on generated and hand-painted
    textures): all agreed. TOR-Q15, TOR-Q16.
  - Synty question drafted (`writing-check`: 0 issues; 18 sentences, average 10 words, passive 6%, Flesch 78).
  - `docs/design/` vision, rules, backlog (`check_text.py`: 0 issues); `AGENTS.md` Vision, Rules, Backlog lines;
    TOR-T03 and TOR-T04 written.
  - Fresh read by `checker` on `git diff b334fd8..HEAD` (docs, `AGENTS.md`): 92,073 tokens, 16 findings, 15 true.
    Fixed here (14): SF3D's weights are on the disk (`E:\AI\sf3d\weights`, my name search missed them), T03 and
    T04 Touches overlapped (T03 now kept under `art/hero/`), T04 sized for its first chat (the bite is a trial),
    pillar 1 against Q5, the second host signal (written into rules as Q8's consequence, T04's question dropped),
    added scope out of the docs (cloud save, leaderboards, the centred column, "worth"), the cut order written,
    pass and fail cases named in T03 and T04, the diffusion_models list completed, this ticket's Done when 2 and 5,
    the TOR-Q16 citation in `AGENTS.md`; as questions: how a first visit reaches play (T04 Q5) and the stand-in
    hero (T03 Q0). Kept with reason (1): the deleted index Note was addressed to this ticket and is settled by
    TOR-Q15. Dropped (1): links to `closed/` resolve once the close moves the file. Smaller points: the pick round
    1 Note added, the pillars' criteria fixed. Passed on to the user: the two read-together decisions (Handoff),
    and a first name inside a branch name in another chat's index Note.
  - Peak context 226k, 30 wall minutes (the usage table at the close, `metrics.md`); helper: the checker above.
