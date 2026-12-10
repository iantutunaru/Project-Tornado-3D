# TOR-T26 Sound, music and haptics

**Model:** Opus, high effort. **Size:** 3 chats (raised from 2 in chat 1: round 1 asked for research first;
then the sounds and music on a page with play buttons, picked; then built in with the phone's round, the read of the
diff and the close).
**Depends on:** TOR-T18 (the sources and their licences). **Settles:** every sound of the game, its music, and
haptics where the phone allows them (criterion 3), muted when hidden (criterion 12).
**Touches:** `src/audio/`, the sound's calls in `src/main.ts`, the sound files' folder, `art/sheets/` (the
listening page), `art/audio/`, `docs/research/sound.md`, `docs/sessions/`, this file, its row in `docs/tickets/README.md`. It shares `src/main.ts` with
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

**Checked again in chat 1 (2026-12-11):** the facts above hold; the blip keeps 50 ms between two.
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
| TOR-T26-Q1 | 2026-12-11. **No references of the user's own; research comes first** ("none, let's research first"). Done in `docs/research/sound.md`, whose section 3 names what must survive. Pillar 1; Schell #11 Unification. |
| TOR-T26-Q2 | **The music is a 1950s B-movie comedy:** theremin, plucked strings, sneaky upright bass ("A"). Read back as the only direction made. Not taken: the space hoedown, the space-age lounge, chiptune. Pillar 2; Schell #11 Unification. |
| TOR-T26-Q3 | **Two loops** ("A"): a lively one for play that runs on through cards, retries and the next level, dipping under the win's and the fail's jingle; a calmer one for home. Both load after the game is playable. Not taken: one loop; a restart with each level (7 to 29 s long). Pillar 4; Schell ch. 18, "Indirect Control Method #6: Music". |
| TOR-T26-Q4 | **The lift: five sounds by size class, and the farmer's own comic voice** ("B"), the voice from a free pack or one the user bought ("we can use any free voicepacks unless you want use the ones I bought?"); bought files stay out of the repo. Which voice: round 2. Not taken: a sound for each of the 13 kinds. Pillar 1; Schell #66 Channels and Dimensions. |
| TOR-T26-Q5 | **A rising pitch on quick lifts in a row** ("A"): each quick lift steps up a scale, 8 steps at most, about half a second's pause resets it; lifts within about 50 ms merge and the biggest thing wins. Read back as settled, with no comparison on the page. Not taken: no rise. Pillar 1; Schell #64 Juiciness. |
| TOR-T26-Q6 | **The moments that sound** ("agreed"): the too-big wobble, a drop, a bump, a size step (the loudest), a goal kind finished, the win, the fail, a tick on each of the last 5 s with the dial's beat; buttons, the race's turn, a purchase (made now, connected by TOR-T25); a soft beam hum while something rises. Silent: each single goal count, birds and wind. On the page: the music a little faster in the last 5 s against the tick alone. Pillar 3; Sellers ch. 8, "Providing Feedback". |
| TOR-T26-Q7 | **No pack's sound file goes into git, Kenney's included** ("B", read back). Soundtrack Loops' licence researched, as asked: the seller's site allows its sounds as effects inside a video game (`docs/research/sound.md`, section 4). Not taken: the picked CC0 files committed with credits. No lens bites: a licence question. |
| TOR-T26-Q8 | **Two switches, Sound and Music, saved** ("B + volume adjustment?"); TOR-T25 draws them, link parameters until then. How the volume is set: round 2. Not taken: one switch. Pillar 2; Schell #63 Feedback. |
| TOR-T26-Q9 | 2026-12-11, round 2. **The farmer's voice is a real one, picked on the page** ("B or C on a page"): HaelDB's CC0 yells pitched up (the download of `yelling sounds.zip` agreed), or "Woah", "Hey" and gasps from Soundtrack Loops. Not taken: a whoop made in code. Pillar 1; Schell #66 Channels and Dimensions. |
| TOR-T26-Q10 | **Soundtrack Loops' sounds go into the game now, with no mail to the seller** ("A"), on the seller's own licence page (`docs/research/sound.md`, section 4); the files stay out of the repo (TOR-T26-Q7). Replaces TOR-T18-Q3's wait for a written yes. Not taken: waiting. No lens bites: a licence question. |
| TOR-T26-Q11 | **No announcer at all** ("C"), so no spoken line at the ad's extra time either. Not taken: "Extra Time" at the ad only (recommended); a voice on several moments. Pillar 2; Schell #11 Unification. |
| TOR-T26-Q12 | **Two volume sliders, Sound and Music** ("A"), saved: all the way down is off, a tap on the icon mutes and brings back. This ticket builds the volumes, TOR-T25 draws the sliders; replaces TOR-T26-Q8's two switches. Not taken: two switches with one slider; switches only. Pillar 2; Schell #63 Feedback. |
| TOR-T26-Q13 | 2026-12-11, picked by ear on the iPhone on the listening page (this row to Q17; the file: `docs/sessions/events/2026-12-10T23-26-43_TOR-T26-picks_phone.json`). **The music:** play loop 1 (`play_1`, seed 11), home loop 2 (`home_2`, seed 17). Not taken: play 2 to 4, home 1 and 3. Pillar 4; Schell #11 Unification. |
| TOR-T26-Q14 | **The lift: real things knocked, a short rush of air in front** (set D: Kenney's pluck and four wood sounds, by size class). Not taken: theremin slides, plucked strings, bubble pops. Pillar 1; Schell #66 Channels and Dimensions. |
| TOR-T26-Q15 | **The farmer: the bought packs' "hey", "d'oh", "uh", "hum", "cha", at the toy height** (group E, played 1.5 times faster), a different one each time. Not taken: the free yells' four men, the sung "woah", the gasps. Pillar 1; Schell #66. |
| TOR-T26-Q16 | **The last 5 s: a woodblock, tick and tock, and the music 12% faster and two semitones higher.** Not taken: climbing plucks, a dry clock tick; the music as it is, or 6% faster. Pillar 3; Sellers ch. 8, "Providing Feedback". |
| TOR-T26-Q17 | **The other moments:** too big, a low horn's "nuh-uh" (`wobble_C`); a drop, a soft thud only (`drop_C`); a bump, wood (`bump_C`); a size step, power-up bells (`step_C`); a goal kind done, a clean chime (`goal_C`); the win, a brass "ta-da" (`win_B`); the fail, a theremin out of power (`fail_B`); the beam's hum, a pulsing film saucer (`hum_B`); buttons, a pop (`button_B`); the race's turn, a slide and a bell (`race_A`); a purchase, quick bells up (`buy_A`). Pillar 3; Sellers ch. 8, "Providing Feedback". |

## Handoff

**Chat 3 starts here: every sound is picked, the build is next.** Read the Decisions above, Q13 to Q17 the picks. The branch
is `claude/tor-t26-c2-6c255f` in the worktree of the same name; `npm ci` is done there, the models and `.cert/` are there.
The git-ignored `art/audio/takes/` and `art/audio/page/` exist only there: a new worktree copies both. A sound's id in the
Decisions is its file in `art/audio/page/sfx/`, its source and licence in `sounds.json` there; the loops are in
`art/audio/page/music/`. The scripts: `art/audio/README.md`.

### The build

- **The scale.** By a pitch-class count `play_1` reads nearest A major (0.74; A minor 0.62, D major 0.61), `home_2` A
  minor; measured, not heard. The page played the rising lifts on D major under `play_1` (`SCALES`, `ROOTS`, `climb`,
  `rateOf` in the page), and that is what the user heard and picked: build that. Our own sounds keep to D, E, G, A.
- `src/audio/`: the cue table; the mixer with a sound and a music bus, two saved volumes 0 to 1 with a mute that brings
  the old value back (TOR-T26-Q12; TOR-T25 draws the sliders), `?sound=0` and `?music=0` until then; the run's pitch
  (pure, tested: 8 steps, reset after 0.5 s, lifts within 50 ms are one and the biggest wins);
  the music (one loop over levels and retries, home's own, a dip at win and fail, the last 5 s at 2 to the power 2/12, back to 1 at the end), loaded after the
  game is playable; haptics on Android at a size step and a win (TOR-T18-Q4).
- `src/main.ts`: its events loop passes only `lift`. A finished goal kind, the last 5 s, the race's turn and the buttons
  have no sim event; `art/audio/page_runs.ts` shows how to read the goal and the hum's spans from the sim.
- **Files.** No pack file in git (TOR-T26-Q7): the five lifts, the farmer, `drop_C`, `bump_C` and `goal_C` are pack files, so
  they go where git ignores them, with a build script and a credits list that are tracked; a build without them runs, those
  sounds silent. `.worktreeinclude` then needs their folder: tell the
  coordinator. Our own sounds and the ACE-Step loops may be tracked. Shipped loops: AAC at 96 kbps, whose restart was
  smooth on the user's iPhone in Sushi Parade (its `docs/sessions/SB-T09-r2.md`).
- One `audio running` event, not two. The first touch's 149 to 236 ms frame on the iPhone (backlog): try making the
  context before the touch, measured in the phone round.
- Then Done when 2 to 5: the sound check with its fail case, the size against the bar, the phone round (two levels with
  sound, a haptics row for the iPhone, TOR-T18-Q4), the read of the diff, the close.

### Gotchas

- ffmpeg's float mix-down to one channel adds 3 dB: average the two channels yourself (`decode` in `sfx_make.py`). That was
  chat 1's "peaks of 1.39 to 1.56".
- The takes were made again 4 dB lower with the same seeds, since home_1 and home_3 were cut off at full scale.
- Loudness: each moment's level is `LEVEL` in `sfx_make.py`; the page played the sounds at full volume and the music at
  0.6 to the power 1.5 (0.46), where the sliders stood when it opened. Where the user set them is not in the picks.

### Start line

**Model:** Opus, high effort.

`Read docs/tickets/TOR-T26-sound-music-haptics.md and do it.`

## Run log

**Chat 1, 2026-12-11** (Opus 5.5, high effort; a coordinator's worktree). The facts checked; how often each cue fires
measured on the bot; round 1, Q1 to Q8, answered and logged; the research in `docs/research/sound.md` (web searches, the
licence PDFs, the seller's site in the built-in browser). One slip caught: a
file-name search for yelps matched "Loops" in every folder name and was rerun on the names alone. Music: seven ACE-Step
takes, about 14 s each, not listened to; ComfyUI stopped after. No game code changed, so no tests run and no read of the
diff (chat 3's). No helpers. The context read 304k near the end.

**Chat 2, 2026-12-11** (Opus 5.5, high effort; a coordinator's new worktree). Round 2 answered and logged (Q9 to Q12). HaelDB's
yells downloaded (9,715,828 bytes, agreed in Q9). The seven takes made again without clipping; each cut into a loop: the
likeness at the seam 0.79 to 1.00, against 0.12 to 0.36 for cuts at random places. 93 sound files for the options made, each moment
at one loudness. The rising pitch measured on the middle bot: on level 6, 118 sounds from 161 lifts, 36 of them at the top
step. The listening page built and checked in the built-in browser by the page's own meter: each of
its 113 play buttons and the three levels sounds (the same meter reads 0 after Stop), the highest peak 0.90 of full scale; a
pick reaches the PC's receiver and survives a reload; at 375 px wide nothing overflows and no button is under 44 px. Nobody had
listened to the sounds until the user picked all of them on the iPhone (Q13 to Q17). At the coordinator's word
the branch's commits were rewritten to take a private detail out of `docs/research/sound.md`. No game code changed, so no
tests run and no read of the diff (chat 3's). No helpers. ComfyUI stopped, the GPU free. The context read 289k at the picks.
