# TOR-T27 Customization: saucer looks and cat hats unlocked by stars

**Model:** Opus, high effort. **Size:** 1 chat.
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

## Handoff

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
