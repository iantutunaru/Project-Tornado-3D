// The pull's rules (TOR-Q25, TOR-T19-Q1 to Q6, Q10): the game's pull takes a held thing over its rise time, sliding
// it to the beam's centre; a thing left early falls back where it lands, however far up it was; small things are still
// taken in passing; too-big things never move. `OLD`, the rule before TOR-T19 (a thing taken the tick its centre is
// inside the beam), is the contrast each rule must fail on. Exact scenarios on hand-placed worlds. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from './kinds.ts';
import type { LevelRow } from './levels.ts';
import { Sim } from './sim.ts';
import { TICKS_PER_SECOND, TUNING, type Pull } from './tuning.ts';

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

const PICK = TUNING.pull;
const OLD: Pull = { rise: 0, share: 5 / 8, edge: 0, slide: 0, fall: 3 };
/** The game's pull and two slower ones, so each rule holds for more than one rise time. */
const PULLS: [string, Pull][] = [['game', PICK], ['1 s', { ...PICK, rise: 1 }], ['1.5 s', { ...PICK, rise: 1.5 }]];

test('the rise time grows with the size against the beam, squared, up to the longest at the barn', () => {
  for (const [name, pull] of PULLS) {
    const s = sim(pull, [at('barn', 0)], 5);
    assert.ok(Math.abs(s.riseTime(0) - pull.rise) < 1e-12, `${name}: the barn at step 5 takes the longest rise`);
    const c = sim(pull, [at('scarecrow', 0)], 2);
    const q = TUNING.kindRadius.scarecrow / TUNING.beamRadius[1] / pull.share;
    assert.ok(Math.abs(c.riseTime(0) - pull.rise * q * q) < 1e-12, `${name}: a scarecrow at step 2`);
  }
  assert.equal(sim(OLD, [at('barn', 0)], 5).riseTime(0), 0, 'the old rule takes at once');
});

test('held over it, a thing of the saucer\'s size rises over its rise time, slides to the centre, then is taken', () => {
  for (const [name, pull] of PULLS) {
    // A scarecrow at step 2, 1.5 m off the centre, inside the beam (1.8 m).
    const s = sim(pull, [at('scarecrow', 1.5)], 2);
    const ticks = Math.ceil(s.riseTime(0) * TICKS_PER_SECOND);
    assert.ok(ticks > 2, `${name}: the scarecrow needs time`);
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
  for (const [name, pull] of PULLS) {
    // A scarecrow at step 2 inside the beam, the saucer flying off from the first tick.
    const s = sim(pull, [at('scarecrow', 1.5)], 2);
    s.move(-1, 0);
    let x = NaN;
    let peak = 0;
    for (let k = 0; k < 60; k++) {
      s.update();
      peak = Math.max(peak, s.rise[0]);
      if (Math.hypot(s.ox[0] - s.x, s.oz[0] - s.z) <= s.pullReach(0)) x = s.ox[0];
    }
    assert.ok(peak > 0 && peak < 1, `${name}: it rose a little (${peak})`);
    assert.ok(x < 1.5, `${name}: it slid`);
    assert.equal(s.alive[0], 1, `${name}: not taken`);
    assert.equal(s.rise[0], 0, `${name}: back on the ground`);
    assert.equal(s.ox[0], x, `${name}: where the slide left it`);
    assert.ok(s.events.some((e) => e.t === 'drop' && e.i === 0), `${name}: a drop event`);
    assert.equal(s.rising.length, 0);
  }
  const old = sim(OLD, [at('scarecrow', 1.5)], 2);
  old.move(-1, 0);
  old.update();
  assert.equal(old.alive[0], 0, 'the old rule: taken in the first tick inside the beam');
});

test('there is no point of no return (TOR-T19-Q10): a thing left past half its rise still drops', () => {
  // The saucer needs about 16 ticks to leave a scarecrow it has slid in at step 2, longer than all of the game's rise for
  // it (0.25 s, 15 ticks at 60 a second): the 1.5 s pull (0.76 s, 45 ticks) leaves room to fly off at 60% with the
  // rise unfinished (its peak about 0.95, by the read of the diff's working).
  const s = sim({ ...PICK, rise: 1.5 }, [at('scarecrow', 1.5)], 2);
  hold(s, Math.floor(s.riseTime(0) * TICKS_PER_SECOND * 0.6));
  assert.ok(s.rise[0] > 0.5, `past half (${s.rise[0]})`);
  let peak = 0;
  s.move(-1, 0);
  for (let k = 0; k < 90; k++) { s.update(); peak = Math.max(peak, s.rise[0]); }
  assert.ok(peak < 1, `it never finished (${peak})`);
  assert.equal(s.alive[0], 1, 'not taken');
  assert.equal(s.rise[0], 0, 'back on the ground');
});

/** Whether thing i is inside its pull's reach after the tick: the slide only draws a thing nearer, so this is the
 * tick's own test. */
const inReach = (s: Sim, i: number) => Math.hypot(s.ox[i] - s.x, s.oz[i] - s.z) <= s.pullReach(i);

test('outside the beam a thing sinks 3 times faster than it rose (TOR-T19-Q4)', () => {
  for (const [name, pull] of PULLS) {
    // A scarecrow at step 2 inside the beam, the saucer flying off from the first tick: each tick in reach adds one
    // tick's share of its rise; the first tick out takes away three.
    const s = sim(pull, [at('scarecrow', 1.5)], 2);
    const step = 1 / (s.riseTime(0) * TICKS_PER_SECOND);
    s.move(-1, 0);
    let was = 0;
    let sank = NaN;
    for (let k = 0; k < 60 && Number.isNaN(sank); k++) {
      s.update();
      if (!inReach(s, 0) && s.rise[0] > 0) sank = was - s.rise[0];
      else if (inReach(s, 0)) assert.ok(Math.abs(s.rise[0] - was - step) < 1e-9, `${name}: rose one share a tick`);
      was = s.rise[0];
    }
    assert.ok(Math.abs(sank / step - 3) < 1e-9, `${name}: sank ${(sank / step).toFixed(3)} shares in a tick`);
  }
});

test('a beam that comes back mid-fall picks the rise up from there (TOR-T19-Q4)', () => {
  // The 1.5 s pull, for room: held 20 ticks at step 2, then flown off until the scarecrow is out of reach and two ticks
  // more, then back until it is in reach again.
  const s = sim({ ...PICK, rise: 1.5 }, [at('scarecrow', 1.5)], 2);
  const step = 1 / (s.riseTime(0) * TICKS_PER_SECOND);
  hold(s, 20);
  s.move(-1, 0);
  for (let k = 0; k < 60 && inReach(s, 0); k++) s.update();
  assert.ok(!inReach(s, 0) && s.alive[0] === 1, 'left it rising');
  s.update();
  s.update();
  s.move(1, 0);
  let was = s.rise[0];
  for (let k = 0; k < 10 && !inReach(s, 0); k++) { was = s.rise[0]; s.update(); }
  assert.ok(inReach(s, 0), 'back over it');
  assert.ok(was > 0.2, `it was still up when the beam came back (${was.toFixed(3)})`);
  assert.ok(Math.abs(s.rise[0] - was - step) < 1e-9, `the rise went on from ${was.toFixed(3)} to ${s.rise[0].toFixed(3)}`);
});

test('small things are still taken in passing at every rise time; a much slower pull would miss them', () => {
  // At step 2, a row of crops (one class smaller) across the saucer's path, the far ones near the beam's edge.
  const crops = [at('crop', 3, 0), at('crop', 5, 1.2), at('crop', 7, -1.5), at('crop', 9, 1.8)];
  for (const [name, pull] of PULLS) {
    const s = sim(pull, crops, 2);
    fly(s, 120);
    assert.equal(s.alive.reduce((a, b) => a + b, 0), 0, `${name}: all four crops taken in passing`);
  }
  const slow = sim({ ...PICK, rise: 6 }, crops, 2);
  fly(slow, 120);
  assert.ok(slow.alive.reduce((a, b) => a + b, 0) > 0, 'a 6 s pull drops some of them');
});

test('the pull starts at the generous edge (TOR-T19-Q3); the old rule needs the centre inside the beam', () => {
  // A crop at step 2 standing 1.85 m off the saucer's line: past the beam (1.8 m), inside 1.8 + 0.25 * 0.35.
  for (const [name, pull] of PULLS) {
    const s = sim(pull, [at('crop', 4, 1.85)], 2);
    fly(s, 90);
    assert.equal(s.alive[0], 0, `${name}: taken`);
  }
  const old = sim(OLD, [at('crop', 4, 1.85)], 2);
  fly(old, 90);
  assert.equal(old.alive[0], 1, 'the old rule leaves it');
});

test('a too-big thing never slides or rises, and still wobbles (TOR-T19-Q6)', () => {
  for (const [, pull] of PULLS) {
    const s = sim(pull, [at('tractor', 1)], 2);
    hold(s, 120);
    assert.equal(s.ox[0], 1);
    assert.equal(s.rise[0], 0);
    assert.equal(s.alive[0], 1);
    assert.ok(s.events.some((e) => e.t === 'wobble'));
  }
});

test('things in the beam pass through each other (TOR-T19-Q5): two crates on one spot are both taken', () => {
  for (const [name, pull] of PULLS) {
    const s = sim(pull, [at('crate', 1), at('crate', 1)], 2);
    hold(s, Math.ceil(s.riseTime(0) * TICKS_PER_SECOND));
    assert.equal(s.alive[0] + s.alive[1], 0, name);
  }
});

test('the previous place and rise trail by one tick, for the view to draw between', () => {
  const s = sim({ ...PICK, rise: 1 }, [at('crate', 1.5)], 2);
  hold(s, 5);
  const [x, r] = [s.ox[0], s.rise[0]];
  s.update();
  assert.equal(s.pox[0], x);
  assert.equal(s.prise[0], r);
  assert.ok(s.ox[0] < x && s.rise[0] > r);
});
