# TOR-T31 The AI 3D chain on the hero, timed, with its 4 hour stop (held)

**Dropped on 2026-12-13 (TOR-Q62):** the chain is not run; the README says so (TOR-T29).

**Model:** Opus, high effort. **Size:** 1 chat, the first only.
**Depends on:** TOR-T03 (the hero as shipped: a saucer built in code with a 2D cat, TOR-Q44). **Settles:** whether
the local AI 3D chain (picture, 3D model with textures, rig, motion) makes a usable hero within 4 hours on this PC,
with each step's time, VRAM, triangle count and file size.
**Touches:** `art/hero/chain/` (new: the chain's pictures, models and workflow files, its scripts with their own
`README.md`, its own `.gitignore` for large intermediates, and the check page with its own Vite config; original
AI art may be committed), this file, its row in `docs/tickets/README.md`.
**Skills:** `image-pipeline`, `frame-budget` (the hero's triangle and size budget), `mattpocock-skills:grilling`
for the question round.

**Held on 2026-12-10 (TOR-Q44):** the hero no longer goes through this chain. TOR-T03 ships a saucer built in code
with a 2D cat in its dome, because time is short and the chain is not set up. This ticket keeps the chain's check as
TOR-T03 held it until that day, and runs only when the user calls for it. Its first question is then what the chain
makes: a 3D cat that takes the 2D cat's place in the dome, or a piece shown in the README only. Wherever the text
below says "alien pilot", read the cat (TOR-Q24). The image tool and music made on this PC need the same GPU: one
at a time. Until this ticket runs, the README says plainly that the chain was not run (TOR-T29).

## Goal

Run the brief's chain once, end to end, on a saucer and its alien pilot, timing every step against a 4 hour stop:

| Step | Tool on the PC | State (from the brief and the disk) |
|---|---|---|
| Picture | FLUX.2 Klein 4B in ComfyUI, game 1's pipeline | proven in game 1 |
| 3D model with textures | TRELLIS 2 or SF3D | not run here |
| Rig | UniRig | not installed |
| Motion | code, and Blender keyframes written by script | no AI motion model handles a non-human rig |

If the chain misses its 4 hours, the hero is built by script in Blender, and the README says so (the brief).

## Facts checked when this ticket was written (2026-12-07)

- GPU: NVIDIA GeForce RTX 4060, 8188 MiB (`nvidia-smi`).
- `E:\AI\ComfyUI_windows_portable\ComfyUI\models\diffusion_models` holds `flux-2-klein-4b-fp8`,
  `flux-2-klein-base-4b`, `flux3-image-klein-int8-convrot`, `flux3-image-klein-base-int8-convrot`,
  `trellis_2_int8_convrot`, `acestep_v1.5_turbo` (all `.safetensors`), and two the brief does not name:
  `pixal3d_int8_convrot` and `pixal3d_multiview_int8_convrot` (what they are and their licence: unknown, found out
  in the chat).
- `ComfyUI\custom_nodes` holds only the two example files, so how TRELLIS 2 runs in this ComfyUI is unknown.
- `E:\AI\sf3d` holds SF3D's code (`run.py`, `gradio_app.py`) and `weights\` with `model.safetensors`
  (4,024,289,892 bytes) and `config.yaml`, as the brief says; whether `run.py` loads them from that folder is found
  out in the chat.
- UniRig is not on the disk (no folder by that name under `E:\AI`).
- `E:\AI\spar3d` is on the disk; its install failed (the brief).
- Licences as reported in the brief on 2026-12-07 (TRELLIS 2 MIT, SF3D the Stability AI Community License, UniRig
  MIT; Hunyuan3D out, its licence excludes the EU): read each again in the chat.
- Synty files and pictures of them never go into any step of this chain (TOR-Q13).

## Questions for the first round (each with a recommendation)

0. **A stand-in now, the picked hero later.** Recommended: **the chain runs now on a stand-in saucer and pilot
   with the 4 hour stop; after pick round 1, the picked hero goes through the proven chain again**, timed and
   sized as its own step in the art tickets (not counted here). Not taken: pick round 1 first (it moves the hero
   check off day 1, against the brief's order).
1. **The subject: one model or two.** Recommended: **two**, the saucer (rigid, no rig: it bobs and tilts in code)
   and the alien pilot in its glass dome (goes through the rig step, which needs a body). Not taken: one fused
   model (the rig step would have nothing to do).
2. **Where the pictures start.** The brief says "starting from the user's own images". Recommended: **the user
   brings one to three of their own images** (a sketch, a photo of a toy) as FLUX's reference; with none, text
   prompts only. The user's look references (TOR-Q10) are other studios' screenshots and stay out of the chain.
3. **Which 3D step first.** Recommended: **SF3D first** (states about 6 GB of VRAM, under the card's 8 GB), then
   TRELLIS 2 (its int8 file is present; officially 24 GB, an 8 GB mode is a third-party claim) if time is left,
   and the better result goes on.
4. **The hero's bars.** Recommended: **saucer and pilot together under 10,000 triangles, one texture of at most
   1024 px, GLB under 1 MB**, read against TOR-T01's patch (303,478 triangles at 60 fps on the phone); the
   `frame-budget` skill checks the numbers before the round.
5. **The stop.** Recommended: **4 hours of wall clock from the first install command**, installs included; at the
   stop the chain ends where it is, and the fallback (a Blender script) is a later ticket's work, sized then.
6. **Motion.** Recommended: **saucer motion in code; the pilot's wave and panic as Blender keyframes written by
   script**, exported in the GLB and played in a Three.js check page.

## Done when

1. **Start facts:** licences read again; whether SF3D's `run.py` loads `weights\`, the TRELLIS 2 path in
   ComfyUI and the two pixal3d files found out.
2. **The chain run, timed:** a table, one row a step and tool: wall time, peak VRAM, triangles, texture size, GLB
   size, result (worked, failed, why). Failures stay in the table. The bars (question 4) are read by a script that
   passes on the hero's GLB and must fail on a scratch GLB over the triangle bar.
3. **The result in the browser:** the GLB loads in a small Three.js check page with the pilot's motion playing;
   the kit's `ready_check.mjs` passes on it (no errors, no failed requests).
4. **The look sheet:** the chain's models at phone size on a small sheet, for the user to see, and the
   go or fallback decision to the user, logged as `TOR-T03-Qn`.
5. **Close** by the ticket rules: the fresh read of the diff (the chain's scripts), the usage table, the hand-over.

## User steps

- Answer the question round; bring one to three of your own images if you have them.
- Look at the sheet and decide: the chain's hero goes on, or the scripted fallback.

## Notes

- **The user is setting the chain up themself** (2026-12-09, told in TOR-T12's question round): "preparing for
  the chain to be usable (training, etc.)", with the GPU busy for 3 to 4 hours. Not said yet: which tools, and
  what is trained on which images (the README names every model and its licence; no Synty file and no reference
  screenshot goes into training, TOR-Q13). The first round asks both, and question 5 gains a second reading:
  (a) the set-up counts against the 4 hours, so the stop is spent before the chain runs once; (b) the set-up is
  preparation, logged in the README as its own rows with real times, and the 4 hour stop covers the chain's run
  on the hero, from picture to moving model. Recommended: (b), logged as a change to the brief's wording; the
  README shows the set-up hours beside the 4. Asked on 2026-12-09 and not answered yet.
- Side by side with the grey box (TOR-T04): the Touches lists do not overlap (everything of this ticket's is under
  `art/hero/`); run it in its own worktree, as the Coordinator list says for the second of a pair.
- **Checked on 2026-12-10, when the ticket was held:** `E:\AI` holds `sf3d` and `spar3d` and still no UniRig
  folder. ComfyUI's `custom_nodes` has a folder the facts above do not list, `ComfyUI-LATO2`; what it is was not
  looked into. In play the saucer is 24 to 45 px wide on the 390 px wide screen (computed from `src/sim/tuning.ts`
  and the camera in `src/view/scene.ts`, TOR-T03's facts), so a pilot in its dome is about 8 to 16 px wide: the
  question round weighs where a rigged model's motion would be seen at all.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
