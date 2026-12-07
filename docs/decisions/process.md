# Process decisions

The user's decisions on how this project is set up and run. Newest at the bottom; ids never reused.

| Id | Date | Decision |
|---|---|---|
| TOR-Q01 | 2026-12-07 | Profile: **code**. The assistant builds the game (HTML and TypeScript), its tickets, decisions and tests. |
| TOR-Q02 | 2026-12-07 | Name **Project Tornado 3D** (working title), and the description and Safety section in `AGENTS.md`, drafted from the game brief the user pointed to (`docs/brief.md`): a 3D eat-and-grow arcade game for the browser with one limited-time race event as its own module, a portfolio game for AI prototyping roles at mobile game studios; done when all nineteen acceptance criteria are met within 5 working days and the itch.io page is live. Safety: no studio and no studio's game is named as the target; Synty source files and other bought assets stay out of git and out of every AI tool; secrets only in `.env`; the user publishes; no real payment or ad SDK; no link to the agent setup; the live Sushi Parade stays untouched. |
| TOR-Q03 | 2026-12-07 | Id prefix **TOR** (`TOR-Txx`, `TOR-Qnn`); the only sibling project uses `SB`. Not taken: `TD` (reads as "tower defense" in a game project). |
| TOR-Q04 | 2026-12-07 | Game: **yes**. The game's design (rules, fail rule, growth tiers, level curve, the event, playtests) is decided here; the Game design list is in `AGENTS.md`. |
| TOR-Q05 | 2026-12-07 | Testing: the user tests by hand in **the browser on the PC and on the phone** (the brief names the phone: an iPhone 13); `docs/sessions.md` keeps its "On a phone" block. |
| TOR-Q06 | 2026-12-07 | Riskiest assumption, from the brief ("Suggested first tickets", item 2): **a converted Synty block, loaded in the browser on the user's iPhone 13, meets the bars** (playable within about 3 s; an average of at least 58 fps over 30 s with no second under 50). The phone check tests it in two 3D libraries; if it fails, the 3D premise changes before anything is built. |
