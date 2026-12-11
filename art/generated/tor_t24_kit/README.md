# TOR-T24 sheet 1's kit pictures

The pictures behind `art/sheets/TOR-T24/kit-A/`, `kit-B/` and `kit-C/` (TOR-T24-Q9, Q12, Q15), made in chat 3.
The raw runs (`r1/`) stay out of git: each picture is re-made from its job file with the same seed, and the exact
graph of every picked one is kept in `picks/`.

- `make_jobs.py` writes `jobs_A.json`, `jobs_B.json` and `jobs_C.json` (nine pieces, seeds 11 and 23). A and B ran
  with the style model `torui` at step 1250 (`loras/tor/torui_1250.safetensors` in ComfyUI, copied from
  `E:/AI/train/tor-t24/output/torui/torui_000001250.safetensors`), C with `--lora none`; every run with `--cutout`,
  `--out art/generated/tor_t24_kit/r1/<A|B|C>`.
- `jobs2_*`: a second sound icon (still a 3D box). `jobs3_*`: the sound icon as a style pass over `speaker_init.png`
  (drawn by `speaker.py`), denoise 0.70 at 8 steps. `jobs4_*`: the gear on a dark navy background.
- `holefill.py` cut each pick in chat 3 (the cut-out tool's outline with its holes filled back). **Replaced in chat 4:**
  the user found those cuts rough (outlines and glows shaved off, grey left in corners and shadows, cracks in light
  pieces); `../../sheets/TOR-T24/cuts-before.jpg` shows them.
- **Chat 4's cut, two-background matting.** `make_matte_jobs.py picks.json` writes `jobs_matte.json`: for every pick
  two edits with the pick as the only reference, "the same picture, only the background changed to flat pure black"
  and "... pure white", seed 11, run with `comfy_gen.py jobs_matte.json --lora none --out r1/m` (54 jobs, about 10 s
  each). The 1024 x 512 buttons are first centred on a square of their own grey (`r1/m/<option>_btn_sq.png`): edited
  wide, they came back smaller and 22 px off. `matte.py --picks picks.json` turns each pair into
  `r1/m/<option>_<piece>_mt.png`: alpha = 1 - (white - black) / 255, colour = black / alpha, then the solid object
  takes the pick's own pixels (all but a 3 px rim, feathered), a face's ring is drawn at 80 % and 50 to 90 % alpha
  is stretched to solid at 90 % (the edits relight glossy rims), a haze floor and lone specks are cleared, and on A and C (no glow
  in their prompts) the pale halo the black edit adds outside the outline goes. It stops with exit 1 when an edit is
  shifted against its pick (a 4 px shift of A's coin: exit 1; the real pair: exit 0) or drifts past 20 levels.
- `finals.py picks.json` shrinks the cuts into the sheet's kit folders and writes the page's CSS block to `kit.css`
  (git-ignored; copied into the page's `#kit-pictures` style). `look_sheet.py <out.png>` lays every final on the
  panels' navy and the sheet's grey at about 3x its use (`../../sheets/TOR-T24/cuts-after.jpg`); `look_zoom.py` shows
  chosen finals' corners at a further 3x.

## Sheet 2's pictures (chat 6, kit B only; TOR-T24-Q20 to Q25)

`make_jobs2.py` draws a guide for each simple shape (`guides2/`) and writes `jobs5_B.json` (19 pieces, seeds 11 and 23,
torui at step 1250, into `r1/B2/`): the guided ones repaint their guide (denoise 0.70, 8 steps), the objects come from
words. `picks2.json` names the picks; `make_matte_jobs.py picks2.json r1/jobs_matte2.json`, `comfy_gen.py --lora none
--out r1/m`, `matte.py --picks picks2.json` cut them; `finals2.py picks2.json` shrinks them into `kit-B/`, moves the
chip's and the slip's glass to the panels' navy (TOR-T24-Q18) and crops the shop and the trophy to the solid object.

## Round 2's redraws (chat 8; TOR-T24-Q27, Q29)

`make_jobs3.py` draws four new guides (`guides2/bubble2.png`, `ad.png`, `speed.png`, `trophy.png`) and writes
`jobs6_B.json` (three seeds each, into `r1/B3/`): the bubble with a round window, the video ad's even triangle, the rocket
with violet fins and one flame, the trophy in the set's flat ink look. `picks2.json` names the new picks; cut as above, run
from this folder (the matte jobs' paths start here: from the project's root nothing is made, and `matte.py` stops with exit 1
on the old edits). The rocket's black edit came back 1 px low and was moved up by 1 px (`r1/m/B_speed_k_raw.png` is the raw
one). `build_kit.py` leaves out the chip, the triangle and the chevron, which round 2 did not pick.

## The button's yellow (TOR-T03-Q12)

`build_kit.py` scales the button's face to the headings' yellow: its middle colour goes from `#dacc44` to `#ffd23a`, the
glass keeps its shade and its light, the frame stays. No picture was made anew; the other 24 pictures come out byte for byte
as they were.
