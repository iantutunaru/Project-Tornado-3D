// The pull's rules (TOR-Q25, TOR-T19-Q1 to Q5): each variant takes a held thing over its rise time, sliding it to the
// beam's centre; a thing left early falls back where it lands; small things are still taken in passing; too-big things
// never move; `off` is the old rule. Exact scenarios on hand-placed worlds. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { Sim } from './sim.ts';
import { PULLS, TICKS_PER_SECOND, TUNING, type Pull, type PullName } from './tuning.ts';

function row(over: Partial<LevelRow> = {}): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 99 }] },
    clock: 30, startStep: 1, seed: 1, half: 30, role: 'build', patches: [{ type: 'field', at: 'start' }], ...over,
  };
}

const at = (kind: string, x: number, z = 0) => ({ kind: kindIndex(kind), x, z });

function sim(pull: Pull, objs: { kind: number; x: number; z: number }[], startStep = 1): Sim {
  return new Sim(row({ startStep }), { objects: objs, record: true, tuning: { ...TUNING, pull } });
}

/** Starts the clock with the saucer standing still. */
function hold(s: Sim, ticks: number): void {
  s.move(1, 0);
  s.move(0, 0);
  for (let k = 0; k < ticks; k++) s.update();
}

function fly(s: Sim, ticks: number, dx = 1, dz = 0): void {
  s.move(dx, dz);
  for (let k = 0; k < ticks; k++) s.update();
}

const VARIANTS: PullName[] = ['r05', 'r10', 'r15', 'r10c'];

test('the rise time grows with the size against the beam, squared, up to the variant\'s longest at the barn', () => {
  for (const name of VARIANTS) {
    const s = sim(PULLS[name], [at('barn', 0)], 5);
    assert.ok(Math.abs(s.riseTime(0) - PULLS[name].rise) < 1e-12, `${name}: the barn at step 5 takes the longest rise`);
    const c = sim(PULLS[name], [at('crate', 0)], 2);
    const q = TUNING.objRadius[1] / TUNING.beamRadius[1] / (TUNING.objRadius[4] / TUNING.beamRadius[4]);
    assert.ok(Math.abs(c.riseTime(0) - PULLS[name].rise * q * q) < 1e-12, `${name}: a crate at step 2`);
  }
  assert.equal(sim(PULLS.off, [at('barn', 0)], 5).riseTime(0), 0, 'the old rule takes at once');
});

test('held over it, a thing of the saucer\'s size rises over its rise time, slides to the centre, then is taken', () => {
  for (const name of VARIANTS) {
    // A crate at step 2, 1.5 m off the centre, inside the beam (1.8 m).
    const s = sim(PULLS[name], [at('crate', 1.5)], 2);
    const ticks = Math.ceil(s.riseTime(0) * TICKS_PER_SECOND);
    assert.ok(ticks > 2, `${name}: the crate needs time`);
    hold(s, ticks - 1);
    assert.equal(s.alive[0], 1, `${name}: not taken one tick early`);
    assert.ok(s.rise[0] > 0.9 && s.rise[0] < 1, `${name}: nearly up (${s.rise[0]})`);
    assert.ok(Math.abs(s.ox[0]) < 1.5, `${name}: slid toward the centre`);
    s.update();
    assert.equal(s.alive[0], 0, `${name}: taken at its rise time`);
    assert.ok(s.events.some((e) => e.t === 'lift' && e.i === 0));
  }
});

test('a thing left early sinks back and stays where the slide left it (TOR-T19-Q4); the old rule took it at once', () => {
  for (const name of VARIANTS) {
    // A crate at step 2 inside the beam, the saucer flying off from the first tick.
    const s = sim(PULLS[name], [at('crate', 1.5)], 2);
    s.move(-1, 0);
    let x = NaN;
    let peak = 0;
    for (let k = 0; k < 60; k++) {
      s.update();
      peak = Math.max(peak, s.rise[0]);
      if (Math.hypot(s.ox[0] - s.x, s.oz[0] - s.z) <= s.pullReach(0)) x = s.ox[0];
    }
    assert.ok(peak > 0 && peak < PULLS[name].commit, `${name}: it rose a little (${peak})`);
    assert.ok(x < 1.5, `${name}: it slid`);
    assert.equal(s.alive[0], 1, `${name}: not taken`);
    assert.equal(s.rise[0], 0, `${name}: back on the ground`);
    assert.equal(s.ox[0], x, `${name}: where the slide left it`);
    assert.ok(s.events.some((e) => e.t === 'drop' && e.i === 0), `${name}: a drop event`);
    assert.equal(s.rising.length, 0);
  }
  const old = sim(PULLS.off, [at('crate', 1.5)], 2);
  old.move(-1, 0);
  old.update();
  assert.equal(old.alive[0], 0, 'the old rule: taken in the first tick inside the beam');
});

test('past the commit share a thing finishes outside the beam (TOR-T19-Q2); the others drop it', () => {
  const left = (pull: Pull) => {
    const s = sim(pull, [at('crate', 1.5)], 2);
    hold(s, Math.floor(s.riseTime(0) * TICKS_PER_SECOND * 0.3));
    fly(s, 60, -1, 0);
    return s;
  };
  assert.equal(left(PULLS.r10c).alive[0], 0, 'r10c: taken though the saucer flew off');
  assert.equal(left(PULLS.r10).alive[0], 1, 'r10: dropped at the same point');
});

test('small things are still taken in passing in every variant; a much slower pull would miss them', () => {
  // At step 2, a row of crops (one class smaller) across the saucer's path, the far ones near the beam's edge.
  const crops = [at('crop', 3, 0), at('crop', 5, 1.2), at('crop', 7, -1.5), at('crop', 9, 1.8)];
  for (const name of VARIANTS) {
    const s = sim(PULLS[name], crops, 2);
    fly(s, 120);
    assert.equal(s.alive.reduce((a, b) => a + b, 0), 0, `${name}: all four crops taken in passing`);
  }
  const slow = sim({ ...PULLS.r10, rise: 6 }, crops, 2);
  fly(slow, 120);
  assert.ok(slow.alive.reduce((a, b) => a + b, 0) > 0, 'a 6 s pull drops some of them');
});

test('the pull starts at the generous edge (TOR-T19-Q3); the old rule needs the centre inside the beam', () => {
  // A crop at step 2 standing 1.85 m off the saucer's line: past the beam (1.8 m), inside 1.8 + 0.25 * 0.35.
  for (const name of VARIANTS) {
    const s = sim(PULLS[name], [at('crop', 4, 1.85)], 2);
    fly(s, 90);
    assert.equal(s.alive[0], 0, `${name}: taken`);
  }
  const old = sim(PULLS.off, [at('crop', 4, 1.85)], 2);
  fly(old, 90);
  assert.equal(old.alive[0], 1, 'the old rule leaves it');
});

test('a too-big thing never slides or rises, and still wobbles (TOR-T19-Q6)', () => {
  for (const name of VARIANTS) {
    const s = sim(PULLS[name], [at('tractor', 1)], 2);
    hold(s, 120);
    assert.equal(s.ox[0], 1);
    assert.equal(s.rise[0], 0);
    assert.equal(s.alive[0], 1);
    assert.ok(s.events.some((e) => e.t === 'wobble'));
  }
});

test('things in the beam pass through each other (TOR-T19-Q5): two crates on one spot are both taken', () => {
  for (const name of VARIANTS) {
    const s = sim(PULLS[name], [at('crate', 1), at('crate', 1)], 2);
    hold(s, Math.ceil(s.riseTime(0) * TICKS_PER_SECOND));
    assert.equal(s.alive[0] + s.alive[1], 0, name);
  }
});

test('the previous place and rise trail by one tick, for the view to draw between', () => {
  const s = sim(PULLS.r10, [at('crate', 1.5)], 2);
  hold(s, 5);
  const [x, r] = [s.ox[0], s.rise[0]];
  s.update();
  assert.equal(s.pox[0], x);
  assert.equal(s.prise[0], r);
  assert.ok(s.ox[0] < x && s.rise[0] > r);
});
