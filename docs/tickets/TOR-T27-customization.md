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
