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
