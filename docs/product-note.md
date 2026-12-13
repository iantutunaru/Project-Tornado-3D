# Product note: the Saucer Race

In Catvaders from Mars! the Saucer Race is a 24 hour event on top of the levels. After the first level win the
player races 4 simulated rivals, and the first to win 5 levels takes 1st place. Each level the player finishes, won or lost,
gives every rival one turn. The first 3 places pay credits.

## Hypothesis

Faster rivals make the player play more levels in a session, as long as a bad result does not send the player
away.

The build has the switch for it. In arm A a rival wins its turn as often as my weakest test bot wins that level.
In arm B the rivals fail half as often. A first visit is put in A or B at random and keeps it, and every logged
event carries the arm.

## Metric and guardrail

- **Metric:** levels played per session while a race runs.
- **Guardrail:** the share of races ending in 4th or 5th place, outside the prizes, after which the player leaves.
  In the log that is a `race_end` with place 4 or 5, then a `session_end` with no `level_start` between them.

## What the bot runs say

The race module played 20,000 races for each row, with a test bot as the player (`tools/race_batch.ts`).

| The player | The race opens on | Arm | 1st place | 4th or 5th |
| --- | --- | --- | --- | --- |
| the weak bot | level 8 | A | 32.1% | 28.4% |
| the weak bot | level 8 | B | 20.9% | 58.7% |
| the middle bot | level 2, 5, 8, 11, 14 or 17 | A and B | 99.1% or more | 0.3% or less |

B is harder for a player who fails levels. For a player who wins every level, A and B are the same walkover. So
the switch tests the hypothesis only on players who fail levels. How many real players do is not known.

## What is known about real players

One first-time player has played, on 7 December, on a grey-box build without the race. That is n = 1: a worked
example, and no test result. Level 4 failed 3 times and level 7 failed 6 times. When the planned 10 minutes
ended, the player was stuck on level 7 and frustrated ([the session](playtests/TOR-T04-player1.md)). A player like that fails levels, so arm B
would change their races. No first-time player has played the finished game.

## The sample a real test needs

The log stays in the visitor's browser, so a test first needs a small server that collects the events
([backlog](design/backlog.md)).

1. **Place real players against the bots.** About 100 tries of a level give its win rate to within 10 points at
   95% confidence. If players sit near the middle bot, the switch as built cannot move the metric.
2. **The metric.** Seeing a 10% change in levels per session at 95% confidence and 80% power takes about
   1,600 sessions with a race in each arm, assuming the spread of levels per session equals its average.
3. **The guardrail.** If 30% of races ending outside the prizes end the session (assumed), seeing a rise to 35%
   takes about 1,400 such races in each arm: about 5,000 races at the weak bot's rate in arm A.

## What follows from each result

- **More levels per session and the guardrail holds:** B's pace ships.
- **More levels, but more players leave after a bad race:** A stays, 4th and 5th get a small prize, and the test
  runs again.
- **No difference:** most players win too often for either pace to matter, and the pace has to follow the player.
- **Fewer levels per session:** A stays.

## What I would test next

Rivals paced from the player's own last 10 levels, so that a strong player also has a race to lose. The metric
and the guardrail stay. A third number joins them: the share of races the player wins, which should come out
near 1 in 3 for weak and strong players alike, where arm A puts the weak bot today.
