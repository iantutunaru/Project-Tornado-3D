// TOR-T32's reader of a round's stands (src/platform/stand.ts): per frames file, each stretch of frames in which the saucer
// stood at one spot (the frames' `scene`, `stand x,z,step`, names it on every frame, so a stretch is one spot by
// construction, and a finger that moved the saucer would start a new one), with the frame bar's numbers on it
// (TOR-Q06: the average over whole seconds and the worst second): a hold row's 30 s after its settle, and each scan spot's
// seconds after its own settle. Then the parts against the look as it ships (a, a2, a3), and each level's slowest spot.
//
//   node tools/stand_read.ts <frames.jsonl | folder> [more] [--round t32-1] [--json]
// A folder is read for every `.jsonl` whose name holds `--round` (default: all).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SETTLE_S, SPOT_SETTLE_S } from '../src/platform/stand.ts';

/** What the reader needs of a frame line (src/platform/frameLog.ts, FrameLine). */
export interface Frame { at: number; gap: number; step: number; pd: number; pm: number; scene: string; gpu?: number[] }

export interface Stretch {
  scene: string;
  /** The frames of the stretch, in order. */
  frames: Frame[];
}

export interface Stand {
  scene: string;
  /** Whole seconds counted, after the settle. */
  seconds: number;
  /** Frames a second over those seconds, and the fewest in one of them. */
  fps: number;
  worst: number;
  /** Frames over 25 ms a second, and the game's own work a frame (median, 95th percentile), ms. */
  longPerS: number;
  stepMed: number;
  stepP95: number;
  /** Pointer downs and moves while it stood: touches that moved nothing (the stand ignores them). */
  touches: number;
  /** The GPU's ms a frame from the timer (TOR-T32-Q7): how many answers, their median and 95th percentile (NaN with none). */
  gpuN: number;
  gpuMed: number;
  gpuP95: number;
}

/** A gap this long counts as a long frame (as tools/jitter_read.ts counts). */
export const LONG_MS = 25;

/** Consecutive frames with the same scene, `stand ...` ones only. */
export function stretches(frames: readonly Frame[]): Stretch[] {
  const out: Stretch[] = [];
  for (const f of frames) {
    if (!f.scene.startsWith('stand ')) continue;
    const last = out.at(-1);
    if (last && last.scene === f.scene && last.frames.length && f.at >= last.frames.at(-1)!.at) last.frames.push(f);
    else out.push({ scene: f.scene, frames: [f] });
  }
  return out;
}

const q = (a: readonly number[], p: number) => {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))];
};

/**
 * The bar's numbers on a stretch: from `settleS` after its first frame, whole seconds of frame timestamps, at most
 * `maxS` of them; a second only partly covered by the stretch is left out. Null when not one whole second is left.
 */
export function standOf(s: Stretch, settleS: number, maxS = Infinity): Stand | null {
  const t0 = s.frames[0].at + settleS * 1000;
  const end = s.frames.at(-1)!.at;
  const seconds = Math.min(maxS, Math.floor((end - t0) / 1000));
  if (seconds < 1) return null;
  const counts = new Array<number>(seconds).fill(0);
  const inside: Frame[] = [];
  for (const f of s.frames) {
    const k = Math.floor((f.at - t0) / 1000);
    if (k < 0 || k >= seconds) continue;
    counts[k]++;
    inside.push(f);
  }
  const total = counts.reduce((a, b) => a + b, 0);
  return {
    scene: s.scene, seconds, fps: total / seconds, worst: Math.min(...counts),
    longPerS: inside.filter((f) => f.gap > LONG_MS).length / seconds,
    stepMed: q(inside.map((f) => f.step), 0.5), stepP95: q(inside.map((f) => f.step), 0.95),
    touches: inside.reduce((a, f) => a + f.pd + f.pm, 0),
    ...gpuOf(inside),
  };
}

/** The GPU timer's answers carried by these frames (an answer rides on a later frame than the one it timed). */
function gpuOf(frames: readonly Frame[]): Pick<Stand, 'gpuN' | 'gpuMed' | 'gpuP95'> {
  const ms = frames.flatMap((f) => f.gpu ?? []);
  return { gpuN: ms.length, gpuMed: q(ms, 0.5), gpuP95: q(ms, 0.95) };
}

export interface FileReport {
  file: string;
  /** The row's name: the round's last part (`t32-1-ratio` gives `ratio`). */
  row: string;
  link: string;
  stands: Stand[];
}

/** A frames file: its head's link and its stands. A stretch of more than 10 s is a hold (settle SETTLE_S, at most 30 s),
 * a shorter one a scan spot (settle SPOT_SETTLE_S); a walk's first stretch at its size is its settle and left out. */
export function readFile(path: string): FileReport {
  const frames: Frame[] = [];
  let link = '';
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    const o = JSON.parse(line) as Record<string, unknown>;
    if (o.head) link = String(o.link ?? '');
    else if (!o.w && typeof o.gap === 'number') frames.push(o as unknown as Frame);
  }
  const stands: Stand[] = [];
  // The frames before `&stage=` put the saucer down stand at the level's start, at its first size: left out.
  const stepOf = (s: Stretch) => Number(s.scene.split(',').at(-1));
  const all = stretches(frames);
  const top = Math.max(...all.map(stepOf));
  const at = all.filter((s) => stepOf(s) === top);
  // A walk first stands SETTLE_S where it was staged (or, played, where the bot stopped) before its first spot
  // (main.ts): that stretch is the load's seconds, no scan spot.
  if (new URLSearchParams(link).has('walk')) at.shift();
  const isLong = (s: Stretch) => s.frames.at(-1)!.at - s.frames[0].at > 10_000;
  const holds = at.filter(isLong);
  for (const s of holds.length ? holds : at) {
    const st = isLong(s) ? standOf(s, SETTLE_S, 30) : standOf(s, SPOT_SETTLE_S);
    if (st) stands.push(st);
  }
  const name = basename(path).split('_')[1] ?? '';
  return { file: basename(path), row: name.split('-').pop() ?? name, link, stands };
}

const f1 = (x: number) => x.toFixed(1);
const gpuText = (s: Stand) => (s.gpuN ? `${f1(s.gpuMed)}/${f1(s.gpuP95)} (${s.gpuN})` : '-');

function main(argv: string[]): number {
  const json = argv.includes('--json');
  const ri = argv.indexOf('--round');
  const round = ri >= 0 ? argv[ri + 1] : '';
  const paths = argv.filter((a, i) => !a.startsWith('--') && (ri < 0 || i !== ri + 1)).flatMap((p) =>
    statSync(p).isDirectory()
      ? readdirSync(p).filter((n) => n.endsWith('.jsonl') && n.includes(round)).sort().map((n) => join(p, n))
      : [p]);
  if (!paths.length) { console.error('usage: node tools/stand_read.ts <frames.jsonl | folder> [more] [--round <name>] [--json]'); return 2; }
  const reports = paths.map(readFile);
  if (json) { console.log(JSON.stringify(reports, null, 1)); return 0; }
  const holds = reports.filter((r) => r.stands.length === 1 && r.stands[0].seconds >= 20);
  const base = holds.filter((r) => /^a\d?$/.test(r.row)).map((r) => r.stands[0].fps);
  const ref = base.length ? base.reduce((a, b) => a + b, 0) / base.length : NaN;
  console.log(`Holds (30 s after a ${SETTLE_S} s settle; against the look as it ships, the mean of ${base.length} runs: ${f1(ref)} fps)`);
  console.log('row        fps   worst  vs ship  long/s  step med/p95  gpu med/p95 (n)    touches  spot');
  for (const r of holds) {
    const s = r.stands[0];
    console.log(`${r.row.padEnd(9)} ${f1(s.fps).padStart(5)} ${String(s.worst).padStart(6)} ${(s.fps - ref >= 0 ? '+' : '') + f1(s.fps - ref)}`.padEnd(32)
      + `${s.longPerS.toFixed(2).padStart(6)}  ${s.stepMed}/${s.stepP95}`.padEnd(22) + `${gpuText(s)}`.padEnd(19)
      + `${String(s.touches).padStart(7)}  ${s.scene.slice(6)} (${s.seconds} s)`);
  }
  const scans = reports.filter((r) => r.stands.length > 1 || (r.stands.length === 1 && r.stands[0].seconds < 20));
  if (scans.length) {
    console.log(`\nScans (each spot after a ${SPOT_SETTLE_S} s settle): the slowest spot of each file, then every spot under 58`);
    for (const r of scans) {
      const slow = [...r.stands].sort((a, b) => a.fps - b.fps);
      const w = slow[0];
      const under = slow.filter((s) => s.fps < 58).map((s) => `${s.scene.slice(6)} ${f1(s.fps)}`);
      const gpuTop = [...r.stands].filter((s) => s.gpuN).sort((a, b) => b.gpuMed - a.gpuMed)[0];
      console.log(`${r.row.padEnd(8)} ${r.stands.length} spots, slowest ${w.scene.slice(6)}: ${f1(w.fps)} fps, worst second ${w.worst}, ${w.seconds} s`
        + (gpuTop ? `; most GPU ${gpuTop.scene.slice(6)}: ${gpuText(gpuTop)}` : '')
        + (under.length ? `; under 58: ${under.join(', ')}` : ''));
    }
  }
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exit(main(process.argv.slice(2)));
