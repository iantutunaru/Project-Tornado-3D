# TOR-T18 The name's check, the fiction's texts, sound and music sources

**Model:** Opus, high effort. **Size:** 1 chat.
**Depends on:** none. **Settles:** whether "Catvaders from Mars!" is free to use, and the alternates if not; the
fiction's wording for every screen; where the game's sounds and music come from, with each source's licence.
**Touches:** `docs/research/name-and-sources.md` (new), `docs/design/vision.md` (wording only, under a decision),
this file, its row in `docs/tickets/README.md`.
**Skills:** `design-lenses`, `web-text`, `mattpocock-skills:grilling` for the question round.

## Goal

1. **The name** (TOR-Q24; the brief's pick round 5). Check "Catvaders from Mars!" against itch.io, Steam and both
   app stores, and against earlier works with a like title (a 1953 film is called "Invaders from Mars", from the
   assistant's memory, to be checked [I]). If it is taken or too close, five or six alternates, each checked the
   same way; the user picks from the free ones.
2. **The fiction's texts.** A word list for the screens, written with `web-text`: what the crew, the clients, the
   order, the cargo, the pay and the surplus are called; the race's rivals as rival cat crews (the backlog); the
   goal as a client's order; the win and fail cards' lines. The tone rule stands: nobody is hurt, everything is
   lifted whole (`docs/design/vision.md`).
3. **Sound and music sources** for TOR-T26. For each candidate: what it gives, its licence read at the source,
   and what the README must say. Candidates to check: sounds made in code (today's blip, `src/audio/sound.ts`);
   the music model on this PC (`acestep_v1.5_turbo` in ComfyUI's models folder, as TOR-T03's facts list it; its
   licence is not read yet); free sound packs. Whether a phone's browser can vibrate (criterion 3's haptics) on
   the iPhone 13 in Safari and Chrome is also found out here.

## Done when

1. `docs/research/name-and-sources.md` holds the name's check with a source for each store, the alternates, the
   sources' table with licences, each claim labelled, and the known gaps.
2. The user has picked the name, or sent it back for more candidates.
3. The word list is agreed and written where TOR-T24 and TOR-T25 will read it.

## User steps

A question round (the name, the words); nothing to play.

## Decisions

| Id | Decision |
|---|---|
| TOR-T18-Q1 | 2026-12-10 | **The name stays "Catvaders from Mars!"** (the user: "agreed"). The check found it free: no title in itch.io, Steam, the App Store or Google Play holds "catvaders"; the word is only the one-word description of one small free itch.io game, "Asset Reuse Invaders" (`docs/research/name-and-sources.md`, section 1). TOR-Q24 stands. The store page's first line says the game is lift and grow, not a shooter, since "-vaders" points to one. Pillar 2 stretched to the store page; Schell #83 Fantasy, ch. 19; Schell ch. 13, "Head vs. Hands". Not taken: the six free alternates (Abducats, Meowfo, Paws from Mars, Whisker Haul, Feline Freight, Purrfect Haul), kept in the research for the record. |
| TOR-T18-Q2 | 2026-12-10 | **The fiction's words go in headings and short comic lines; buttons, the HUD and menus keep plain game words** (the user: "agreed", option A). "Order filled!" heads the win card while its button stays "Next level"; the race's rivals are rival crews. Pillar 2; the rulebook's content-064 (rule) and content-079 (practice); Schell #83 Fantasy, ch. 19. Not taken: fiction everywhere ("Next order", "Hangar", "Catalogue"); plain words only. |
| TOR-T18-Q3 | 2026-12-10 | **TOR-T26's sources** (the user: "agreed", then on the packs "agreed (all of those are my purchased packs)"). The listening page draws on sounds made in code (jsfxr, Unlicense; ZzFX, MIT; our own Web Audio), Kenney's six packs on the disk (CC0), the eight OpenGameArt CC0 tracks, and music from ACE-Step 1.5 on this PC (MIT; the README names the model and says the music is AI-made); Freesound CC0 and CC BY only, as a fallback. Soundtrack Loops' voice lines come in only after a written yes from Soundtrack Loops (the draft mail in `docs/research/name-and-sources.md`, section 3, for the user to send); Nightingale stays out (its terms forbid sounds tied to what is seen and files a visitor can extract). Read as: the user counts every pack in `E:\GameDev Assets\Audio` as bought, so their files stay out of git like Synty's (`AGENTS.md`, Safety) and none goes into an AI tool. Pillar 1; Sellers ch. 8, "Providing Feedback"; no lens bites on licences. Not taken: Freesound's CC BY-NC sounds. |
| TOR-T18-Q4 | 2026-12-10 | **No haptics on the iPhone; a short buzz on Android at a size step and a win, as an extra** (the user: "agreed"). No iOS browser can vibrate (caniuse, Apple's guideline 2.5.6; the switch trick closed in iOS 26.5 by a library's README, and the iPhone 13 runs 27.2). TOR-T26's phone round gets one row that tries `navigator.vibrate` and the switch on the iPhone 13. Pillar 1; Sellers ch. 8, "Providing Feedback". Not taken: no haptics at all. |
| TOR-T18-Q5 | 2026-12-10 | **The word list as drafted** (the user: "agreed"), in `docs/research/name-and-sources.md`, section 2, "The agreed word list"; `docs/design/vision.md`'s Tone points to it. The fail card's line by progress (the backlog's idea) gets three lines. Pillar 2; the rulebook's content-064 (rule) and content-091 (rule). Not taken: any change in the round. |

## Handoff

None: the ticket is done. Open for others: the user sends the draft mail to Soundtrack Loops
(`docs/research/name-and-sources.md`, section 3) before TOR-T26 uses its voice lines; TOR-T26's phone round
carries the haptics row (TOR-T18-Q4).

## Run log

**Chat 1, 2026-12-10** (Opus 5.5, high effort; a coordinator's worktree, `claude/tor-t18-ebc36b`, cut at e57322b).

- The ticket's facts checked against the code: `src/audio/sound.ts` is the one AudioContext and a blip made in
  code; `acestep_v1.5_turbo.safetensors` is in ComfyUI's `diffusion_models`, with `qwen_0.6b_ace15`,
  `qwen_1.7b_ace15` and `ace_1.5_vae` beside it; the screens' words are in `src/ui/hud.ts` and
  `src/race/screens.ts`. Nothing in the ticket needed correcting.
- **The name:** a scratch script asked the four stores' searches. The check proved itself: it found "Catnapped"
  (itch.io 13 titles, App Store 2, Google Play 1), "Tiny Tornado" (itch.io) and "space invaders" (all four) before
  its empty results for "catvaders" counted. "Catvaders" is in no title in any store; deKay's itch.io game "Asset
  Reuse Invaders" has it as its one-word description. Nine alternates checked: six free in all four stores
  (Abducats, Meowfo, Paws from Mars, Whisker Haul, Feline Freight, Purrfect Haul); Catnapped, Beam Me Up Kitty and
  Purrloined taken or near.
- **Sources:** every licence read at its source: ACE-Step 1.5 MIT (Comfy-Org's repack tagged Apache-2.0; the local
  file's size matches the repack's turbo file, 4,787,825,604 bytes); ZzFX MIT; jsfxr Unlicense; Kenney CC0;
  Freesound per sound. The user asked about their own packs (`E:\GameDev Assets\Audio`): their licence files read
  on the disk (Kenney CC0, the OpenGameArt note CC0, Soundtrack Loops' and Nightingale's agreements).
- **Haptics:** caniuse's data (no iOS Safari up to 27.2), Apple's guideline 2.5.6, WebKit's switch post and the
  `ios-haptics` README (patched in iOS 26.5). TOR-T16's lead holds.
- **Skills:** `web-text` (the rulebook's text titles read, 22 entries shown), `design-lenses` (Schell's lenses
  looked up in the book: #83 Fantasy, ch. 19; ch. 13, "Head vs. Hands"), `mattpocock-skills:grilling`,
  `writing-check` (the word list and the draft mail, 0 issues).
- **Rounds:** round 1, Q1 to Q4 (the name, how far the fiction goes, the sources, haptics), all agreed but Q3, which
  the user widened to their own packs; round 2, Q5 (the packs) and Q6 (the word list), agreed. Logged as
  TOR-T18-Q1 to Q5.
- **No helpers;** no read of the diff (a docs and research ticket, the code profile). The chat's numbers at the
  close, from `usage.py table --write --metrics metrics.md`: $4.69, 60 calls, peak context 251k, 16 wall minutes
  (model 10, tools 2, user 4) when the table ran.
- **For the coordinator:** TOR-T24 and TOR-T26 depended only on TOR-T18, so both can start; their rows are left
  as they were (TOR-Q33). The Durations line in `AGENTS.md` is rewritten: median 27, longest 152 wall minutes over
  65 chats that name a ticket.
- **Rebase onto `main`** (2026-12-10, chat f7f38109, under the coordinator): two commits onto 4be074b (TOR-T15's
  close). Conflicts in `AGENTS.md`'s Durations line and `metrics.md`, both settled by taking `main`'s version,
  rerunning `usage.py table --write --metrics metrics.md` (72 rows) and rewriting the Durations line from that
  table: median 27, longest 153 wall minutes over 67 chats that name a ticket (the same count on `main`'s table
  gave its line's 66, 27 and 152). The tickets index merged on its own, every row kept; no placeholder ids.
