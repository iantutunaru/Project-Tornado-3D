# TOR-T26 Sound, music and haptics

**Model:** Opus, high effort. **Size:** 2 chats (the sounds and music on a page with play buttons, picked; built
in with the phone's round, the read of the diff and the close).
**Depends on:** TOR-T18 (the sources and their licences). **Settles:** every sound of the game, its music, and
haptics where the phone allows them (criterion 3), muted when hidden (criterion 12).
**Touches:** `src/audio/`, the sound's calls in `src/main.ts`, the sound files' folder, `art/sheets/` (the
listening page), `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `src/main.ts` with
TOR-T25, so it never runs beside it.
**Skills:** `browser-game-kit` (its sound check), `design-lenses`, `guided-session`, `mattpocock-skills:grilling`.

## Goal

The user's "add sounds and music to the game" (the planning chat, 2026-12-10). A sound is decided only on
something heard: a page with play buttons, two to four options a sound, the user picks.

- **Sounds:** a lift by size class, a too-big wobble, a thing falling back (TOR-T19), a bump (TOR-T20), a size
  step, the goal's count, the win, the fail, the clock's last seconds, buttons, the race's turn, a purchase.
- **Music:** one loop for play and one for home, or one for both; a question of the round.
- **Haptics:** as TOR-T18 found the phone allows.

Offered to the round from the backlog: a rising pitch on quick lifts in a row; an ambient bed by setting (birds
and wind on the Farm); one `audio running` event, not two.

## Facts checked when this ticket was written (2026-12-10)

- `src/audio/sound.ts` (80 lines) is one AudioContext and a placeholder blip made in code, unlocked on the first
  touch, paused with the game; `main.ts` calls `sound.lift(cls)` on each lift.
- The download's bar is about 15 MB for the whole game (criterion 14): the sounds' size is measured.
- Music made on this PC needs the GPU.

**Checked again in chat 1 (2026-12-11):** `src/audio/sound.ts` is 89 lines by now; its blip keeps 50 ms between two.
- **How often each cue fires** (a scratch run, the middle bot with the expected upgrades, 10 seeds a level, levels 1 to
  10, clock opened): a level lasts 7 to 29 s; 18 lifts on level 1, 70 to 179 on levels 5 to 10, the median gap between
  two lifts 0.05 to 0.35 s, at most 43 in one second (level 6); size steps 1 to 4; wobbles 0 to 6; drops and bumps
  under 1 a level. 77 to 96% of the gaps are under 0.6 s, so a rising pitch with Sushi Parade's 1.5 s window would sit at
  its top almost always.
- The sim already emits `lift`, `step`, `wobble`, `drop`, `bump`, `won`, `failed` (`src/sim/sim.ts`); a finished goal
  kind, the clock's last 5 s (the dial beats once a second from 5, TOR-T24-Q24), the race's turn and the buttons have
  no event and are read from the HUD's and the race's side.
- Sushi Parade (read only) made its loops with ACE-Step in this ComfyUI and cut them seamless
  (`art/pipeline/t09_music.py`, `t09_loops.py` there): 10 to 24 s a take, a loop 0.73 MB as AAC at 96 kbps, its 13 effects 89 KB.

## Done when

1. The listening page's picks are made and built in.
2. The kit's sound check passes on the preview server; the game is silent while hidden and sounds again on return
   (a pass case), and the check fails when the pause's mute is switched off in a scratch copy (a fail case).
3. Sound off in settings silences everything (with TOR-T25's settings, or a link switch until then).
4. The build's size with the sounds is measured against the bar.
5. The user has played two levels with sound on the iPhone 13. The read of the diff is done.

## User steps

A question round; the listening page's picks; one phone round.

## Decisions

| Id | Decision |
|---|---|

## Handoff

## Run log
