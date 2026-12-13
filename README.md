<p align="center">
  <a href="https://iantutunaru.itch.io/catvaders-from-mars"><img src="page/banner.png" width="100%" alt="Catvaders from Mars! The logo and the cheering cat pilot. Play the game in your browser."></a>
</p>

# Catvaders from Mars! A lift and grow arcade game, built with AI

Beam up the whole farm: every lift makes your saucer bigger. You are an alien cat with a flying saucer, and your
clients have ordered a farm, one piece at a time. Drag a thumb and the saucer follows. Fly over a farmer and up
the farmer goes, flailing, to turn up unharmed as a card in your album. Each lift feeds the size meter, and when
it fills the saucer swells, so the tractor that would not budge a moment ago goes up like the rest. Farmers and
crops come first, then fences, tractors and houses, and at last the barn.

A portrait arcade game for phone browsers with 20 levels, upgrades and a 24 hour race against simulated rivals.

**[Play it in your browser](https://iantutunaru.itch.io/catvaders-from-mars)** (phone or computer, nothing to install) ·
[watch the 23 second trailer](https://youtu.be/zvi-5_LfClE)

<p align="center">
  <a href="#built-with-ai">How it was built</a> ·
  <a href="#what-was-measured">What was measured</a> ·
  <a href="#from-20-levels-to-more">From 20 levels to more</a> ·
  <a href="#the-race-and-its-product-note">The race and its product note</a> ·
  <a href="docs/tickets/README.md">Tickets</a> ·
  <a href="docs/design/rules.md">Rules</a>
</p>

<p align="center">
  <b>20</b> levels · <b>35</b> tickets · <b>7</b> days · <b>204</b> AI chats · <b>$1,514</b> at API prices
</p>

<p align="center">
  <a href="https://iantutunaru.itch.io/catvaders-from-mars"><img src="page/gameplay.gif" width="216" alt="Level 20 in play for six seconds: the saucer lifts a greenhouse, two silos and the barn. The picture links to the game's page."></a>
  <img src="page/readme/shot-1.jpg" width="216" alt="Level 1: an Old farmer's card flies up from a field; the goal shows 4 farmers still to lift.">
  <img src="page/readme/shot-2.jpg" width="216" alt="Level 12: a tractor's card rises over the beam; the goal asks for 5 tractors and 4 carts.">
  <img src="page/readme/shot-4.jpg" width="216" alt="The Saucer Race: five saucers climb towards 5 wins, and a line says the 4 rival crews are simulated.">
</p>

Built in 7 days by Ianis Tutunaru. An AI coding agent wrote all of the code, and an image model on my own PC
drew the cat pilot and the interface. It is a portfolio game for AI prototyping roles at mobile game studios, and
the second of two: the first is [Sushi Parade](https://github.com/iantutunaru/Project-Sushi-Belt). The brief asked
for a 3D game with a limited-time event on top, made within 5 working days. It took 7 days in a row, a Monday to
a Sunday.

## What is in the game

- Drag to fly, and the beam lifts whatever is small enough. Every lift fills the size meter, and each size step
  makes the saucer bigger and puts the next size of thing within reach: 14 kinds in 5 sizes, from a farmer to
  the barn.
- Each of the 20 levels is a client's order against a clock: 4 farmers on level 1, 5 tractors and 4 carts on
  level 12, or one landmark that you have to grow big enough to lift. If the clock runs out the order stays
  open, and Retry is one tap.
- A win pays credits and 1 to 3 stars. Credits buy 3 upgrades of 5 levels each (start size, speed, extra time),
  and stars unlock 3 more saucer colours and 3 hats for the cat. The album keeps a card for each of the
  16 things and people the beam can take.
- After your first win the Saucer Race opens: 24 hours, 4 rival cat crews, and the first crew to win 5 levels
  takes 1st place. The top 3 places pay credits. The rivals are simulated, and every race screen says so.
- The day wears on as you play: midday on levels 1 to 10, a warm afternoon on 11 to 15, the golden hour on
  16 to 19 and sunset on 20.
- The shop and the rewarded ad (double credits after a win, 15 more seconds after a fail) are mock screens.
  Nothing is charged and no real ad plays.
- The game logs its events locally, each with its A/B arm: levels started, won, failed and quit, sessions, the
  ad, the shop, upgrades and the race. It saves progress in the browser, and it pauses and mutes itself when its
  frame is hidden.

## Built with AI

I did not write a line of this game's code. I designed and directed it, picked every look from option sheets
and tested each build on my phone. Claude Code wrote the code, the tools and the documents, one ticket per chat. An image model on my PC drew
the cat pilot, the interface and the logo's plate. The 3D farm comes from two bought model packs that no
generative tool touched, and the music is two tunes written as notes in code.

**The numbers.** From the first chat on 7 December to 13 December 2026, measured from the chat logs
([metrics.md](metrics.md) has one row per chat):

| | |
| --- | --- |
| Days | 7 |
| Claude Code chats | 204 |
| Cost at API prices (an estimate from the chat logs at list prices, not a bill) | $1,514 in total; $45 a ticket on average over the 33 tickets with chats of their own |
| Tickets | 35, each with its decisions and run log in [docs/tickets](docs/tickets/README.md); 2 of them were dropped before they started |
| Commits | more than 680 |
| Rounds on the phone and the PC | 54, each a checklist with its results in [docs/sessions](docs/sessions); one of them was the first-time player's |
| First-time players | 1, on day 1, on a grey-box build |
| Automated tests | 476, plus a headless play-through of the built game with 200 checks |

The hours, read with care: the chats add up to 143.1 hours from first prompt to last message, leaving out
5.9 hours where a chat sat silent for more than an hour. Of these the model worked 83.9 hours, tools ran
20.4 hours and 38.8 hours waited for me (answers, picks, phone rounds). From day 4 two ticket chats often ran side
by side under a coordinating chat, so this is far more than the hours on the clock. I kept no count of my own
time outside the chats.

**The week in short.** Day 1, a Monday, ended with a grey-box build and one first-time player, who failed
level 7 six times and finished frustrated. The level table was rebuilt from day 2. The brief gave the game
5 working days. On day 4 I chose to keep going and to decide along the way when to stop (TOR-Q23). The same day,
the plan for an AI-made 3D hero gave way to a saucer built in code with a 2D cat under its dome. Levels 11 to 20
were built in a single day. Over the weekend [13 chats](docs/tickets/closed/TOR-T32-frame-rate.md) went to one
number, the frame rate with the biggest saucer on screen, which ended 0.4 to 0.8 frames a second under its bar.
The rest of the weekend went to saucer colours and hats, the logo and the icon, the farmers' motion, a smaller
download, the release check and the page.

**How a ticket ran.**

1. **One ticket, one chat.** The ticket file is the brief: the goal, the facts it rests on and a "done when"
   list. A ticket too big for one chat continues in a fresh chat from a written hand-over.
2. **Facts first.** The agent checks the ticket's facts against the code before it asks anything.
3. **A question round.** Every open decision comes to me in one round, each with a recommendation. A look or a
   sound is decided on an option sheet, never from a description. Each answer gets an id, such as TOR-Q49 for
   keeping all 20 levels on the farm.
4. **Build, with checks that prove themselves.** Unit tests, bots that play every level and a headless
   play-through of the built game. A new check counts only after it has been shown to pass and to fail.
5. **A round on the phone.** I run a checklist on an iPhone 13 and a PC. The build sends its own numbers (frame
   rate, touches, events) to the PC, so each result is a file of numbers.
6. **A fresh read.** A second agent that did not write the change reads the whole diff. The chat checks each
   finding against the code, then fixes or drops it.
7. **Close.** The ticket's result, its cost and the next ticket are written down.

**The cat pilot, step by step.** The brief planned an AI chain that takes the hero from a picture to a rigged,
moving 3D model, with a stop after 4 hours. That chain was never run. On day 4, short on time and with no 3D
generation set up, I chose a saucer built in code with a 2D cat inside its dome (TOR-Q44). The chain's ticket
was dropped on day 7 before it started (TOR-Q62). What ran in its place, over
[8 chats](docs/tickets/closed/TOR-T03-hero-check.md):

1. I drew a pencil [sketch](art/hero/references/sketch-2026-12-10.png) of the cat in its saucer.
2. Round 1: 12 cats from the sketch and from words alone, 5 to 13 seconds a picture on an RTX 4060. All were
   usable. The sketch as a reference changed little, and 2 of the 3 designs came with long human necks.
3. Rounds 2 to 6: 43 more pictures for bigger heads, the poses, the interface's painted style, cheers, sulks and
   three cabins. One cheer came back with broken arms. Of the 55 pictures so far, 23 were kept.
4. I picked the cat, its poses and its cabin on one sheet.
5. Rounds 7 and 8: 38 pictures at about 9 seconds each, 9 kept. The cat stayed the same cat in all 20 pictures
   of round 7. Three things failed: the sulk's eyelids came out as boxes, the ears never drooped, and posing from
   the cheer lost the face in 9 tries of 9.
6. On a page of moving options I picked a puppet over drawn frames (TOR-T03-Q9). A script cuts the idle picture
   into 9 parts, and the game moves them and swaps the eyes and the mouth for each reaction. I found the cheer's
   arms too thick and on the wrong sides, so the game takes them out of the painted cheer and swings them in
   code.
7. `python art/hero/pilot.py` builds everything the game needs from the kept pictures in about 100 seconds. The
   cat is 136 KB of the download.

**The interface.** A style model (LoRA) named `torui` was trained for this game on 42 CC0 interface pictures by
pzUH from opengameart.org: 2,000 steps in 125 minutes, with the save at step 1,250 picked on a sheet
([the training set](art/training/README.md)). It painted the frames, panels, buttons and icons. The pictures
carry no words: every word on screen, the logo's letters included, is type set in code. The last 19 pieces took
about 14 seconds each and all were usable on the first run.

**What AI did not make.**

- The farm is two bought packs by Synty Studios. Scripts convert the models in Blender and regrade their colour
  atlas. No file or picture of them went into a generative tool.
- The farmers move with Mixamo clips that a script carries onto their skeletons in Blender.
- The music is two tunes written as notes and played by instruments made in code. Takes from a music model were
  tried, and I picked the code tunes by ear.
- Of the 23 sound effects, 10 are made in code, 8 come from Kenney's CC0 packs and 5 farmer voices come from
  Soundtrack Loops packs.

**Every AI model and its licence.**

| Model | Used for | Licence |
| --- | --- | --- |
| Claude Code: Opus 5.5 worked in 195 of the 204 chats and Fable 5.2 in 12 (5 chats had both); Haiku 5.5 ran in helpers and Sonnet 5.5 in 2 short chats | the code, the tools, the documents | a paid service |
| FLUX.2 Klein 4B, in ComfyUI on an RTX 4060 with 8 GB | every generated picture | Apache 2.0 |
| Qwen3 4B | FLUX.2 Klein's text encoder | Apache 2.0 |
| `torui` | the style model, trained here with ai-toolkit (MIT) | my own; its training set is CC0 |
| ACE-Step 1.5 | music takes that were tried; none is in the game | MIT |

Where each licence was read: [docs/research/model-licences.md](docs/research/model-licences.md).

**The setup behind it.** The agent works under a set of rules, skills and helper agents that I keep in a private
repo and share across my projects. In short: facts before assumptions; a check counts only once it has been
shown to fail; decisions are mine and come to me in rounds; the agent never sends or publishes anything. The
part that is specific to this game is [AGENTS.md](AGENTS.md).

## What was measured

The bar for the week was set on my own phone, an iPhone 13: an average of at least 58 frames a second with no
second under 50, and a first level playable within about 3 seconds. Everything below was measured on that phone
and my PC. The evidence is in the [release check](docs/tickets/closed/TOR-T28-polish-release-check.md),
the [frame rate ticket](docs/tickets/closed/TOR-T32-frame-rate.md) and the
[download ticket](docs/tickets/closed/TOR-T35-download-size.md).

| What | Result |
| --- | --- |
| Download | 10.7 MB of files on the first load, 6.5 MB gzipped; 8.1 MB crosses the wire before the first level can be played. It was 15.0 MB before the models and textures were packed |
| First level playable | 1.37 s in Safari and 1.15 s in Chrome on the iPhone, on a cold first visit over Wi-Fi |
| Load on a slow phone | a stand-in, headless Chrome with the CPU slowed 4 times: 2.6 s with the network not slowed, 42 s at 1.6 Mbps and 48 s on DevTools' Slow 4G, one run each. The download is the weak point |
| Frame rate in play | iPhone 13, levels 18 and 20: 58.8 to 59.2 frames a second on average in Safari and Chrome. The bar was no second under 50. On level 18 in Safari two seconds fell under it: 48 just after the load and 47 after a win. The first second after a load runs at 7 to 21 and counts as load |
| Frame rate, worst case | with the biggest saucer standing still at the 3 heaviest spots of levels 18 and 20: 57.2 to 57.6 on average, no second under 54. The bar was 58, and I accepted the miss (TOR-T32-Q21) |
| Touch | on the iPhone 13 with iOS 27.2 a finger touching the screen costs the page one frame: 518 of 527 touches in one round, and none of the 527 lifts (WebKit bug 273336). The game draws the saucer between its simulation steps, so the next frame shows it in the right place |
| Inside a frame | in itch.io's own frame on the iPhone and the PC the game goes silent and pauses when hidden, and one tap brings it back |
| Levels | three test bots (weak, middle, strong) played all 20 levels 200 times each, and every level sits inside the band its role asks for |

## From 20 levels to more

A level is one row in a table ([src/sim/levels.ts](src/sim/levels.ts)): its goal, its clock, the size it starts
at, its roads, its patches of farm and a seed. The placement code builds the same layout from the same row every
time. `npm run bite` then plays the level with the three test bots over 200 seeds and checks each bot's result
against the band for the level's role, and `tools/row_search.ts` tries variants of a row and marks those that
meet every target. All 20 levels at 200 seeds run in 115 seconds as 48 parallel processes.

Levels 11 to 20 took [6 chats on one day](docs/tickets/closed/TOR-T22-farm-levels-11-20.md), with a sheet pick
and a phone round in them. More farm levels are more rows. A second setting, the town, needs its own models and
placement rules first. The [layout research](docs/research/layout.md) has a draft for it.

## The race and its product note

The Saucer Race is a module of its own: `src/race/` imports nothing from the 3D game, and a test fails if it
does. It needs two signals from its host: a level was finished, and a level was won. The build has an A/B
switch on the rivals' pace. A first visit is put in A or B at random and keeps it, a link with `ab=A` or `ab=B`
sets it, and every logged event carries the arm.

The [product note](docs/product-note.md) has the hypothesis, the metric and the guardrail, what 20,000
simulated races a row say, the sample a real test needs and what I would test next.

The module has not been moved into a second game. That is the first ticket after this release: a separate copy
of Sushi Parade as its second host.

## What was left out

- **A second setting.** The brief asked for two playable settings. All 20 levels are farm country (TOR-Q49).
- **The AI 3D chain on the hero.** It was never run, as told above.
- **A second first-time player.** One person played the grey-box build on day 1. The session planned for the
  finished game was cancelled (TOR-Q62).
- **A server for the events.** The log stays in the visitor's browser, so the A/B test cannot be read from real
  visitors yet. It is in the [backlog](docs/design/backlog.md).

## Not tested yet

- **No Android phone.** Every phone number here is from one iPhone 13.
- **No mid-range phone.** The slow phone above is a stand-in on a PC.
- **No first-time player on the finished game.**
- **Vibration.** No iPhone browser can vibrate, so there the buttons give the tick of a switch, which I felt in
  Safari and Chrome. Where a browser can vibrate, the game buzzes at a size step and at a win, and that was
  never felt on a device.
- **Safari's 7-day rule.** Progress survived closing the tab. Safari can delete a site's storage after 7 days of
  use without a visit, and that was not tested.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/` | the game: TypeScript on three.js. `src/sim/` is the rules and the level table, `src/view/` the 3D picture, `src/ui/` the screens, `src/meta/` credits and upgrades, `src/race/` the race, `src/bot/` the test bot |
| `docs/design/` | the vision, the [rules](docs/design/rules.md) and the backlog |
| `docs/tickets/` | the work, one file per ticket, with decisions and run logs; [the index](docs/tickets/README.md) |
| `docs/decisions/` | the decisions that span tickets |
| `docs/research/` | research files, every claim with its source |
| `docs/sessions/` | the checklists of the rounds I played, with their results |
| `docs/product-note.md` | the race's product note |
| `art/` | the cat's pictures and scripts, the interface kit, the option sheets, the sounds' sources |
| `tools/` | level batches, probes, the model and texture scripts; [tools/README.md](tools/README.md) |
| `page/` | the itch.io page kit: cover, banner, screenshots, texts and settings |
| `metrics.md` | cost and time of every chat |

<details>
<summary><b>Run it locally</b></summary>

<br>

The bought 3D models are not in this repo, so a clone runs the tests and the level batches but cannot draw the
game. With Node 24:

```
npm install
npm test           # the unit tests
npm run bite       # every level through the three test bots
```

</details>

## Credits

- **Ianis Tutunaru:** design, direction, visual picks, playtesting; built with Claude Code.
- **3D models:** POLYGON Farm and POLYGON Nature Biomes Meadow Forest by Synty Studios, bought and used under
  Synty's licence. Their files are not in this repo.
- **Engine and font:** [three.js](https://github.com/mrdoob/three.js) 0.187.0 (MIT). Fredoka (SIL Open Font
  License 1.1).
- **Motion:** clips from Mixamo.
- **Sound:** effects from [Kenney](https://kenney.nl)'s CC0 packs and from Soundtrack Loops packs, and sounds and
  music made for this game. The full list: [art/audio/game/CREDITS.md](art/audio/game/CREDITS.md).
- **Interface art:** painted by the image model in a style trained on CC0 pictures by pzUH
  ([the list](art/training/README.md)).

All rights reserved, Ianis Tutunaru. The code and the game are here to read and play, not to reuse. Third-party
parts keep their own licences.
