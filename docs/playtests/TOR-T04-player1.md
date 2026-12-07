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

(After the session: each note as said, which came first and unprompted, the problem behind it, the hypothesis and
its check.)

## Verdict

(After the session: each question's prediction against what happened.)

## Filed

(After the session: where each note went: this verdict, the backlog, a ticket that owns it.)
