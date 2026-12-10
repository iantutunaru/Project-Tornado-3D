# Vision

Settled in TOR-T02 (decisions `TOR-T02-Q1`, `Q2`, `Q16`, `Q17` in `docs/tickets/closed/TOR-T02-question-round.md`;
project-wide TOR-Q15; the collectors' list, TOR-Q22; the alien cats and their clients, TOR-Q24; the screens' words and the name, TOR-T18-Q1, Q2, Q5). A change here is a
decision: log it with a new id.

## Pitch

A small flying saucer hovers over low-poly farm country (TOR-Q49). Its beam lifts things up: crops and farmers
first, then fences, tractors, houses, and at last the barn. Every lift makes the saucer bigger. Each level has a
goal and a clock. Credits from levels buy upgrades, and a limited-time race against simulated rivals pulls the
player into one more level. A 3D portrait eat-and-grow arcade game for the browser, touch first, built to drop
into a swipe-feed web portal. A comedy: alien cats collecting people and things for private clients, like trading
cards. Nobody is hurt.

## Pillars

Every feature serves at least one. **A feature that serves none is cut, and the idea goes to the backlog.**

1. **Growth you feel.** Every lift fills the size meter; every size step makes the saucer visibly bigger, and
   the world shrinks around it (TOR-T02-Q1 read with Q5). (Criteria 1, 3.)
2. **Read at a glance.** What the beam can lift now, what comes next and the goal read without text.
   (Criteria 1, 13, 15.)
3. **Short, tense, fair.** Short levels against a clock; every fail has a cause the player can see; retry is one
   tap. (Criterion 2.)
4. **A reason for one more level.** The race and the credits pull the player into the next level.
   (Criteria 10, 16, 17.)

## Target player and session

- **The swipe-feed player** (the design target): on a phone, one hand, portrait, first visit, never seen the
  game, leaves within seconds if it does not play at once. The first action is play.
- **The hiring reviewer** (the pacing check): plays on the itch.io page, phone or desktop with a mouse, for about
  5 to 10 minutes, and meets the core loop, the race, an upgrade and the rewarded ad within about 5.

## Tone

Everything the beam takes is lifted whole. People wave and flail comically and turn up as a card or in a glass
pod under the saucer. No crushing, no wreckage, no debris from homes (TOR-T02-Q17).

The saucer's crew are alien cats who collect for private clients (TOR-Q24). The beam takes what is on the client's
order, and the album shows the list; plants, rocks and things fixed to the ground are not on it (TOR-Q22). The
saucer takes the matter in, so it grows as it collects. After the mission the cargo goes to the client, so the
saucer is small again at the next level's start, and the credits are the pay plus the surplus.

The screens' words: the fiction in headings and short comic lines, plain game words on buttons, the HUD and menus;
the list is in `docs/research/name-and-sources.md`, section 2 (TOR-T18-Q2, Q5). The name on screen is "Catvaders from
Mars!" (TOR-T18-Q1).

## Out of scope

- Rivals inside a level, and hazards (backlog).
- Real in-app purchases or a real ad SDK: the shop and the ad are mock screens (`AGENTS.md`, Safety).
- Accounts: progress saves locally (criterion 4).
- A landscape layout.
- Languages other than English.
- Card trading and rarities (the album is one screen, TOR-T02-Q16).
