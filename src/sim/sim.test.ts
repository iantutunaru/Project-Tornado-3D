// The core loop's rules (TOR-T04 Done when 1): growth, the size gate, each goal type, win, fail, retry.
// Exact scenarios: small hand-placed worlds, no roll changes them. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { KINDS, kindIndex } from './kinds.ts';
import { LEVELS, type LevelRow } from './levels.ts';
import { layout, layoutErrors, place } from './place.ts';
import { inSight } from './sight.ts';
import { Sim } from './sim.ts';
import { MAX_UPGRADES, radiusOf, TICKS_PER_SECOND, TUNING } from './tuning.ts';

function row(over: Partial<LevelRow> = {}): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 99 }] },
    clock: 30, startStep: 1, seed: 1, half: 30, role: 'build', patches: [{ type: 'field', at: 'start' }], ...over,
  };
}

const at = (kind: string, x: number, z = 0) => ({ kind: kindIndex(kind), x, z });

/** Moves the saucer along +x until it has run `ticks` ticks. */
function fly(sim: Sim, ticks: number, dx = 1, dz = 0): void {
  sim.move(dx, dz);
  for (let i = 0; i < ticks; i++) sim.update();
}

test('a lift under the beam fills the meter, and a full meter steps the size up', () => {
  const objs = Array.from({ length: 12 }, (_, k) => at('crop', 2 + k * 0.5));
  const sim = new Sim(row(), { objects: objs, record: true });
  assert.equal(sim.step, 1);
  fly(sim, 90); // 9 m at 6 m/s, past the last crop at 7.5 m
  assert.equal(sim.alive.reduce((a, b) => a + b, 0), 0, 'all twelve crops lifted');
  assert.equal(sim.step, 2, 'twelve step 1 lifts fill the first meter (stepNeed[0] = 12, TOR-T10-Q7)');
  assert.ok(sim.events.some((e) => e.t === 'step' && e.step === 2));
  assert.ok(sim.beamRadius > TUNING.beamRadius[0], 'the beam is wider after the step');
});

test('the size gate: a thing bigger than the step is not lifted and wobbles; one step up lifts it', () => {
  const small = new Sim(row(), { objects: [at('crate', 3)], record: true });
  fly(small, 120);
  assert.equal(small.alive[0], 1, 'a size 2 crate stays at step 1');
  assert.ok(small.events.some((e) => e.t === 'wobble' && e.i === 0), 'and wobbles when the beam touches it');

  const big = new Sim(row({ startStep: 2 }), { objects: [at('crate', 3)], record: true });
  fly(big, 120);
  assert.equal(big.alive[0], 0, 'at step 2 the crate is lifted');
});

test('goal (a) collect N of one kind wins the moment the Nth is lifted', () => {
  const objs = [at('farmer', 2), at('farmer', 3), at('crop', 4), at('farmer', 5)];
  const sim = new Sim(row({ goal: { type: 'collect', needs: [{ kind: 'farmer', n: 3 }] } }), { objects: objs, record: true });
  fly(sim, 70); // the last farmer at 5 m rises 0.22 s since scale C (TOR-T20-Q9)
  assert.equal(sim.phase, 'won');
  assert.deepEqual(sim.goal.map((g) => g.got), [3]);
});

test('goal (b) several kinds wins only when every kind is met', () => {
  const r = row({ goal: { type: 'mix', needs: [{ kind: 'farmer', n: 1 }, { kind: 'bucket', n: 2 }] } });
  const sim = new Sim(r, { objects: [at('farmer', 2), at('bucket', 3)], record: true });
  fly(sim, 60);
  assert.equal(sim.phase, 'playing', 'one bucket short: not won');
  const sim2 = new Sim(r, { objects: [at('farmer', 2), at('bucket', 3), at('bucket', 4)], record: true });
  fly(sim2, 60);
  assert.equal(sim2.phase, 'won');
});

test('goal (c) the landmark: grow to step 5, then lift it', () => {
  const r = row({ goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }] }, startStep: 4, half: 50 });
  // Nine houses (9 x 64 = 576 = stepNeed[3]) take step 4 to step 5, then the barn.
  const objs = [...Array.from({ length: 9 }, (_, k) => at('house', 6 + k * 3.2)), at('barn', 42)];
  const sim = new Sim(r, { objects: objs, record: true });
  fly(sim, 2 * TICKS_PER_SECOND);
  assert.equal(sim.step, 5);
  fly(sim, 3 * TICKS_PER_SECOND);
  assert.equal(sim.phase, 'won');
});

test('win: leftover seconds are reported, and nothing moves after', () => {
  const sim = new Sim(row({ goal: { type: 'collect', needs: [{ kind: 'farmer', n: 1 }] }, clock: 10 }),
    { objects: [at('farmer', 2)], record: true });
  fly(sim, 30);
  const won = sim.events.find((e) => e.t === 'won');
  assert.ok(won && won.t === 'won' && won.secondsLeft > 9 && won.secondsLeft < 10);
  const x = sim.x;
  fly(sim, 30);
  assert.equal(sim.x, x);
});

test('fail: the clock runs out with the goal unmet', () => {
  const sim = new Sim(row({ clock: 2 }), { objects: [at('farmer', 25)], record: true });
  assert.equal(sim.phase, 'ready', 'the clock waits for the first move');
  for (let i = 0; i < 300; i++) sim.update();
  assert.equal(sim.clockTicks, 2 * TICKS_PER_SECOND, 'and does not run before it');
  fly(sim, 2 * TICKS_PER_SECOND);
  assert.equal(sim.phase, 'failed');
  assert.ok(sim.events.some((e) => e.t === 'failed'));
});

test('retry: the same row gives the same layout and the same run', () => {
  const r = LEVELS[3];
  const a = new Sim(r);
  const b = new Sim(r);
  assert.deepEqual(Array.from(a.ox), Array.from(b.ox));
  assert.deepEqual(Array.from(a.kind), Array.from(b.kind));
  fly(a, 600, 1, 0.3);
  fly(b, 600, 1, 0.3);
  assert.deepEqual([a.x, a.z, a.step, a.fill, a.clockTicks], [b.x, b.z, b.step, b.fill, b.clockTicks]);
});

test('upgrades: start fill, speed and extra time', () => {
  const plain = new Sim(row(), { objects: [] });
  const up = new Sim(row(), { objects: [], upgrades: MAX_UPGRADES });
  assert.equal(up.step, 2, 'five start-size levels are one whole step');
  assert.equal(up.clockTicks - plain.clockTicks, 10 * TICKS_PER_SECOND);
  fly(plain, 60);
  fly(up, 60);
  assert.equal(up.clockSeconds, plain.clockSeconds + 10, 'the clock at the start holds the extra time');
  assert.equal(up.secondsUsed, 60 / TICKS_PER_SECOND, 'the time used counts from the clock with the extra time (TOR-T10-Q19)');
  assert.equal(up.secondsUsed + up.secondsLeft, up.clockSeconds);
  assert.ok(up.x > plain.x * 1.2);
});

test('every level row places, its goal is reachable in counts, and it holds enough to grow (placement rule 7)', () => {
  for (const r of LEVELS) {
    const objs = place(r);
    for (const need of r.goal.needs) {
      assert.ok(objs.filter((o) => o.kind === kindIndex(need.kind)).length >= need.n, `level ${r.id} ${need.kind}`);
    }
    assert.deepEqual(layoutErrors(r, objs), [], `level ${r.id}`);
  }
  assert.ok(place(LEVELS[0]).every((o) => KINDS[o.kind].cls === 1), 'level 1 places only step 1 things');
});

test('the farmstead keeps its silo on every layout seed: the jitter never sets it against the barn', () => {
  const ten = LEVELS.find((r) => r.id === 10)!;
  const silo = kindIndex('silo');
  const lost = [];
  for (let seed = 1000; seed < 1030; seed++) {
    if (!layout({ ...ten, seed }).objects.some((o) => o.kind === silo)) lost.push(seed);
  }
  assert.deepEqual(lost, []);
});

test('the goal in sight from the start (TOR-T06-Q4, Q6): levels 1 to 3 and each new kind; landmarks in sight', () => {
  const view = TUNING.viewRadius[0];
  const seen = new Set<string>();
  for (const r of LEVELS) {
    const objs = place(r);
    const goalKinds = r.goal.needs.map((n) => n.kind);
    const brings = r.id <= 3 || goalKinds.some((k) => !seen.has(k));
    for (const kind of goalKinds) {
      const k = kindIndex(kind);
      const mine = objs.filter((o) => o.kind === k);
      if (r.goal.type === 'landmark') {
        assert.ok(mine.some((o) => inSight(o.x, o.z, view)), `level ${r.id}: the ${kind} out of sight from the start`);
        // Its whole footprint across the screen, not cut by the screen's side (TOR-T10-Q15).
        const R = radiusOf(TUNING, k);
        assert.ok(mine.some((o) => inSight(o.x - R, o.z, view) && inSight(o.x + R, o.z, view)),
          `level ${r.id}: the ${kind} cut by the screen's side at the start`);
      } else if (brings && KINDS[k].cls <= r.startStep) {
        // Liftable at the start: inside the 9 m circle every screen shows (placement rule 3).
        assert.ok(mine.some((o) => Math.hypot(o.x, o.z) <= view), `level ${r.id}: no ${kind} in the first screen`);
      } else if (brings) {
        // Too big at first: up the screen in the first screen (rules 3 and 4).
        assert.ok(mine.some((o) => inSight(o.x, o.z, view)), `level ${r.id}: no ${kind} in sight from the start`);
      }
    }
    for (const o of objs) seen.add(KINDS[o.kind].id);
  }
});

test('nothing class 4 or bigger stands between the start and the landmark, hiding its front wall (TOR-T10-Q13)', () => {
  // The grey box draws a box 1.6 footprint radii wide (src/view/look.ts), so a thing hides the landmark's wall when
  // their drawn half widths overlap across the screen and it stands nearer the start.
  const half = (o: { kind: number }) => 0.8 * radiusOf(TUNING, o.kind);
  for (const r of LEVELS.filter((l) => l.goal.type === 'landmark')) {
    const objs = place(r);
    const lms = r.goal.needs.map((n) => objs.find((o) => o.kind === kindIndex(n.kind))!);
    const blocks = lms.flatMap((lm) => objs.filter((o) => !lms.includes(o) && KINDS[o.kind].cls >= 4 && o.z > lm.z && o.z < 0
      && Math.abs(o.x - lm.x) < half(o) + half(lm)));
    assert.deepEqual(blocks.map((o) => `${KINDS[o.kind].id} at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`), [], `level ${r.id}`);
  }
});

test('the same row gives the same layout, patches and lanes', () => {
  for (const r of LEVELS) assert.deepEqual(layout(r), layout(r), `level ${r.id}`);
});

test("the view radius eases to a new step's at the camera's rate, on sim ticks (TOR-T10-Q21)", () => {
  const crops = Array.from({ length: 12 }, () => at('crop', 0));
  const sim = new Sim(row(), { objects: crops });
  const [v1, v2] = TUNING.viewRadius;
  assert.equal(sim.view, v1, "a level starts at its step's radius");
  sim.move(1, 0); // starts the clock
  sim.move(0, 0);
  for (let k = 0; k < 30 && sim.step < 2; k++) sim.update(); // the crops rise over a few ticks (the pull, TOR-T19)
  assert.equal(sim.step, 2);
  assert.equal(sim.view, v1, 'the step-up tick itself still shows the old radius');
  const after = (ticks: number) => { for (let k = 0; k < ticks; k++) sim.update(); return (sim.view - v1) / (v2 - v1); };
  assert.ok(after(1) < 0.05, 'one tick later it has barely moved');
  const at04 = after(23); // 0.4 s after the step-up tick
  assert.ok(at04 > 0.6 && at04 < 0.66, `63% of the gap in 0.4 s, got ${at04.toFixed(3)}`);
  assert.ok(after(36) > 0.9, '92% within 1 s');
  assert.ok(sim.pview < sim.view, 'the camera draws between the last two ticks');
  after(5 * TICKS_PER_SECOND);
  assert.equal(sim.view, v2, "and then takes the step's radius exactly");
});

test('"+15 s, keep going": a failed level goes on from where it stood, its clock waiting for the next move (TOR-T25-Q8)', () => {
  const sim = new Sim(row({ clock: 1, goal: { type: 'collect', needs: [{ kind: 'farmer', n: 1 }] } }), { objects: [at('farmer', 12)], record: true });
  assert.equal(sim.keepGoing(15), false, 'a level that has not failed keeps its clock');
  assert.equal(sim.secondsLeft, 1);
  fly(sim, TICKS_PER_SECOND);
  assert.equal(sim.phase, 'failed');
  const x = sim.x;
  assert.equal(sim.keepGoing(15), true);
  for (let i = 0; i < 60; i++) sim.update();
  assert.deepEqual([sim.phase, sim.secondsLeft, sim.x], ['ready', 15, x], 'it waits: no second runs, the old direction is gone');
  fly(sim, 2 * TICKS_PER_SECOND);
  assert.equal(sim.phase, 'won');
  assert.ok(sim.secondsUsed > 1 && sim.secondsUsed < 3, `the second before and the part of the 15 used: ${sim.secondsUsed}`);
});
