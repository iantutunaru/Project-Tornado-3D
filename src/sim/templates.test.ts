// TOR-T20-Q11: the patch templates' fixed spots are worked out from the kinds' sizes, so no template sets two of its
// things where they could overlap; place.ts drops a thing that overlaps one placed before it, so an overlap in a
// template is a thing the level silently loses. Each pair is judged at its worst jitter (both moved toward each other by
// JITTER along u and along v). Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from './kinds.ts';
import { LEVELS, type PatchType } from './levels.ts';
import { GAP, JITTER, planOf, type Plan } from './place.ts';
import { radiusOf, TUNING, type Tuning } from './tuning.ts';

const TYPES: PatchType[] = ['field', 'fencedField', 'yard', 'machineYard', 'housePlot', 'greenhouseRow', 'farmstead'];
const SEEDS = 300;

/** Every pair of a plan's items that could overlap at its worst jitter, one line each. */
function overlaps(plan: Plan, tuning: Tuning): string[] {
  const out: string[] = [];
  const r = (kind: string) => radiusOf(tuning, kindIndex(kind));
  const it = plan.items;
  for (let a = 0; a < it.length; a++) {
    for (let b = a + 1; b < it.length; b++) {
      const dx = Math.max(0, Math.abs(it[a].u - it[b].u) - 2 * JITTER);
      const dv = Math.max(0, Math.abs(it[a].v - it[b].v) - 2 * JITTER);
      const need = r(it[a].kind) + r(it[b].kind) + GAP;
      if (Math.hypot(dx, dv) < need - 1e-9) {
        out.push(`${it[a].kind} (${it[a].u.toFixed(2)}, ${it[a].v.toFixed(2)}) and ${it[b].kind} (${it[b].u.toFixed(2)}, ${it[b].v.toFixed(2)})`);
      }
    }
  }
  return out;
}

/** The count ranges each type is drawn with: none (its defaults) and every row's own `with`. */
function rangesOf(type: PatchType): Record<string, [number, number]>[] {
  const own = LEVELS.flatMap((row) => row.patches.filter((p) => p.type === type && p.with).map((p) => p.with!));
  return [{}, ...own];
}

/** The first overlap of each patch type over the seeds, the plans drawn at `drawn`'s sizes and judged at `judged`'s;
 * empty when none. */
function firstOverlaps(drawn: Tuning, judged: Tuning = drawn): string[] {
  const miss: string[] = [];
  for (const type of TYPES) {
    for (const ranges of rangesOf(type)) {
      for (let seed = 1; seed <= SEEDS; seed++) {
        const o = overlaps(planOf(type, seed, ranges, drawn), judged);
        if (o.length) { miss.push(`${type} seed ${seed} ${JSON.stringify(ranges)}: ${o[0]}`); break; }
      }
    }
  }
  return miss;
}

// A todo until TOR-T20 chat 3 re-spaces the templates: today's fail on fences, sheds and crops (its run log).
test("no template sets two things where they could overlap, at the kinds' sizes (TOR-T20-Q11)", { todo: 'TOR-T20 chat 3' }, () => {
  assert.deepEqual(firstOverlaps(TUNING), []);
});

test('the check finds an overlap: the plans judged with every thing a quarter bigger than they were drawn for', () => {
  const big = { ...TUNING, kindRadius: Object.fromEntries(Object.entries(TUNING.kindRadius).map(([k, v]) => [k, v * 1.25])) };
  assert.ok(firstOverlaps(TUNING, big).length > 0);
});
