// TOR-T07 chat 1 (TOR-T07-Q2): feeds the game's own Sim.advanceTicks with frame timestamp series and counts the
// frames that run 0 ticks beside a frame that runs 2 (a stall then a jump in a view with no interpolation).
// Run: node tick_pattern.ts <path to src/sim/sim.ts>
import { pathToFileURL } from 'node:url';

const simPath = process.argv[2];
const { Sim } = await import(pathToFileURL(simPath).href);
const advanceTicks: (ms: number) => number = Sim.prototype.advanceTicks;

/** The main loop's dt (src/main.ts frame()): clamped to 0..100 ms. Returns ticks per frame. */
function run(stamps: number[], acc0: number): number[] {
  const state = { acc: acc0 };
  const out: number[] = [];
  let last = stamps[0];
  for (let k = 1; k < stamps.length; k++) {
    const dt = Math.max(0, Math.min(100, stamps[k] - last));
    last = stamps[k];
    out.push(advanceTicks.call(state, dt));
  }
  return out;
}

/** Frames with 0 ticks next to a frame with 2 ticks (either side), and frames not running exactly 1 tick. */
function count(ticks: number[]): { zeroTwo: number; off: number; frames: number } {
  let zeroTwo = 0;
  let off = 0;
  for (let k = 0; k < ticks.length; k++) {
    if (ticks[k] !== 1) off++;
    if (ticks[k] === 0 && (ticks[k - 1] === 2 || ticks[k + 1] === 2)) zeroTwo++;
  }
  return { zeroTwo, off, frames: ticks.length };
}

// Seeded random (mulberry32) and a normal draw.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normal(r: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
}

interface Model { name: string; hz: number; jitterMs: number; quantMs: number }
/** `seconds` of frames: vsync at `hz`, each stamp moved by normal jitter (sd jitterMs) and floored to quantMs. */
function stamps(m: Model, seconds: number, seed: number, offset: number): number[] {
  const r = rng(seed);
  const n = Math.round(seconds * m.hz);
  const out: number[] = [];
  for (let k = 0; k <= n; k++) {
    let t = offset + (k * 1000) / m.hz + (m.jitterMs ? normal(r) * m.jitterMs : 0);
    if (m.quantMs) t = Math.floor(t / m.quantMs) * m.quantMs;
    out.push(t);
  }
  return out;
}

// 1. The counter's own pass and fail case, on hand-built series.
{
  const steady = Array.from({ length: 601 }, (_, k) => (k * 1000) / 60);
  const a = count(run(steady, 500));
  // The same, with one frame 1 ms early: when the time owed sits just past a tick (acc 0 after the tick at k = 299),
  // the early frame falls short of a tick and the next frame owes two.
  const early = steady.slice();
  early[300] -= 1;
  const b = count(run(early, 5));
  console.log(`check steady (must be 0): zeroTwo=${a.zeroTwo} off=${a.off} of ${a.frames}`);
  console.log(`check one early frame, phase just past a tick (must be 1 pair): zeroTwo=${b.zeroTwo} off=${b.off}`);
  const c = count(run(early, 500));
  console.log(`check one early frame, phase mid (must be 0): zeroTwo=${c.zeroTwo} off=${c.off}`);
}

// 2. Models: 60 s each, averaged over 40 start phases and seeds.
const models: Model[] = [
  { name: 'steady 60.000 Hz, exact stamps', hz: 60, jitterMs: 0, quantMs: 0 },
  { name: 'steady 60.000 Hz, stamps floored to 1 ms', hz: 60, jitterMs: 0, quantMs: 1 },
  { name: 'steady 60.000 Hz, stamps floored to 0.1 ms', hz: 60, jitterMs: 0, quantMs: 0.1 },
  { name: '59.94 Hz, exact stamps', hz: 59.94, jitterMs: 0, quantMs: 0 },
  { name: '60.000 Hz, jitter sd 0.1 ms', hz: 60, jitterMs: 0.1, quantMs: 0 },
  { name: '60.000 Hz, jitter sd 0.5 ms', hz: 60, jitterMs: 0.5, quantMs: 0 },
  { name: '60.000 Hz, jitter sd 1 ms', hz: 60, jitterMs: 1, quantMs: 0 },
  { name: '60.000 Hz, jitter sd 2 ms', hz: 60, jitterMs: 2, quantMs: 0 },
  { name: '60.000 Hz, jitter sd 0.5 ms, floored to 1 ms', hz: 60, jitterMs: 0.5, quantMs: 1 },
];
const RUNS = 40;
for (const m of models) {
  let zeroTwo = 0, off = 0, frames = 0, worstRun = 0, cleanRuns = 0;
  for (let s = 0; s < RUNS; s++) {
    const offset = (s / RUNS) * (1000 / 60) + 1000;
    const acc0 = (s * 997) % 1000;
    const c = count(run(stamps(m, 60, s + 1, offset), acc0));
    zeroTwo += c.zeroTwo; off += c.off; frames += c.frames;
    worstRun = Math.max(worstRun, c.zeroTwo);
    if (c.zeroTwo === 0) cleanRuns++;
  }
  console.log(`${m.name.padEnd(46)} 0-beside-2 frames per s: ${(zeroTwo / (RUNS * 60)).toFixed(2).padStart(6)}`
    + `  off-1 share: ${((100 * off) / frames).toFixed(1).padStart(5)}%  worst run: ${String(worstRun).padStart(4)}/60 s`
    + `  runs with none: ${cleanRuns}/${RUNS}`);
}

// 3. The snap cure (A3): a dt within 2 ms of one 60 Hz interval counts as exactly one interval.
const snapModels = models.filter((m) => m.hz === 60 && (m.jitterMs >= 0.5 || m.quantMs === 1));
for (const m of snapModels) {
  let zeroTwo = 0, off = 0, frames = 0;
  for (let s = 0; s < RUNS; s++) {
    const offset = (s / RUNS) * (1000 / 60) + 1000;
    const st = stamps(m, 60, s + 1, offset);
    const snapped = [st[0]];
    for (let k = 1; k < st.length; k++) {
      const d = st[k] - st[k - 1];
      snapped.push(snapped[k - 1] + (Math.abs(d - 1000 / 60) < 2 ? 1000 / 60 : d));
    }
    const c = count(run(snapped, 500 + ((s * 97) % 400)));
    zeroTwo += c.zeroTwo; off += c.off; frames += c.frames;
  }
  console.log(`snapped: ${m.name.padEnd(46)} 0-beside-2 per s: ${(zeroTwo / (RUNS * 60)).toFixed(2)}  off-1 share: ${((100 * off) / frames).toFixed(1)}%`);
}
