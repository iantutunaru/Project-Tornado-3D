# Look references

The user's reference screenshots for the game's look, brought on 2026-12-07 before pick round 1 (the brief's
"Looks" section asks for 3 to 5; TOR-Q10). They are screenshots of other studios' games, so the image files stay
out of git: they are in `art/references/screens/` on the user's disk only, and this list is what the repo keeps.
They are look references, never art sources: nothing from them is copied, traced or fed into an AI tool.

| File in `screens/` | Game, as the user named it | What it shows |
|---|---|---|
| `ref-1-sims4-garden.webp` | The Sims 4 | A garden with greenhouses, flower beds and three characters at work, in autumn colours; no HUD |
| `ref-2-mario-party-mall-board.webp` | Mario Party Jamboree | A whole board seen from above: a pastel shopping mall on two floors under a glass roof; no HUD |
| `ref-3-mario-party-race-board-hud.webp` | Mario Party Jamboree | Play on a race-track board, seen from above and behind, with the HUD: goal counter top left, turn counter top right, a row of player panels along the bottom |
| `ref-4-sims4-kitchen-ui.webp` | The Sims 4 | Play in a kitchen with the UI: a mood and conversation panel at the top, a notice top right, a hint bar and time controls at the bottom |
| `ref-5-sims4-office-needs-ui.webp` | The Sims 4 | Play in an office seen from above, with the UI: a conversation panel at the top, a needs panel of six green bars bottom right, the character bar bottom left |
| `ref-6-sims4-fenced-house-ground.webp` | not named (2026-12-08, TOR-T10-Q6) | A house in a white-fenced yard from above: bright lawn, a cobbled path, pale paving along the street; the ground tints' reference |
| `ref-7-sims4-castle-court-ground.webp` | not named (TOR-T10-Q6) | A castle's court: gravel paths, clipped hedges, deep green lawn, a brick-red drive; the ground tints' reference |
| `ref-8-sims4-cottage-yard-ground.webp` | not named (TOR-T10-Q6) | A cottage yard: grey-green cobbles, lush grass, dark wooden fences; the ground tints' reference |
| `ref-9-space-mission-race.png` | not named (gathered 2026-12-08, TOR-T05-Q12, Q27) | The race's panel in portrait: five rockets climb five vertical lanes, the player's lane first, a chest at the top, the goal in one line |
| `ref-10-flower-climb-race.png` | not named (TOR-T05-Q12, Q27) | Five ladders with the racers' avatars and names at the foot, chests marked 1st, 2nd and 3rd on top, a countdown chip below |
| `ref-11-farmers-race.png` | not named (TOR-T05-Q12, Q27) | Five horizontal lanes of tractors, chests for 1st to 3rd at the finish line, a countdown chip and a big Play button |
| `ref-12-airship-race.png` | not named (TOR-T05-Q12, Q27) | Five lanes with the player's row set apart ("You", its own colour), the goal number at the finish, chests for 1st to 3rd |
| `ref-13-holeio-splash.png` | Hole.io (the user's, 2026-12-10, TOR-T24-Q7) | The splash screen: the logo over a painted city, a loading ring |
| `ref-14-holeio-home.png` | Hole.io | Home: an island diorama, coin and ticket pills with "+", a settings disc, a no-ads badge, a big green "Level 2" button with a cream rim, a tab bar of three rendered icons |
| `ref-15-holeio-holes-classics.png` | Hole.io | The skins shelf: tabs with counts, skins under glass domes with locks, a yellow "Unlock Random" ad button |
| `ref-16-holeio-holes-specials.png` | Hole.io | The same shelf, "Specials" tab: green price buttons under each dome |
| `ref-17-holeio-play-size10-pops.png` | Hole.io | Play: the HUD row (clock dial with an emptying ring, a points pill bar, a settings disc), a skull counter, the goal banner, "+1" pops over the hole, the size bar and "Size 10", the floating stick, edge triangles |
| `ref-18-holeio-play-size10-big-building.png` | Hole.io | Play: a building too big to fall lies over the hole |
| `ref-19-holeio-play-size10-see-through.png` | Hole.io | Play: a too-big building drawn see-through over the hole |
| `ref-20-holeio-win-card.png` | Hole.io | The win card: "Well Done!" in yellow with an orange outline over the dimmed world, confetti, a coin pile with "200", a bar "2/15" to a locked island, a green "Continue" low on the screen |
| `ref-21-holeio-play-size7-see-through.png` | Hole.io | Play at size 7: a see-through building, people on its roof |
| `ref-22-holeio-play-size7-tip.png` | Hole.io | Play: a building tipping in across the rim, "+1" pops |
| `ref-23-holeio-play-size8.png` | Hole.io | Play at size 8: a building block falling in, the size bar just emptied |
| `ref-24-holeio-play-size8-volume.png` | Hole.io | Play at size 8, with the phone's volume slider over the left edge |

ref-9 to ref-12 are race screens from games of the genre, gathered for the race's screens (TOR-T05 chat 2; the user
brought none), from https://www.gamerefinery.com/how-mobile-game-developers-are-driving-player-engagement-with-race-events/
(the files under `wp-content/uploads/2023/06/`).

## What must survive from them

**The world (ref-1 to ref-8; TOR-T12-Q3, 2026-12-09; the assistant looked at ref-1, ref-2 and ref-6):**

1. A calm ground that lets the things on it stand out (ranked first: colour stays free to mark the goal and what
   the beam can lift).
2. Saturated, clean colour with lush greens.
3. Soft daylight with soft shadows, nothing near black.
4. Tidy, toy-like shapes that read from above.

Not carried over: The Sims 4's fine texture detail (Synty's models are flat-coloured) and ref-2's pink pastel
palette. The hero: none yet. The UI: ref-13 to ref-24, the user's Hole.io screens; what must survive from them is TOR-T24-Q7, in `docs/tickets/closed/TOR-T24-ui-kit-hud.md`.

**The race's screens (ref-9 to ref-12; TOR-T05-Q13):** one lane per racer, the player's lane set apart ("You", its
own colour); the goal in one line at the top; the countdown as a small chip; the prizes for 1st to 3rd at the
finish; each racer drawn as the game's own vehicle, a small saucer, moving up its lane; one big button. Left out:
the landscape panel with a character beside it, and real-looking player faces (TOR-T05-Q14).
