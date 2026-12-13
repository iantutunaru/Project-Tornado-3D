# Product note: the Saucer Race

The Saucer Race is a 24 hour event on top of Catvaders from Mars!. After the first level win the player races
4 simulated rivals, and the first to win 5 levels takes 1st place. Each level the player finishes, won or lost,
gives every rival one turn. 1st, 2nd and 3rd pay credits, which buy upgrades. Every race screen says the rivals
are simulated.

## Hypothesis

Rivals who keep closer to the player make the player play more levels in a session, as long as a bad result does
not send the player away.

The build has the switch for it. In arm A a rival wins its turn as often as my weakest test bot wins that level.
In arm B the rivals fail half as often. A first visit is put in A or B at random and keeps it, a link with `ab=A`
or `ab=B` sets it, and every logged event carries the arm.

## Metric and guardrail

- **Metric:** levels played per session while a race runs.
- **Guardrail:** the share of races ending in 4th or 5th place, outside the prizes, after which the player leaves.
  In the log that is a `race_end` with place 4 or 5, then a `session_end` with no `level_start` between them.

## What the bot runs say

The race module played 20,000 races for each row, with a test bot as the player
(`node tools/race_batch.ts --rates docs/tickets/TOR-T05-bite-rates.json --starts 2,5,8,11,14,17`).

| The player | The race opens on | Arm | 1st place | 4th or 5th |
| --- | --- | --- | --- | --- |
| the weak bot | level 2 | A | 37.6% | 13.5% |
| the weak bot | level 2 | B | 30.5% | 37.7% |
| the weak bot | level 8 | A | 32.1% | 28.4% |
| the weak bot | level 8 | B | 20.9% | 58.7% |
| the middle bot | levels 2 to 17 | A and B | 99.1% or more | 0.3% or less |

B is harder for a player who fails levels: from level 8 that player ends outside the prizes in more than half the
races. For a player who wins every level, A and B are the same walkover. The middle bot wins nearly every level
once it owns the upgrades the prices plan for, and rivals paced from a weaker bot cannot catch it. So the switch
tests the hypothesis only on players who fail levels. How many real players do is not known.

## What is known about real players

One first-time player has played, on 7 December, on the grey box, before the race and the upgrades were built.
That is n = 1: a worked example, and no test result. The first drag came 8.2 s after the game showed, and level 1
took 22.7 s. Level 4 failed 3 times and level 7 failed 6 times. Every retry came within 3 s, and after the sixth
fail on level 7 the player stopped, frustrated ([the session](playtests/TOR-T04-player1.md)). A player like that
fails levels, so arm B would change their races. No first-time player has played the finished game, and nobody
has checked that the weak bot plays like a first-timer.

## The sample a real test needs

The log stays in the visitor's browser, so a test needs a small server that collects the events. It is in the
[backlog](design/backlog.md).

1. **Place real players against the bots first.** About 100 tries of a level give its win rate to within 10 points
   at 95% confidence. If players sit near the middle bot, the switch as built cannot move the metric.
2. **The metric.** Seeing a 10% change in levels per session at 95% confidence and 80% power takes about
   1,600 sessions with a race in each arm. This assumes the spread of levels per session equals its average,
   which nobody has measured.
3. **The guardrail.** If 30% of races ending outside the prizes end the session (assumed), seeing a rise to 35%
   takes about 1,400 such races in each arm. At the weak bot's rates in arm A that is 5,000 to 10,000 races, so
   the guardrail takes the longest to read.

## What follows from each result

- **B raises levels per session and the guardrail holds:** B's pace ships, and the next test moves the rivals
  closer still.
- **B raises levels per session and more players leave after a bad race:** A stays. The bad result gets softer
  first, for example a small prize for 4th and 5th, and the test runs again.
- **No difference:** most players win too often for either pace to matter. The pace has to follow the player,
  which is the next test.
- **B lowers levels per session:** A stays.

## What I would test next

Rivals paced from the player's own last 10 levels, so that a strong player also has a race to lose. The metric
and the guardrail stay the same. A third number joins them: the share of races the player wins, which should
come out near 1 in 3 for weak and strong players alike, where arm A puts the weak bot today.

## One limit, measured

On the iPhone 13 with iOS 27.2 a finger touching the screen costs the page one frame: 518 of 527 touches in one
round, and none of the 527 lifts (WebKit bug 273336). No cure from the page's side is known. The game draws the
saucer between its simulation steps, so the frame after the touch shows it in the right place.
