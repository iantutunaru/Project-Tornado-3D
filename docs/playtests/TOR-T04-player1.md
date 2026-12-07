# Playtest 2026-12-07: player 1 on the grey box

The first of the two booked first-time players (TOR-Q09), ten minutes on their own phone with the grey box, by the
`playtest-plan` skill's script (TOR-T04-Q6, Q24 to Q27). The user runs it; the checklist is
`docs/sessions/TOR-T04-r3.md`.

## Plan

Playtest 2026-12-07, a first-time player. Build: production build of commit 309179f's sources (no "Drag to fly" on level 1's title, TOR-T04-Q29), preview server on
the PC (port 4180), reached over the user's Wi-Fi. Level: a first visit (private tab), so level 1 with the title;
the player goes as far as they get. No test bot, no `?ab=` (a random arm, recorded). About 10 minutes of play, then
seven questions.

**Questions, each with its prediction (written before play, TOR-T04-Q25):**

1. Does a first-time player start without help? I expect the first drag within 5 s of level 1 showing (the log:
   `first_tap` ms minus `playable` ms). The user taps Go and hands the phone over at once, so the 5 s hold about a
   second of hand-over.
2. Can they tell what can be swallowed? I expect level 1 won on the first try in under 15 s (`level_complete`,
   `try` 1, `seconds`), and that they could tell what was too big by level 3 (question 7's answer, read with the levels beside the
   user's T marks, since question 7 does not ask by which level).
3. Does the pace hold them? I expect the first "Time's up" on level 3 or 4 (`level_fail`), Retry tapped within 5 s
   of it (the next `level_start`), and a yes to "keep playing?" at 10 minutes.

**Also from the log (for TOR-T06, TOR-T04-Q20):** each level's time and tries, against the middle bot's medians
and the user's own round r2 times.

**Batch questions:** none new. The win rates per level and skill are TOR-T04's bite batch (`npm run bite`); the
middle bot's match against real players is TOR-T06's.

## Notes sheet (the user fills it in during play)

During play, one mark per moment, with the level number and a few words:

| Mark | When |
|---|---|
| C, confused | they did not know what was happening or what to do next |
| S, surprised | something they did not expect, good or bad |
| F, frustrated | they wanted to do something and could not |
| B, bored | waiting, nothing worth doing |
| T, too big | they steered at something too big to swallow |

After play, the seven questions, read out in this order, the answers typed word for word (TOR-T04-Q26):

1. What was the most frustrating moment?
2. What was your favourite moment?
3. Was there anything you wanted to do and couldn't?
4. If you had a magic wand, what would you change?
5. What were you trying to do?
6. How would you describe this game to a friend?
7. Were there any moments when you couldn't tell what you could swallow and what was too big?

## Notes

As the user wrote them (`docs/sessions/TOR-T04-r3.md`, Results); R2 is the user's summary of the session, so it
came first and unprompted; R5 is player 1's answers.

1. **The saucer is too slow.** R2 "the speed of the craft (it was too slow and didn't feel like piloting a UFO)";
   R5.3 "Move faster"; R5.5 "Trying to move faster or collect more objects". Three times, the first unprompted.
   Problem: flying feels sluggish, not like a UFO. Hypothesis: the base speed (`src/sim/tuning.ts`) is set for the
   clocks, not for the feel, and the speed upgrade that would lift it cannot be bought in the grey box [I]. Check:
   a speed variant in the next playtest; any base speed change refits every clock (the bite batch).
2. **Some levels too hard; frustrated at the end.** R2 "some levels were too hard overall"; R3 "Player was
   frustrated in the end"; R5.1 "When level couldn't be completed". The log: level 4 failed 3 times, level 7 six
   times, both one-landmark goals (a barn, a silo). Hypothesis: from level 4 the clocks assume upgrades the grey
   box cannot sell, and landmark levels hide their one goal thing in a big world; with no upgrades the low bot wins
   level 7 1% [I]. Check: the no-upgrade column of the bite batch (done, above); real players with the shop.
3. **What to collect is unclear at times.** R2 "sometimes it was hard to understand what to collect"; R5.7 "Yes,
   in the beginning". The log: the first drag 8.2 s after the game showed, level 1 in 22.72 s. Problem: the goal
   is not read from the world. Hypothesis: the goal is only text and a square in the top bar ("Farmers 0/5"), and
   the white goal things do not say "these" [I]. Check: the next first-time player with a goal cue.
4. **The silo looked taller than the saucer.** R5.7 "Silo on last level was taller than the UFO". Problem: the
   size gate is read by height against the saucer, while the sim reads the beam's width against the footprint
   (TOR-T04-Q2). Hypothesis: a class 5 primitive stands above the saucer's hover height at step 5, so it looks
   unliftable when it is [I]. Check: a view shot at step 5 beside a silo.
5. **The looks.** R2 "2D squares for objects and objects being highlighted in white"; R5.4 "Better graphics". The
   grey box's primitives and white goal marker are placeholders (TOR-T04's Goal); the goal marker's look is in the
   backlog. Check: none needed before the Synty pass.
6. **What works and what the game is.** R5.2 "When collecting items and passing levels"; R5.6 "Collect items as
   you go". Player 1 describes collecting, not growing [I]: watch for it with player 2.

## Verdict

1. **Starting without help: missed.** Predicted the first drag within 5 s of the game showing; it came at 8.2 s
   (a touch without a drag about 5.4 s in, [I]). No "Drag to fly" since TOR-T04-Q29.
2. **Telling what can be swallowed: missed.** Predicted level 1 on the first try under 15 s: first try, but 22.72 s.
   Question 7: "Yes, in the beginning", and the silo on level 7.
3. **The pace: partly.** The first "Time's up" on level 3, as predicted; every Retry within 5 s (0.8 to 2.8 s), as
   predicted; at 10 minutes not a yes: frustrated, stuck on level 7 after 6 fails.

## Filed

The user's picks, round 9 (TOR-T04-Q30 to Q33):

- Notes 1 and 2 (too slow, too hard): TOR-T06, its "Inputs from player 1" (TOR-T04-Q30).
- Note 3 (what to collect): TOR-T06, the same list; the backlog's goal marker and start cue entries (TOR-T04-Q31).
- Note 4 (the silo's height): a backlog candidate, "Liftable things read as liftable" (TOR-T04-Q32).
- Note 5 (the looks): the backlog's goal marker entry (TOR-T04-Q33).
- Note 6 (collecting, not growing): a question for player 2's session, listed in TOR-T06's inputs for the
  reading of what the game is about.
- The verdict's three questions: answered above; questions 1 and 2 are asked again with player 2.
