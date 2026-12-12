// tools/stand_read.ts on made-up frames: a stand's numbers, a moved saucer splits the stretch. Run: npm test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFile, standOf, stretches, type Frame } from './stand_read.ts';

/** Frames every `gap` ms from `from` for `ms`, at one scene; `skip` drops every k-th frame (a missed refresh). */
function run(scene: string, from: number, ms: number, gap = 1000 / 60, skip = 0): Frame[] {
  const out: Frame[] = [];
  let k = 0;
  for (let at = from; at < from + ms; at += gap) {
    k++;
    if (skip && k % skip === 0) continue;
    out.push({ at, gap, step: 3, pd: 0, pm: 0, scene });
  }
  return out;
}

test('a stand at 60 a second: 60 fps, no long frames', () => {
  const [s] = stretches(run('stand -20,30,5', 0, 40_000));
  const st = standOf(s, 5, 30)!;
  assert.equal(st.seconds, 30);
  assert.ok(Math.abs(st.fps - 60) <= 1, String(st.fps));
  assert.equal(st.longPerS, 0);
});

test('a stand missing every 20th frame reads 57, under the bar', () => {
  const [s] = stretches(run('stand -20,30,5', 0, 40_000, 1000 / 60, 20));
  const st = standOf(s, 5, 30)!;
  assert.ok(st.fps > 56.5 && st.fps < 57.5, String(st.fps));
  assert.ok(st.worst <= 57);
});

test('a saucer moved half way splits the stretch: neither half is counted as one 30 s stand', () => {
  const frames = [...run('stand -20,30,5', 0, 20_000), ...run('stand -18,30,5', 20_000, 20_000)];
  const parts = stretches(frames);
  assert.equal(parts.length, 2);
  for (const p of parts) assert.ok((standOf(p, 5, 30)?.seconds ?? 0) < 30);
  // Frames that are not a stand's (home, a level without `&stand`) are no stretch at all.
  assert.equal(stretches(run('level', 0, 5000)).length, 0);
});

test('a frames file: the frames before the stage are left out, the hold is read, the row is named from the round', () => {
  const dir = mkdtempSync(join(tmpdir(), 'stand-read-'));
  const path = join(dir, '2026-12-12T20-00-00_t32-1-ratio_iOS-Safari-27.2.jsonl');
  const lines = [{ head: true, link: '?level=6&ratio=1.5' }, ...run('stand 0,0,1', 0, 2000), ...run('stand -20,30,5', 2000, 37_000), { w: true, n: 600 }];
  writeFileSync(path, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  const r = readFile(path);
  assert.equal(r.row, 'ratio');
  assert.equal(r.link, '?level=6&ratio=1.5');
  assert.equal(r.stands.length, 1);
  assert.equal(r.stands[0].scene, 'stand -20,30,5');
  assert.equal(r.stands[0].seconds, 30);
});

test('the GPU answers inside the counted seconds give the stand its GPU median and 95th percentile (TOR-T32-Q7)', () => {
  const frames = run('stand -20,30,5', 0, 40_000).map((f, k) => ({ ...f, gpu: k % 2 ? [k < 300 ? 99 : 5 + (k % 10)] : undefined }));
  const st = standOf(stretches(frames)[0], 5, 30)!;
  // The 99s fall in the settle (the first 5 s, frames under 300) and are left out.
  assert.ok(st.gpuN > 800 && st.gpuN < 950, String(st.gpuN));
  assert.equal(st.gpuMed, 10);
  assert.equal(st.gpuP95, 14);
  assert.equal(standOf(stretches(run('stand -20,30,5', 0, 40_000))[0], 5, 30)!.gpuN, 0);
});
