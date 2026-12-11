# The hero

The saucer's pilot: a grey alien crossed with a cat, a 2D picture inside the dome of a saucer the game builds in
code (TOR-Q44, `docs/tickets/closed/TOR-T03-hero-check.md`).

- `references/sketch-2026-12-10.png`: the user's own sketch, the start of every picture here. What must survive
  from it is listed in the ticket.

Pictures made by the local image tool come with their job file and their exact graph beside them, so each can be
re-made. No Synty file, no render or screenshot of the game and no other studio's screenshot goes into the image
tool (TOR-Q13, TOR-Q10): a job's reference pictures come from this folder only.

## Chat 1's pictures (2026-12-11, for sheet 1)

Each `make_jobsN.py` writes `jobsN*.json`; `comfy_gen.py <jobs> --lora none` (rounds 1, 2 flat, 4) or
`--lora tor/torui_1250.safetensors` (rounds 2 kit, 3, 5, 6), from the project's root, makes the pictures. The raw runs
stayed out of git; the kept ones are in `cats/`, each with its exact graph:

| Round | Makes | Kept as |
|---|---|---|
| 1 | three cats, flat | `C1` (C_txt_s23) |
| 2 | A and B with bigger heads; C's cheer and alarm; C in the kit's painting | `A1` (A2_s23), `B1` (B2_s11), `C1_cheer`, `C1_alarm` (s23), `C1_kit` (edit_s23) |
| 3 | A and B in the kit's painting; C's poses in it | `A1_kit`, `B1_kit` (s23), `C1_cheer_kit`, `C1_alarm_kit` (posed) |
| 4 | a cheer and a sulk, flat | `A1_cheer`, `A1_sulk`, `B1_cheer`, `B1_sulk` (s23), `C1_sulk` (s11) |
| 5 | round 4's in the kit's painting | `<name>_kit` |
| 6 | three cabins for behind the cat (TOR-T03-Q7) | `cabin_deck`, `cabin_dome`, `cabin_den` (s11) |

`cut.py <in.png> <out.webp>` cuts a cat off its white ground; `cut.py --check` fails on a pale rim.

## Chat 2's pictures (2026-12-11, the picked cat: C in the kit's painting, TOR-T03-Q8)

Rounds 7 and 8 (`make_jobs7.py`, `make_jobs8.py`, `--lora tor/torui_1250.safetensors`) pose the painted idle
`cats/C1_kit.png`; the kept ones are in `pilot/`, each with its exact graph:

| Round | Makes | Kept as |
|---|---|---|
| 7 | the cheer, the alarm and the sulk, four seeds each; first cheer frames | `cheer` (s23), `alarm` (s51), `sulk` (s23), `frame_wide` (f2_s11), `frame_cheer2` (cheer_s37) |
| 8 | the body with no arms; more cheer frames | `torso` (s23), `frame_duck` (s23), `frame_low` (half_s11), `frame_level` (half_s23) |

`python art/hero/pilot.py <out folder>` (about 100 s) makes everything the game needs from them: `parts/`, the puppet's pieces
and faces on one 1024 square (cut by `layers.py`), and `poses/`, the six pictures (idle, blink, cheer, alarm, sulk, the sulk's blink) and
the cheer's frames. The eyelids and the blink are drawn in code; the nose the image tool dropped from five pictures is set
back from the cheer. Checks: `layers.py --check` (the parts stacked give the idle back), `pilot.py --noses` (every pose has
its nose).

## In the game (chat 3, 2026-12-11, TOR-T03-Q9)

`python art/hero/pack.py <pilot.py's out folder>` writes what the game loads: `src/ui/pilot/` (the puppet's parts with their places, the
den) and `src/view/pilot_poses.webp` (the dome's four poses and, for the calm cat and the sulk, their shut eyes: six cells, three to a row). The cheer's chest and two arms are cut out of `pilot/cheer.png`
(`pilot.py`, `cheer_arms`). `python art/hero/check_refs.py` fails when a job names a reference picture outside this folder.
