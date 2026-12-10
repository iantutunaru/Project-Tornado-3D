# The UI style model's training set (TOR-T24-Q6)

A style model of the game's own paints the UI kit (TOR-T24-Q6). It trains only on CC0 pictures. It leaves out
anything marked no-AI or no training, and anything whose itch.io disclosure says the graphics were made with
generative AI. These are AI-Art-Pipeline's rules (its `AGENTS.md`, Safety; AI-T01-Q6, Q7). itch.io's "No generative
AI was used" is not a training ban (AI-T01-Q6). The pictures and the model stay out of git. This list is the record.

## The set (TOR-T24 chat 2, 2026-12-10)

The user picked pzUH's glossy casual GUI (TOR-T24-Q10) from a contact sheet of the candidates' page previews
(TOR-T24-Q8) and approved the downloads (TOR-T24-Q11). Kept:

| Pack | Author | Licence | File | Used |
|---|---|---|---|---|
| [Free Game GUI](https://opengameart.org/content/free-game-gui) | pzUH | CC0 [V] | `Files_1.zip`, 18,906,966 bytes | 28 pieces: square buttons (`b`), panels, bars, star, coin, shield (`w`) |
| [Casual Game Button Pack](https://opengameart.org/content/casual-game-button-pack) | pzUH | CC0 [V] | `Files.zip`, 8,656,741 bytes | 14 round and pill buttons (`c`) |

Downloaded and left out: pzUH's [Candy Button Pack](https://opengameart.org/content/candy-button-pack) (CC0 [V],
`FreeCandyButtons_0.zip`, 6,933,692 bytes): its pieces are 146 px PNGs, too small for a 512 px set, and its vector
sheet draws as one shape over a patterned backdrop.

The packs sit in `E:/AI/train/tor-t24-sources/`, the set and the model in `E:/AI/train/tor-t24/`, outside git.
`make_set.py` rebuilds the set from the packs: 42 pieces without words or brand logos, rendered from the packs'
`.ai` vector sheets at 512 x 512 on `#d2d6db`, each with a caption naming the subject only; a rebuild matched the
trained set pixel for pixel. `models.json` is image-pipeline's models file: the model `torui`, the trigger word
`torglossy`, 2,000 steps, a save every 250, and the sample prompts.

## Candidates (TOR-T24 chat 1, 2026-12-10; pages read, nothing downloaded)

Read by a reader agent from each pack's own page (curl, 2026-12-10). Four facts were checked again by the chat
against the saved pages: Kenney's "CC0 License" (UI Pack - Sci-Fi), kenney.nl/support "public domain licensed
(CC0)", Aurora's disclosure "AI Assisted, Code, Graphics, Text", and the CC0 tag on Rawdanitsu's page. Labels:
[V] read on the page, [I] style judged from the page's words (no preview was looked at yet). G is glossy,
rounded and toy-like, close to the Hole.io references (TOR-T24-Q7). F is flat.

| # | Kind | Pack, author | Licence | Look | Pictures | File |
|---|---|---|---|---|---|---|
| 1 | UI | [UI Pack - Sci-Fi](https://kenney.nl/assets/ui-pack-sci-fi), Kenney | CC0 [V] | F [I] | 130 [V] | not shown |
| 2 | UI | [UI Pack](https://kenney.nl/assets/ui-pack), Kenney | CC0 [V] | rounded, dark bottom edge [I] | 430 [V] | not shown |
| 3 | UI | [Flat Casual UI Free](https://khurdbeen.itch.io/flat-casual-ui-free), khurdbeen | CC0 [V]; "No image-generation AI models were used" [V] | G, "chunky, glossy" [V] | 110 [V] | flat-casual-ui-free-1.0.0.zip, 989 kB [V] |
| 4 | UI | [Free Game GUI](https://opengameart.org/content/free-game-gui), pzUH | CC0 [V] | G [I] | 40+ buttons, windows, icons [V] | Files.zip, 18.9 MB [V] |
| 5 | UI | [Candy Button Pack](https://opengameart.org/content/candy-button-pack), pzUH | CC0 [V] | G, candy theme [V] | not shown | FreeCandyButtons.zip, 6.9 MB [V] |
| 6 | UI | [Free Cartoon Game GUI](https://opengameart.org/content/free-cartoon-game-gui), sujit1717 | CC0 [V] | G [I] | 24 buttons [V] | 741.8 KB zip [V] |
| 7 | UI | [Space Gui in various colors](https://opengameart.org/content/space-gui-in-various-colors), Rawdanitsu | CC0 [V] | F [I] | 5 panels in 6 colours [V] | Space-Gui-2.zip, 9 MB [V] |
| 8 | UI | [UI Minimalism SciFi](https://opengameart.org/content/assets-ui-minimalism-scifi), Wenrexa | CC0 [V] | F [V] | 33 [V] | wenrexaassetsui_scifi.zip, 6.5 MB [V] |
| 9 | space | [Space Kit](https://kenney.nl/assets/space-kit) (3D), Kenney | CC0 [V] | flat-colour low-poly [I] | 150 [V] | not shown |
| 10 | space | [Alien UFO Pack](https://kenney.nl/assets/alien-ufo-pack), Kenney | CC0 [V] | cartoon vector [I] | 50 [V] | not shown |
| 11 | space | [Planets](https://kenney.nl/assets/planets), Kenney | CC0 [V] | F [I] | 50 [V] | not shown |
| 12 | space | [Space Shooter Remastered](https://kenney.nl/assets/space-shooter-redux), Kenney | CC0 [V] | F [I] | 295 [V] | not shown |
| 13 | space | [Space Station Kit](https://kenney.nl/assets/space-station-kit) (3D), Kenney | CC0 [V] | low-poly [I] | 90 [V] | not shown |
| 14 | space | [Ultimate Space Kit](https://quaternius.com/packs/ultimatespacekit.html), Quaternius | CC0 [V]; FAQ: no AI usage [V] | G, toy-like 3D [I] | 92 models [V] | not shown |
| 15 | space | [Ultimate Spaceships](https://quaternius.com/packs/ultimatespaceships.html), Quaternius | CC0 [V] | G [I] | 10 ships, 5 colours [V] | not shown |
| 16 | space | [Orbital Utility Fleet](https://polyhangar.itch.io/orbital-utility-fleet-low-poly-spaceships-cc0), polyhangar | CC0 1.0 [V]; "No generative AI was used" [V] | flat-colour meshes [V] | 8 ships [V] | 3.4 MB zip [V] |
| 17 | space | [Alien Spaceship Sprite Pack](https://opengameart.org/content/alien-spaceship-sprite-pack), pzUH | CC0 [V] | G [I] | not shown | Ship.zip, 4.6 MB [V] |
| 18 | space | [UFO - Enemy Game Character](https://opengameart.org/content/ufo-enemy-game-character), bevouliin.com | CC0 [V] | G [I] | 1 character [V] | 37.8 KB zip [V] |
| 19 | space | [Complete Spaceship Game art pack](https://opengameart.org/content/complete-spaceship-game-art-pack), sujit1717 | CC0 [V] | cartoon [I] | not shown | 6.7 MB zip [V] |

Also CC0 [V], not in the table: pzUH's [Casual Game Button Pack](https://opengameart.org/content/casual-game-button-pack)
(G, 40+ buttons in 4 colours, 8.7 MB), sujit1717's Ultimate Power Up items (coins and gems, 324 KB), Rawdanitsu's
Simple HUD kit, Wenrexa's UI Hologram Interface, Screaming Brain's planet packs, Wisedawn's 20 CC0 Planets,
Loop_Box's sci-fi towers, polyhangar's Sci-Fi Props.

**Groups with one look [I]:** pzUH (rows 4, 5, 17 and the Casual Game Button Pack), glossy cartoon vector across UI
and space, the closest 2D match to the references; sujit1717 (rows 6, 19, Power Up items), cartoon; Kenney (rows
1, 2, 9 to 13), one house style, mostly flat; Quaternius (rows 14, 15), toy-like 3D.

**Left out [V]:** Aurora Access UI (disclosure "AI Assisted, Code, Graphics, Text"); lazy neon studio ("100%
ai-generated"); loster223 Clean UI Kit and Stuffin3D Sci-Fi Kit (AI-assisted graphics); MisterUplay Sci-Fi UI
Icons (AI graphics, paid); BinhDoanDesigns Sci-Fi UI Kit ("may NOT use them to train AI models"); Taproot Cosmic
Cadet (paid); Buch's OGA sci-fi UIs (pixel art); Eclair Modular Space Kit (a copy of Kenney's).

**Known gaps (chat 1; the contact sheet of chat 2 settled the looks for every row with a preview):** Kenney's and Quaternius's
pages show no file names or sizes; itch.io coverage is partial (its list pages for free and two tags answered 403);
Quaternius's other space packs not read; the profiles of Screaming Brain, Loop_Box and Wisedawn read on their front
page only.
