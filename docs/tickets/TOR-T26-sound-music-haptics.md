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

## Handoff

**Chat 2 starts here** (chat 1 stopped past its quiet zone, before any listening page). Read the Decisions above and
`docs/research/sound.md` (sections 3 and 4). The branch is `claude/tor-t26-0a31ee`, its worktree
`.claude/worktrees/tor-t26-0a31ee`: `npm ci` is done, the models and `.cert/` are there; servers on 5181 and 4181.

### Round 2, to ask first (lenses looked up; drafts, not asked yet)

1. **The farmer's voice.** A: a whoop made in code (slide whistle). B: HaelDB's CC0 yells pitched up for a toy farmer.
   C: Soundtrack Loops' "Woah", "Hey" or gasps. Recommended: all three on the page, picked by ear. B needs the user's
   yes to one download: `yelling sounds.zip`, 9.7 MB, from opengameart.org. Nightingale is out: its terms forbid it.
   Say plainly that a browser game's sounds can always be saved by a visitor with developer tools, out of the repo or
   not. Pillar 1; Schell #66.
2. **Soundtrack Loops without a written yes?** TOR-T18-Q3 waits for one; the seller's site now answers it (`sound.md`,
   section 4), except that "upload to any server" is read as the packs [I]. Recommended: use them in the game, no mail.
   No lens bites.
3. **An announcer's voice lines** ("Extra Time", "Almost There", "Bonus")? Recommended: none inside a level, since the
   crew are cats and the lift sounds need the room; at most "Extra Time" at the ad's +15 s, with TOR-T25. Pillar 2;
   Schell #11.
4. **The volume** (the user's "+ volume adjustment?"). A: two sliders, Sound and Music, all the way down is off, and a
   tap on the icon mutes. B: two switches and one slider. C: switches only, the phone's buttons do the rest.
   Recommended: A. The word list gains "Sound" and "Music". Pillar 2; Schell #63.

### Then the listening page (`art/sheets/TOR-T26-sounds.html`)

- **Music:** seven takes in `art/audio/takes/` (git-ignored, re-made by `art/audio/music_takes.py`, same seeds): play_1
  to 4 at 126 bpm, home_1 to 3 at 88. Nobody has heard them. Their peaks read 1.39 to 1.56 as decoded to mono (cause not
  looked into), so check for clipping first. Cut each into a seamless loop with a copy of Sushi Parade's `t09_loops.py`
  and `t09_audio_info.py` (`../Project Sushi Belt/art/pipeline/`, read only), and play each twice over its seam.
- **Sounds:** two to four options for each moment of TOR-T26-Q6, from code-made sounds, Kenney and jsfxr; the lift as a
  set of five by size class. A button plays a real run's lifts (from the bot, level 6 is the densest) with the rising
  pitch and the 50 ms merge; another plays the last 5 s with and without the faster music.
- All at game loudness, under the music and alone. The user picks on the page.

### Then the build (chat 3 if the page fills chat 2)

- `src/audio/`: the cue table, the mixer with a sound and a music bus, the run's pitch (pure, tested), the music (one
  loop over levels and retries, a dip at win and fail), haptics for Android at a size step and a win (TOR-T18-Q4).
  Saved settings and `?sound=off`, `?music=off` for TOR-T25 to draw.
- `src/main.ts`: its events loop passes only `lift` today. A finished goal kind, the last 5 s, the race's turn and the
  buttons have no sim event.
- No pack file in git (TOR-T26-Q7): the encoded files go where git ignores them, with a build script and a credits
  list that are tracked; a build without them must still run, silent. `.worktreeinclude` then needs their folder: tell
  the coordinator. Our own code-made sounds and the ACE-Step loops are not pack files, so they may be tracked.
- One `audio running` event, not two. The first touch's 149 to 236 ms frame on the iPhone (backlog): try making the
  context before the touch, measured in the phone round.
- The phone round gets a haptics row for the iPhone (TOR-T18-Q4).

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
