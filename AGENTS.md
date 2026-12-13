# Project Tornado 3D

Profile: code

Project Tornado 3D (the working title of the project; the brief's working name for the game is "Tiny Tornado",
and the name on screen is picked in a later round) is a portfolio game for AI prototyping roles at mobile game
studios: a 3D eat-and-grow arcade game for the browser, in portrait, touch first. The player steers a small
tornado through a low-poly world; it swallows small things first, then bigger ones, across 20 or more
goal-driven levels of farm country (TOR-Q49), with a light coin meta on top (upgrades, a mock shop, a mock rewarded ad).
One limited-time race event against simulated rivals sits on the game as its own module, which imports nothing
from the 3D code. It is built in HTML and TypeScript, with a bought low-poly world (Synty) and one hero: a saucer
built in code with a 2D cat pilot drawn by the local image tool (TOR-Q44; the brief's AI 3D chain was dropped, TOR-T31, TOR-Q62).
Hiring reviewers use the result by playing it on an itch.io page and reading the
public repo, its README and the one-page product note. "Done" means all nineteen acceptance criteria in the
game brief are met, the itch.io page is live, and the README shows the days, hours and AI cost. The brief's limit
was 5 working days; the game took 7, from 7 to 13 December 2026 (TOR-Q23, TOR-T29-Q19).

## Safety

This repo and its files are public. Never, without the user's OK:

- Name any studio, or any studio's game as the target, anywhere in the project (code, docs, commits, page
  text). When a reason is needed, say "a portfolio game for AI prototyping roles at mobile game studios".
  Market facts may name games as their sources do.
- Words never committed: listed in never-words.txt, which git ignores; git hooks refuse a commit that holds one (agent-setup's tools/never_words.py, SU-T26).
- Commit Synty source files (FBX, textures, converted GLB sources) or any other bought asset: they stay out of
  git, with a note saying so. The build carries the models packed in a binary bundle. Original AI art may be
  committed.
- Feed a Synty file, or a picture of Synty art, into a generative tool: the local image tool, the hero's AI 3D
  chain, a style model's training, or a reference for generating new art. The licence forbids it,
  https://syntystore.com/pages/one-time-purchase-licence . The assistant may open Synty files and look at
  renders and screenshots of them to write scripts and check its work, while training stays off on the account
  this project uses (TOR-Q13, from Synty support's reply of 2026-11-16). Credit Synty on the page and in the
  README; never claim its art as your own.
- Publish or upload anything: the user pushes to GitHub and publishes on itch.io.
- Add real payment or a real ad SDK: the shop and the rewarded ad are mock screens only.
- Link to the agent setup from the README or the page: it is private.
- Change the live Sushi Parade or its README numbers (`..\Project Sushi Belt`): the event's second host is a
  separate copy of that game on its own page.

## Where things are

- `docs/brief.md`: the game brief this project started from (why the game exists, the game, the event, platform,
  art, the seven pick rounds, the time limit, the nineteen acceptance criteria); a copy of the hand-over, the
  decisions log wins where they differ.

- `art/references/`: the user's look references, listed in its `README.md` (TOR-Q10); the screenshots themselves
  are in `art/references/screens/`, which git ignores.
- `docs/tickets/`: the work, one ticket per chat (index and rules in its `README.md`); done and dropped
  tickets in `docs/tickets/closed/`.
- `docs/decisions/`: decision logs, ids `TOR-Qnn` (project-wide) and `TOR-Txx-Qn` (a ticket's).
- `tools/`: the project's scripts, one line each in its `README.md`.
- `metrics.md`: cost and time per chat and ticket, rewritten by `usage.py table --write` at each ticket's close.
- **Game design:**
  - Vision: `docs/design/vision.md` (pillars; a feature that serves none is cut, the idea goes to the backlog; TOR-T02)
  - Rules: `docs/design/rules.md`; a rule change is a decision with a new id, edited in the same commit (TOR-Q16); a measured result is recorded in the ticket that measured it
  - Data: `src/sim/levels.ts` (the level table, one row a level) and `src/sim/tuning.ts` (sizes, meter, the speed's pace, upgrades); `src/sim/kinds.ts` (the Farm's kinds by size class); `src/meta/economy.ts` (credits per win, upgrade prices, the pace table and the upgrades expected per level, printed by `tools/price_table.ts`)
  - Backlog: `docs/design/backlog.md`
  - Playtests: `docs/playtests/` (one file a session: plan, notes, verdict, where each note went); player 1's: `docs/playtests/TOR-T04-player1.md` (TOR-T04)
  - Builds: `npm run farm` once on a PC without `art/synty-converted/farm_patch.glb` (the spike pages only, on the dev server: the build leaves them out, TOR-T28-Q2), `npm run kinds` once without `farm_kinds.glb` (the game's models, TOR-T12; packed smaller by `tools/glb_pack.py`, TOR-T35, then the heavy kinds' lighter copies baked in by `tools/lite_bake.ts`, TOR-T32-Q19), `python tools/clip_carry.py` once without `farm_clips.bin` (the farmers' clips, baked for the GPU; needs Blender 4.5 and the Mixamo library that `tools/clip_carry.json` names, TOR-T14), `npm run ground` once without `meadow_a_pack.webp` (the ground's patterns, Synty's Meadow terrain textures, TOR-T12-Q30; lossless WebP since TOR-T35), `npm run sheet1` for sheet 1's page (`art/sheets/TOR-T12-sheet1.html?panel=`, on the dev server); each level draws its own light (L1s on 1 to 10, G1, G2 and G3 on 11 to 15, 16 to 19 and 20, TOR-T23-Q19) and `?look=L1|L1s|L1f|L2|L2r|L3|L4|G1|G2|G3` holds another on every level, and `&ao=1|0` the baked shade, `&blob=soft|crisp|core|ring|cast` another picture under the saucer, with its own strength, in L1s and L1f only (`src/view/light.ts`, TOR-T15-Q1, Q4); `&lite=0` the heavy kinds drawn whole at the biggest size too (`src/view/lite.ts`, TOR-T32-Q19, Q20); `&cast=1|0` the things' shadows and `&see=0` the trees and the windmill left whole over the saucer (the same file, TOR-T21-Q14; TOR-T32 measures with both); `npm run kinds` grades palette B's atlases first (`tools/atlas_grade.py`) and bakes them into the bundle (TOR-T12-Q25); `npm run dev` (port 5180; `.claude/launch.json` `tor-dev`) for a dev build of the game page (`index.html`; `?test`, `?fresh`, `?level=N`; `?test&bot=low|mid|high` lets the test bot play; `?test&failloads=N` fails each of the models' and the cat's downloads N times, 3 shows the message with Try again (`src/platform/download.ts`, TOR-T28-Q1); `&noclock` a 99 minute clock for rounds, TOR-T09-Q9; `&saucer=<id>` and `&hat=<id|none>` hold a look over the save, `src/meta/looks.ts` ids, TOR-T27); `npm run build`, then `npm run preview` (port 4180; `.claude/launch.json` `tor-preview`) for a production build the phone reaches over Wi-Fi (`docs/sessions.md`, "On a phone"); a second PC: none yet
  - Levers: none yet
  - Batch: `npm run bite -- [--seeds 200] [--seed-start 1] [--levels 6-10] [--table rows.json]` (the bite batch, `tools/bite_batch.ts`: three skills, with no upgrades and with the upgrades expected per level, checked against the bands by role in `tools/bands.ts`, rules.md section 5; exit 1 on a miss; at 200 seeds split by
    `--levels` into four parallel processes, 1-3, 4-6, 7-8, 9-10, the parts took 11, 80, 35 and 62 s, TOR-T10 chat 3); `--fit` prints each skill's time to win, the clock its role's fit point asks for and each band's verdict there; `--dump-table` writes the table as JSON for a scratch copy; `node tools/row_search.ts --level N` tries row variants (density, goal counts, layout seeds) and marks those that meet every target, one process a level
  - Probe: none yet
  - Tests: `npm test` (Node's own test runner on `src/**/*.test.ts` and `tools/**/*.test.ts`, TypeScript run unbuilt, so `erasableSyntaxOnly` is on); exact scenarios on hand-placed worlds; a seed is the bot's random stream, a level's layout is fixed by its row's seed; the page's headless play-through, `tools/play_check.json` with the `browser-game-kit` skill's `play_check.mjs` on the preview server (`docs/sessions.md`)
  - Fairness: none yet
  - Match length: none yet
  - Engine: Three.js r187 (three 0.187.0) on Vite 8.4 and TypeScript 7.0, in the browser (TOR-Q14)
  - Frame budget: an average of at least 58 fps over 30 s with no second under 50 (60 fps, 16.7 ms), in portrait on the user's iPhone 13 in Safari and Chrome, and playable within about 3 s (TOR-Q06)
  - Frame tools: the game's frame counter (`src/platform/frameRate.ts`, frames per whole second in 10 s windows, logged as `fps` events with `?round=<name>`; the spikes keep `spikes/shared/run.ts`) and round sender (`src/platform/round.ts`) send a round's events file to `tools/round_receiver.mjs`; the `browser-game-kit` skill's `fps_read.py` reads it against the bar, and its `load_check.mjs`, `build_size.mjs` and `frame_profile.mjs` measure the load, the size and a PC frame profile; the files' columns are in that skill's `contract.md`, "Round files"; every frame as a frames file in a round
    (`src/platform/frameLog.ts`, TOR-T07-Q6), read by `tools/jitter_read.ts` (screen rate, 0/2 ticks, the drawn
    saucer's stalls and jumps, long frames against touch); `&again` keeps a round's runs on one level; a stand
    (`src/platform/stand.ts`, TOR-T32): `&stand` with `&stage=` keeps the saucer there whatever the finger does,
    `&walk=<s>` stands at each of the level's scan spots, `&seq=<k>` runs the list of stands from row k by itself (`&rows=4` round 4's, `&rows=3` round 3's),
    `&played` lets the low bot play the level up to its biggest size in play before the stand (`&botseed=<n>` another run; TOR-T32-Q15),
    `&hide=ground|scenery|things|moving|outside|saucer` leaves a part out (`src/view/layers.ts`), read by
    `tools/stand_read.ts`; `&cull=off` draws the things whole and `&faces=both` both sides of every material, the game
    before its two defaults (`src/view/cull.ts`, `faced` in `src/view/light.ts`, TOR-T32-Q12); a round's frames carry the
    GPU's milliseconds where the browser has the timer query (`src/platform/gpuTimer.ts`, TOR-T32-Q7)
  - Sim: none yet
  - Desync tools: none yet
  - Code map: none yet
  - Movement: none yet
  - Movement tools: none yet
  - Bot: `src/bot/bot.ts`, a test bot for the batches, not an opponent (TOR-T04-Q3, Q8): sees the screen's shape (an iPhone 13 in Safari, portrait, TOR-T10-Q2) and remembers it, steers along the edge
    arrow when lost (TOR-T10-Q3), acts only by a direction (`Sim.move`), seeded, thinks on sim ticks; skills by reaction delay, steering noise and planning; layers: perception (`seen`), decision (`target`, patch score, commitment until lifted or a step up), map read (explores the nearest unseen patch when the goal's things are unknown), execution (a heading held until the next think; the high bot holds a chosen flight up to 1 s)
  - Bot tools: `tools/bite_batch.ts` (`--fit` for time to win per skill); `tools/stuck_probe.ts` (runs held against a building, and runs not won, per level and skill, TOR-T20); other probes are scratch scripts on `Bot`, `Sim` and `playOnce` (TOR-T04 run log)
  - Also: lighting research, `docs/research/lighting.md` (TOR-T13: the 2007 game's light, light designed for readability, what fits flat-coloured models on a phone, set-ups L1 to L4); level and progression research, `docs/research/level-design.md` (TOR-T06: ten questions with sources, the 10 Farm levels as they stood rated against them); layout research
    and the patch design, `docs/research/layout.md` (TOR-T08: farms, towns and games, 18 questions; the Farm's
    patches, placement rules and ten levels as patches; a city draft)
- **Image tool:**
  - Output: `art/generated`
  - ComfyUI subfolder: tor
  - Style model: none
  - The UI kit's style model: `--lora tor/torui_1250.safetensors` on each run of a new icon or plate (TOR-T24-Q12; `art/generated/tor_t24_kit/README.md`); no default, so the hero's and the page's pictures do not take the kit's look
  - Sheet background: #d2d6db
- **Guided sessions:** `docs/sessions.md` (notes for a round the user does; where the user tests: the game in the browser on the PC, and on the user's iPhone 13).
- **Stage close:**
  - Tickets: `docs/tickets/README.md`; a stage is one table; parked status: held
  - Decisions: the stage-close ticket's `TOR-Txx-Qn`, in its file
  - Retro: the stage-close ticket file
  - Roadmap: `docs/tickets/README.md`
  - Cleanup: generic `--tickets docs/tickets`
  - Tests: `npm test && npx tsc --noEmit`, from the project root (TOR-T36-Q9)
  - Branch: own branch, merged into main on the user's OK
  - Push: no, the user pushes
  - Also: none
- **Coordinator:**
  - Full check: `npm test && npx tsc --noEmit`, from the project root (TOR-Q34); 4 to 6 s, measured 6 times in the coordinator run of 2026-12-10
  - Fast check: none
  - Shared files: `docs/tickets/README.md`: each ticket chat its own row only; `art/sheets/` and `docs/sessions/`: each ticket its own files (TOR-Q37)
  - Tickets run: in pairs, the second in a worktree
  - Worktree needs: `.worktreeinclude` copies `art/synty-converted/*` and `.cert/` (if they are missing, the session copies them from the main checkout), then `npm ci` (16 s); the worktree's servers on ports 5181 and 4181, since both npm scripts use `--strictPort` (TOR-Q36)
  - Durations: a ticket chat's median 25 and longest 381 wall minutes over 199 chats that name a ticket (`metrics.md`, usage.py, 2026-12-13, TOR-T29's close); full check: 4 to 6 s (2026-12-10; 5 s on 2026-12-11; 11.6 s once on 2026-12-13, 467 tests; 7.7 s for the 476 tests at TOR-T29's close)

## Question rounds

- Every question round runs the `design-lenses` skill on each of its questions, besides the grilling skill and the
  ticket's Skills line: each recommendation names the pillar and the lens it rests on, and a question no lens bites
  (a purely technical one) says so in a line (TOR-Q17).

## Gotchas

- Two Synty Farm FBX files are ASCII and Blender 4.5 cannot import them: `SM_Veh_Pickup_01`, `SM_Chr_Attach_ScarecrowHat_01` (TOR-T01).
- `art/synty-converted/` is git-ignored: on a PC without `farm_patch.glb`, `npm run farm` before the spike pages open on the dev server (the build leaves them out, TOR-T28-Q2); without `farm_kinds.glb`, `npm run kinds` (the game imports it, TOR-T12), and also with one baked before TOR-T32's lighter copies: the game then throws at load and the level never becomes playable (`src/view/models.ts`); without `meadow_*_pack.webp`, `npm run ground` (a PNG from before TOR-T35 is no longer read). Without `farm_clips.bin` the farmers stand still and hop, as before TOR-T14; the motion page reads its own `farm_clips_sheet.bin` (`--set sheet`). `art/audio/game/packs.bin` is git-ignored
  too (TOR-T26-Q7): without it a build runs with the lifts, the farmers, the bump, the drop and the goal silent; `art/audio/README.md` makes it.
- three.js drops `:`, `.`, `/` and brackets from node names when it loads a GLB: find a Synty model by its glTF extras (`role`, `model`, `kind`), not by a name with those characters (TOR-T12 chat 1).
- Blender 4.5's glTF exporter writes alphaMode MASK only when the alpha goes through a Math Round node (its `search_node_tree.py`, `detect_alpha_clip`); `blend_method` no longer counts (TOR-T12 chat 1).
- From a worktree, `usage.py table --write` rewrites the main checkout's `metrics.md`, not the worktree's: pass `--metrics metrics.md` (TOR-T07's merge, 2026-12-07).
- `farm_kinds.glb` is packed (TOR-T35): each mesh sits on a child node `<name>_q` whose scale turns 16-bit positions
  into metres, so a script that reads the GLB finds the mesh through that child (`tools/bundle_check.ts`, `meshNode`;
  Blender's importer reads it as a parented mesh) and the game turns the numbers into floats before it bakes a node's
  transform (`src/view/models.ts`, `floatGeometry`): three's `applyMatrix4` on the integers clamps metres to 1.
- Python's text mode on Windows writes CRLF; the repo's `.gitattributes` wants LF: open files with `newline=""` when editing them by script.
