# TOR-T08 Layout research: how farms, towns and suburbs are laid out, and how games turn that into levels

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** TOR-T06 (closed: the decisions TOR-T06-Q5, Q10, Q15). **Settles:** the patch design the table
rebuild (TOR-T10) builds: which patches the Farm's placement script lays down, what each holds, how big it is, where
it sits from the start, and the rules that put small patches near the start, bigger ones further out and the
landmark in sight; a first draft of the city's patches for levels 11 to 20.
**Touches:** `docs/research/layout.md` (new), this file, its row in `docs/tickets/README.md`,
`docs/design/backlog.md`. Docs only: it runs beside TOR-T07 (the tickets index, rule 4).
**Skills:** `mattpocock-skills:research` (sources and labels), `design-lenses` (readability: the layout read at a
glance), `mattpocock-skills:grilling` for the question round.

## Goal

TOR-T06 found every level an even random scatter with nothing that belongs together (`src/sim/place.ts`; the
ratings in `docs/research/level-design.md`), and the user picked levels built from patches (TOR-T06-Q5) resting on
research into how real places are laid out (TOR-T06-Q10, Q15: farms too, since the Farm's patches wait on it).

1. **Research**, with a finite question list stated at the chat's start (the shared rules, "Research"), each
   question from at least two sources or NOT FOUND, and a known-gaps list:
   - How a farm is laid out: the farmstead (house, barn, sheds, yard), fields and their shapes, lanes, fences, where
     the barn and the silo stand, how far apart things are.
   - How a town and a suburb are laid out: streets and blocks, the centre and its landmark (city hall, church),
     districts, lot sizes, how density falls from centre to edge.
   - How games turn a real layout into levels: eat-and-grow games first (Katamari's scope from house to town to world,
     Hole.io's city maps, its park of small things), then others; how a layout leads the player from small to big,
     and how a landmark is kept in sight.
2. **Design the patches** for the Farm: each patch's kinds (from `src/sim/kinds.ts`), counts, footprint, and its
   ring from the start; the rules the placement script follows (small near the start, a trail of ever bigger
   things to the landmark, goal things in the first screen where TOR-T06-Q6 asks); and a first draft for the city.
3. **Question round** on the patch design; the answers logged here as `TOR-T08-Qn`.

## Facts checked when this ticket was written (2026-12-07)

- The placement script (`src/sim/place.ts`) places each kind's clusters at a random angle and distance, by size class
  rings (`MIN_FROM_START` 0.12 to 0.6 of the half width) and a row's `far` kinds from 0.55; clusters of 1 to 8
  (`kinds.ts`).
- The view shows 9, 13, 19, 28 and 38 m at steps 1 to 5 (`src/sim/tuning.ts` `viewRadius`).
- The new Farm order and roles: rules.md section 5, "The Farm's level list" (TOR-T06-Q12).

## Done when

- `docs/research/layout.md` holds the question list, each claim with its source and label, the known-gaps list, and
  the patch design (Farm in full, city as a draft) in a form TOR-T10 can build from.
- The patch design went to the user in a grilling round, and the answers are logged here.
- TOR-T10's facts are updated with the patch design's file and section.

## User steps

The question round on the patch design.

## Decisions

| Id | Decision |
|---|---|
| TOR-T08-Q1 | The landmark's `farmstead` stands up the screen from the start (within about 20 degrees of straight up), close enough that the barn shows in the first screen (about 25 m on the iPhone 13 in Safari, computed from `scene.ts`; TOR-T10 measures it on the page); a lane of ever bigger patches runs up to it, and the patches for steps 4 and 5 lie beside and beyond it, so the player meets the barn too big and grows round it. Why: the camera sees about 2.8 times further up the screen than sideways (`docs/research/layout.md`, "What the code allows"); a landmark seen from the start (Schell ch. 18; Rogers lvl 9; TOR-T06-Q4). Not taken: far out with a camera sweep at the start; far out with the edge arrow only. Round 1, 2026-12-07. |
| TOR-T08-Q2 | The farmstead is the open court: the house on the lane side of an open yard, the barn across it (about 14 to 18 m apart), sheds along the other two sides; the silo at the barn's gable end where it stands. Why: its order along the lane is the size ladder, house before barn (F1, F2, F5). Not taken: the closed U-yard; one of each by level. Round 1. |
| TOR-T08-Q3 | Between patches: grass, lanes linking the patches, and a few small things along the lanes (buckets, a walking farmer, a cart now and then); nothing else loose. The user added that the scenery packs can dress this space too: read back as scenery (trees, hedges, rocks) on the grass and lane edges, as windbreaks and hedges edge real farms, whether it can be lifted decided when the art pass uses it (backlog). Why: patches read as places when the space between them is clear (G5; Rogers lvl 9; Schell ch. 21). Not taken: a thin scatter everywhere; empty grass. Round 1. |
| TOR-T08-Q4 | The grey box gets a flat ground tint per patch type (soil under fields, gravel under yards, a lane strip), built in TOR-T10, the colours picked on a row of the arrow's pick sheet. Why: a field's or a yard's shape reads at a glance, also in TOR-T10's phone round and player 2's (Rogers lvl 9; Schell #66). Not taken: plain ground until the Synty pass. Round 1. |
| TOR-T08-Q5 | A city level starts in a park at the town's edge; streets and parking lots hold the cars, then house blocks, and the main street leads in to the square with the landmark at the centre (a direction for the city draft; its rows wait for the city pack's pick). Why: real towns grow denser toward the centre (T3, T5) and hole games start in a park (G2); it mirrors the Farm's lane to the barn. Not taken: start at the square; start in a suburb. Round 1. |
| TOR-T08-Q6 | Greenhouses first appear on level 9 (one up the screen in its first screen) and the silo on level 10, at the barn's gable end; levels 4 to 8 bring no new kind beyond the ladder's steps. Why: one new thing at a time, and the finale shows the whole farm (Rogers lvl 12). Cost: level 9 brings a new kind on a build-up level, against Linehan's easier level for a new idea. Not taken: both as background from level 4. Round 1. |

## Handoff

Done in one chat. Nothing open here: the patch design is in `docs/research/layout.md`, "The patch design", and
TOR-T10 builds it once TOR-T09 is done. Next: TOR-T09 (ready). **Model:** Opus, high effort. Next start line:
`Read docs/tickets/TOR-T09-speed-feel.md and do it.`

## Run log

### Chat 1, 2026-12-07 (Opus, high)

- **Start:** model and effort matched the header; the ticket's facts held against the code (`place.ts` rings 0.12
  to 0.6 and `far` from 0.55, clusters 1 to 8, `viewRadius` 9 to 38 m, rules.md section 5's list). Done for the
  research stated at the start: the 18 questions of `docs/research/layout.md`, each from two sources or NOT FOUND,
  with a known-gaps list.
- **Research:** three `reader` helpers, one a question group (farms 140.6k tokens, towns 142.5k, games 115.5k), and
  one `web-fetch` helper for the web quotes (91.5k). Checks: 25 of 26 farm quotes and 18 of 18 town quotes found
  in the extracted PDF text by a script that ignores line breaks and curly quotes (a made-up phrase came back NOT
  FOUND); 6 of 6 book quotes, 3 of 3 Bridson; 15 of 16 web quotes (Spelunky's "8 to 16 templates" not on the page
  cited, marked unchecked).
- **Measured from the code:** the growth budget, 552 meter points from step 1 to 5; the ground the first screen
  shows, computed from `scene.ts` (FOV 50, pitch 58): 9 m sideways, 25.5 m up (Safari with bars, 390 by 664
  assumed) to 32 m (full screen) at step 1, about 2.8 times the side; not measured on the page, so TOR-T10 measures
  it before a test leans on it.
- **Round 1:** six questions, all answered as recommended (TOR-T08-Q1 to Q6); the user's addition to Q3 (scenery
  packs) read back and sent to the backlog.
- **Close:** TOR-T10's facts and goal name the patch design and the ground tints; rules.md section 5 names the
  design under the new ids; AGENTS.md's Also line names the research. Docs only: no fresh read (the code profile).
- **Size:** peak context 247k, 22 wall minutes (20 model, 1 tools, 1 user), $10.62 with the helpers (`metrics.md`,
  usage.py, at the close).
