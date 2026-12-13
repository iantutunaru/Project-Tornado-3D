// TOR-T29 chat 2b: the capture's takes with the whole page in the picture: the game's canvas and the HUD, the flying
// cards and the win card drawn over it as page elements, which the kit's page_video.mjs leaves out (it records the
// canvas alone). Chrome records its own tab (getDisplayMedia with preferCurrentTab, auto-accepted by
// --auto-accept-this-tab-capture); the sound is the game's own output (window.__game.audioNode()), one recorder for
// both, so they stay in step. Scenes as page_video.mjs's (page_video.json): the kit's scenario runner plays them.
// Never records anything but the tab: a stream whose surface is not 'browser' (a monitor, a window) is stopped
// unrecorded and the run fails.
//
// The page is the phone's screen, 360 x 640 CSS px, drawn at 3x: Chrome's window is made larger than the screen and its
// pixels scaled by --force-device-scale-factor, and the tab's top left 1080 x 1920 is kept. On this PC a factor of 1.5
// draws at 3x (measured 2026-12-13: a factor of 3 drew at 6x, the cause not found [I]); --factor changes it. Each take is
// checked: its frames at least 1500 wide and 1920 tall, and the strip right of the screen (x 1086 to 1500) flat, which fails
// when the page drew larger than 3x; a frame too narrow to measure the strip fails too, since a page drawn smaller than 3x
// gives one (chat 2c's fresh read: at 2.1x to 2.9x the frame is 1080 to 1499 wide and passed unmeasured).
// sizeVerdict() holds the rule; node art/sheets/TOR-T29/tab_video.mjs --verdict-check runs its cases.
//
// Usage: node art/sheets/TOR-T29/tab_video.mjs <url> <scenes.json> <out-folder> <scene> [--factor 1.5] [--limit <s>]
//   e.g. node art/sheets/TOR-T29/tab_video.mjs http://localhost:4180/ art/sheets/TOR-T29/page_video.json <scratch>/tab L20
// Writes <scene>.webm (as recorded, the whole tab) and <scene>.mp4 (1080 x 1920, H.264 and AAC, 60 frames a second).
// Exit 1 when a scene fails: under 20 frames a second, no sound, a missed step, or the size check.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const lib = join(homedir(), '.claude/skills/browser-game-kit/scripts/lib');
const { fail, flags, run, sleep } = await import(pathToFileURL(join(lib, 'chrome.mjs')).href);
const { readScenario, scenarioRunner } = await import(pathToFileURL(join(lib, 'scenario.mjs')).href);

const usage = 'node tab_video.mjs <url> <scenes.json> <out-folder> <scene> [--factor 1.5] [--limit <s>]';
const argv = process.argv.slice(2);
const fi = argv.indexOf('--factor');
const factor = fi >= 0 ? argv[fi + 1] : '1.5';
const chromeArgs = ['--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--auto-accept-this-tab-capture',
  '--window-size=520,1000', `--force-device-scale-factor=${factor}`];
const W = 1080, H = 1920;

const recorder = `(async () => {
  const s = await navigator.mediaDevices.getDisplayMedia({ audio: false, preferCurrentTab: true, selfBrowserSurface: 'include',
    surfaceSwitching: 'exclude', monitorTypeSurfaces: 'exclude',
    video: { frameRate: 60, width: { ideal: 4096 }, height: { ideal: 4096 }, resizeMode: 'none', displaySurface: 'browser' } });
  const v = s.getVideoTracks()[0];
  const set = v.getSettings();
  if (set.displaySurface !== 'browser') { s.getTracks().forEach((t) => t.stop()); return { error: 'the capture was not this tab: ' + set.displaySurface }; }
  const node = window.__game.audioNode();
  if (!node) { v.stop(); return { error: 'window.__game.audioNode() gave nothing' }; }
  const dest = node.context.createMediaStreamDestination();
  node.connect(dest);
  const stream = new MediaStream([v, ...dest.stream.getAudioTracks()]);
  const types = ['video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm'];
  const mimeType = types.find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 24_000_000, audioBitsPerSecond: 192_000 });
  const chunks = [];
  let first;
  const firstData = new Promise((r) => { first = r; });
  rec.ondataavailable = (e) => { if (e.data.size) { chunks.push(e.data); first(true); } };
  window.__tabRec = {
    bytes: null,
    started: () => Promise.race([firstData, new Promise((r) => setTimeout(() => r(false), 8000))]),
    stop: () => new Promise((res) => {
      rec.onstop = async () => { stream.getTracks().forEach((t) => t.stop()); window.__tabRec.bytes = new Uint8Array(await new Blob(chunks).arrayBuffer()); res(window.__tabRec.bytes.length); };
      rec.stop();
    }),
    part: (from, to) => {
      let t = '';
      const b = window.__tabRec.bytes.subarray(from, to);
      for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
      return btoa(t);
    },
  };
  rec.start(500);
  return { mimeType };
})()`;

/** Luma range of the strip right of the screen in the frame at 3 s: small when nothing is drawn there. */
function stripRange(webm) {
  const r = spawnSync('ffmpeg', ['-v', 'info', '-ss', '3', '-i', webm, '-frames:v', '1', '-vf',
    `crop=414:${H}:${W + 6}:0,signalstats,metadata=print`, '-f', 'null', '-'], { encoding: 'utf8', timeout: 60_000 });
  const lo = Number(/signalstats\.YMIN=(\d+)/.exec(r.stderr)?.[1]);
  const hi = Number(/signalstats\.YMAX=(\d+)/.exec(r.stderr)?.[1]);
  return hi - lo;
}

/** The size check: the page at 3x fills the top left 1080 x 1920 and the strip right of it (x 1086 to 1500) is flat. A frame
 * under 1500 wide cannot show that strip, so it fails: the page drew smaller than 3x, or the window was too narrow. */
export function sizeVerdict(fw, fh, measure) {
  const range = fw >= W + 420 ? measure() : 999;
  return { range, sizeOk: fw >= W && fh >= H && range <= 6 };
}

if (process.argv.includes('--verdict-check')) {
  // Chat 2b's takes: 1560 x 2773 at range 1 passed; chat 2c's fresh read: 1300 x 2310 passed unmeasured, now fails;
  // a page larger than 3x: range 207 fails; under 1080 wide fails.
  const cases = [[1560, 2773, 1, true], [1300, 2310, 1, false], [1560, 2773, 207, false], [1000, 1800, 0, false]];
  const bad = cases.filter(([w, h, r, want]) => sizeVerdict(w, h, () => r).sizeOk !== want);
  console.log(bad.length ? `FAIL ${JSON.stringify(bad)}` : `ok ${cases.length} cases`);
  process.exit(bad.length ? 1 : 0);
}

// The run's limit covers the ffmpeg steps' own limits (60 + 120 + 180 + 120 s): they block the event loop, so the timer
// fires only after them (chat 2c's fresh read).
run({ limit: 600, needsArgs: 4, usage, chromeArgs }, async ({ open, args }) => {
  const f = flags(args, ['--factor']);
  const [url, file, outDir, ...only] = f.plain;
  const spec = await readScenario(file);
  const all = spec.scenes ?? fail(`${file} has no "scenes" list`);
  const unknown = only.filter((n) => !all.some((s) => s.name === n));
  if (unknown.length) fail(`no such scene: ${unknown.join(', ')}`);
  const wanted = only.length ? all.filter((s) => only.includes(s.name)) : all;
  // A second tab capture in the same Chrome gave no data (measured 2026-12-13): one scene a run.
  if (wanted.length !== 1) fail('name one scene: a second tab capture in one Chrome gives no data, so each take is its own run');
  const page = await open();
  await page.phone({ width: W / 3, height: H / 3, scale: 1 });
  const runner = await scenarioRunner(page, { base: url, limitMs: 60000, needs: [['audioNode', 'sound output']] });
  mkdirSync(outDir, { recursive: true });
  const failed = [];
  for (const sc of wanted) {
    let mime = null;
    let t0 = 0;
    const rows = await runner.run(sc, {
      onStart: async () => {
        // getDisplayMedia needs a user's gesture: the call is sent as one.
        const r = await page.send('Runtime.evaluate', { expression: recorder, userGesture: true, awaitPromise: true, returnByValue: true });
        const v = r.result?.value;
        if (r.exceptionDetails || !v || v.error) fail(v?.error ?? r.exceptionDetails?.exception?.description ?? 'the recorder did not start');
        mime = v.mimeType;
        t0 = Date.now();
        if (!(await page.evaluate('window.__tabRec.started()'))) fail('the recorder gave no data within 8 s');
      },
    });
    const bytes = await page.evaluate('window.__tabRec.stop()');
    const seconds = (Date.now() - t0) / 1000;
    const buf = Buffer.alloc(bytes);
    for (let from = 0; from < bytes; from += 3_000_000) {
      Buffer.from(await page.evaluate(`window.__tabRec.part(${from}, ${Math.min(bytes, from + 3_000_000)})`), 'base64').copy(buf, from);
    }
    const webm = join(outDir, `${sc.name}.webm`);
    const mp4 = join(outDir, `${sc.name}.mp4`);
    writeFileSync(webm, buf);
    const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries',
      'stream=width,height,nb_read_frames', '-of', 'default=nw=1', webm], { encoding: 'utf8', timeout: 120_000 });
    // The decoded frame's size (the stream header can give an earlier size).
    const dec = spawnSync('ffmpeg', ['-v', 'info', '-ss', '3', '-i', webm, '-frames:v', '1', '-vf', 'showinfo', '-f', 'null', '-'],
      { encoding: 'utf8', timeout: 60_000 });
    const sz = / s:(\d+)x(\d+)/.exec(dec.stderr);
    const fw = Number(sz?.[1] ?? 0), fh = Number(sz?.[2] ?? 0);
    const { range, sizeOk } = sizeVerdict(fw, fh, () => stripRange(webm));
    // The tab's first 0.1 s come at smaller sizes (540 x 960, 752 x 1356) before it settles: padded, so one crop fits all.
    const conv = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', webm, '-vf', `pad=w='max(iw,${W})':h='max(ih,${H})':x=0:y=0,crop=${W}:${H}:0:0`, '-r', '60', '-c:v', 'libx264',
      '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', mp4],
    { encoding: 'utf8', timeout: 180_000 });
    const loud = spawnSync('ffmpeg', ['-v', 'info', '-i', webm, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8', timeout: 120_000 });
    const frames = Number(/nb_read_frames=(\d+)/.exec(probe.stdout)?.[1] ?? 0);
    const mean = /mean_volume: (-?[\d.]+|-inf) dB/.exec(loud.stderr)?.[1];
    const peak = /max_volume: (-?[\d.]+|-inf) dB/.exec(loud.stderr)?.[1];
    const hasSound = peak != null && peak !== '-inf' && Number(peak) > -60;
    const bad = rows.filter((r) => !r.ok);
    const ok = frames > seconds * 20 && hasSound && sizeOk && conv.status === 0 && bad.length === 0;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${sc.name}: ${seconds.toFixed(1)} s, ${mime}, ${(bytes / 1e6).toFixed(1)} MB, tab ${fw} x ${fh}, `
      + `right strip range ${range}${sizeOk ? '' : ' (the page is not 1080 x 1920 at the top left)'}, `
      + `${frames} frames (${(frames / seconds).toFixed(1)} a second), sound mean ${mean ?? 'none'} dB peak ${peak ?? 'none'} dB`
      + (conv.status === 0 ? '' : `, ffmpeg: ${(conv.stderr ?? '').slice(0, 200)}`)
      + (bad.length ? `, missed: ${bad.map((r) => `${r.name}: ${r.detail}`).join('; ')}` : ''));
    if (!ok) failed.push(sc.name);
    await sleep(100);
  }
  if (failed.length) console.error(`failed: ${failed.join(', ')}`);
  return failed.length ? 1 : 0;
});
