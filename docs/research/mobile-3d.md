# Smoothness and mobile 3D: research (TOR-T07 chat 1)

What is known, from sources and from runs here, about (A) why the game can feel jittery on the iPhone 13 while it
draws 58 to 60 frames a second, and (B) the mobile optimisation methods the Synty art will need. Written
2026-12-07 for TOR-T07; the questions are TOR-T07-Q1's, the method TOR-T07-Q2 and Q3's.

**Labels** (the shared rules, "Research"): **[V]** read here in full (a source file fetched and read, a page read
in full, or a run here); **[S]** a search snippet, or a page seen only through a fetch tool's summary; **[I]**
inference; **[C]** sources conflict; **NOT FOUND**. WebKit source lines are from WebKit's `main` branch as fetched
on 2026-12-07, which is current WebKit design, not proof of what iOS Safari 27.2 ships [I]. Godot lines are from its
`master` branch, same date.

**Done** (TOR-T07-Q1): every question A1 to A7 and B1 to B7 answered or NOT FOUND, the known gaps listed, a short
list of methods for the art ticket, and chat 2's measurement plan (TOR-T07-Q4).

## What the game does today (read in the code, 2026-12-07)

- **The loop** (`src/main.ts`, `frame()`): `dt` is the requestAnimationFrame timestamp minus the last one, clamped
  to 0..100 ms; `Sim.advanceTicks` adds `dt * 60` to the time owed and runs whole ticks, at most 10 a frame
  (`src/sim/sim.ts`, `advanceTicks`). 60 ticks a second (`src/sim/tuning.ts`, `TICKS_PER_SECOND`, TOR-T04-Q1).
- **The view** (`src/view/scene.ts`, `frame()`): the saucer, beam, ring and camera are set from `sim.x`, `sim.z`,
  the latest tick, with nothing drawn between ticks; the camera is locked to the saucer (no smoothing), so a
  frame with no tick holds the whole world still and a frame with two moves it twice as far. Lifts, wobbles, the
  saucer's spin and the camera's zoom run on `dt` and are smooth whatever the ticks do.
- **Renderer**: `WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })`, pixel ratio
  `min(2, devicePixelRatio)` (2 on the iPhone 13), three r187's defaults otherwise: `highp` precision
  (`WebGLCapabilities.js` line 85), no tone mapping, sRGB output (`WebGLRenderer.js` lines 278, 313).
- **Scene**: one hemisphere light and one directional light, no shadows; ground, saucer and objects
  `MeshLambertMaterial`, beam and ring `MeshBasicMaterial` (transparent, double sided); the level's objects are two
  `InstancedMesh` (boxes, cylinders) with a colour per instance. About 8 draw calls a frame [I: counted from the
  scene's meshes, not measured].
- **No shader warm-up**: every program compiles at its first draw.
- **Input** (`src/input/drag.ts`): `pointerdown`, `pointermove`, `pointerup`, `pointercancel` on the canvas,
  with pointer capture; `touch-action: none` on the page (`src/ui/style.css`). The handler only stores a direction
  (`Sim.move`).
- **HUD** (`src/ui/hud.ts`, `update`): runs every frame; rebuilds the goal chips (`replaceChildren`) only when a
  count changes, the clock's text once a second. It builds one string a frame for the goal key.
- **The Synty Farm patch** of TOR-T01 (`art/synty-converted/farm_patch.glb`, git-ignored; read by a scratch script
  on its glTF JSON): 473 mesh nodes from 49 meshes, 53 primitives, so about 488 draws if drawn as is; 303,478
  triangles; 3 materials (`PolygonFarm_01_A` opaque, Glass and Water `BLEND`), 1 texture (a 2048 px PNG atlas). The
  TOR-T01 spike drew it as is, no merging, no instancing, no shadows, and met the frame bar on the iPhone 13 at
  pixel ratio 3 and 2 (60.0 average, worst second 60, Safari; `docs/sessions/TOR-T01-r1.md`, Results) [V]. That
  spike's camera ran on continuous time (no ticks), and the user still saw its first runs "a bit more jittery"
  than the second (same file) [V]; a first-run cause such as shader compiles fits that better than ticks [I].

## A. Why it can feel jittery at 60 fps

### A1. requestAnimationFrame timing on the iPhone (WebKit)

- **The timestamp is when WebKit starts the page's rendering update, not the screen's refresh.** At the start of
  the update WebKit freezes every document's clock (`Source/WebCore/page/Page.cpp` lines 2562 to 2565, "Timestamps
  should not change while serving the rendering update steps"), then runs the rAF callbacks with that time (line
  2619) [V]. The frozen value is `performance.now()` at that moment (`LocalDOMWindow.cpp`, `freezeNowTimestamp`,
  read by reader A; not re-read here) [S]. The HTML standard says the same in its own terms: the frame's timestamp
  is the event loop's "last render opportunity time" (WHATWG HTML, update the rendering) [S]. MDN describes the
  argument as the end time of the previous frame's rendering
  (https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) [S]: a general wording, not
  WebKit's code [C].
- **The beat comes from a CADisplayLink at 60 in the UI process**, which then tells the web process to update
  (`Source/WebKit/UIProcess/RemoteLayerTree/ios/RemoteLayerTreeDrawingAreaProxyIOS.mm`: line 47
  `DisplayLinkFramesPerSecond = 60`; line 154 `displayLinkFired:` records `MonotonicTime::now()` and never reads the
  link's own timestamp) [V]. So a frame's timestamp is the refresh plus a cross-process message plus however long
  the web process's main thread takes to reach the update: anything queued before it (a touch event's task, A4)
  moves the timestamp [I].
- **The clock has 1 ms resolution in WebKit**: `static Seconds timePrecision { 1_ms };` and `now()` goes through
  `reduceTimeResolution` (`Source/WebCore/page/Performance.cpp` lines 74, 172 to 177) [V]. So two frames' timestamps
  differ by a whole number of milliseconds, 16 or 17, never 16.67 [I, from the code; chat 2 reads it on the phone].
  MDN gives 100 microseconds for non-isolated pages (performance.now page) [S]: a general figure, not WebKit's [C].
  Whether `allowHighPrecisionTime()` (Performance.cpp line 180) applies to this page: not read.
- **How much the timestamps jitter frame to frame on an iPhone: NOT FOUND** (no published measurement).
- **iOS Chrome runs the same engine**: no browser has shipped another engine on iOS, even in the EU (MacRumors,
  2026-11-24; Open Web Advocacy) [S]; TOR-T04's events files record iOS Chrome 158 with the same frame bar results
  as Safari [V]. So the same rAF and touch path is expected in both [I].
- **A known old bug, closed**: identical timestamps for consecutive rAF callbacks on iOS 12 and 13, closed in 2025
  as not reproducible on iOS 18.6.2 and the iOS 26 beta (https://bugs.webkit.org/show_bug.cgi?id=202655) [S].

### A2. How often our tick counter runs 0 ticks beside 2, with our numbers

- **Run here** (`docs/research/tick_pattern.ts`, output in `tick_pattern.out.txt`): the script feeds the game's
  own `Sim.advanceTicks` and the main loop's clamp with timestamp series, 60 s each, 40 start phases and seeds a
  model, and counts frames with 0 ticks next to a frame with 2. The counter's own cases: a steady series gives
  0 (pass), one frame 1 ms early just past a tick gives exactly 1 pair (the fail case it must catch), the same frame
  in the middle of a tick gives 0 [V].

  | Timestamps | 0-beside-2 frames a second | Frames not running 1 tick | Runs with none |
  |---|---|---|---|
  | 60.000 Hz, exact | 0.50 | 1.7% | 39 of 40 |
  | 60.000 Hz, floored to 1 ms (WebKit's resolution) | 3.50 | 11.7% | 33 of 40 |
  | 59.94 Hz, exact | 0.00 | 0.1% | 40 of 40 |
  | 60.000 Hz, random jitter sd 0.1 ms | 0.66 | 2.8% | 33 of 40 |
  | 60.000 Hz, jitter sd 0.5 ms | 3.33 | 13.6% | 8 of 40 |
  | 60.000 Hz, jitter sd 1 ms | 5.05 | 20.7% | 1 of 40 |
  | 60.000 Hz, jitter sd 2 ms | 6.76 | 27.5% | 0 of 40 |
  | 60.000 Hz, jitter sd 0.5 ms, floored to 1 ms | 4.87 | 18.9% | 9 of 40 |

  [V, the runs]. What it means: the pattern depends on where the time owed sits against the tick's edge. Far from
  the edge, small jitter changes nothing; within about the jitter's size of the edge, frames run 0, 2, 0, 2. With
  timestamps floored to whole milliseconds the time owed swings by about 40 of 1000 each frame (16 or 17 ms), and
  a run that starts near the edge stays there: in the worst such run 1,200 of 3,600 frames ran 0 ticks beside a
  frame of 2, a repeating 1, 2, 0 that moves the world unevenly 20 times a second while the screen draws 60 (the
  timestamps' 17, 17, 16 ms beat against the 16.67 ms tick). The one exact-60 run with the pattern (1,197 frames)
  started on the edge itself, where rounding in the time owed decides [I]. A screen a little off
  60.000 Hz drifts the phase slowly through the edge, so the pattern would come and go in stretches [I, from the
  runs; "sometimes jittery" fits]. Which of these rows the phone is in: unknown until chat 2 logs the raw
  timestamps.
- **Published**: Godot's documentation names the cause, that frame time samples vary even when V-Sync shows frames
  at regular intervals, which can lead to jitter (`doc/classes/ProjectSettings.xml` line 375,
  `application/run/delta_smoothing`) [V]; Unity found its frame delta varied with the frame rate locked because it
  read the time at the start of Update, after varying work, and moved to the graphics API's presentation times
  (Unity blog, "Fixing Time.deltaTime in Unity 2020.2 for smoother gameplay", 2020-10-01) [S]; Croteam's "The
  Elusive Frame Timing" (Ladavac, GDC 2018) on measured frame times against presentation times [S]. A published
  rate for a rAF-driven fixed step: NOT FOUND.

### A3. The cures and what each costs here

| Cure | What it does | Cost | Source |
|---|---|---|---|
| **Interpolation** | The view draws between the previous and the latest tick, by the share of a tick owed (`acc / 1000`) | The picture is up to one tick (16.7 ms) behind the newest state; the sim keeps the previous position (saucer x, z, and whatever else the view draws from the sim); fixes the look at any jitter, also a dropped frame's catch-up | Fiedler, "Fix Your Timestep!" (https://gafferongames.com/post/fix_your_timestep/, 2004) [S]; Godot: interpolated objects show 1 to 2 ticks in the past and can slightly delay input (physics interpolation introduction) [S]; sim-patterns skill, `view-frame.md` [V] |
| **Snap the frame time** | A `dt` within a tolerance of one 60 Hz interval counts as exactly 16.667 ms | The sim clock drifts from real time by the snapped error (on a 59.94 Hz screen the level clock would run 0.1% slow, about 0.06 s in a 60 s level [I]); only helps while frames come near 60; costs nothing in latency | Godot `delta_smoothing` (ProjectSettings.xml line 375, `main/main_timer_sync.cpp`: rounds to whole vsync units once the rate is estimated, "may take several seconds" to start) [V]; Glaiel, "How to make your game run at 60fps" (snippet only, page refused) [S] |
| **Keep tick counts steady** | Godot's `physics_jitter_fix`: keeps ticks per frame as in recent frames unless the time owed is off by more than a share of a tick | Same clock drift, bounded by that share; Godot turns it off when interpolation is on, the two being incompatible (ProjectSettings.xml lines 2728 to 2733, default 0.5) [V] | Godot [V] |
| **One tick per frame** | Exactly one tick each frame | The game slows when frames drop: half speed in Low Power Mode (A6), and the level clock runs on ticks; a documented technique with measured costs: NOT FOUND | [I] |

- **Run here** (same script, section 3): snapping `dt` to 16.667 ms when within 2 ms takes the pattern to 0.00 a
  second for 1 ms flooring and for jitter sd 0.5 ms, 0.37 for sd 1 ms, 2.17 for sd 2 ms [V]. So snapping cures
  flooring and small jitter, and interpolation is the cure that holds whatever the phone's jitter is [I].
- Interpolation and snapping can be combined only with care: Godot disables its jitter fix when interpolation is on
  (above) [V]; snapping still makes the tick count steady, which also steadies the HUD and the bot [I].
- Presentation timestamps (Unity's cure) are not available to a page: rAF gives no target time [I, from A1].

### A4. Touch on iOS

- **UIKit delivers touches at about 60 Hz** on the iPhone, coalescing faster samples (Apple, "Getting high-fidelity
  input with coalesced touches") [S].
- **WebKit dispatches touch events as their own task, not inside the rendering update**: a new touchmove merges into
  the last queued one only while the queue is not yet drained, otherwise a dispatch task is posted to the main run
  loop (`Source/WebKit/WebProcess/WebPage/EventDispatcher.cpp` lines 254 to 276) [V for the merge at 254 to 258;
  the posting read by reader A]. So a touch task that lands just before the update delays it, and with it the
  frame's timestamp (A1) [I].
- **A touch can delay a frame, an open WebKit bug since 2015**:
  - Bug 149578, "REGRESSION (iOS 9): Touchstart event will delay requestAnimationFrame() callback and cause drop
    in frame rate", NEW since 2015-09-25: about 5 ms of delay after touchstart, dropped frames in games, with no
    touch handler attached (https://bugs.webkit.org/show_bug.cgi?id=149578) [V, the page read].
  - Bug 273336, "requestAnimationFrame glitches detected on touchstart/touchend/pointerdown/pointerup", NEW since
    2024-04-26, no WebKit engineer has replied; a comment of 2026-11-30 reports it still on iOS 26 on a 60 Hz
    iPhone 16 in Safari and WKWebView: one missed refresh (28 to 34 ms rendering updates) on 26 of 28 taps; tried
    without effect: a passive listener, touch events instead of pointer events, `preventDefault` on touchstart (45
    of 45 taps still missed) and touchend, `touch-action: none`, 2D or WebGL, pixel ratio 1 or 2, OffscreenCanvas
    in a worker (its frames were on time, the screen still missed one); the same listeners called from script
    without a real touch missed none; the workaround offered is moving what moves into Web Animations, a couple of
    frames late (https://bugs.webkit.org/show_bug.cgi?id=273336) [V, the page read; the comment is a third party's
    report and leaves template placeholders unfilled, so its numbers are a lead, not a fact].
  - It fits TOR-T04 r2: frames over 34 ms came with the user's touch play (34 in 173 s, about one every 5 s) and
    almost never in the bot's runs (`docs/sessions/TOR-T04-r2.md`, Results) [V for the numbers, I for the link]. If
    it is this bug, the long frames line up with finger down and finger up, not with the drag between [I]: chat 2
    logs both.
  - An older report of slow touch-driven frames on newer iPhones (bug 205454) was closed by its reporter after an
    iPhone 13 retest as device performance [S].
- **Coalesced and predicted pointer events** (`getCoalescedEvents`, `getPredictedEvents`): Safari and iOS Safari
  18.2 and later (MDN browser-compat-data, `api/PointerEvent.json`) [V]. Not needed by a fixed-speed drag [I].
- **What passive listeners and `touch-action` cost on iOS**: a primary WebKit statement NOT FOUND; bug 273336's
  comment says they do not cure the missed frame [V, as a report].

### A5. Garbage collection in Safari's engine (JavaScriptCore)

- Riptide, WebKit's concurrent collector: collections start when memory use crosses a trigger threshold (eden and
  full collections); the parts that still stop the page are most of the constraint fixpoint, stack scanning and
  DOM constraint solving; the collector runs in 2 ms timeslices with at least 0.6 ms of each; the remaining pauses
  "tend to be 1 ms or less", and on the Splay benchmark under 3 ms against over 10 ms without it; measured on a
  2.8 GHz MacBook Pro (https://webkit.org/blog/7122/, January 2017) [S]. If the page outruns the collector it stops
  the page until the cycle ends (same) [S].
- Measured pauses on an iPhone: NOT FOUND.
- Here: the game's step per frame averaged 1.6 to 2.5 ms on the phone (TOR-T04 r2) [V], and the view keeps scratch
  vectors (`scene.ts`), but allocates a little every frame (`lifts.filter` and `wobbles.filter` make new arrays,
  the HUD's goal key a string) [V, the code]; a collection's pause landing in a frame would show as a slow step,
  not a gap with a short step [I].

### A6. Other causes of uneven motion at full frame rate

- **Low Power Mode halves rAF to 30 fps** in WebKit: `halfSpeedThrottlingReasons` holds `LowPowerMode`,
  `NonInteractedCrossOriginFrame`, `VisuallyIdle` and `AggressiveThermalMitigation`
  (`Source/WebCore/platform/graphics/AnimationFrameRate.cpp` line 33, used at line 54) [V]. Not this case: r2's
  seconds were 58 to 60 [V] (`docs/sessions/TOR-T04-r2.md` does not mention Low Power Mode; a 30 fps cap would
  have shown in the counts). A cross-origin iframe
  the user has not touched is also halved: an itch.io embed is cross-origin (to check in the page ticket) [I].
- **Heat does not halve rAF by default**: the aggressive thermal response's preference defaults to false
  (`UnifiedWebPreferences.yaml`, `RespondToThermalPressureAggressively`) [V]. Whether iOS throttles the CPU or GPU
  under heat for this phone: NOT FOUND.
- **Safari's "Prefer Page Rendering Updates near 60fps"** changes nothing on a 60 Hz screen: with a nominal 60 the
  full speed is returned either way (`AnimationFrameRate.cpp` lines 52 to 57) [V].
- **The address bar**: a resize and scroll step runs inside the rendering update (Page.cpp, reader A's lines 2580 to
  2586) [S]; the game's page does not scroll (`overflow: hidden`, `touch-action: none`) [V].
- **A follow camera locked to the sim** makes any 0/2 step move the whole world [I]; a published treatment for
  phones: NOT FOUND.

### A7. What a page can measure about its own frames on iOS

| API | Safari and iOS Safari (MDN browser-compat-data, read 2026-12-07) [V] |
|---|---|
| Long Tasks | not supported |
| Long Animation Frames | not supported |
| Event Timing (`PerformanceEventTiming`) | 26.2 |
| PerformanceObserver | 11 |

- Event Timing leaves out continuous events (pointermove, touchmove); its threshold can go down to 16 ms (W3C
  Event Timing) [S]. On 27.2 it could report pointerdown and pointerup that took 16 ms or more [I].
- So a page logs its frames by hand, at 1 ms resolution (A1): the frame's timestamp, `performance.now()` at the
  start and end of its own work, the ticks run and the time owed, the pointer events since the last frame with
  their `timeStamp` and type (down, move, up apart), `innerHeight` changes [I]. Low Power Mode cannot be read; a
  steady 33 ms beat shows it [I].

## B. Mobile 3D methods for the Synty art

Reader B's pages seen through a fetch tool's summary are [S] here; the three.js manual pages it saved whole and the
three r187 source installed here (`node_modules/three`, 0.187.0) were read in this chat and are [V].

### B1. Draw calls

- **Budgets conflict and none is for Apple's chips**: about 100 to 200 for low-end phones (PlayCanvas, "Optimization
  guidelines", https://developer.playcanvas.com/user-manual/optimization/guidelines/) [S]; under 1,000 draw calls
  and about 2 million triangles (three.js forum, thread 95775, 2026-11-02) [S] [C]. A budget for the A15: NOT FOUND.
- **Measured here instead**: the Farm patch drawn as is, about 488 draws and 303,478 triangles, met the frame bar on
  the iPhone 13 at pixel ratio 3 with no shadows (TOR-T01, above) [V]. So the A15 handles a level-sized patch of
  this pack without merging; what it does with shadows, the HUD and the game's own work on top is not measured [I].
- **Merging** removes draws and the parts' separate movement: the manual's demo of about 19,000 boxes ran under
  20 fps until merged, which removes 18,999 draw operations ("Optimize lots of objects") [V].
- **InstancedMesh**: one draw per geometry and material; its bounding sphere is the union of every instance's
  (`src/objects/InstancedMesh.js` line 176), so the whole set is culled as one object, never per instance [V].
- **BatchedMesh**: many geometries on one material, culled and sorted per object by default (three.js docs,
  BatchedMesh) [S]; it relies on `WEBGL_multi_draw`, in iOS Safari since 15 (caniuse) [S]. The frame-budget skill's
  three.js file measured it worse than meshes in one desktop project and advises chunked `InstancedMesh` first [V].
- **One atlas per pack**: the patch has 3 materials, the opaque atlas `PolygonFarm_01_A` on nearly every part
  (above) [V], so props can share one material and be joined or batched; changing textures breaks a batch (MDN,
  "WebGL best practices") [S]. glTF-Transform's `join` joins compatible primitives, best after `dedup` and
  `flatten`, and may raise the vertex count when meshes are reused (`packages/functions/src/join.ts`) [S].
- **The pass cost per object**: every `render` walks the scene and rebuilds matrices that auto-update; freezing
  static parts (`matrixAutoUpdate = false`) and one world update a frame are the cures (frame-budget skill, three.js
  file, measured on a desktop) [V]. With 473 nodes this is cheap on a desktop; on the A15 not measured [I].

### B2. Textures

- **The atlas is 2048 x 2048, a 351 KB PNG** (the patch's glTF JSON, above) [V]. Uploaded as plain RGBA with
  mipmaps it takes about 22 MB of GPU memory (2048 x 2048 x 4 x 1.33) [I, from McCurdy's formula: PNG and JPEG
  upload uncompressed, and a 4096 image with mipmaps takes about 90 MB, "Choosing texture formats",
  https://www.donmccurdy.com/2024/02/11/web-texture-formats/, 2024-02-11 [S]]. Mipmaps add about a third (MDN) [S].
- **On the iPhone, KTX2 becomes ASTC or ETC2**: three's `KTX2Loader` picks ASTC first for UASTC files and ETC2 first
  for ETC1S files, never ASTC for ETC1S (`examples/jsm/loaders/KTX2Loader.js` lines 805 to 866) [V]; Apple's chips
  read ASTC from the A8 and ETC2 from the A7, not BC7 (Khronos, KTX developer guide for WebGL) [S]. GPU formats cut
  memory and upload by 4 to 8 times (McCurdy) [S].
- **Whether palette swatches survive compression**: ETC1S shows block artefacts where saturated colours meet;
  align UVs to the 4 x 4 block grid, dilate, and prefer UASTC for high-contrast colour (Khronos, KTX artist guide)
  [S]. Synty swatches are small saturated blocks side by side, so ETC1S may bleed one into the next, and UASTC
  (ASTC here) is the safer choice, larger to download [I]. A test of a Synty atlas under KTX2: NOT FOUND.

### B3. Shadows and lights

- **A shadow-casting light draws its casters again** for its map, a point light six times (three.js manual,
  "Shadows") [V]: one directional shadow roughly doubles the casters' draws [I]. r187 has no `PCFSoftShadowMap`; it
  warns and uses `PCFShadowMap` (`src/renderers/webgl/WebGLShadowMap.js` lines 99 to 101) [V]. `mapSize` defaults to
  512, and `autoUpdate = false` redraws the map only on demand (three.js docs, LightShadow) [S]. The frame-budget
  skill's desktop project measured shadows off 2.0 ms against a 1024 map 3.15 ms [V, its numbers, not this phone].
- **Alternatives**: a plane with a grey blob texture under a moving thing, and light or ambient occlusion baked
  offline (manual, "Shadows") [V]; bake static light and keep at most one real-time caster on a phone (forum, thread
  95775) [S]. AO baked into vertex colours, with numbers: NOT FOUND.
- **Lights**: as few direct lights as possible; toggle `visible` or `intensity` rather than adding or removing
  lights, which recompiles shaders (Discover three.js, tips) [S]. A count at which the cost rises: NOT FOUND. The
  frame-budget file: every point or spot light costs on every lit pixel even out of range [V, desktop].

### B4. Pixel ratio and antialias

- **Pixels**: the iPhone 13 is 390 x 844 points; pixel ratio 3 is 2.96 million pixels, 2 is 1.32 million (44%),
  1.5 is 0.74 million (25%) [I, arithmetic]. The manual says heavy apps probably want ratio 1 or risk a slow frame
  rate ("Responsive design") [V]; others cap at 2 (Discover three.js; forum 95775) [S]; an old iPhone ran a
  near-empty scene at about 40 fps at its device ratio and 60 without (forum thread 4963, 2018) [S].
- **Measured here**: the patch met the bar at ratio 3 and 2 (TOR-T01) [V]; the game draws at 2 (above) [V].
- **Antialias**: built-in MSAA is cheap even on low-power phones (Discover three.js) [S]; Apple's tile GPUs since
  the A11 blend extra samples only where edges are, and shade only visible primitives, so opaque overdraw is cheap
  (Apple, "Tailor your apps for Apple GPUs and tile-based deferred rendering", Metal) [S]; one forum user says turn
  it off [C]. Its cost on the A15 in WebGL: NOT FOUND.
- **Dynamic resolution**: mixed advice, one report of it oscillating; pick a tier at the start or offer a setting
  (forum thread 34563) [S]. Built into three.js: NOT FOUND.

### B5. Culling and LOD

- Every object is frustum culled by default (`Object3D.frustumCulled`) [S]; an `InstancedMesh` or a merged mesh is
  culled as a whole (B1) [V]. Chunks, one merged or instanced mesh per grid cell, keep culling while cutting draws
  [I; the frame-budget file's case merged static geometry into 8 blocks by position, V].
- `LOD` switches by distance with `hysteresis` against flicker (three.js docs) [S]; LOD for props of a few hundred
  triangles: NOT FOUND, and the camera here looks down at a fixed patch, so distances vary little [I].
- Fog culls nothing; only a nearer `camera.far` with frustum culling removes draws, and fog can hide that edge [I].

### B6. Material cost

- `MeshLambertMaterial` shades per fragment and is faster than Phong, Standard and Physical
  (`src/materials/MeshLambertMaterial.js` lines 13 to 17) [V]; `MeshStandardMaterial` costs more and wants an
  environment map (three.js docs) [S]; `MeshToonMaterial`'s cost: NOT FOUND. Measured milliseconds per material on a
  phone: NOT FOUND.
- Precision defaults to `highp` where supported (`WebGLRenderer.js` line 3722) [V]; `mediump` often corrupts the
  picture (MDN) [S]; a measured gain on iOS: NOT FOUND.
- Tone mapping is compiled into each material's shader when drawing to the screen, not a separate pass (reader B,
  `WebGLRenderer.js` dev) [S]; the game uses none (above) [V].

### B7. Load size

- **The patch is a 6.69 MB GLB** (above) [V]; TOR-T01 measured 6.85 MB to playable, 0.65 s with no network limit
  and 40.3 s on a slowed "Slow 4G" in headless Chrome (`docs/tickets/closed/TOR-T01-phone-check.md`, run log) [V].
  So on a phone's network the art, not the code, decides the 3 s bar [I].
- **Meshopt against Draco**: meshopt decodes much faster and needs gzip or brotli on top to shrink well
  (glTF-Transform, `EXTMeshoptCompression` docs) [S]; on Sponza, meshopt with zstd 645 KB decoded in 3.7 ms against
  Draco 699 KB in 169 ms, on a laptop CPU, 2019 (zeux, benchmark gist) [S]. three's `GLTFLoader` reads
  `EXT_meshopt_compression`, `KHR_texture_basisu` and `EXT_mesh_gpu_instancing` (`examples/jsm/loaders/GLTFLoader.js`
  lines 245, 656 to 665) [V].
- **glTF-Transform `optimize`** runs dedup, instance, palette, flatten, join, weld, simplify, resample, prune,
  sparse, then texture and mesh compression; its defaults are meshopt, automatic texture compression, 2048 texture
  size, and instancing from 5 copies; its docs warn the defaults may not be ideal (`packages/cli/src/cli.ts`,
  https://gltf-transform.dev/cli) [S]. On a Synty level, flatten and join would merge liftable props into big
  primitives that can no longer be removed one by one, and palette could rewrite the materials: run it with join and
  flatten off for props [I].
- Whether itch.io serves brotli or gzip: NOT FOUND (not searched; the page ticket's question).
- **A case study of Synty art in a WebGL game on a phone: NOT FOUND.**

## Known gaps

Each would change a finding or the plan if it came out otherwise; the ones chat 2 closes are marked. Gaps 1, 2, 3
and 5 were closed by chat 2's phone round (`docs/sessions/TOR-T07-r1.md`, Results) [V, the runs]: whole-ms
timestamps (`performance.now()` steps by 1 ms), spread 0.5 ms with no finger on the screen and 1.0 to 1.7 ms with
one; the screen at 59.995 Hz (Safari) and 60.022 Hz (Chrome), the 0/2 pattern in stretches of 3 to 10 s; bug
273336 on the iPhone 13 with iOS 27.2 on a finger down (518 of 527 taps), not on lift (0 of 527); no long frame
with a long step (longest step 13 ms), so no collection pause seen.

1. How much the frame timestamps jitter on the iPhone 13, and whether they come in whole milliseconds on iOS 27.2
   as WebKit's `main` says (chat 2: raw timestamps in the frames file).
2. Whether the phone's screen runs at exactly 60.000 Hz or a little off it (chat 2: the mean frame interval over a
   minute), which decides whether the 0/2 pattern comes in stretches.
3. Whether WebKit bug 273336 happens on the iPhone 13 with iOS 27.2 (chat 2: long frames against pointer down and
   up), and whether any page-side cure exists (the bug lists none that worked).
4. iOS 27.2's shipped WebKit against `main`; who calls `allowHighPrecisionTime`.
5. Garbage collection pauses on an iPhone (chat 2: a long frame with a long step and no touch near it).
6. A15 numbers for draw calls with the game around them, a shadow map, MSAA and pixel ratio 2 against 3 with the
   real art (the art ticket's phone sheet, TOR-T02-Q14's looks A and B).
7. Whether the Farm atlas survives ETC1S or UASTC (the art ticket, by eye on the phone); `MeshToonMaterial`'s cost
   (look B's toon ramp).
8. The current meshopt decoder size; brotli on itch.io; and whether itch.io's embed, a cross-origin iframe, runs at
   30 fps until the player first touches it (A6: WebKit halves rAF for a cross-origin frame not interacted with)
   (the page ticket, on the phone).
9. Not reached: WWDC session transcripts, Synty's own documentation, Glaiel's article (refused), WebKit's December
   2025 rAF throttling test commit (refused).

## Methods for the art ticket

In the order to try them; each one measured alone on the phone (the frame-budget skill's rule), the expected gain
an estimate until then.

| Method | Expected gain | What it costs |
|---|---|---|
| Shader warm-up: `renderer.compileAsync` and one hidden frame under the loading screen, every material in its final variant | No long frame the first time a material draws; fits TOR-T01's "first run more jittery" [I] | A slightly longer load |
| Static scenery joined per chunk on the atlas material (`join` after `flatten`, static parts only), with `matrixAutoUpdate = false` | About 488 draws for a patch down to tens [I]; matters once shadows, the HUD and the game share the frame | Static parts no longer move one by one; a conversion step |
| Liftable props as one `InstancedMesh` per mesh, as the grey box does now | One draw per prop kind; lifting stays a per-instance matrix | Culled per kind, not per prop |
| No real-time shadow, or one directional light whose map only the saucer casts, plus blob shadows and baked AO | Avoids redrawing every caster (B3) | Look B's soft lighting is baked, not live; a look the user picks |
| Lambert on the atlas, no Standard material | The cheapest lit material three ships (B6) | No metal or gloss, which the Synty look does not use [I] |
| Pixel ratio 2, kept | 44% of the pixels of 3; the patch met the bar at both (B4) | Slightly softer edges than native |
| Meshopt geometry with brotli, KTX2 UASTC (ASTC on the phone) if memory or the load bar asks, checked by eye for swatch bleed | A smaller download toward the 3 s bar on a phone network (B7); about 22 MB of GPU memory for the atlas down to about 5.6 [I] | A conversion step; UASTC is larger to download than ETC1S |

## Chat 2's measurement plan (a proposal for its question round, TOR-T07-Q4)

- **What the page logs**, in a round, as a frames file (browser-game-kit `contract.md`, "Round files"; read by
  `frame_read.py`): per frame, the rAF timestamp as received, `dt`, ticks run, the time owed after them, the game's
  own work (start and end), the pointer events since the last frame by type with their `timeStamp`, the ms since
  the last pointer down and up, and an `ev` field for lifts, HUD rebuilds and resizes; a line for every frame
  during a run is about 60 a second, so the page sends all frames or every frame within 0.5 s of an odd one (a
  choice for the question round). Window lines: frames with 0 and 2 ticks, 0/2 pairs, a histogram of `dt` (15, 16,
  17, 18, over 18 ms), long frames (gap over 25 ms) with their step and their distance to the nearest pointer down
  or up.
- **The check** (the ticket's Done when 3): the ticks-per-frame counter becomes a test with `tick_pattern.ts`'s
  cases: a steady series shows no 0/2 pair (must pass), one early frame just past a tick shows one (must fail the
  "none" check).
- **The runs**, each in Safari and in Chrome on the iPhone 13, level 7: (1) the test bot plays 60 s, no touch;
  (2) the user plays 60 s by touch; (3) the test bot plays 60 s while the user taps at a steady pace without
  dragging (`src/input/drag.ts`: a tap that never steers does not stop the bot), which separates a touch's cost
  from the steering.
- **What points where**:
  - Lead 1 (the tick pattern) holds if 0/2 pairs come in stretches in every run, touch or not; then the fix is
    interpolation of what the view draws from the sim (the saucer and the camera), with snapping as the cheaper
    alternative if the timestamps are whole milliseconds with little jitter (A3).
  - Lead 2 (touch) holds if long frames sit within a frame or two after pointer down or up in runs 2 and 3, with a
    short step, and are rare in run 1; that is WebKit bug 273336 or its kin, for which no page-side cure is known:
    the finding is written down, and interpolation still keeps the next frame in the right place [I].
  - A long frame with a long step and no touch near it is the game's own work or a collection pause: the
    frame-budget skill's hitch branch.
  - Neither: the ticket says so, and the felt jitter goes to a look at the camera and the user's eye.
