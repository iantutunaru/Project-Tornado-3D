// TOR-T07's reader of a round's frames files (src/platform/frameLog.ts, TOR-T07-Q6): per page load, on the level's
// frames, what the research's two leads need (docs/research/mobile-3d.md, "Chat 2's measurement plan"):
//   lead 1, the tick pattern: whether timestamps come in whole ms, the screen's rate, the gaps' spread, ticks per
//     frame, 0/2 pairs a second and whether they come in stretches;
//   lead 2, touch: long frames (gap over 25 ms) against the nearest pointer down or up, and how many downs and ups
//     are followed by one within two frames, against the rate anywhere;
//   the cure (TOR-T07-Q10, chat 3): the drawn saucer's step a frame, in ticks of movement, by the mode the head names.
// A frame that sent the file, and the one after it, are left out of the long-frame counts (the send's own cost).
//
//   node tools/jitter_read.ts <frames.jsonl> [more files] [--json]
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { zeroTwo, type FrameLine } from '../src/platform/frameLog.ts';

/** A gap this long counts as a long frame here; the window lines of src/platform/frameLog.ts count from 34 ms. */
export const READ_LONG_MS = 25;
/** A long frame this close after a pointer down or up (ms from the event to the frame's timestamp) counts as near. */
export const NEAR_MS = 50;
/** The first frames after the page loads are its setup, not play: this long after the first level frame is left out. */
export const LOAD_MS = 1000;
const VSYNC = 1000 / 60;

export interface LongFrame { at: number; gap: number; step: number; lag: number; near: string; ticks: number }

export interface Report {
  head: Record<string, unknown>;
  /** Frames left out as the page's load, and the long ones among them. */
  loadFrames: number;
  loadLong: number;
  /** Places where frames are missing from the file (a pause, a hidden page, or a batch that never arrived), and the
   * time they span, s: the frame's gap does not match the timestamps of the lines before it. */
  holes: number;
  holeSeconds: number;
  frames: number;
  seconds: number;
  /** The screen's rate: total time over the refreshes the gaps span. */
  hz: number;
  /** Share of timestamps that are whole ms. */
  wholeMs: number;
  /** Gaps by rounded ms. */
  gaps: Record<string, number>;
  /** Spread of the gaps within 12 to 22 ms (one refresh), ms. */
  gapSd: number;
  ticks: Record<string, number>;
  z2: number;
  z2PerSec: number;
  /** Whole seconds (by timestamp), those with a 0/2 pair, those with 3 or more, the longest run with a pair. */
  secs: number;
  secsWithPair: number;
  secsWith3: number;
  longestPairRun: number;
  long: LongFrame[];
  longPerMin: number;
  longNear: number;
  longSlow: number;
  /** Pointer downs and ups, and how many had a long frame in their frame or the two after. */
  downs: number;
  downsLong: number;
  ups: number;
  upsLong: number;
  /** The same rate for any frame: a long frame in it or the two after. */
  anyLong: number;
  /** Long frames among frames with a pointer move and no down or up near, and among the rest with no touch near. */
  moveFrames: number;
  moveLong: number;
  quietFrames: number;
  quietLong: number;
  lag: { p50: number; p95: number; max: number };
  step: { p50: number; p95: number; max: number };
  afterSend: number;
  /** The drawn saucer's step a frame in ticks of movement (TOR-T07-Q10): ticks plus the change in the time owed where
   * the head's mode draws between ticks, ticks alone where it draws the last tick ('off', round 1's 'snap', or no
   * mode named: builds before chat 3). Over frames one refresh long (gap 12 to 22 ms) that follow straight on from a
   * level frame: how many stall or jump (a step under 0.5 or over 1.5 ticks), a second, and the spread around 1. */
  drawn: { atTick: boolean; frames: number; stallJump: number; perSec: number; rms: number };
}

function pct(xs: number[], p: number): number {
  const s = xs.slice().sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0;
}
const r2 = (x: number) => Math.round(x * 100) / 100;

function gapKey(gap: number): string {
  const g = Math.round(gap);
  if (g <= 15) return '<=15';
  if (g <= 18) return String(g);
  if (g <= 25) return '19-25';
  if (g <= 34) return '26-34';
  return '>34';
}

/** The frames of one page load (a frames file's lines), level frames only, the load's first `loadMs` left out. */
export function analyse(lines: Record<string, unknown>[], loadMs = LOAD_MS): Report {
  const head = (lines.find((l) => l.head === true) ?? {}) as Record<string, unknown>;
  // In time order: two sends in flight can arrive out of order, a failed one put back behind a newer one.
  const every = (lines.filter((l) => !l.head && !l.w && typeof l.gap === 'number') as unknown as FrameLine[])
    .sort((a, b) => a.at - b.at);
  const firstLevel = every.find((l) => l.scene === 'level');
  const loadEnd = firstLevel ? firstLevel.at + loadMs : -Infinity;
  const load = every.filter((l) => l.at < loadEnd);
  let holes = 0;
  let holeMs = 0;
  every.forEach((l, k) => {
    if (k === 0) return;
    const d = l.at - every[k - 1].at;
    if (Math.abs(d - l.gap) > 0.01) { holes++; holeMs += d - l.gap; }
  });
  const all = every.filter((l) => l.at >= loadEnd);
  const f = all.filter((l) => l.scene === 'level');
  // Time from the timestamps where frames follow on (the logged gaps are rounded to 0.001 ms, which adds up).
  let ms = 0;
  f.forEach((l, k) => { ms += k > 0 && Math.abs(l.at - f[k - 1].at - l.gap) < 0.01 ? l.at - f[k - 1].at : l.gap; });
  const seconds = ms / 1000;
  const refreshes = f.reduce((a, l) => a + Math.max(1, Math.round(l.gap / VSYNC)), 0);
  const gaps: Record<string, number> = {};
  for (const l of f) gaps[gapKey(l.gap)] = (gaps[gapKey(l.gap)] ?? 0) + 1;
  const one = f.map((l) => l.gap).filter((g) => g >= 12 && g <= 22);
  const mean = one.reduce((a, b) => a + b, 0) / Math.max(1, one.length);
  const gapSd = Math.sqrt(one.reduce((a, g) => a + (g - mean) ** 2, 0) / Math.max(1, one.length));
  const ticks: Record<string, number> = {};
  for (const l of f) { const k = l.ticks >= 3 ? '3+' : String(l.ticks); ticks[k] = (ticks[k] ?? 0) + 1; }

  // 0/2 pairs, counted within runs of consecutive level frames, and placed in whole seconds by timestamp.
  let z2 = 0;
  const pairAt: number[] = [];
  let run: FrameLine[] = [];
  const flush = () => {
    const t = run.map((l) => l.ticks);
    for (let k = 0; k < t.length; k++) if (t[k] === 0 && (t[k - 1] === 2 || t[k + 1] === 2)) pairAt.push(run[k].at);
    z2 += zeroTwo(t);
    run = [];
  };
  for (let k = 0; k < all.length; k++) {
    if (all[k].scene !== 'level') { flush(); continue; }
    run.push(all[k]);
  }
  flush();
  const t0 = f.length ? f[0].at : 0;
  const perSec = new Map<number, number>();
  for (const l of f) perSec.set(Math.floor((l.at - t0) / 1000), perSec.get(Math.floor((l.at - t0) / 1000)) ?? 0);
  for (const at of pairAt) { const s = Math.floor((at - t0) / 1000); perSec.set(s, (perSec.get(s) ?? 0) + 1); }
  const secKeys = [...perSec.keys()].sort((a, b) => a - b);
  let longestPairRun = 0;
  let cur = 0;
  for (let k = 0; k < secKeys.length; k++) {
    if ((perSec.get(secKeys[k]) ?? 0) === 0) { cur = 0; continue; }
    cur = cur > 0 && secKeys[k] === secKeys[k - 1] + 1 ? cur + 1 : 1;
    longestPairRun = Math.max(longestPairRun, cur);
  }

  // Long frames and touch.
  const skip = new Set<number>();
  f.forEach((l, k) => { if (l.ev.split(',').includes('send')) { skip.add(k); skip.add(k + 1); } });
  const isLong = (k: number) => k < f.length && !skip.has(k) && f[k].gap > READ_LONG_MS;
  const nearOf = (l: FrameLine): string => {
    const d = l.down ?? Infinity;
    const u = l.up ?? Infinity;
    if (Math.min(d, u) > l.gap + NEAR_MS) return '';
    return d <= u ? `down ${d}` : `up ${u}`;
  };
  const long: LongFrame[] = [];
  f.forEach((l, k) => { if (isLong(k)) long.push({ at: l.at, gap: l.gap, step: l.step, lag: l.lag, near: nearOf(l), ticks: l.ticks }); });
  const within2 = (k: number) => isLong(k) || isLong(k + 1) || isLong(k + 2);
  let downs = 0, downsLong = 0, ups = 0, upsLong = 0, anyHits = 0;
  let moveFrames = 0, moveLong = 0, quietFrames = 0, quietLong = 0;
  f.forEach((l, k) => {
    if (l.pd > 0) { downs += l.pd; if (within2(k)) downsLong += l.pd; }
    if (l.pu > 0) { ups += l.pu; if (within2(k)) upsLong += l.pu; }
    if (within2(k)) anyHits++;
    if (skip.has(k)) return;
    const near = nearOf(l) !== '';
    if (!near && l.pm > 0) { moveFrames++; if (l.gap > READ_LONG_MS) moveLong++; }
    else if (!near) { quietFrames++; if (l.gap > READ_LONG_MS) quietLong++; }
  });

  // The drawn saucer's step (TOR-T07-Q10).
  const atTick = head.smooth === undefined || head.smooth === 'off' || head.smooth === 'snap';
  const steps: number[] = [];
  for (let k = 1; k < all.length; k++) {
    const l = all[k];
    const p = all[k - 1];
    if (l.scene !== 'level' || p.scene !== 'level' || Math.abs(l.at - p.at - l.gap) > 0.01) continue;
    if (l.gap < 12 || l.gap > 22) continue;
    steps.push(atTick ? l.ticks : l.ticks + l.owed - p.owed);
  }
  const stallJump = steps.filter((d) => d < 0.5 || d > 1.5).length;
  const rms = Math.sqrt(steps.reduce((a, d) => a + (d - 1) ** 2, 0) / Math.max(1, steps.length));

  return {
    head, loadFrames: load.length, loadLong: load.filter((l) => l.gap > READ_LONG_MS).length,
    holes, holeSeconds: r2(holeMs / 1000), frames: f.length, seconds: r2(seconds), hz: Math.round((refreshes / Math.max(1e-9, seconds)) * 1000) / 1000,
    wholeMs: r2(f.filter((l) => Math.abs(l.at - Math.round(l.at)) < 1e-6).length / Math.max(1, f.length)),
    gaps, gapSd: r2(gapSd), ticks, z2, z2PerSec: r2(z2 / Math.max(1e-9, seconds)),
    secs: secKeys.length, secsWithPair: secKeys.filter((s) => (perSec.get(s) ?? 0) > 0).length,
    secsWith3: secKeys.filter((s) => (perSec.get(s) ?? 0) >= 3).length, longestPairRun,
    long, longPerMin: r2(long.length / Math.max(1e-9, seconds / 60)), longNear: long.filter((l) => l.near).length,
    longSlow: long.filter((l) => l.step >= 10).length,
    downs, downsLong, ups, upsLong, anyLong: r2(anyHits / Math.max(1, f.length)),
    moveFrames, moveLong, quietFrames, quietLong,
    lag: { p50: pct(f.map((l) => l.lag), 0.5), p95: pct(f.map((l) => l.lag), 0.95), max: Math.max(0, ...f.map((l) => l.lag)) },
    step: { p50: pct(f.map((l) => l.step), 0.5), p95: pct(f.map((l) => l.step), 0.95), max: Math.max(0, ...f.map((l) => l.step)) },
    afterSend: f.filter((l, k) => skip.has(k) && l.gap > READ_LONG_MS).length,
    drawn: { atTick, frames: steps.length, stallJump, perSec: r2(stallJump / Math.max(1e-9, seconds)), rms: Math.round(rms * 1000) / 1000 },
  };
}

export function readFile(path: string): Record<string, unknown>[] {
  return readFileSync(path, 'utf8').split('\n').filter((s) => s.trim()).map((s) => JSON.parse(s));
}

function print(name: string, r: Report): void {
  const h = r.head;
  const share = (a: number, b: number) => `${a} of ${b}${b ? ` (${Math.round((100 * a) / b)}%)` : ''}`;
  console.log(`\n== ${name}`);
  console.log(`   link ${h.link ?? '?'}  smooth ${h.smooth ?? '?'}  clock step ${h.clockStep ?? '?'} ms  viewport ${h.viewport ?? '?'}`);
  if (!r.frames) { console.log('   no level frames'); return; }
  console.log(`   left out as the load (first ${LOAD_MS} ms): ${r.loadFrames} frames, ${r.loadLong} long`);
  console.log(`   holes in the file (a pause, a hidden page, or a batch lost): ${r.holes}, ${r.holeSeconds} s`);
  console.log(`   level frames ${r.frames} over ${r.seconds} s; screen ${r.hz} Hz; whole-ms timestamps ${Math.round(r.wholeMs * 100)}%; gap spread ${r.gapSd} ms`);
  console.log(`   gaps: ${Object.entries(r.gaps).sort().map(([k, v]) => `${k}:${v}`).join('  ')}`);
  console.log(`   ticks: ${Object.entries(r.ticks).sort().map(([k, v]) => `${k}:${v}`).join('  ')}`);
  console.log(`   0/2 pairs ${r.z2} (${r.z2PerSec} a second); seconds with a pair ${share(r.secsWithPair, r.secs)}, with 3+ ${r.secsWith3}; longest run ${r.longestPairRun} s`);
  const d = r.drawn;
  console.log(`   drawn saucer (${d.atTick ? 'at the last tick' : 'between ticks'}): stalls or jumps ${share(d.stallJump, d.frames)} of one-refresh frames (${d.perSec} a second); step spread around 1 tick ${d.rms}`);
  console.log(`   long frames (gap > ${READ_LONG_MS} ms) ${r.long.length} (${r.longPerMin} a minute); near a down or up ${r.longNear}; with a slow step ${r.longSlow}; right after a send ${r.afterSend} (left out)`);
  console.log(`   downs with a long frame within 2 frames ${share(r.downsLong, r.downs)}; ups ${share(r.upsLong, r.ups)}; any frame ${Math.round(r.anyLong * 100)}%`);
  console.log(`   long among moving frames ${share(r.moveLong, r.moveFrames)}; among frames with no touch near ${share(r.quietLong, r.quietFrames)}`);
  console.log(`   lag p50 ${r.lag.p50} p95 ${r.lag.p95} max ${r.lag.max} ms; step p50 ${r.step.p50} p95 ${r.step.p95} max ${r.step.max} ms`);
  for (const l of r.long.slice(0, 40)) console.log(`     long at ${l.at}: gap ${l.gap} step ${l.step} lag ${l.lag} ticks ${l.ticks} ${l.near}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  if (!files.length) { console.error('usage: node tools/jitter_read.ts <frames.jsonl> [more] [--json]'); process.exit(2); }
  const json = process.argv.includes('--json');
  let bad = false;
  for (const p of files) {
    const r = analyse(readFile(p));
    if (!r.frames) bad = true;
    if (json) console.log(JSON.stringify({ file: basename(p), ...r, long: r.long.length }));
    else print(basename(p), r);
  }
  process.exit(bad ? 1 : 0);
}
