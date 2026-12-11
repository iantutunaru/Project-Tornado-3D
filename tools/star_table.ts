// The star table (TOR-T30-Q4, Q5; rules.md section 4): each level's 3-star and 2-star times, seconds played, from the
// fit's batch: the middle bot's 90% time to win with the expected upgrades, rounded up, and halfway to the screen clock the
// level's row holds (`levelClock`: the fitted clock where it was not set apart from the fit, as levels 10 and 20 were in
// TOR-T30 chat 1; src/meta/stars.ts, starTimesFrom). Writes the page's data file. Rerun whenever the clocks are fitted again.
//
// Run: node tools/star_table.ts --fits a.json[,b.json...] [--out src/meta/starTimes.ts]
//   --fits: `npm run bite -- --fit --out` files, merged; every level from 1 on must be there once.
import { readFileSync, writeFileSync } from 'node:fs';
import { starTimesFrom, type StarTimes } from '../src/meta/stars.ts';

export interface Fit { level: number; levelClock: number; mid: { p90: number } }

/** Each level's star times, index 0 = level 1; throws on a gap or a doubled level, a middle bot that missed a tenth of its
 * runs (no 90% time), or times that leave no room for a star between them and the clock. A fit short of the last level
 * is caught by the table's test (src/meta/stars.test.ts), which counts the levels. */
export function starTable(fits: readonly Fit[]): StarTimes[] {
  const sorted = [...fits].sort((a, b) => a.level - b.level);
  return sorted.map((f, i) => {
    if (f.level !== i + 1) throw new Error(`star_table: the fits miss or double level ${i + 1}`);
    if (!Number.isFinite(f.mid.p90)) throw new Error(`star_table: level ${f.level}: the middle bot has no 90% time (it missed a tenth of its runs)`);
    if (!(f.levelClock > 0)) throw new Error(`star_table: level ${f.level} has no levelClock: a fit from before it, run --fit --out again`);
    const t = starTimesFrom(f.levelClock, f.mid.p90);
    if (!(t.three < t.two && t.two < f.levelClock)) throw new Error(`star_table: level ${f.level}: ${t.three} and ${t.two} s against a ${f.levelClock} s clock`);
    return t;
  });
}

export function tableSource(times: readonly StarTimes[], from: string): string {
  return `// Written by tools/star_table.ts; do not edit by hand, run it again (tools/README.md, "Balance").
// Each level's star times, seconds played, index 0 = level 1 (TOR-T30-Q4, Q5). From: ${from}
import type { StarTimes } from './stars.ts';

export const STAR_TIMES: readonly StarTimes[] = [
${times.map((t, i) => `  { three: ${t.three}, two: ${t.two} }, // level ${i + 1}`).join('\n')}
];
`;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const fitsArg = opt('--fits');
  if (!fitsArg) {
    console.error('star_table: --fits <bite batch --fit --out files, comma separated> is needed');
    process.exit(2);
  }
  const files = fitsArg.split(',');
  const fits = files.flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')) as { fits: Fit[] }).fits);
  const times = starTable(fits);
  const out = opt('--out') ?? 'src/meta/starTimes.ts';
  writeFileSync(out, tableSource(times, files.map((f) => f.replaceAll('\\', '/').split('/').pop()).join(', ')));
  console.log(`star_table: ${times.length} levels written to ${out}`);
  times.forEach((t, i) => console.log(`  level ${String(i + 1).padStart(2)}: 3 stars within ${t.three} s, 2 within ${t.two} s (clock ${fits.find((f) => f.level === i + 1)!.levelClock} s)`));
}
