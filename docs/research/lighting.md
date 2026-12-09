# Lighting: how light carries a picture, and what of it fits a phone (TOR-T13)

What the sources say about the lighting of one game the user named, which of its techniques carry over to
flat-coloured low-poly models seen from above in the browser, what each costs on the iPhone 13, and two to four
lighting set-ups for TOR-T12's sheet 2. Written 2026-12-09 for TOR-T13; the questions are the ticket's Goal 1 to 4.

**Labels** (the shared rules, "Research"): **[V]** read here in full (a source page or file read in full, three
r187's source installed in the main checkout's `node_modules/three`, 0.187.0, or a run here); **[S]** a search
snippet, or a page seen only through a fetch tool's summary; **[I]** inference; **[C]** sources conflict;
**NOT FOUND**. Findings from the two `reader` agents of this chat are [S] unless this chat read the source itself.

**Done** (the ticket): the four questions answered or NOT FOUND, and the known-gaps list. An item outside them was
looked into only if a plausible result would change a set-up.

**The principle, not the mood** (TOR-T13-Q1): light and shadow carry the picture instead of texture detail; the
Farm's base look stays sunny (TOR-T12-Q3: soft daylight, nothing near black), and darker set-ups are options only.

## What the game does today (read in the code, 2026-12-09, after TOR-T12's chat 2, `6b79d64`)

- **Lights** (`src/view/scene.ts` lines 73 to 75): one `HemisphereLight` (sky white, ground `0x6f8a4e`, intensity
  1.7) and one `DirectionalLight` (white, 1.6, from (30, 60, 20)); no shadow map [V].
- **Renderer** (`scene.ts` lines 69, 70): antialias on, pixel ratio `min(2, devicePixelRatio)`; tone mapping left at
  r187's default, `NoToneMapping` (`WebGLRenderer.js` line 278) [V].
- **Materials**: the saucer `MeshLambertMaterial` (`scene.ts` line 88); the Synty models' loaded materials swapped
  for `MeshLambertMaterial` on the atlas (`src/view/models.ts` lines 21 to 34, TOR-T12 chat 1); the goal ring unlit
  (`scene.ts` line 176); the grass plane, the ground past the edge (`scene.ts` lines 79, 83) and the ground tints
  (`src/view/ground.ts` line 91) `MeshBasicMaterial`, so the ground ignores every light: a change of light colour
  or a shadow map changes the objects and not the ground [V, the code; I, the consequence]. The ticket's "the
  ground is drawn unlit (`src/view/look.ts`)": the drawing is in `scene.ts` and `ground.ts`; `look.ts` line 15 only
  says so.
- **Camera** (`src/sim/sight.ts` line 23): field of view 50 degrees, pitch 58 degrees down, placed on the +z side
  of the saucer (`scene.ts` line 236) [V]. So the player sees tops of things and their +z faces most [I].
- **How bright each face is now**, computed from r187's Lambert formulas (`ShaderChunk/common.glsl.js` line 105,
  `BRDF_Lambert` divides by pi; `lights_lambert_pars_fragment.glsl.js` lines 13 to 16; the hemisphere term
  `lights_pars_begin.glsl.js` lines 222 to 232; intensity multiplied into the colours, `WebGLLights.js` lines 413,
  460, 461) for a white face, sRGB out: top 0.99, the face toward the camera 0.71 to 0.73, the sun's side 0.74 to
  0.77, the shaded side and the back 0.58 to 0.62 [I, computed by a scratch script from the formulas, not read off
  a frame]. The top is near full white and the shaded side keeps about 60% of it: soft, nothing near black, and
  little modelling by light.

### The Synty Farm patch's vertex data (`art/synty-converted/farm_patch.glb`, read by a scratch script, 2026-12-09)

This is TOR-T01's patch, converted from the same pack's models; the game's own bundle is now built by
`tools/synty_build.py` (TOR-T12 chat 1) and was not read here.

- 53 primitives: 40 carry only `NORMAL`, `POSITION`, `TEXCOORD_0`; 5 add a second UV set `TEXCOORD_1` (the
  farmhouse, two tractors); 8 carry `COLOR_0` and `COLOR_1` (seven trees and the scarecrow) [V]. What the trees'
  vertex colours hold (wind or sway data is common in such packs): unknown, not read [I].
- The unique meshes have 152,816 vertices for 79,346 triangles, 1.93 a triangle: vertices are split along most
  edges, as hard-edged low poly has [V, the count; I, the reading].
- So no model carries ambient occlusion today, and the first UV set points into the swatch atlas (TOR-T02-Q15), so
  it cannot hold a baked light texture: baked light goes into new vertex colours, or a new second UV set made by
  the conversion script [I].

## 1. What the 2007 game's lighting does

The game is S.T.A.L.K.E.R.: Shadow of Chernobyl (GSC Game World, 2007, X-Ray engine). The one primary source from
its time is its lead programmer's chapter, Oles Shishkovtsov, "Deferred Shading in S.T.A.L.K.E.R.", *GPU Gems 2*,
chapter 9 (https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-9-deferred-shading-stalker),
cited below as "GPU Gems" with its section. Engine code is from OpenXRay (https://github.com/OpenXRay/xray-16,
branch `dev`), which grew from the 2009 sequel's source: where a line may differ from 2007 it says so. Reader A
saved its copies to this chat's scratchpad; this chat re-read the GPU Gems lines, the weather blend and the light
tracking in them, so those are [V].

### What is baked and what is live

- **Two renderers**: one for DirectX 8 cards, and a deferred one for high-end DirectX 9 cards that worked on the same
  data except the lighting (GPU Gems 9.2, 9.3) [V]. Over 90% of the first renderer's materials only changed albedo
  and emissive (9.2) [V]. Besides point, spot and directional lights, the deferred renderer had "wrapped
  hemispherical" lights and **volumetric fog** as light types (9.2) [V].
- **Baked: the soft darkness.** The deferred renderer aimed to precompute nothing, but kept two things from the
  first renderer's data, the occlusion geometry and the **ambient occlusion term**. That term had lived mostly in
  light maps; GSC moved it into a spare **per-vertex** component, after tessellating the geometry to 0.5 m edges
  (adaptive down to 0.1 m) and simplifying it again, and moved the first renderer to vertex AO as well (GPU Gems
  9.4.2) [V].
- **The first renderer's sum** (OpenXRay `res/gamedata/shaders/r1/lmap.ps` lines 23 to 28, in the reader's copy):
  a light map's colour holds baked light from local lamps, its alpha a baked "can the sun see this" mask that
  scales the live sun colour; a hemisphere (sky) term scales the live sky colour [V]. Vertex-lit models store the
  same three terms per vertex (`r1/vert.vs`), trees one baked sky value (`r1/tree.vs`); grass gets "fake lighting",
  a colour per tuft times wind (`r1/detail_wave.vs`) [S, through the reader]. The level compiler traced bounced
  light (`src/utils/xrLC_Light/R_light.h`, a "GI level" field) [S].
- **Live: the sun and the lamps.** One 2048 x 2048 sun shadow map with a perspective-style projection and a large
  filter kernel; no cascades named (GPU Gems 9.3.2) [V]. Pixels of sky, pixels facing away from the sun and pixels
  with AO zero are masked out before the sun is shaded, about twice as fast (9.3.2) [V]. About 50 lights a frame
  indoors, about 5 a pixel there, under 1 a pixel outdoors (9.3.1) [V]; many exist only to fake bounced light and
  are diffuse only, with no shadow (9.3.2) [V]. Point lights are drawn as six spot lights (9.3.4) [V]. Later code
  has three sun cascades of 20, 40 and 160 m (`r2_R_sun.cpp`) [S; the sequel's code, not 2007].
- **Moving things get their ambient from a slow probe** (OpenXRay `src/Layers/xrRender/LightTrack.cpp`): each object
  casts 26 sky rays against the static level, one sun ray, and tests nearby static lamps, then smooths the result
  over time; it updates every few ticks while moving and rarely when still [V, the code; whether 2007 did the same
  is not verified].
- **HDR and bloom**: exposure adapts to a luminance estimated from the bloom target; bloom blends with the previous
  frame; GSC swapped the textbook log tone map for a linear scale because the artists said it cut contrast; under
  1% of the frame (GPU Gems 9.5.1) [V]. No MSAA; an edge-detect blur instead (9.5) [V].
- **Not in 2007**: screen-space AO, sun shafts and wet surfaces came with the 2008 prequel, Clear Sky (Lobanchikov
  and Gruen, GDC 2009 talk, slides 7, 9 to 17, through a mirror; itc.ua) [S]. That the 2007 game had no SSAO rests
  on GPU Gems naming only vertex AO [I].

### Time of day and weather

- **Hand-authored colour sets by the hour, blended** (OpenXRay `src/xrEngine/Environment.h` lines 150 to 195;
  `Environment_misc.cpp` lines 474 to 605): each weather entry, keyed by a time of day, holds the sky texture and
  colour, the fog colour and distance, the ambient colour, the hemisphere (sky light) colour, the sun colour and
  direction, rain, wind and lightning [V]. The engine finds the two entries around the clock and lerps every
  colour, the fog and the sun's direction (renormalised) [V]. The 2007 layout is still read as a compatibility path
  (`load_weathers`) [S].
- **Nothing ties fog, sky and light together by rule**: the artists author them together in each entry, and the
  blend keeps them together [I, from the code].
- **Local moods**: placed modifiers add fog, ambient, sky and hemisphere colour, fading with distance
  (`Environment_misc.cpp` lines 13 to 76) [S].
- How many weathers the 2007 game shipped and its values by the hour: NOT FOUND.

### Contrast and colour

- **Contrast kept on purpose**: the linear tone map was chosen because the content was authored for the first
  (non-HDR) renderer and the artists wanted its contrast (GPU Gems 9.5.1) [V].
- **Grey skies, muted sun**: a ten-year retrospective calls the light that breaks through "sickly and muted" (Rick
  Lane, bit-tech, 2017-03-22, https://bit-tech.net/reviews/gaming/ten-years-on-stalker/1/) [S, opinion].
- **Dark interiors** are many dim, unshadowed fill lights plus a few shadowed key lights, not few lights (GPU Gems
  9.3.1, 9.3.2) [V the numbers; I the reading]. The pre-release diary shows a cellar lit by one torch and stray
  beams (Anton Bolshakov, GameSpot designer diary, 2006-05-17, archived) [S].
- A measured sun to ambient ratio, or a colour grade: NOT FOUND.

### Why it is said to have aged well (opinion)

- The Zone's atmosphere "has lost none of its potency", with praise for the wind (Lane, bit-tech, 2017, page 1)
  [S, opinion]; at release the lighting was called very realistic and very slow (Keith Durocher, Worth Playing,
  2007-04-27) [S]; a 2023 retrospective says the game grew with age, about atmosphere more than light
  (Evans-Thirlwell, GamesRadar, 2023-11-04) [S].
- A technical retrospective on its lighting (Digital Foundry or a postmortem): NOT FOUND.
- **Beyond the light** (the second pass, TOR-T13-Q2; reader D saved its copies, this chat re-read the lines marked
  [V]):
  - **Real places, chosen, not copied whole**: more than 1,000 photographs on location, textures copied from the
    Zone's buildings, over 60% of the Zone modelled on the real one (Oleg Yavorsky, GSC, GameSpot designer diary 1,
    2004-02-05, https://www.gamespot.com/articles/stalker-shadow-of-chernobyl-designer-diary-1/1100-6084601/) [V];
    GSC rebuilt "the familiar, iconic places and images" and joined them into levels, since a to-scale Zone would
    be empty fields (HEXUS, "Creating the Zone", 2007-01-11, https://hexus.net/qahoh) [V]; the 1960s housing
    blocks give "a sort of dead beauty" (Alexei Sytyanov, GSC, designer diary 3, 2004) [V]. These are the
    developer's own words in its promotion.
  - **Landmarks on the skyline**: the antenna that became the story's psy-emitter stood on the horizon of the
    research photos (diary 1) [S]; the Ferris wheel was used in GSC's own promotion (diary 3) [S]. A source that
    players find their way by these landmarks: NOT FOUND.
  - **Sound**: GSC names disturbing ambient music and the visible and audible effects of creatures as what makes
    the world feel real (HEXUS) [S]; each weather hour names an ambient sound set, swapped as the hours blend
    (OpenXRay `Environment_misc.cpp`, the 2007 format) [S]; a 2007 review calls the sound design inspired, with
    animal calls echoing over the hills (bit-tech review, page 6) [S].
  - **Critics split**: the atmosphere is praised but the visuals "have had a short half life" (Harvey Randall, PC
    Gamer, 2024-09-03) [V, opinion]; an ageing engine still builds the atmosphere, helped by the ambience, and its
    dynamic lights beat the sequel's in dark firefights (Andrew Logue, gameblur, 2024-12-09) [S, opinion]. None found
    argues art against tech with care [S, the reader's search].
- **A reading** [I]: what is praised is atmosphere, not the pixels: a few real places chosen for their look, with
  landmarks on the skyline and sound tied to the hour, under a light that changes with the hour and the weather
  over a world whose soft darkness is baked in. The baked occlusion keeps shapes grounded however the live light
  moves; the hourly colour sets make the same place look different at different times; the live sun and lamps add
  the sharp part. The light works because the places under it were chosen to be worth lighting. Most of that is
  principle, which the ticket asks for (TOR-T13-Q1); the grey, heavy mood is not. For this game: a few strong,
  readable shapes (TOR-T12-Q3's fourth point, toy-like shapes that read from above) matter as much as the light on
  them, and sound is a channel of its own (the backlog).

## 1b. Light designed for reading the picture (the second pass, TOR-T13-Q2)

Games whose light was made for readability, from primary sources. Reader C saved its copies; this chat re-read the
lines marked [V] in them.

- **Team Fortress 2** (Jason Mitchell, Moby Francke, Dhabih Eng, "Illustrative Rendering in Team Fortress 2", NPAR
  2007, https://steamcdn-a.akamaihd.net/apps/valve/2007/NPAR07_IllustrativeRenderingInTeamFortress2.pdf):
  - **Aim**: players read the scene and pick out other players under many lights (abstract) [S].
  - **Rules from illustrators** (section 3): shading shifts warm to cool, and shadows go to cool, not black;
    saturation rises at the terminator; silhouettes get rim highlights rather than dark outlines [V].
  - **Colour** (4.3): near-real colours with more saturation and value contrast, "muted colors dominating and
    small areas of saturation" [V]; photographic detail can drown the value cues that stress gameplay [S].
  - **The warped diffuse** (5.1): the light's dot product is halved, raised by a half (Valve's "half Lambert",
    since 1998) and used to look up a painted 1D ramp: cool on the dark side, a small reddish band at the
    terminator, grey toward the lit side. Unlike hard cel shading it "preserve[s] the variation in illumination"
    and only tightens the turn from light to dark [V].
  - **The ambient cube** (5.1): six colours, one per axis direction, blended by the normal, baked by a radiosity
    solver; the bounced light it adds is "critical to truly grounding characters" [V]. It costs 6 vertex or 11 pixel
    shader instructions (Mitchell, McTaggart, Green, "Shading in Valve's Source Engine", SIGGRAPH 2006 course,
    section 8.4, through the reader) [S].
  - **Rim light** (5.2): a broad Fresnel lobe, and a rim term kept to upward faces since people assume light comes
    from above [V]. The paper's own flaw: coarse meshes give overly broad Fresnel terms and rims "more obtrusive
    than we would like" (section 7) [V].
  - **Cost and the background**: a hue-indexed 2D ramp was dropped as too dear on that hardware (section 7) [V];
    the skybox is painted with less detail so it makes no high-frequency noise (section 6) [V]. That the background
    is desaturated: NOT FOUND in the paper.
- **League of Legends, the 2014 map update** (Riot dev blogs, read as copies on archive.runeterra.net):
  - A visual order, top first: the interface, abilities, champions and units, the map; reached by controlling colour
    and detail and clamping value ranges ("Updating Summoner's Rift", 2014-06-05) [S].
  - The map must "sit behind and frame" the champions; each layer has value and saturation limits ("Defining the
    Rift's Visual Style", 2014-11-08) [V for the quote; the limits are graphs the reader could not read, NOT FOUND].
  - The light model itself: NOT FOUND.
- **Zelda, Nintendo's own interviews** (Iwata Asks): with enemies and objects painted in the backgrounds' style "You
  totally couldn't pick out your goal", so characters got a different rendering to stand out (Skyward Sword, part
  6, page 4) [V]; the toon look made it clear what moves and what to touch (Wind Waker HD, part 1) [S]. Wind
  Waker's light model: NOT FOUND.
- **Mirror's Edge** (Larsson and Halén, GDC 2009; Halén, SIGGRAPH 2010, slide decks with notes): baked bounce light
  in place of a faked ambient level, colour bleeding from coloured walls, about 4,000 meshes baked into vertices;
  neutral materials and "trust your lighting"; red marks the runner's path [S]. How the red path was made: NOT
  FOUND.

**What it means for three r187** (the code as read in section 3):

- **TF2's warped ramp is nearly what `MeshToonMaterial` already does**: its gradient coordinate is
  `dot(N, L) * 0.5 + 0.5`, the half Lambert unsquared (`gradientmap_pars_fragment.glsl.js`) [V]. Two differences:
  it reads only the ramp's red channel, so a grey ramp, and the cool shade must come from the hemisphere's colour
  or a small shader patch reading the ramp's colour; and it ramps the sun only, not the sky light (section 3) [V,
  the code; I, the fit]. A soft ramp needs a linear-filtered gradient texture; the docs ask for `NearestFilter`
  only for hard bands [I].
- **On flat-shaded low poly a hard band ramp loses shape**: every face is one tone already, so hard bands put
  neighbouring faces into the same tone, which is the variation TF2 kept on purpose [I, from TF2 5.1].
- **The ambient cube's cheap form** is the hemisphere light (two directions), or three's light probe, which r187
  sums into the same irradiance (`lights_fragment_begin.glsl.js` line 230) [V, the code].
- **Rim light** fits low poly badly, by TF2's own flaw [I].
- **The order of what must read** (Riot, Nintendo): for this game the HUD, then the markers and the beam, then the
  things the beam can lift, then the ground and the backdrop; light keeps the ground's values narrow and calm
  (TOR-T12-Q3's first point) so the layers above it stand out [I].

## 2. What carries over to flat-coloured low poly from a three-quarter top-down camera

What low-poly practice adds (reader B, [S]): a sun from one side and a sky fill, warm light against cool shade,
haze for depth, saturation held down on big areas, baked bounce light against muddy darks (Pontus Albrecht, "How To
Make Low Poly Look Good", Game Developer, 2018, https://gamedeveloper.com/design/how-to-make-low-poly-look-good)
[S]; one sun, shadows on, fog for the backdrop, night graded toward blue (Synty, "Level design tips for game dev
beginners", https://syntystore.com/blogs/blog/level-design-tips-for-game-dev-beginners, written for desktop
engines) [S]; colour set per face direction instead of lights, with a gradient overlay (Monument Valley, Game
Developer, "Making the impossible possible") [S]; "make it feel dark, but don't actually make it dark", with
blue-ish fill (The Level Design Book, "Darkness", https://book.leveldesignbook.com/process/lighting/darkness) [S].
Lighting methods of Townscaper, Bad North, Islanders, Mini Motorways, A Short Hike, Tiny Glade: NOT FOUND. No
source ties any of this to a top-down camera [S, the reader's search].

Each technique of section 1, judged for this game (the verdicts are [I], from the facts cited):

| Technique (section 1) | Carries over? | Why, here |
|---|---|---|
| Ambient occlusion baked per vertex | **Yes, the core one** | With no texture, the dark where a roof meets a wall, under eaves and at a building's foot is what grounds a flat-coloured model; it costs one vertex attribute and a multiply (section 3). The patch carries none today, and its first UV set is the swatch atlas, so it goes into a new vertex colour, baked at conversion |
| A baked sky-visibility term scaling a live sky colour | Yes, as the hemisphere light times the baked AO | Three's hemisphere light has no occlusion of its own; the AO in the vertex colour supplies it |
| A live sun with real shadows | Partly | A shadow map draws its casters again, and its phone cost is NOT FOUND. Real shadows matter most for what moves and rises: the saucer and the things in the beam, whose shadow says how high they are. Static props can carry a baked or blob shadow |
| Many unshadowed fill lights faking bounce | As light colour, not as lamps | A cool sky fill against a warm sun gives the warm/cool split low-poly practice asks for, at no cost. Point lights cost on every lit pixel |
| Hourly colour sets (sun, sky, fog, ambient), blended | **Yes, fully** | Light colour and direction are uniforms (section 3): a time of day is a table row. A level is minutes long, so a fixed time a level fits better than a running clock [I]. The ground is unlit, so its colours take the time's tint too |
| Fog tied to the sky by hand | Yes | One mix a pixel; it softens the backdrop past the world's edge (TOR-T12-Q7) and helps depth |
| Moving things lit by a slow sky probe | No need | A lifted thing in the open sky is fully lit; the cue that matters is its shadow on the ground |
| HDR, eye adaptation, bloom | No | Each is a full-screen pass, which a tile GPU pays in bandwidth (section 3); a glow can be an additive sprite |
| Shadow-mapped lamps, a torch, the flashlight | As a fake | The saucer's beam at dusk can light the ground as an additive disc, drawn only where it covers; a real spot light costs on every lit pixel, and a textured one needs a shadow pass (section 3) |
| Grey skies, muted sun, dark nights | No (TOR-T13-Q1) | The mood is left out; the base stays sunny, darker set-ups are options only |
| Texture-driven gloss, normal maps, SSAO, sun shafts | No | Flat-coloured models have no texture detail to catch them, and SSAO and shafts are full-screen passes |

**The camera's angle** (58 degrees down, section "What the game does today"): the player sees mostly tops, which
every set-up lights near full, and the +z faces, which the sun's direction decides [I]. So the modelling by light
shows on the sides facing the camera and in the AO at the base of things; a sun from the side and slightly toward
the camera lights those faces unevenly enough to read as 3D [I].

**Light and the markers** (TOR-T12-Q6): a marker drawn with `MeshBasicMaterial` ignores the lights, so it keeps its
colour under every set-up, and `toneMapped = false` keeps it out of any tone map (`Material.js` line 458) [V, the
code; I, the use]. A set-up then leaves the markers room by keeping the world's tops below full white in at
least one channel and its saturation below the markers' [I].

## 3. What each costs in three r187 on the iPhone 13

What three r187 itself does, read in its source here:

- **A toon ramp** (`MeshToonMaterial`): the ramp applies to direct lights only; the hemisphere and other indirect
  light stay plain Lambert (`ShaderChunk/lights_toon_pars_fragment.glsl.js`, `RE_Direct_Toon` against
  `RE_IndirectDiffuse_Toon`) [V]. With no `gradientMap` it is two tones, 0.7 and 1.0, split at 0.7 of the
  half-Lambert range; a `gradientMap` is a small texture read by `dot(N, L)` and must use `NearestFilter`
  (`gradientmap_pars_fragment.glsl.js`; `MeshToonMaterial.js` lines 62 to 72) [V]. So under today's strong
  hemisphere a toon ramp steps only the sun's share, a third to a half of a face's light [I, from the numbers
  above].
- **Vertex colours** multiply the material's colour per pixel (`ShaderChunk/color_fragment.glsl.js`) [V]: baked
  ambient occlusion in a vertex colour costs one attribute and one multiply [I].
- **Light maps and AO maps**: `MeshLambertMaterial` has `lightMap`, `aoMap` and `emissive` (`MeshLambertMaterial.js`
  lines 83, 103, 122) [V]; a texture reads UV set `channel`, 0 by default (`textures/Texture.js` line 118) [V], and
  set 0 is the swatch atlas here, so a map needs set 1 [I].
- **Fog**: one `mix` per pixel, linear `smoothstep` or squared exponential (`ShaderChunk/fog_fragment.glsl.js`) [V].
- **A spot light's projected texture** (`SpotLight.map`, a "cookie"): disabled unless the light casts shadows
  (`lights/SpotLight.js` lines 105 to 116) [V], so a textured spot costs a shadow pass of its own [I].
- **Shadows**: `ShadowMaterial` draws only the shadow a surface receives (`materials/ShadowMaterial.js`) [V];
  `VSMShadowMap` adds every receiver to the casters (`WebGLShadowMap.js` line 528) [V]; no `PCFSoftShadowMap` in
  r187 (`docs/research/mobile-3d.md`, B3) [V].
- **Light colour and intensity** are uniforms (`WebGLLights.js` lines 413, 460, 461) [V]: a time of day set by
  changing them costs nothing per frame; adding or removing a light recompiles shaders (mobile-3d.md B3) [S].

What the sources say about costs on phones (reader B's fetches, so [S] unless marked):

- **A shadow map**: a shadow-casting directional or spot light draws the scene once more, a point light six times;
  start at 512 x 512 and go without shadows on phones (NotBlox, `PERFORMANCE.md`,
  https://raw.githubusercontent.com/iErcann/NotBlox/main/PERFORMANCE.md) [S]; "at most one real-time shadow
  caster" on phones, and the map often costs more than the polygons on mid-range phones (three.js forum, thread
  95775) [S]; one scene ran about 60 fps with its map frozen and about 20 redrawing it every frame, device not
  stated (forum, thread 11519) [S]. One desktop project measured shadows off 2.0 ms against a 1024 map 3.15 ms
  (frame-budget skill, three.js file) [V, its numbers, not this phone]. **A shadow map's cost on any iPhone:
  NOT FOUND.**
- **A spot light**: with a shadow it adds a pass (NotBlox) [S]; without one it adds its loop to every lit
  material's shader, and lights out of range still cost on every lit pixel (frame-budget skill, three.js file, a
  desktop measure: 12 lamps 1.2 ms) [V, desktop]; a mobile Unreal developer faked a flashlight because a movable
  light was too slow on a Galaxy S6 (Unreal forum, thread 76792) [S]. **A spot light's cost on an iPhone: NOT
  FOUND.**
- **Toon against Lambert, measured: NOT FOUND.** The r187 docs say a toon `aoMap` or `lightMap` needs a second UV
  set (https://threejs.org/docs/pages/MeshToonMaterial.html.md) [S, through the reader; agrees with
  `Texture.channel` above, V].
- **Post-processing on a tile GPU**: Apple's tile GPUs keep a pass's pixels in fast tile memory, and a pass that
  writes its result out and reads it back in the next pass pays device-memory bandwidth (Apple, "Tailor your apps
  for Apple GPUs and tile-based deferred rendering", raw page read by the reader) [S]; WebGL has no way to keep a
  target in tile memory, so each full-screen pass (bloom, SSAO, a colour grade) pays that at pixel ratio 2 [I]. The
  official bloom example ran about 20 fps on a 2020 Intel MacBook in Safari (forum, thread 42606) [S]; one Unity
  game measured SSAO at about 4 ms, device not stated, and wrote a cheaper one (Unity blog, "Graphics and rendering
  tips from Survival Kids") [S]. **Bloom, SSAO or any full-screen pass on an iPhone: NOT FOUND.**
- **Contact shadows** (three's `webgl_shadow_contact` example): every object in a box under the ground drawn again
  into a 512 x 512 depth target, then four blur passes, every frame (the example's source through the reader) [S];
  it shimmers seen from far (forum, thread 21318) [S]. Its cost: NOT FOUND.
- **Tone mapping**: ACES Filmic shifts saturated colours (oranges toward yellow) and raises contrast; AgX is less
  saturated by design; Neutral keeps colours closest; none clips (three.js forum, threads 75204 and 60609, the
  second by Don McCurdy) [S]. Its cost on a phone: NOT FOUND; it is compiled into each material's shader, not a
  pass (mobile-3d.md B6) [S]. Today's lights reach 0.98 of white on a top face (above), so no tone mapping is
  needed for clipping now [I].
- **Vertex colours and fog on a phone, measured: NOT FOUND**; both are one multiply or one mix per pixel (above)
  [V, the code].

## 4. Set-ups for the Farm

Brightness is a white face's, sRGB, from the formulas of "What the game does today" by a scratch script, before AO
[I, computed, not read off a frame]; the light values are starting points for TOR-T12's sheet 2, tuned there by
eye. The phone cost is expected, not measured: every shadow, spot light and toon number on an iPhone is NOT FOUND
(section 3), and TOR-T12's chat 4 measures the frame bar on the picked set-up.

| Set-up | What the player sees | Technique | Expected phone cost | What it costs to build |
|---|---|---|---|---|
| **L1 Plain daylight** (today; look A's light) | Even, bright, flat: tops 0.99, the camera's side 0.71 to 0.73, the shaded side 0.58 to 0.62; nothing grounds a model on the ground | White hemisphere 1.7, white sun 1.6, Lambert, no shadow, no AO | Today's; the TOR-T01 patch met the bar with no shadows [V that it met; its lights were not compared, I] | None |
| **L2 Soft sun, baked shade** (look B's light) | Sunny and calm, with shape: tops 0.92 to 0.96, warm; the shaded side 0.42 to 0.49, tinted cool blue, never grey or black; dark creases at roofs, eaves and bases; a soft round shadow under every thing and the saucer, which shrinks and fades as a thing rises in the beam; the backdrop past the edge fades into haze | Warm sun 2.5 (`0xfff0d8`), cool hemisphere 1.15 (sky `0xcfe3ff`, ground `0x7a8a5c`); AO baked into a vertex colour at conversion; blob shadows as one instanced quad set; linear fog on the backdrop. Optional: look B's "toon light ramp" as TF2's soft warped ramp on the sun's share (`MeshToonMaterial` with a linear-filtered grey ramp; section 1b), not hard bands | One more draw (the blob quads, transparent over small areas), one vertex attribute, one fog mix; no shadow pass [I] | An AO bake in the conversion script (TOR-T12 converts anyway); the blob set following the sim's objects; a light table. Fits TOR-T12's chat 2 [I] |
| **L3 L2 with real shadows from what moves** | As L2, plus true-shaped shadows of the saucer and the things in the beam, sliding away from them as they rise; static things keep L2's baked shade and blobs | L2 plus one directional shadow map, cast only by the saucer and lifted things, received by a `ShadowMaterial` plane over the unlit ground | A shadow pass of a few casters (few draws), plus a shadow lookup on every ground pixel at pixel ratio 2; on the A15: NOT FOUND, measure first | L2 plus the shadow light fitted to the view, caster flags, the receiving plane; about half a chat more [I] |
| **L4 Golden hour to dusk** (an option only, TOR-T13-Q1) | Warm, low, side-on light: the sun's side glows orange (0.93 red), tops 0.53 to 0.69, the shaded side violet 0.29 to 0.44, still not black; long shadows; the sky and haze orange to violet; at dusk the beam lights a disc on the ground | Low orange sun 2.6 (`0xffb070`), violet hemisphere 1.5 (sky `0x8a7fc0`, ground `0x5a4a6a`); the unlit ground's colours multiplied by the time's tint (`material.color`, free); the beam's light an additive disc at exactly the beam's radius, inside the ring; blob shadows stretched away from the sun. Emissive windows would need to know which atlas swatches are windows: unknown | As L2 plus one additive disc; no real light [I] | L2 plus a second row in the light table and the disc; the windows unknown until the atlas is read [I] |

What each leaves for the markers (TOR-T12-Q6): L1's tops are near full white, so a white or pale marker reads
less on them; L2 keeps the world's tops warm and below white and the shade cool, so a saturated unlit marker
stands out in any hue; L3 as L2; L4 tints everything orange and violet, so a marker in a hue outside them (cyan,
green) stands out, and a yellow one does not [I].

The beam's lit disc in L4 must be exactly the lifting reach: a glow wider or narrower than what the beam can lift
would be read as the reach, since players read meaning into any effect (Sellers, ch. 8, "Providing Feedback") [I,
the lens].

## Known gaps

Each would change a set-up or its cost if it came out otherwise.

1. **Every cost on the iPhone 13**: a shadow map by size and caster count, a spot light, toon against Lambert, the
   blob quads, an additive disc, fog. None found; TOR-T12's chat 4 measures the picked set-up against the frame
   bar (TOR-Q06), and L3 would be measured with and without its shadow map.
2. **What the trees' and the scarecrow's vertex colours hold** (`COLOR_0`, `COLOR_1`): a new AO colour must not
   overwrite data the models use (TOR-T12's conversion reads them).
3. **Which atlas swatches are windows**, for L4's emissive windows.
4. **The 2007 game's weather values by the hour**, its number of weathers, its sun to ambient ratio: not reached
   (no shipped 2007 weather file read; OpenXRay dropped the 2007 renderers and level compiler).
5. **The 2007 renderer's own shaders**: the first renderer's sum is read in OpenXRay's copy, which may differ from
   2007.
6. **Lighting methods of the low-poly games named** (Townscaper, Bad North, Islanders, Mini Motorways, A Short Hike,
   Tiny Glade) and a written source for the three-tone rule in 3D: not found; the practice rests on Albrecht,
   Synty, Monument Valley and The Level Design Book [S].
7. **Not reached**: Synty's URP lighting video, Digital Foundry, a postmortem of the 2007 game, PCGamingWiki,
   GameSpot's review text (blocked).
8. **The second pass's gaps** (TOR-T13-Q2): TF2's ramp colours (its Figure 7, not seen; the soft ramp on the sheet
   is drawn from the paper's words); Riot's value and saturation limits per layer (graphs not read); Wind Waker's
   light model; the Overwatch readability talk (GDC 2017, not watched); how Mirror's Edge made its red path; an
   art book or artist interview for the 2007 game's palette and composition; any source that players find their
   way by its landmarks.
