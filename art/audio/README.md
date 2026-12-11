# Sounds and music (TOR-T26)

Made on the PC, from the project root. `takes/` and `page/` are git-ignored: pack files are among the page's sounds, and
no pack file goes into git (TOR-T26-Q7).

| Script | Makes |
|---|---|
| `music_takes.py` | the music takes, with ACE-Step 1.5 in a running ComfyUI (about 10 s a take), each with its prompt and seed |
| `in_tune.py` | nothing: reads how in tune each file is, the gate a piece of music passes before it reaches a page (TOR-T26-Q19) |
| `tunes.py` | four tunes written as notes, played by instruments made in code: in tune by their making, loops to the sample |
| `loops.py` | each take cut into a loop without a jump, at one loudness, as WAV and AAC |
| `sfx_make.py`, `voices.py` | every sound option: our own made in code, and the packs' files, each moment at one loudness |
| `sfx_make.py --soft` | the same sounds made gentler (TOR-T26-Q23): the sharp highs turned down, the hard starts rounded |
| `page_runs.ts` | three real runs of the test bot as timed moments |
| `ship.py` | the picked sounds and loops as the game ships them, from the page's files, into `game/` |

The game's own files are in `game/`, their sources in `game/CREDITS.md`. `game/packs.bin` (the effects cut from packs) is
git-ignored: without it the game runs with those sounds silent. To make it: the page's files as below, then
`python art/audio/ship.py`. The picks are the second page's (TOR-T26-Q24 to Q26): `sfx2` and `music2`. `game/loops.json` holds each loop's
real length and the music's key, which the game reads: new music needs no change in `src/`.

The listening page, `art/sheets/TOR-T26-sounds.html`, from nothing:

```
python art/audio/music_takes.py
python art/audio/loops.py art/audio/takes art/audio/page/music
python art/audio/sfx_make.py --out art/audio/page/sfx --yells "<the unpacked yelling sounds>"
node art/audio/page_runs.ts > art/audio/page/runs.json
```

The second page, `art/sheets/TOR-T26-music.html` (the new music, the softer sounds at three strengths), needs the first one's files and:

```
python art/audio/tunes.py art/audio/takes/round2
python art/audio/music_takes.py --only play_light_ai --out art/audio/takes/round2     (and play_movie_ai, home_light_ai, home_movie_ai)
python art/audio/loops.py art/audio/takes/round2 art/audio/page/music2 --lmax 72 --loud -32
python art/audio/sfx_make.py --soft --out art/audio/page/sfx2 --yells "<the unpacked yelling sounds>"
```

`takes/round2/` also holds the free tracks as FLAC, 3 dB down, each with a `.json` of its bpm, title and credit: Kevin MacLeod's
(https://incompetech.com, CC BY 4.0, the credit's text in the `.json`) and MintoDog's (OpenGameArt, CC0).

`--yells` is the folder of HaelDB's "Male Grunt/Yelling sounds" (`yelling sounds.zip`,
https://opengameart.org/content/male-gruntyelling-sounds). To serve it to the PC and the phone, copy the page and
`art/audio/page/` into an empty folder under the same paths, so the Wi-Fi sees nothing else of the project, then
`node tools/round_receiver.mjs docs/sessions --port 4181 --host 0.0.0.0 --serve <that folder>`. Picks land in
`docs/sessions/events/`.
