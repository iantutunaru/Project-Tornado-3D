# The name, the fiction's words, sound and music sources (TOR-T18)

Labels: **[V]** read at the source in this chat, **[S]** a search snippet only, **[I]** inference, **[C]** sources
conflict, NOT FOUND. All reads on 2026-12-10.

**Done means** (stated before the reads): the name checked in the four stores the brief names, plus earlier works
with a like title; five or six alternates checked the same way; the fiction's word list for every screen that
exists or is ticketed (TOR-T24, TOR-T25, the race); each sound source TOR-T18 names (code, the music model on this
PC, free packs) with its licence read at the source; whether the iPhone 13 can vibrate from Safari and Chrome. The
known gaps are listed at the end.

## 1. The name

### How the stores were searched

A scratch script (`stores.py`, in the chat's scratch folder) asked each store's own search with the US store and
English: itch.io's search page (`itch.io/search?q=`), Steam's store search (`store.steampowered.com/search/?term=`,
first 50), the App Store through Apple's iTunes Search API (`itunes.apple.com/search?entity=software`, first 25)
and Google Play's search page (`play.google.com/store/search?c=apps`). It lists every returned title that holds the
name with spaces, hyphens and apostrophes taken out. Store searches are fuzzy, so a title is "taken" only when a
returned title holds it.

**The check proves itself:** the same script finds titles that exist. "catnapped": 13 titles on itch.io, 2 on the
App Store, 1 on Google Play; "tiny tornado": "Tiny Tornado" and "Tiny Tornadoes" on itch.io; "space invaders":
titles in all four stores [V].

### "Catvaders from Mars!"

| Store | Titles holding "catvaders" | Nearest titles returned |
|---|---|---|
| itch.io | none [V] | "CatInvaders", "Asset Reuse Invaders" (see below) |
| Steam | none; 0 results for "catvaders" [V] | for "catvaders from mars": "Romans From Mars", "Rockmen From Mars" |
| App Store | none [V] | "The Battle Cats", "Cat Game - The Cats Collector!" |
| Google Play | none; 0 results for "catvaders" [V] | for "catvaders from mars": "Cat Mars" |

- **The word is used once, as a tagline.** deKay's free PICO-8 shooter "Asset Reuse Invaders" on itch.io has the
  one-word description "Catvaders" (its page's `description` and `og:description` meta tags, and "Catvaders. Play
  in your browser"), https://dekay01.itch.io/asset-reuse-invaders [V]. Its forum post calls the enemies "the
  catvaders", https://www.lexaloffle.com/bbs/?tid=29539 [V]. The title is "Asset Reuse Invaders", not Catvaders.
- **A web search for "Catvaders"** found only that game and an Instagram handle "catvader" [S]; for "Catvaders from
  Mars" nothing [S]. An itch.io game "Zombie Cats from Mars" came up as a like title [S].
- **"Cat Invaders" is crowded:** 54 itch.io results, many titled exactly "Cat Invaders"; "Cats Invaders", an arcade shooter, on Google Play [V].
- **The 1953 film:** "Invaders from Mars" is a 1953 American science fiction film directed by William Cameron
  Menzies, released by 20th Century-Fox, remade in 1986 by Tobe Hooper,
  https://en.wikipedia.org/wiki/Invaders_from_Mars_(1953_film) and https://catalog.afi.com/Film/50884-INVADERS-FROM-MARS
  [S]. The ticket's [I] from memory is confirmed in the snippets.
- **"Tiny Tornado"** (the brief asks it checked the same way): taken on itch.io, a game titled "Tiny Tornado" [V].
  The game no longer has a tornado (TOR-Q15), so it is out either way.
- **Verdict [I]:** "Catvaders from Mars!" is not a title in any of the four stores. The nearest uses are a tagline
  on one small free game and the crowded "Cat Invaders". Whether that is "too close" is the user's call (TOR-T18's
  round).

### Alternates, checked the same way

| Candidate | itch.io | Steam | App Store | Google Play | Web search |
|---|---|---|---|---|---|
| Abducats | free | free | free | free | no work by that name [S] |
| Meowfo | free | free | free | free | no work by that name [S] |
| Paws from Mars | free | free | free | free | no work by that name [S] |
| Whisker Haul | free ("SQK Whiskerhull" near) | free | free | free | not searched |
| Feline Freight | free | free | free | free | not searched |
| Purrfect Haul | free | free | free | free | not searched |
| Catnapped | taken (13 titles) | free | taken | taken | |
| Beam Me Up, Kitty | taken ("Beam Me Up, Kitty") | free | free | free | |
| Purrloined | near ("Purrloin", "A Midnight Purrloining") | free | free | free | |

"Free" means no returned title holds the name [V, the script's output in the run log].

## 2. The fiction's words

The fiction (TOR-Q24): cat crews fly saucers and collect for private clients. The beam takes what is on the
client's order; the saucer grows on what it holds; the cargo goes to the client at the end; the credits are the pay
plus the surplus. Nobody is hurt; everything is lifted whole (`docs/design/vision.md`, Tone).

The screens' words today (read in the code): the title and home say "Tiny Tornado" (`src/ui/hud.ts:55`, `:58`);
"Level N", "Play"; the goal chips name kinds ("Farmers 3/5", `hud.ts:10` to `:12`); the win card "Level N done!",
"N s to spare", "Next level" or "Play again"; the fail card "Time's up", "So close. One more go?", "Retry"
(`hud.ts:101` to `:112`); the race: "Saucer Race", rivals "Zib", "Kora", "Blip", "Nox", "First to win 5 levels.",
"Your 4 rivals are simulated.", "Race over", "You came 2nd", "+N credits", "Collect N" (`src/race/screens.ts`).

### The agreed word list (TOR-T18-Q2, Q5)

The fiction's words go in headings and short comic lines; buttons, the HUD and menus keep plain game words
(TOR-T18-Q2). TOR-T24 and TOR-T25 put these on screen; a change to a word is a decision.

| Where | Words |
|---|---|
| Title and home | "Catvaders from Mars!" (the page's title too), "Tap for sound" on a first visit (TOR-T26-Q20, Q27), "Play", "Level 4"; the tile "Levels" (TOR-T34-Q7) |
| Level chooser | "Levels", "8 of 60" by a star; each tile its number (TOR-T34-Q8) |
| HUD | no words: the order slip shows each goal's picture and the number left (TOR-T24-Q19, Q21, Q26); the pause: "Paused", "Tap to continue", "Restart", "Home", and under them in a running race "Leaving or restarting counts as a lost level." (TOR-T25-Q3, TOR-T34-Q4); the warning: "This counts as a lost level in the race.", "Restart" or "Home", "Cancel", "Don't ask again" (TOR-T34-Q4) |
| Win card | heading "Order filled!"; the pay in two lines, "Pay +130" and "12 s to spare +24" (TOR-T25-Q4); button "Next level", "Levels" after the last level or after a replay whose next level is won too (TOR-T34-Q5, Q9, Q13), "Continue" when a screen of the race or the upgrades follows; a replay's pay in three lines, "This run 116", "Best before 104", "Pay +12" (TOR-T34-Q2); "Play again" over the main button (TOR-T34-Q3); with fewer than 3 stars "3 stars: win within 12 s. Speed and Start size get you there faster." (TOR-T34-Q6) |
| Fail card | heading "Time's up"; a line by the order's progress: nothing taken, "The order is still open. One more go?"; less than half, "Half an order is still no order. Again?"; half or more, "So close. One more go?"; with race news the race's line stands in its place (TOR-T03-Q12); button "Retry" |
| Race | "Saucer Race"; "The Saucer Race starts now"; "First crew to win 5 levels."; "Your 4 rival crews are simulated."; rivals Zib, Kora, Blip, Nox; "Race over", "You came 2nd", "+120 credits", "Collect 120" or "Continue"; the win card's button "Continue" when the race's screen follows; the fail card's line (TOR-T03-Q11, `src/race/news.ts`): "New race leader: Zib", "New race leaders: Zib and Kora", "Zib still leads the race", "Zib and Kora still lead the race", "Zib and Kora now lead the race", "All 4 rivals now lead the race" or "still lead", "You still lead the race", "Zib wins the race", "The Saucer Race is over", "You drop to 3rd", "You are 3rd" |
| Album | "Album", "9 of 16", "New", "?" on a card not held; a card's arrival has no words (TOR-T25-Q11); the cards: Old farmer, Farmer, Farm boy, Pumpkin, Bucket, Fence, Crate, Scarecrow, Tractor, Trailer, Shed, House, Greenhouse, Barn, Silo, Windmill (TOR-T25-Q18) |
| Upgrades | "Upgrades"; "Start size", "Speed", "Extra time"; what each gives, "+6%, next +12%", before the first "Next +6%" (TOR-T25-Q6) |
| Shop | "Shop"; "No payment taken. This shop is a demo."; the box: "No payment taken", "This shop is a demo. The credits are yours anyway.", "Collect 600" (TOR-T25-Q18) |
| Mock ad | "2x credits (ad)" on the win card (TOR-T34-Q15; "Double your pay (ad)" before); "+15 s, keep going (ad)" on the fail card; the ad: "Demo ad", "Used saucers!", "Nine careful owners." (TOR-T25-Q18) |
| Looks | "Looks" (the heading, and the home button's spoken name), "Saucers", "Hats"; the saucers "Teal", "Pink", "Sunny", "Violet"; the hats "No hat", "Straw hat", "Propeller cap", "Crown"; on the win card, over the heading, "New hat!" or "New saucer!" beside the look's name and picture (TOR-T27-Q12, Q14) |
| Settings | "Settings"; "Sound" and "Music", a slider each (TOR-T26-Q12); "Close" |

The numbers in the table are examples. Words kept from the code as they are: "Play", "Level N", "N s to spare",
"Next level", "Play again", "Time's up", "So close. One more go?", "Retry", "Saucer Race", "Race over", "Collect N",
"Continue", the rivals' names.

**Entries behind it** (the web rulebook, `web-text`): content-013 (rule), content-021 (practice), content-064
(rule), content-068 (practice), content-071 (practice), content-077 (practice), content-078 (practice), content-079
(practice), content-091 (rule), content-136 (practice), content-180 (practice), navigation-012 (practice),
forms-084 (practice), persuasion-079 (practice), trust-009 (practice), type-130 (practice).
**Bent:** content-078 (practice), humour with care, against puns: "Catvaders" is a pun, in the name only, where the
user picked it (TOR-Q24, TOR-T18-Q1); the working words carry none. content-180 (practice): two headings end in one
exclamation mark ("Catvaders from Mars!", "Order filled!"), never a row of them. The win card's unlock line "New hat!" or "New saucer!" sits over "Order filled!": a small note beside
a picture, not a heading, kept as it is (TOR-T27-Q14).
**Does not apply:** content-092 (rule), content-124 (practice), content-209 (practice), content-215 (practice),
navigation-106 (practice), persuasion-094 (rule).
**Checked:** `writing-check`'s `check_text.py` 0 issues; `audit_text.py` passive 6%, Flesch 94; its one passive,
"Your 4 rival crews are simulated.", stays: the brief's criterion 16 asks for rivals labelled as simulated.

## 3. Sound and music sources (for TOR-T26)

| Source | What it gives | Licence, read at the source | What the README must say |
|---|---|---|---|
| Sounds made in code, our own (`src/audio/sound.ts`, Web Audio oscillators) | blips, sweeps, any short synth sound; no files, no download size | our own code (the repo's licence) | nothing beyond the repo's licence |
| ZzFX (Frank Force), a tiny code sound generator | short game sounds from a list of numbers, made at run time | MIT, https://raw.githubusercontent.com/KilledByAPixel/ZzFX/master/LICENSE [V] | the MIT notice kept with the code; a credit line |
| jsfxr (sfxr in JavaScript), https://sfxr.me | presets such as pickupCoin, powerUp, blipSelect, explosion; play in code or save a WAV, https://raw.githubusercontent.com/chr15m/jsfxr/master/README.md [V] | the Unlicense, public domain, https://raw.githubusercontent.com/chr15m/jsfxr/master/UNLICENSE [V] | nothing required; a credit line is polite |
| ACE-Step 1.5 turbo, the music model on this PC (`acestep_v1.5_turbo.safetensors`, 4,787,825,604 bytes, the same size as Comfy-Org's repack file, so that is where it came from [V]; ComfyUI's blueprint "Text to Audio (ACE-Step 1.5)" downloads it from there [V]) | music loops from a text prompt, on the GPU | MIT on the model card and in the code's LICENSE, https://huggingface.co/ACE-Step/Ace-Step1.5/raw/main/README.md and https://raw.githubusercontent.com/ace-step/ACE-Step-1.5/main/LICENSE [V]; Comfy-Org's repack is tagged Apache-2.0, https://huggingface.co/Comfy-Org/ace_step_1.5_ComfyUI_files [C: two permissive licences; neither limits the output]. The card says the output may be used commercially and the training data is licensed, royalty-free and synthetic music [V, the authors' claim]. The code's README asks users to check that a result is original, to say AI was involved, and holds the authors free of misuse [V] | the model by name and licence (the brief: each AI model and its licence named in the README), and that the music is AI-made |
| Kenney audio packs (Interface Sounds, Impact Sounds, Sci-fi Sounds, Digital Audio, Music Jingles and others), https://kenney.nl/assets/category:Audio [V] | recorded and designed UI, impact and sci-fi sounds; short jingles | CC0, public domain: https://kenney.nl/support ("all game assets ... are public domain licensed (CC0)") and the Interface Sounds page's "CC0 License" [V] | nothing required; a credit to Kenney is good form |
| Freesound, https://freesound.org | any recorded sound, by search | per sound: CC0, CC BY 4.0 or CC BY-NC 4.0 (and the old Sampling+), https://freesound.org/help/faq/ [V] | for CC BY: each sound's author, title and licence. CC BY-NC and Sampling+ left out [I]: a portfolio game for job applications may count as commercial use |

### The user's own packs, `E:\GameDev Assets\Audio` (asked in the round, TOR-T18-Q3)

Each pack's licence file read on the disk; the folders' files stay out of git (`AGENTS.md`, Safety: bought assets).

| Pack | What it gives | Licence, read in the pack | Fit for a web game |
|---|---|---|---|
| Kenney: Casino Audio, Impact Sounds, Interface Sounds, Music Jingles, RPG Audio, UI Audio (475 sound files) | UI clicks, impacts, coins, short jingles | CC0 in all six `License.txt` files [V] | yes; a credit is optional |
| OpenGameArt CC0 Music (8 tracks: Kistol, Tozan, beardalaxy, MintoDog) | loops; mostly East Asian themes from Sushi Parade, and two cozy puzzle tracks | CC0, by the folder's `License.txt`, which says each page read "License(s): CC0" on 2026-12-02 [V the note; the pages not read again] | yes; credit each author by good form |
| Soundtrack Loops (13 packs with one agreement, `TERMS - LICENSING_AGREEMENT.pdf`; one R&B pack with its own): video game voice phrases ("Extra Time", "Bonus", "Almost There", "Credits Added"), synthwave and 8-bit phrases, horror themes, vocals, body foley | voiced game words, music phrases | may be used "as sound effects in games" and in new compositions, royalty free [V]; forbids resale or distribution of the sounds "as they exist", and to "upload to or download from any server" the product [V]; a loop alone may not stand as a piece of music, only inside a new arrangement [V] | unclear [I]: a web game's sound files can be downloaded by any visitor, which the "server" clause may cover; the agreement invites questions, so a written yes would settle it |
| Nightingale Voice Box (14 packs with one agreement): dialogue, foley (silly aliens, burps, sneezes), laughing and crying, kids, celebrations | voices and comic foley | sound effects "within video games" allowed only layered, never featured [V]; forbids a sound "synchronized to a visible performance" or "implied on-screen generation", a sound as a "character element" or "signature sound", any form that "enables extraction" by third parties, and copies beyond one workstation [V] | no [I]: a farmer's yelp on a lift is a sound tied to something seen, and a web game's files can be extracted; only Nightingale's extended licence would allow it |

**Newer (TOR-T26, 2026-12-11):** Soundtrack Loops' own site answers the unclear point for a game's sound effects;
`docs/research/sound.md`, section 4.

Neither bought pack may go into an AI tool: Nightingale forbids any AI use, Soundtrack Loops any use in AI music
services [V]; so no pack sound is fed to ACE-Step as a reference.

### A draft mail to Soundtrack Loops, for the user to send (TOR-T18-Q3)

Checked with `writing-check`: 0 issues, no sentence over 25 words, passive 0%, Flesch 82.

> Subject: Licence question: your sounds in a free browser game
>
> Hello,
>
> I bought several Soundtrack Loops packs, among them CS Video Game Phrases 1 and 2. I would like to use a few of
> the voice phrases, such as "Extra Time" and "Bonus", as sound effects in a free game. It runs in the browser on
> itch.io.
>
> The sound files are part of the game's build on itch.io's server. A visitor who knows how could find them in the
> browser and save them. The game never offers them for download, and I do not share the packs anywhere.
>
> Your licensing agreement allows the sounds as sound effects in games. It also says I may not upload the product to
> any server, or download it from one. Is a browser game built this way within your licence? If it needs an extra
> licence, what would that cost?
>
> Thank you,
> [your name]
> [order numbers]

## 4. Haptics on the iPhone 13

- **`navigator.vibrate`:** Safari on iOS supports it in no version up to 27.2; Chrome on Android and Samsung Internet
  do; Safari on the Mac and Firefox do not, https://raw.githubusercontent.com/Fyrd/caniuse/main/features-json/vibration.json [V].
- **Chrome on the iPhone is WebKit inside:** Apple's App Review Guidelines 2.5.6, "Apps that browse the web must use
  the appropriate WebKit framework", https://developer.apple.com/app-store/review/guidelines/ [V]; an alternative
  engine needs an entitlement offered only in the EU, https://developer.apple.com/support/alternative-browser-engines/
  [V]. Whether Chrome uses another engine on this iPhone: unknown; it uses WebKit unless Google shipped an EU engine
  and the phone is in the EU [I].
- **The switch trick:** Safari 17.4 added `<input type="checkbox" switch>`, https://webkit.org/blog/15054/an-html-switch-control/
  [V]. The `ios-haptics` library lays one over an element so the user's own tap toggles it and iOS plays its haptic;
  its README says it works on iOS 17.4 to 26.4 and Apple patched it in iOS 26.5,
  https://unpkg.com/ios-haptics@3.1.1/README.md [V, the README; no Apple source]. Even where it works it fires only
  on a tap on the switch, so a lift during a drag could never buzz [I, from how the README says it works].
- **The iPhone 13 runs iOS 27.2** (TOR-T07's round, `docs/design/backlog.md`, the touch-down frame line).
- **Verdict [I]:** no haptics on the iPhone 13 in either browser; `navigator.vibrate` works on Android phones only.
  Not tried on the phone: one row in TOR-T26's phone round would settle it.
- **Tried on it, 2026-12-11** (`docs/sessions/TOR-T26-r1.md`, R8, iOS 27.2) [V]: `navigator.vibrate` is undefined; a switch flipped by a
  script gives nothing; a clear switch under the finger, and a real one, give a short tick. So taps on buttons can tick, a lift
  in a drag cannot. TOR-T26-Q21 puts it on the game's buttons.

## Known gaps

1. Trademark registers (USPTO, EUIPO) were not searched for any name; the brief asks for the four stores only.
2. Each store's search was read once, in the US store and in English, and only the first page of results (Steam 50,
   App Store 25, Google Play about 30, itch.io about 54).
3. The web searches for Whisker Haul, Feline Freight and Purrfect Haul were not run.
4. Haptics on the iPhone 13: tried on 2026-12-11, section 4.
5. ACE-Step's two licence tags conflict (MIT and Apache-2.0); both are permissive.
6. ACE-Step's claim about its training data is the authors' own; no outside source checked it.
7. The OpenGameArt tracks' pages were read on 2026-12-02 for Sushi Parade, not again here.
8. Soundtrack Loops' answer on a web game's files: waits on the user's mail.
