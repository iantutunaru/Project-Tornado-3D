# The hero

The saucer's pilot: a grey alien crossed with a cat, a 2D picture inside the dome of a saucer the game builds in
code (TOR-Q44, `docs/tickets/TOR-T03-hero-check.md`).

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
