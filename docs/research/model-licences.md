# The AI models' licences

Where each licence the README names was read (TOR-T29 chat 3b). Read on 2026-12-13 by a `reader` helper with
`curl`, each page whole; the chat then searched the helper's copies for the licence line (pass: `license: apache-2.0`
found in the FLUX.2 Klein 4B card; fail: `license: mit` searched in the same card, 0 hits).

**[V]** the page was fetched and shows the licence; **[I]** inference.

| Model or tool | Used here for | Licence | Read at |
|---|---|---|---|
| FLUX.2 [klein] 4B, Black Forest Labs | every generated picture: the cat pilot, the UI kit's frames and icons, the logo's plate, the mock ad's backdrops, the hats | Apache 2.0 [V] | `huggingface.co/black-forest-labs/FLUX.2-klein-4B`, the card's `license: apache-2.0` and its line "This model is licensed under the https://www.apache.org/licenses/LICENSE-2.0."; the repo's `LICENSE.md`; `github.com/black-forest-labs/flux2`, `LICENSE.md` |
| FLUX.2 [klein] base 4B | the model the style model `torui` was trained on (the run's config, kept outside this repo: `arch: "flux2_klein_4b"`) | Apache 2.0 [V] | `huggingface.co/black-forest-labs/FLUX.2-klein-base-4B`, the card's `license: apache-2.0` |
| Qwen3 4B, Alibaba | FLUX.2 Klein's text encoder | Apache 2.0 [V] | `huggingface.co/Qwen/Qwen3-4B`, the card's `license: apache-2.0` and its `LICENSE` |
| ComfyUI | the program the image model runs in | GPL 3.0 [V] | `github.com/comfyanonymous/ComfyUI`, `LICENSE` |
| ai-toolkit, Ostris | training the style model `torui` | MIT [V] | `github.com/ostris/ai-toolkit`, `LICENSE`. That the run used ai-toolkit: the image tool's `train_lora.py` ("Run an ai-toolkit training config") and the run's config and log [V]; the log itself does not name the tool [I] |
| ACE-Step 1.5 | music takes that were tried and not taken (TOR-T26-Q24); nothing of it is in the game | MIT [V] | `huggingface.co/ACE-Step/Ace-Step1.5`, the card's `license: mit` |

The 9B size of FLUX.2 Klein has a different, non-commercial licence (the 4B card says so); this project used the
4B size only. Its card is gated and was not read.

Not AI models, for the README's credits: three.js 0.187.0 is MIT; Fredoka is under the SIL Open Font License 1.1
(`src/ui/fonts/Fredoka-OFL.txt`); the sounds' sources and licences are in `art/audio/game/CREDITS.md`; Mixamo's
terms for the farmers' five clips are in `docs/tickets/closed/TOR-T14-people-motion.md`.
