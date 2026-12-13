# Research: what a store video of an eat-and-grow game is made of

For TOR-T29 chat 2 (TOR-T29-Q9: the user asked for research before the capture, since Sushi Parade's first trailer
was rejected and redone, SB-T12-Q18). Labels: [V] verified here, [S] search snippet only, [I] inference, [C] sources
conflict, NOT FOUND.

**Done means** (a finite list): (a) the App Store previews of five or more eat-and-grow games, measured; (b) what
they share on the points our capture decides: one take or cuts, how growth is shown, a hand or a stick, words, the
end, sound, length; (c) the store and itch.io facts from Sushi Parade's research, reused with their source. An item
was looked into only where its answer could change the take's level, length, frame or marks.

**How a video was measured.** The kit's `trailer_probe.py <stream> <out> <name>` (browser-game-kit): length, hard
cuts, loudness, and a sheet of two frames a second, on which the rest was read. The streams are each product page's
own preview, its `.m3u8` address read from the page's HTML on 2026-12-13 (fetched with `curl -L`); the sheets stay
in the chat's scratch folder (other people's pictures), the probe makes them again from the same addresses.

## 1. The previews (a)

Found by the iTunes Search API (`itunes.apple.com/search?term=hole.io`, `tornado.io`, `black hole`, `hole and fill`,
`eat and grow`), then each product page read; 13 pages read, 7 previews on 6 of them. Attack Hole, All in Hole,
Black Hole - Eat Everything, Hole Em All, Fish Eater.io, Eat to Evolve and Crowd City show no preview [V].

| Video | Length | Shape | Hard cuts | What it shows | Control on screen | Words | End | Sound |
|---|---|---|---|---|---|---|---|---|
| Hole.io (id1389111413) | 30.0 s | tall 520 x 1128 | 9 | one unbroken run from a small hole to swallowing cars and buildings for 11.6 s, a swirl, a giant hole in a city, then three other worlds at 4 to 5 s each | the game's own floating stick (a ring and a dot), always | only the game's own ("MULTI KILL!", "AAAA!") | play to the last frame, no card | yes, mean -25.7 dB |
| Tornado.io!, first (id1415515883) | 29.9 s | tall 244 x 530 | 40 (most are the game's white flashes at each size step) | one level from small to big: the clock runs on from 1:20 to 0:42 through the whole video, then the game's own Victory screen for the last 2 s | none | only the game's own ("Size Up", "ELIMINATE! +200") | the game's Victory screen | none |
| Tornado.io!, second | 29.9 s | tall 244 x 530 | 52 | sheet not read | | | | none |
| Tornado io game (id6444211128) | 29.8 s | tall 520 x 1128 | 10 | seven levels, 3 to 8 s each, a big funnel in each | none | the game's HUD only | play | yes, mean -23.2 dB |
| Hole and Fill (id6447110104) | 30.0 s | wide 530 x 244 | 4 | one unbroken take of the hole growing (the game's "SIZE UP!" about every 3 s) for 20 s, then the game's second half, then the logo | none | the game's own ("SIZE UP!", "10 SECONDS LEFT!", "KEEP GOING!") | the logo, 2.5 s | yes, mean -23.6 dB |
| Evolution Merge (id1645052152) | 30.0 s | tall 520 x 1128 | 31 | sheet not read (a merge game; numbers only) | | | | yes, mean -15.5 dB |
| Tasty Planet Forever (id1435947488) | 29.9 s | wide 530 x 244 | 19 | sheet not read (numbers only) | | | | yes, mean -14.1 dB |

All numbers [V] by the probe; the rest [V] read on the sheets of the five marked read.

What the five read share [V, counted on the table]:

- **Growth inside one take.** Hole.io's first 11.6 s, Tornado.io!'s whole video and Hole and Fill's first 20 s each
  follow one run from small to big without a cut; the size steps are the beats (the game's flash or "SIZE UP!").
  Only Tornado io game is a montage of levels.
- **No words of the video's own**: every word on screen is the game's. One ends on the logo, one on the game's
  Victory screen, three end in play.
- **A control shown only where the game draws one**: Hole.io's stick is the game's own UI; the other four show no
  hand or finger.
- **All run 29.8 to 30 s**; five of seven have sound.

## 2. Store and itch.io facts (c), from Sushi Parade's research

From `..\Project Sushi Belt\docs\research\trailer.md` (2026-12-03), [V] there:

- Apple: up to 30 s; plays muted at first; simple transitions (dissolves, fades); one score through the whole video;
  no filmed fingers on a device. Google Play: the core game within the first 10 s; at least 80% real play.
- itch.io: the trailer field takes YouTube, Vimeo and SketchFab links; the player is a 16:9 box; all 62 YouTube
  trailers on 121 mobile game pages there were wide, none tall.
- Sushi Parade's first cut was rejected for six boards and five hard cuts in 29 s; the redone one kept each part 6.5
  to 9 s (SB-T12-Q18, Q19).

## 3. What it means for our capture [I]

- One level from the saucer's first lift to the game's own win card, as Tornado.io! does: the take shows every size
  step and ends on a screen that says the level was won, with no cut. A level the high bot wins in 25 to 28 s fits
  30 s whole, with about 2 s of the card.
- No captions and no logo card inside the game's picture: the wide frame's sides carry the logo and the cat (TOR-T29-Q9).
- A finger or stick mark: the game draws none, and four of the five previews read show none; the page's text says
  how to steer. Left out unless the user asks for one.
- The game's own sound and music, one track through the take (Apple's one-score advice is met by an unbroken take).

## Known gaps

- Tornado.io!'s second preview, Evolution Merge's and Tasty Planet Forever's: numbers only, sheets not read; they
  could add a montage example, not change the one-take reading of the four.
- Why Tornado.io!'s clock drops 38 s in 28 s: sped up or trimmed, not told apart at two frames a second.
- Google Play's previews of these games: not looked for; the App Store's already answer the list.
- No view counts or conversion figures: this says what these games do, not what sells better.
