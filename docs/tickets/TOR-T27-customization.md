# TOR-T27 Customization: saucer looks and cat hats unlocked by stars

**Model:** Opus, high effort. **Size:** 1 chat; 3 [I] (chat 1).
**Depends on:** TOR-T30 (stars), TOR-T25 (home), TOR-T23 (the saucer's drawing); the hats also on TOR-T03 (the
cat). **Settles:** three or four looks the player unlocks with stars and wears (TOR-Q29).
**Touches:** `src/ui/`, `src/meta/`, the saucer's files in `src/view/`, `art/sheets/`, `art/generated/`, this
file, its row in `docs/tickets/README.md`.
**Skills:** `image-pipeline`, `design-lenses`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

The user's "character/ufo customization?" (the planning chat, 2026-12-10), decided as TOR-Q29: stars unlock three
or four saucer looks and cat hats; they cost no credits, so the price plan the clocks rest on stays. The last
ticket before the page: the first to be left out if the user stops earlier (TOR-Q23).

## Facts to check when the chat starts

- What the saucer is drawn from by then (TOR-T23) and whether the cat stands in the dome (TOR-T03): a hat needs
  the cat; a saucer look does not.
- Since TOR-Q44 (2026-12-10) the cat is a 2D picture and the saucer is built in code from numbers (TOR-T03-Q4): a
  saucer look is a set of those numbers, and a hat is drawn onto the cat's pictures or added as a layer, by the
  way of moving TOR-T03 picked (TOR-T03-Q2). A hat has to show in the dome at 8 to 16 px, in the call window and
  on the cards.
- How many stars the twenty levels give (TOR-T30), so the unlock steps can be set from it.

## Done when

1. A sheet of the looks at game size is picked.
2. A screen reached from home shows the looks, which are unlocked and at how many stars; a pick is saved and worn
   in the level.
3. A test: a pass case (the look unlocks at its star count and not one star earlier) and a fail case.
4. The frame bar holds with each look. The read of the diff is done.

## User steps

A question round, the sheet's pick, a look on the phone.

## Decisions

| Id | Decision |
|---|---|
| TOR-T27-Q1 | 2026-12-12. **Three saucer looks and three hats** (the user: "A"): six unlocks; today's teal saucer and no hat stay free; looks only, nothing in play changes. About 20 to 40 KB a hat [I], against about 4.5 MB free. Pillar 4; Schell #46 Reward, ch. 13 (expression is a reward of its own); Sellers ch. 7, "Habituation and Utility". Not taken: three or four in all; four of each. |
| TOR-T27-Q2 | 2026-12-12. **One ladder, hat and saucer by turns, at 5, 12, 20, 28, 38 and 50 stars** (the user: "agreed"). From the bots' measured totals (run log, chat 1): a first-timer reaches 5 about level 3 and 12 about level 6 or 7, inside a reviewer's 5 to 10 minutes; the low bot 20 about level 10, 28 about level 15; 38 and 50 ask for practised play or replays (the middle bot about levels 13 and 17). Pillar 4; Schell #46 Reward, ch. 13 (caution, TOR-T30-Q11: star gates breed grinding, so only the last two sit past one ordinary run). Not taken: all six inside one ordinary run (top step about 34); two ladders. |
| TOR-T27-Q3 | 2026-12-12. **A hat comes first, at 5 stars** (the user: "a hat"): the cat is big on the win card that gave the stars, where a saucer look shows only in the next level at 24 to 45 px. So the ladder reads hat 5, saucer 12, hat 20, saucer 28, hat 38, saucer 50. Pillar 2; Schell #63 Feedback, ch. 15. |
| TOR-T27-Q4 | 2026-12-12. **Home reaches the looks screen by a round button with a hat beside the big cat, and by a tap on the cat** (the user: "agreed"); the button carries the green mark while a look is unlocked and not yet seen. The four tiles stay (a fifth would not fit at 86 px). Pillar 2; Rogers lvl 8, placement; Schell #62 Transparency, ch. 15. Not taken: a fifth tile at about 68 px; the cat's tap alone. |
| TOR-T27-Q5 | 2026-12-12. **The unlock moment: a line on the win card ("New hat: ...") and the mark on home's button; the new look is not worn by itself** (the user: "agreed"). Pillar 4; Schell #85 The Avatar, ch. 20; Schell #63 Feedback, ch. 15. Not taken: the new look worn at once. |
| TOR-T27-Q6 | 2026-12-12. **A saucer look changes shape and colour together** (the user: "agreed"): sheet 1's S1 (the user's sketch) and S3 (the toy) shapes and a new one, each in colours of its own, about six candidates on the sheet for three places, shown at game size; no red (the last seconds and the barns, TOR-T03-Q8). Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Schell #46 Reward, ch. 13. Not taken: colour alone; shape alone. |
| TOR-T27-Q7 | 2026-12-12. **Six hats on the sheet for three places, and the references** (the user: "agreed"): a straw farm hat, a propeller beanie, a little top hat, a crown, a flower ring, a party hat; each painted by the image tool in the kit's painting (`tor/torui_1250`), from text only, one bright solid colour, sitting between the antennae; shown in the dome at 8 to 16 px, in the call and on the cards. The user sent no references: the references are the cat's own pictures and the kit; what must survive from them: the cat's dark teal outline and soft painted highlight, a shape that reads at 3 to 6 px apart from the antennae, nothing over the eyes. Pillar 2; Schell #67½ Metaphor, ch. 15; Rogers lvl 8, "Icons". |
| TOR-T27-Q8 | 2026-12-12. **The hats: straw hat at 5, propeller cap at 20, crown at 38** (the user: "agreed", sheet 1's pick 3 and 4). The straw hat and the propeller cap read best in the dome at game size; the crown reads in the call and on home and says "top step". Pillar 2; Rogers lvl 8, "Icons" (read by silhouette); Schell #46 Reward, ch. 13. Not taken: the flower ring (reads better than the crown in the dome), the top hat (its black is lost on the dome's dark floor), the party hat (a thin point in the dome). |
| TOR-T27-Q9 | 2026-12-12. **The looks screen is layout A: two rows by kind** (the user: "A", sheet 1's pick 5): saucers above, hats below, each row free look first, a locked tile dimmed with its lock and star count, the worn one with the gold ring and a tick, the newest open one not yet seen with the green mark, the cat in its saucer as worn over the tiles (`art/sheets/TOR-T27-looks.ts`). Pillar 2; Rogers lvl 8, placement; Schell #62 Transparency, ch. 15. Not taken: B, one ladder of eight in star order. |
| TOR-T27-Q10 | 2026-12-12. **TOR-T27-Q3 stands, on home instead of the win card** (the user: "agreed"). Q3's reason was the cat big on the win card; since TOR-T34-Q12 the win card shows no cat. The cat is big on home, the screen after the win card's Home button, and on the fail card, so a hat still shows big before a saucer would. Pillar 2; Schell #63 Feedback, ch. 15. |
| TOR-T27-Q11 | 2026-12-12. **The saucers: S1 in pink at 12, S3 in sun yellow at 28, S4 in violet at 50** (the user: "agreed, but swap pink and violet", read back: "swap the colours please"; sheet 1's picks 1 and 2). `SAUCER_LOOKS` `S1-pink` and `S4-violet` (the colours of sheet 1's S4 pink and S1 violet), seen at game size on sheet 1's section "After your picks": the pink disc reads on the road, the grass and the soil, the violet bell at every size. Simplest shape first, the bell with the most parts last. Pillar 2; Schell #66 Channels and Dimensions, ch. 15; Schell #46 Reward, ch. 13. Not taken: S1 violet and S4 pink (the recommendation); silver and navy (fade on the road, dark on soil); gold (the same hue as sun yellow). |

## Handoff

Chat 2 placed the hats and made sheet 1 (`art/sheets/TOR-T27-sheet1.html`, opens from the file); the user picked TOR-T27-Q8
to Q11. Stopped past its quiet zone (about 275k) with one read-back open. Size stays 3 chats [I]: chat 3 is the build and the phone round.

**Open, in order:**

1. **Read back one answer before the notice is built** (picks 1 and 2 were read back in chat 2: TOR-T27-Q11).
   - The user also wrote "we need a way to notify the player once a new hat or skin is unlocked". TOR-T27-Q5 decided it: a line on
     the win card ("New hat: ...") and the green mark on home's looks button, plus the green mark on the new tile (Q9). Read back
     whether that is enough, or the user wants more; the chat's recommendation: the win card's line with the new look's small
     picture beside it (the win card has room above its title on the iPhone 13: sheet 1's win card shot), since the card no longer
     shows the cat (TOR-T34-Q12). Ask it in a grilling round with `design-lenses`; log the answer.
2. **The build** (Done when 2, 3), as the chat 1 hand-over set it, with the picks: a pure `src/meta/looks.ts` (the ladder of
   Q2, Q3, Q8, Q11: hat straw 5, saucer S1-pink 12, hat propeller 20, saucer S3-sun 28, hat crown 38, saucer S4-violet 50; what is unlocked at a star total; what a win's stars newly unlock) and its test (a look unlocks at its count and
   not one star earlier, and a case that must fail); the worn saucer and hat and the looks seen in `src/meta/save.ts` (`readProgress`:
   an unknown or locked id reads as the default); the looks screen `src/ui/looks.ts` as layout A, from `art/sheets/TOR-T27-looks.ts`
   (its tiles' pictures are drawn there from sheet 1's PNGs; the game draws them itself: the saucer tile with its own texture, see
   the gotchas); reached by a round hat button beside home's cat and a tap on the cat, with the green mark (Q4); the unlock notice
   as read back; `src/main.ts` passes the worn look to `view.wearSaucer`, `view.wearHat` and `wearHat`; the unpicked candidates
   leave (`SAUCER_LOOKS`, `HATS`, `src/ui/pilot/hat_<id>.webp`, `URLS` in `src/ui/hatPictures.ts`; the sheet keeps its pictures);
   `?saucer=` and `&hat=` stay as test holds, added to `AGENTS.md`'s Builds line.
3. **The phone round** (Done when 4): the frame bar with each look on level 20, which sits just under 58 fps in both builds
   (TOR-T35); a look adds no mesh and a hat no draw, S4 adds 12 lamps and 3 pods. Then the read of the diff and the close.

**Gotchas:**
- The tests run TypeScript unbuilt with no loader for pictures: a module a test imports must not import a `.webp`. So `hats.ts` is
  pure and `hatPictures.ts` holds the pictures; `hats.test.ts` reads the hats' sizes from their WebP headers.
- `Saucer.showPose` moves the poses texture's offset: a second saucer drawn at once (a tile) needs its own texture.
- `Puppet.hat` left undefined shows the hat the player wears; null shows none; a hat set there shows that one.
- A hat's whole box must stay inside the cat's 1024 square (`hats.test.ts`): the dome's cells are 128 px with the head's top at 29.
- Sheet 1's shots: `node art/sheets/TOR-T27-shots.mjs <base> <list.json> <out>` on a running dev server (port 5181), then
  `python art/sheets/TOR-T27-crops.py <out>`. The game's page staged with `&stage=0,0,<step>&live` at size 5 on level 15 wins the
  level within a second: level 20 holds it. The first page of a fresh browser may show a card's flight (the album), so a run starts
  with a page it throws away. The win card has no cat (TOR-T34-Q12).

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T27-customization.md and do it.`

## Run log

- **Chat 1** (2026-12-12, Opus, high; a ticket chat of the coordinator run `local_845a9207`). The facts checked
  against the code before the question round:
  - The saucer is built from one `SaucerLook` (`src/view/saucer.ts`: colours, the dome's share, two lathe
    profiles, lamps, legs); `new Saucer()` in `src/view/scene.ts` takes the default `SAUCER`. Sheet 1's S1 and S3
    shapes and silver, navy and red colours are in `art/sheets/TOR-T03-saucer.ts`. A look is a set of numbers, as
    the ticket says.
  - The cat stands in the dome as a sprite of `src/view/pilot_poses.webp` (six cells, `POSE_CELL`); in the call,
    on the cards, home and the ad it is the puppet (`src/ui/puppet.ts`, TOR-T03-Q9), whose header already says
    a hat is one more part on the head. So a hat is a puppet part and, in the dome, a layer on the pose picture.
  - Stars: 1 to 3 a level, 60 in all (`src/meta/stars.ts`, `starTimes.ts`). Measured with a scratch script on the
    bots (`playOnce`, the expected upgrades, the real clocks, seeds 1 to 200, stars on a win): the low bot's first
    wins total 7.1 by level 3, 13.6 by 7, 18.6 by 10, 26.6 by 15, 34.9 by 20; the middle bot's 8.9, 20.5, 29.3,
    44.0, 58.5. The user's own first tries on levels 1 to 3 gave 5 (TOR-T30-Q10).
  - Home's four tiles are 86 px with 8 px gaps (`src/ui/meta.css`), 368 px of the iPhone 13's 390: a fifth does
    not fit at that size.
  - The question round (TOR-T27-Q1 to Q7, all as recommended). Six hats painted (`art/generated/tor_t27/`, the kit's
    style model, twelve jobs at about 6 s each, seed 11 kept for all six; cut-outs checked with `cutout.py`, at most
    0.72% of an inside lost, the flower ring by the edge flood fill). In the game (853c2cc): `SaucerLook` with rings and
    hoops as numbers and `setLook`, six candidate looks, the belly by the hull's depth, the hat on the puppet's head and
    on each dome pose cell, `?saucer=` and `&hat=` to hold one. Checked: npm test 402 of 402, tsc clean (`saucer.test.ts`
    still passes on the default look, so its numbers and draws held); the gold S4 and the straw hat seen in play on level 3
    in the dev build. Not judged: where the hats sit. Peak context about 270k; no helper agents.
- **Chat 2** (2026-12-12, Opus, high; a ticket chat of the coordinator run `local_845a9207`). The hats placed on
  `art/sheets/TOR-T27-hats.html` (each hat on the four moods, at 64 px, on the six dome cells and at 16 px): first guesses sat high
  and small, one round of lower and wider numbers read as worn. Measured: the party hat's top at -49 of the cat's 1024 square (6 px
  over a 128 px dome cell, cut off and drawn into the cell above), the propeller cap's at -9; both made smaller, and
  `hats.test.ts` keeps every hat inside the square (failed on the propeller cap's -9, passes now). Sheet 1 made from 92 shots of the
  game's own page (staged at sizes 1, 3, 5 on levels 3, 8, 20; the call; home after a win by the high bot; the fail card) and the
  working pages (close-ups in L1s light, the puppet, the two layouts in the game's own pieces). Found: the win card shows no cat
  since TOR-T34-Q12, the reason TOR-T27-Q3 rested on (read back, TOR-T27-Q10). Seen at game size: silver fades on the road and
  turns pinkish in level 20's light, navy is dark on dark soil, sun yellow (hue 45) and gold (43) look alike. Checked: npm test
  403 of 403, tsc clean (e5c1796, 59393a3). The user's picks: Q8 to Q11 (picks 1 and 2 read back: the colours swapped; `S1-pink` and `S4-violet` added and seen at game
  size). The unlock notice waits on a read-back (hand-over). Peak context about 265k; no helper agents.
