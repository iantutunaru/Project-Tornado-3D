// The race's win-chance table from a bite batch (TOR-T05 chat 3; rules.md section 7): the low and middle bots' win
// rates per level with the upgrades a player is expected to own, the table the host hands the race module
// (src/race/race.ts, WinTable). The race batch reads its rates through `readCells` and `ratesFromCells` too, so both use one reading.
//
// Run: node tools/race_rates.ts --rates a.json[,b.json...] [--out src/meta/raceTable.ts]
//   --rates: bite batch --out files (`npm run bite -- --out`), their cells merged. Writes the host's data file (the
//   default path above) and prints the table. Rerun whenever the rows or the prices change.
import { readFileSync, writeFileSync } from 'node:fs';

export interface Cell { level: number; skill: string; upgrades: string; wins: number; runs: number }

/** Each skill's win rate per level (index 0 = level 1) from the expected-upgrade cells; throws on a missing level or
 * a missing skill's cell, so a partial batch never makes a table. */
export function ratesFromCells(all: readonly Cell[], skills: readonly string[]): Record<string, number[]> {
  const cells = all.filter((c) => c.upgrades === 'expected');
  const levels = [...new Set(cells.map((c) => c.level))].sort((a, b) => a - b);
  if (levels.length === 0) throw new Error('race_rates: no expected-upgrade cells');
  levels.forEach((l, i) => { if (l !== i + 1) throw new Error(`race_rates: the rates miss level ${i + 1}`); });
  const out: Record<string, number[]> = {};
  for (const skill of skills) {
    out[skill] = levels.map((l) => {
      const c = cells.find((x) => x.level === l && x.skill === skill);
      if (!c || !(c.runs > 0)) throw new Error(`race_rates: no ${skill} cell for level ${l}`);
      return c.wins / c.runs;
    });
  }
  return out;
}

/** The cells of bite batch --out files, merged. */
export function readCells(files: readonly string[]): Cell[] {
  return files.flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')) as { cells: Cell[] }).cells);
}

/** The host's data file: the table as TypeScript the page imports. */
export function tableSource(low: readonly number[], mid: readonly number[], from: string): string {
  const row = (xs: readonly number[]) => `[${xs.map((x) => +x.toFixed(4)).join(', ')}]`;
  return `// Written by tools/race_rates.ts; do not edit by hand, run it again (tools/README.md, "Race").
// The race's win chances per level, index 0 = level 1: the low and middle bots with the upgrades a player is expected
// to own (TOR-T05-Q1, Q11). From: ${from}
export const RACE_TABLE = {
  low: ${row(low)},
  mid: ${row(mid)},
} as const;
`;
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const ratesArg = opt('--rates');
  if (!ratesArg) {
    console.error('race_rates: --rates <bite batch --out files, comma separated> is needed');
    process.exit(2);
  }
  const out = opt('--out') ?? 'src/meta/raceTable.ts';
  const r = ratesFromCells(readCells(ratesArg.split(',')), ['low', 'mid']);
  writeFileSync(out, tableSource(r.low, r.mid, ratesArg.replaceAll('\\', '/')));
  console.log(`race_rates: ${r.low.length} levels written to ${out}`);
  r.low.forEach((l, i) => console.log(`  level ${String(i + 1).padStart(2)}: low ${(l * 100).toFixed(1).padStart(5)}%  mid ${(r.mid[i] * 100).toFixed(1).padStart(5)}%`));
}
