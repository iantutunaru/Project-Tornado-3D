# TOR-T01 round 1: the farm scene on the iPhone 13 (~12 min)

## Why

Before anything is built, we check that a real farm level made from the Synty Farm pack runs smoothly on your
iPhone 13 in the browser. The same scene is built twice, once in each 3D library (Three.js and Babylon.js). Each
page flies the camera over the farm for 30 seconds, twice: first at the phone's full sharpness (pixel ratio 3),
then a little softer (pixel ratio 2). Meanwhile a cone stands in for the tornado and swallows about 40 props.
The page measures every frame itself and sends the numbers to the PC, so you only report what the page cannot
see: whether the scene looked right.

## Where to start

- iPhone 13 on the same Wi-Fi as the PC, in portrait, screen rotation lock on if you use it.
- Other apps closed (swipe them away), the phone not hot.
- Safari open on a blank tab.
- The address for every row: **http://192.168.10.18:4180/spikes/index.html?round=r1**
  This is the PC's test server. It must be running; the chat says so when it hands you this list.

## Rows

| Row | Where | What to bring back |
|---|---|---|
| R1 | Settings > Battery > Low Power Mode | **on** or **off** as you find it, and the battery % (status bar or Control Center). Then switch it **off** for the round (it holds Auto-Lock at 30 s and may slow the screen's refresh [I]). Then Settings > Display & Brightness > Auto-Lock: note what it says, set it to **Never** (each page runs about 70 s without a touch, and a lock stops the run). |
| R2 | Safari: open the address, tap **Three.js**. Hold the phone upright and do not touch the screen. The box at the top counts "run 1/2 ... of 30 s", then "run 2/2"; after about 70 s a result box appears at the bottom. | Did the scene **look right** the whole time: a pale see-through funnel in the middle of the screen, a green farm with textured buildings, barrels and hay bales sliding past under it, small things spinning up into it, nothing black or missing? If, a few seconds after the result box appears, its last line is still not "sent to the PC: yes", photograph the box. |
| R3 | Safari: go back (the < arrow, or swipe right from the left edge), tap **Babylon.js**, same as R2. | Looked right, as in R2. Its green is paler than the Three.js page's: that is the library's default lighting, not a fault. |
| R4 | Open **Chrome**, type the same address into its address bar (a link tapped in the chat opens Safari, not Chrome), tap **Three.js**, same as R2. If the top box says "iOS-Safari", you are in Safari: switch to Chrome. | Looked right, as in R2. |
| R5 | Chrome: go back, tap **Babylon.js**, same as R2. | Looked right, as in R3. Afterwards set back first Auto-Lock, then Low Power Mode if it was on. |
| R6 | Anything | Anything odd: the phone got warm, a page reloaded by itself, a visible stutter, the page asked for anything. |

Reply in one line, e.g. `R1 off 80% · R2 ok · R3 ok · R4 ok · R5 ok · R6 nothing`.

## Automatic (done)

- `ready_check.mjs` on both production pages (preview server, port 4180): ok, no errors, no failed requests,
  after the last rebuild.
- `build_size.mjs dist`, static MB raw/gzip/brotli: Three.js 7.315/1.936/1.486, Babylon.js 7.808/2.046/1.566;
  the farm GLB is 6.69 MB raw of each.
- `load_check.mjs`, 390x844@3, CPU 4x, cache off, medians of 3: no network slowing, playable at 0.65 s (Three.js)
  and 1.30 s (Babylon.js); Slow 4G, 40.3 s and 49.5 s (the GLB goes uncompressed; reported, not judged).
- Both pages lift the same 40 props in the same order.
- The frame sender and `fps_read.py`: pass on a full PC run (three_dpr2 meets), fail on a copy with one second
  set to 49 (MISSES).
- Round check 1: 7 found, 7 fixed (Auto-Lock, Low Power Mode, the funnel's wording, Babylon's paler green,
  one question a row and the sent line, the result box's stale "yes", the message's start state and reply
  line). Round check 2: 4 found, 4 fixed (the Auto-Lock step after Low Power Mode is off, the set-back order,
  the photo only if "yes" never comes, the send fix committed). Cannot tell from the PC: the phone's frame rate, the back arrow on iOS 27, the phone reaching the PC
  through the firewall; Low Power Mode's effects come from memory [I].

## Results (2026-12-07)

The user's reply: R1 battery 31%, Low Power Mode off. R2 looked right. R3 looked paler, and a bit more jittery on
the first run; the second run much smoother. R4 looked right. R5 again the first run more jittery. R6 all good,
the phone stayed cool. Auto-Lock and the set-back steps were not reported on.

`fps_read.py` on the four events files (`docs/sessions/events/*_r1_*.json`), first 30 s of each run, and the page's
`playable` event (ms since navigation, production build over Wi-Fi):

| Page | Browser | Playable | Pixel ratio 3 | Pixel ratio 2 |
|---|---|---|---|---|
| Three.js r187 | iOS Safari 27.2 | 0.56 s | avg 60.0, worst 60, meets | avg 60.0, worst 60, meets |
| Babylon.js 9.38.1 | iOS Safari 27.2 | 2.30 s | avg 57.1, worst 53, MISSES | avg 60.0, worst 60, meets |
| Three.js r187 | iOS Chrome 158.0.8127.86 | 0.58 s | avg 60.0, worst 60, meets | avg 60.0, worst 59, meets |
| Babylon.js 9.38.1 | iOS Chrome 158.0.8127.86 | 2.01 s | avg 56.3, worst 52, MISSES | avg 60.0, worst 60, meets |

The user's "more jittery on the first run" for Babylon is its pixel-ratio-3 run, which misses the bar in both
browsers. By TOR-T01-Q4 (passes at 2 or above) both libraries pass; the 3D premise holds (TOR-Q06).

Playable, read again at the fresh read: the page logged `playable` before the first frame was drawn, so Three's time leaves out its first frame, where it compiles its shaders, while Babylon's includes that work. Three's first frame on the phone is not measured; the grey box measures it (TOR-T01-Q11).
