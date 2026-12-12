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
