# Brief: game 2, "Tiny Tornado" (working title)

**Model:** Opus, high effort.

The starting hand-over for a new project. Start it with `/setup-init` (code profile), then give the first chat this
file. Everything here was decided by the user in four question rounds on 2026-12-07, after game 1 (Sushi Parade)
was finished and its retro read; a line marked "refine" is the new project's to settle in its own first round.

## Why this game exists

One build made for two kinds of role at once, both about making game prototypes alone with AI tools:

- A hybrid-casual publisher role: 2D and 3D games made with AI tools (design, code, art, UI) at about one playable
  prototype a week, games that feel complete. Game 1 was the 2D puzzle; this is the 3D arcade game.
- A casual live-games role: prototypes of mechanics, features and events that could be integrated into a live
  game, which the studio can run and try.

So the game is a complete 3D game, and on top of it sits one limited-time event built as its own module. The game
serves the first role, the event with its product note the second.

Do not name any studio, or any studio's game as the target, anywhere in this project: its files and repo will be
public. When a reason is needed, say "a portfolio game for AI prototyping roles at mobile game studios". Market
facts may name games as the sources do.

## The game

- **Family:** eat and grow. The family's leader was No. 3 of the hybrid-casual top ten in Q3 2025, after turning
  the classic loop into "a more varied, goal-driven gameplay", https://appmagic.rocks/blog/q3hybrid2025 ; the
  family is named again in Q3 2026, https://appmagic.rocks/research/Hybridcasual-Puzzles-Q32026
- **Pitch:** steer a small tornado through a low-poly world. It swallows small things first, then bigger ones,
  growing as it goes. Each level has a goal (for example, gather a number of one kind of thing in time). An
  original game: its own name, hero, art and levels.
- **Levels:** 20 or more goal-driven levels with a difficulty curve. (Refine: controls, round length, what ends a
  level, the fail rule, the growth tiers.) In game 1 the fail rule turned out to have no bite only after the core
  loop was built: test it with a bot before building on it.
- **Two playable settings:** the Synty Farm and the Synty Mini City. Both stay in scope.
- **Hybrid-lite meta:** coins buy start size, speed and time upgrades between rounds, with a mock shop screen and
  a mock rewarded ad (double coins or continue after a fail). No real payment, no real ad.
- **3D**, portrait, touch first (drag to steer); works with a mouse on desktop.
- **The hero** is picked on the first sheet (see Looks). Not a cat: the user dropped that idea.
- **Art style:** refine, on the first sheet.

## The event

- **A limited-time race.** For a set window the player races a handful of rivals: the first to win N levels takes
  the big prize, with smaller prizes behind. Progress is earned by winning normal levels. Rewards are paid into
  the game's coins.
- **The rivals are simulated,** and the page says so. Their pace is tuned by bot runs at several skill levels.
- **Why a race:** over 60% of hybrid-casual games ran race events in the first half of 2025 (the AppMagic Q3 2025
  page above), and events whose progress is earned in normal levels are a proven shape in match-3 live games,
  https://www.gamerefinery.com/minigames-revisited-how-developers-are-continuing-to-tap-into-trends-and-drive-engagement/
- **Its own module.** The event needs one signal from its host: a level was won. It imports nothing from the 3D
  code, and a test fails if it does. Its screens are HTML over the game, so they do not depend on the renderer.
  That is the argument for "could be integrated into a live game", and it is what makes the second host possible.
- **The A/B switch** changes one event setting (the rivals' pace or the race's length; refine which) and rides on
  every logged event. Guardrail: players who quit after losing a race.
- Refine: the window's length, the number of rivals, the prize ladder, where the event's button sits, what the
  player sees when the window ends, and how a visitor to the public page always meets a running event (for
  example a window that starts on the first visit, said on the page).

## The second host (after the week)

The first ticket after the game is live: the same event module goes into a separate copy of Sushi Parade
(`E:\Documents\Claude\Games for CV\Project Sushi Belt`, a 2D game in Phaser) on its own page. The live Sushi
Parade and its README numbers stay untouched. The time the move takes is logged and told on both READMEs: "the
event moved to a second game in N hours". How long it takes is not known. It has a stop: two days after the
week ends.

## Platform

- HTML and TypeScript in the browser. The 3D library (for example Three.js, Babylon.js or PlayCanvas) is picked
  after a measured check on the user's iPhone 13: one converted Synty block loaded in two libraries.
- The bars, the same as game 1 measured against: playable within about 3 s, an average of at least 58 fps over
  30 s with no second under 50, pause and mute when hidden, inside itch.io's frame too. Total download about
  15 MB (an estimate: measure one comparable 3D portal game to confirm).
- Synty models (FBX in `E:\GameDev Assets\Models\FBX\POLYGON`) converted to GLB and packed in a binary bundle.
- Hosted on an itch.io page, linked from the README.
- **Reuse from Sushi Parade** (plain TypeScript with no rendering import, as read on 2026-12-07; check each file
  before copying): `src/core` (a fixed-step sim at 60 ticks, typed events, a bot), `src/meta` (save, progress,
  economy, the mock shop's logic), `src/analytics` (the local event log and the `?ab=A|B` link switch),
  `platform/pause.ts`, `audio/haptics.ts`, `fx/motion.ts`. Tied to Phaser, so not reusable as they are: scenes,
  screens, the UI kit, the views, the audio player.
- **Tools:** the shared `browser-game-kit` skill has the play check, load check, frame tools, shots and the itch
  zip check. Copy `tools/usage.mjs` and `tools/usage-split.mjs` from Sushi Parade: they exist only there.

## Art

**The world is bought.** Synty: a public playable build is allowed; source files (FBX, textures, converted GLB
sources) never go in the public repo; credit Synty on the page and in the README; never claim the art as your
own. Never feed a Synty file into any AI tool, hosted or local: the licence forbids it,
https://syntystore.com/pages/one-time-purchase-licence

**One hero goes through the whole AI 3D chain,** on local tools, starting from the user's own images:

| Step | Tool on the PC | State |
|---|---|---|
| Picture | FLUX.2 Klein 4B in ComfyUI (`E:\AI`), game 1's pipeline | Proven in game 1 |
| 3D model with textures | TRELLIS 2 (its model is already in ComfyUI's `models/diffusion_models`) or SF3D (`E:\AI\sf3d`, weights present) | Not run here yet. SF3D states about 6 GB of VRAM; TRELLIS 2 officially asks for 24 GB and an 8 GB mode is a third-party claim. The card is an RTX 4060 with 8 GB |
| Rig | UniRig, https://github.com/VAST-AI-Research/UniRig (handles "humans, animals, objects") | Not installed. States "at least 8GB" |
| Motion | Code, and Blender keyframes written by script | No released AI motion model handles a non-human rig; the README says so plainly |

- **The hero check, day 1:** a timed run of the chain with a 4 hour stop, beside the phone check. It measures
  each step's time, the VRAM it took, the triangle count and the file size against the bars. If the chain fails
  its 4 hours, the hero is built by script in Blender and the README says so.
- **The README logs every step** with its time and result, including what failed.
- **Licences** (as reported on 2026-12-07; read each one again before shipping): TRELLIS 2 MIT, SF3D the Stability
  AI Community License (free under US $1,000,000 annual revenue), UniRig MIT. Hunyuan3D's licence excludes the EU,
  so it is out. `E:\AI\spar3d` is on the disk but its install failed.
- **Local tools only inside the week.** One try of a hosted service's rig and walk goes to the backlog.
- **More AI 3D pieces** (rivals, props) only if the hero's chain works and the week has room: they are first on
  the cut list.

**AI-made 2D on top:** UI, icons, the event's screens, the rivals' portraits, store art, with game 1's pipeline
(FLUX.2 Klein, a style LoRA if the look needs one, BiRefNet for cut-outs). After every cut-out step, check that
the interior survived: BiRefNet cut away light interiors four times in game 1.

## Looks: seven pick rounds, one chat each

Game 1's overrun was all in looks: the board and UI art took 14 chats against 2 to 3, and decisions were reopened
when the user saw the thing. So the rounds are named and counted here, and a ticket with looks is sized at one
chat per pick round.

1. The style on an every-screen sheet at phone size, with both settings and three or four hero candidates as
   pictures. The lean going in: a solid character at the tornado's heart (for example a scarecrow or a
   weather-vane rooster in a funnel drawn by code), since a solid body gives every AI step something to do; a
   whirlwind with a face is the other candidate.
2. HUD and UI kit, first round.
3. HUD and UI kit, second round.
4. The hero's 3D look, on the models the chain made.
5. Icon, logo and cover. Before it, the name: five or six candidates, each checked against itch.io, Steam and
   both app stores, and the user picks from the free ones. "Tiny Tornado" is checked the same way.
6. The event's screens.
7. The store page.

- **Before round 1 the user brings 3 to 5 reference screenshots** of games whose look they want.
- An eighth round comes in only on purpose: the user moves the time box or names what is cut.
- The video is a plain 20 to 30 second capture of play. No edited trailer: game 1's took 6 chats.

## Time limit and measurement

- **5 working days,** from the first chat to the published page. Game 1 took 4.
- **Nothing is cut at the start.** If the week runs short, things go in this order: more AI 3D pieces, an edited
  trailer, the second playable setting, shop decor. Never cut: the event, analytics with the A/B switch, the
  first-play tests, the product note, the hero's chain (or its scripted fallback). The README says what was
  dropped.
- **Order:** day 1 the phone check and the hero check; by day 2 a grey box with primitives that already holds
  the event; then art.
- **Log hours and AI cost from the first chat** with the copied usage tools. A silence of more than 60 minutes
  is a break, not work. The README shows "built in N days, N hours, $X of AI (an estimate at API prices)".
- **Chats:** the shared chat size from the first chat; a fresh read of every code ticket; a number reaches the
  user only after its check.

## First-time players

Criterion 1 was never tested in game 1, because nobody was booked. Here two people are booked at the start, and
the user names them: one on day 2 or 3 with the grey box, one new person at the release check. Ten minutes each
on their own phone, by a script (the `playtest-plan` skill). Their sessions are read from their phones.

## The product note (one page)

Hypothesis, metric, guardrail, the sample a real test needs, and what follows from each result. It rests on what
was measured: the rivals' pace from the bot runs, and the booked players' sessions as a worked example with n
stated, never as a test result. No invented numbers; anything assumed is marked as assumed. A small server that
collects anonymous events from the public page goes to the backlog.

## Acceptance criteria (all nineteen)

Plays well
1. Core loop understood within 5 s, no text tutorial: the first level teaches. Tested with a first-time player.
2. 20 or more goal-driven levels with a difficulty curve; fail, then retry in one tap.
3. Juice: hit feedback, particles, sound and music, camera shake, haptics on phones.

Feels finished
4. Title screen, settings (sound on and off), progress saved between visits, no placeholder art, no debug UI.
5. Loads in about 15 s or less on a mid-range phone; steady frame rate in portrait.

Shows product thinking
6. Analytics events wired in (level start, fail, complete; session length; the event's own events); local
   logging is enough.
7. A "what I would test next" note: an A/B idea and the metric it moves. It may be part of the product note.
10. A rewarded-ad moment (double coins or continue after a fail) with a mock ad screen, logged as an event.
11. 20 or more levels in the week; the README says how the count would scale (a level generator or a table).

Fits a swipe-feed web portal
12. Runs inside an iframe: pauses and mutes when hidden, resumes cleanly.
13. Playable within about 3 s of loading, the first action on the first screen.
14. Total download under about 15 MB (an estimate; measure one comparable portal game to confirm).
15. One art style, named after pick round 1, held across every screen.

Shown on the page
8. A store-style page: app icon, 3 to 5 screenshots, a 20 to 30 s capture of play.
9. A README with pitch, play link, how AI was used (the AI 3D chain step by step, with times and failures),
   hours and cost. No link to the agent setup: it is private.

The event
16. The event has a start and an end the player sees, progress earned in normal levels, rivals labelled as
    simulated, rewards paid into the game's coins, and its state saved.
17. The A/B switch changes one event setting and rides on every logged event.
18. The one-page product note.
19. The event module imports nothing from the 3D code, and a test fails if it does.

## Repo

Public repo with code and process files (AGENTS.md, tickets, decisions, metrics) and the AI art pipeline's
workflow files; bought assets left out of git with a note; models packed in a binary bundle in the build;
original AI art may be committed; each AI model and its licence named in the README.

## Suggested first tickets

1. Question round: refine the rules, the fail rule, the event's open points, the meta.
2. Phone check: one Synty block converted to GLB, loaded in two libraries on the iPhone, against the bars. This
   tests the assumption the game fails without: if it fails, the 3D premise changes before anything is built.
3. Hero check: the AI 3D chain, timed, with its 4 hour stop.
4. Grey box: the core loop with primitives and the event module, a bot for the fail rule, then the first booked
   player.
5. Pick round 1 (the user's references first), then levels, meta, the art rounds, juice, audio, analytics, the
   release check with the second booked player, the page and README, the stage close.

For the user in the first chat: open it with the connectors this project does not use switched off, so that what
fills a chat's first 85 to 92 thousand tokens can be measured (left open by game 1's retro).

## After the game

- The second host ticket (above).
- A short retro: hours, cost, what AI did well, what broke, per-ticket estimates against actual chats. It goes
  back to the job-applications project, which decides what is sent to whom and when.
