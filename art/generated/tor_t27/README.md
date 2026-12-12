# TOR-T27's hats

The six hat candidates of TOR-T27-Q7, made in chat 1 (2026-12-12). `make_jobs1.py` writes `jobs1.json` (six hats, seeds 11
and 23, from words only); run from the project's root:
`python <image-pipeline>/scripts/comfy_gen.py art/generated/tor_t27/jobs1.json --lora tor/torui_1250.safetensors --out art/generated/tor_t27/r1 --cutout`
(about 6 s a job). The raw run `r1/` stays out of git; each hat is re-made from `jobs1.json` with its seed, and the exact
graph of each kept one (seed 11 for all six) is in `picks/`.

Cut: `cutout.py cut r1/<hat>_s11.png --tool-cut r1/<hat>_s11_cut.png --out r1/<hat>_s11_final.png --trim` (the image
pipeline skill's): the cut-out tool's cut for five, the edge flood fill for the flower ring (the tool took 16.7% of its
inside); none lost more than 0.72% of its inside. `finals.py` shrinks them to `src/ui/pilot/hat_<id>.webp` (longer side
320 px, 14.5 to 30.6 KB each); with no ids it makes the three picked (TOR-T27-Q8: straw hat, propeller cap, crown),
the only ones the game holds since chat 3. Where each sits on the cat is `src/ui/hats.ts`.
