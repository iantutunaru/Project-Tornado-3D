// The test bot's decisions (TOR-T04-Q8; bot-ai skill): exact scenarios on hand-placed worlds, a bot with no
// steering noise, so no roll changes them. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from '../sim/kinds.ts';
import type { LevelRow } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { TUNING } from '../sim/tuning.ts';
import { Bot, type Skill } from './bot.ts';

const row: LevelRow = {
  id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'crop', n: 99 }] },
  clock: 30, startStep: 1, seed: 1, half: 30, role: 'build', patches: [{ type: 'field', at: 'start' }],
};
const crop = (x: number) => ({ kind: kindIndex('crop'), x, z: 0 });

// One crop 2.5 m to the right; five in a line to the left, 1.2 m apart (more than the step 1 beam's 1 m, so each
// crop's patch holds only itself), the nearest 3 m away. All inside the step 1 view (9 m).
const world = () => [crop(2.5), ...[3, 4.2, 5.4, 6.6, 7.8].map((d) => crop(-d))];

function firstMove(skill: Skill): number {
  const sim = new Sim(row, { objects: world() });
  const bot = new Bot(sim, skill, 1);
  for (let i = 0; i < 10; i++) { bot.think(); sim.update(); }
  return sim.x;
}

const base: Skill = { name: 'test', thinkTicks: 1, noise: 0, plan: 1, horizon: 0, frontier: 0, stepBonus: 0, searchGain: false };

test('plan 1 heads for the best single patch: the near lone crop', () => {
  assert.ok(firstMove(base) > 0, 'moved right, toward the lone crop');
});

test('plan 2 weighs what the beam sweeps on the way: the line of five beats the nearer lone crop', () => {
  assert.ok(firstMove({ ...base, plan: 2, horizon: 3 }) < 0, 'moved left, along the line');
});

test('plan 2 at one crop short of the step takes the near crop that completes it over the longer line', () => {
  // The goal is a barn, not liftable at step 1, so only meter points count (a crop goal would outweigh the step).
  const barnRow: LevelRow = { ...row, goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }] } };
  const sim = new Sim(barnRow, { objects: world() });
  sim.fill = sim.tuning.stepNeed[0] - 1;
  const bot = new Bot(sim, { ...base, plan: 2, horizon: 3, stepBonus: 1 }, 1);
  for (let i = 0; i < 10; i++) { bot.think(); sim.update(); }
  assert.ok(sim.x > 0, 'moved right, toward the crop that steps it up');
});

test('plan 2 with nothing in view holds one exploring heading instead of flipping', () => {
  // A wide world with one crop in a far corner and a goal not liftable at step 1, so no flight sweeps anything at
  // first and only the unseen patches at a flight's end score; they change by whole patches as the saucer moves.
  const wide: LevelRow = { ...row, half: 58, goal: { type: 'landmark', needs: [{ kind: 'barn', n: 1 }] } };
  const sim = new Sim(wide, { objects: [{ kind: kindIndex('crop'), x: 55, z: 55 }] });
  const bot = new Bot(sim, { ...base, thinkTicks: 8, plan: 2, horizon: 4, frontier: 0.035 }, 1);
  for (let i = 0; i < 3 * 60; i++) { bot.think(); sim.update(); }
  // 3 s at 6 m/s is 18 m along one heading (TOR-T09-Q10; 15 m at chat 3's 5 m/s); re-choosing every think kept the
  // bot within about 1 m (chat 3).
  const d = Math.hypot(sim.x, sim.z);
  assert.ok(d > 12, `got ${d.toFixed(1)} m from the start`);
});

test('looking for the goal by gain heads for wide unseen ground, not the nearest hole by the edge', () => {
  // The goal's farmer is nowhere in view, so the bot looks for it; it starts 15 m from the left edge of an 80 m world.
  const lost: LevelRow = { ...row, half: 40, goal: { type: 'collect', needs: [{ kind: 'farmer', n: 1 }] } };
  const sim = new Sim(lost, { objects: [{ kind: kindIndex('crop'), x: 38, z: 38 }] });
  sim.x = -25;
  const bot = new Bot(sim, { ...base, thinkTicks: 8, plan: 2, horizon: 3, frontier: 0.035, searchGain: true }, 1);
  for (let i = 0; i < 2 * 60; i++) { bot.think(); sim.update(); }
  // The nearest unseen patch lies toward the edge (x about -30 after 2 s at chat 3's 5 m/s); the gain search goes right.
  assert.ok(sim.x > -23, `x ${sim.x.toFixed(1)}`);
});

test('the seat is the screen: a crop 20 m up the screen is seen at step 1, one 20 m to the side is not', () => {
  const sim = new Sim(row, { objects: [{ kind: kindIndex('crop'), x: 0, z: -20 }, { kind: kindIndex('crop'), x: 20, z: 0 }] });
  const bot = new Bot(sim, { ...base, thinkTicks: 1 }, 1);
  bot.think();
  assert.deepEqual([...bot.seen], [1, 0]);
});

test('after a step up the seat widens with the camera, not at once (TOR-T10-Q21)', () => {
  // Twelve crops under the beam step the size up once they have risen (9 to 13 m; the pull, a few ticks); a crop 11 m to the side, where the
  // screen's edge at the saucer is the view radius, comes into the seat only once the radius has eased past 11 m. The
  // saucer is held still so only the seat changes.
  const crops = Array.from({ length: 12 }, () => crop(0));
  const sim = new Sim(row, { objects: [...crops, crop(11)] });
  const bot = new Bot(sim, base, 1);
  sim.move(1, 0); // starts the clock
  sim.move(0, 0);
  for (let k = 0; k < 30 && sim.step < 2; k++) sim.update();
  assert.equal(sim.step, 2, 'stepped up within half a second');
  const look = () => { bot.think(); sim.move(0, 0); };
  look();
  assert.equal(bot.seen[12], 0, 'just after the step up the crop is still off the screen');
  for (let k = 0; k < 10; k++) { sim.update(); look(); }
  assert.equal(bot.seen[12], 0, '10 ticks in the seat is about 10.4 m wide to the side, short of 11 m');
  for (let k = 0; k < 50; k++) { sim.update(); look(); }
  assert.equal(bot.seen[12], 1, 'within 1 s the seat has eased past 11 m');
});

test('lost, it steers along the edge arrow once it shows', () => {
  // The goal's farmer is out of view to the left and down; nothing else stands. The search for unseen ground first
  // heads right (about 7 m in 1.6 s); the arrow shows at 1.5 s and turns it toward the farmer.
  const lost: LevelRow = { ...row, half: 60, goal: { type: 'collect', needs: [{ kind: 'farmer', n: 1 }] } };
  const sim = new Sim(lost, { objects: [{ kind: kindIndex('farmer'), x: -40, z: 20 }] });
  const bot = new Bot(sim, { ...base, thinkTicks: 8 }, 1);
  for (let i = 0; i < 6 * 60; i++) { bot.think(); sim.update(); }
  assert.ok(sim.x < -8 && sim.z > 3, `at (${sim.x.toFixed(1)}, ${sim.z.toFixed(1)})`);
});

test('plan 2 flies a chosen flight for its hold, though a better one turns up', () => {
  // A line of five to the left, chosen at the first think; then a denser line of eight to the right turns up (alive
  // and seen after the first think). Choosing every think, the bot turns right; with a 1 s hold it flies on.
  const right = Array.from({ length: 8 }, (_, k) => crop(1.5 + k * 0.7));
  const run = (commit: number) => {
    const sim = new Sim(row, { objects: [...[3, 4.2, 5.4, 6.6, 7.8].map((d) => crop(-d)), ...right] });
    for (let i = 5; i < 13; i++) sim.alive[i] = 0;
    const bot = new Bot(sim, { ...base, thinkTicks: 4, plan: 2, horizon: 3, commit }, 1);
    while (sim.phase === 'ready') { bot.think(); sim.update(); } // the first think falls inside the first delay
    for (let i = 5; i < 13; i++) { sim.alive[i] = 1; bot.seen[i] = 1; }
    for (let k = 0; k < 20; k++) { bot.think(); sim.update(); }
    return sim.x;
  };
  assert.ok(run(0) > -0.5, `without a hold it turned toward the right line (x ${run(0).toFixed(2)})`);
  assert.ok(run(1) < -1.5, `with a 1 s hold it flew on along the left line (x ${run(1).toFixed(2)})`);
});

test('under the pull the bot holds still over a thing that needs a hold, and takes it (TOR-T19-Q9)', () => {
  // One scarecrow at step 2, 6 m off, the goal; a 1.5 s longest rise (three times the game's) gives it 0.77 s, longer
  // than a pass (0.46 s), so the hold is plain to see.
  const scarecrowRow: LevelRow = { ...row, startStep: 2, goal: { type: 'collect', needs: [{ kind: 'scarecrow', n: 1 }] } };
  for (const plan of [0, 1, 2] as const) {
    const sim = new Sim(scarecrowRow, { objects: [{ kind: kindIndex('scarecrow'), x: 6, z: 0 }], tuning: { ...TUNING, pull: { ...TUNING.pull, rise: 1.5 } } });
    assert.ok(sim.riseTime(0) * sim.speedNow > 2 * sim.pullReach(0), 'a pass is too short');
    const bot = new Bot(sim, { ...base, plan, horizon: 2, thinkTicks: 20 }, 1);
    let held = 0;
    for (let i = 0; i < 300 && sim.phase !== 'won'; i++) {
      bot.think();
      sim.update();
      if (sim.x === sim.px && sim.z === sim.pz && sim.phase === 'playing') held++;
    }
    assert.equal(sim.phase, 'won', `plan ${plan}: took the scarecrow within 5 s`);
    assert.ok(held >= 20, `plan ${plan}: stood still over it (${held} ticks)`);
  }
});

/** Step 2 at the game's pull, the goal a crop 12 m up the screen, a scarecrow beside the flight `off` metres to the side
 * and 5 m up; a bot with no noise. Ticks it stood still while the scarecrow rose, and whether the scarecrow was taken first. */
function pass(off: number): { still: number; scarecrowFirst: boolean } {
  const passRow: LevelRow = { ...row, startStep: 2, goal: { type: 'collect', needs: [{ kind: 'crop', n: 1 }] } };
  const sim = new Sim(passRow, { objects: [{ kind: kindIndex('crop'), x: 0, z: -12 }, { kind: kindIndex('scarecrow'), x: off, z: -5 }] });
  const bot = new Bot(sim, { ...base, plan: 0 }, 1);
  let still = 0;
  for (let i = 0; i < 300 && sim.phase !== 'won'; i++) {
    bot.think();
    sim.update();
    if (sim.x === sim.px && sim.z === sim.pz && sim.alive[1] && sim.rise[1] > 0) still++;
  }
  return { still, scarecrowFirst: sim.phase === 'won' && sim.alive[1] === 0 };
}

test("at the game's pull the bot flies through a thing a straight pass takes, without stopping (TOR-T19-Q9)", () => {
  // The scarecrow on the flight: its rise (0.25 s) is shorter than a pass through its reach (0.46 s at 8.67 m/s).
  const r = pass(0);
  assert.ok(r.scarecrowFirst, 'took the scarecrow on the way to the crop');
  assert.equal(r.still, 0, `never stood still (${r.still} ticks)`);
});

test("at the game's pull the bot holds for a thing its pass would drop, and takes it (TOR-T19-Q9)", () => {
  // The scarecrow 1.85 m beside the flight: its reach (2 m) gives 1.5 m of line, under the 2.2 m its rise needs.
  const r = pass(1.85);
  assert.ok(r.scarecrowFirst, 'took the scarecrow before the crop');
  assert.ok(r.still >= 3, `stood still while it rose (${r.still} ticks)`);
});

test('the hold judges the heading just chosen: turning back for its next target, it holds for a scarecrow the turn would drop (TOR-T19-Q9)', () => {
  // Step 2, the game's pull, a bot thinking every 10 ticks: a crop 5 m up the screen, a scarecrow 0.8 m beside the flight
  // just past it, the next crop 6 m behind the start. The crop is taken, the scarecrow is rising, and the bot turns back;
  // judged by the heading it came in on, it would fly off and the scarecrow would drop.
  const turnRow: LevelRow = { ...row, startStep: 2, goal: { type: 'collect', needs: [{ kind: 'crop', n: 2 }] } };
  const sim = new Sim(turnRow, {
    objects: [{ kind: kindIndex('crop'), x: 0, z: -5 }, { kind: kindIndex('scarecrow'), x: 0.8, z: -5.5 }, { kind: kindIndex('crop'), x: 0, z: 6 }],
  });
  const bot = new Bot(sim, { ...base, plan: 0, thinkTicks: 10 }, 1);
  let still = 0;
  for (let i = 0; i < 400 && sim.phase !== 'won'; i++) {
    bot.think();
    sim.update();
    if (sim.x === sim.px && sim.z === sim.pz && sim.alive[1] && sim.rise[1] > 0) still++;
  }
  assert.equal(sim.phase, 'won');
  assert.equal(sim.alive[1], 0, 'took the scarecrow');
  assert.ok(still >= 3, `stood still while it rose (${still} ticks)`);
});

test('between thinks the bot stops on the thing it aims at when its heading would fly past before it rises (TOR-T30-Q1)', () => {
  // Step 2, one scarecrow 3 m off, the goal; a 1.5 s longest rise gives it 0.77 s, longer than a pass through its middle
  // (0.46 s); a bot that thinks once a second and flies straight (no noise) would be 5.6 m past it at its next think.
  const scarecrowRow: LevelRow = { ...row, startStep: 2, goal: { type: 'collect', needs: [{ kind: 'scarecrow', n: 1 }] } };
  const sim = new Sim(scarecrowRow, { objects: [{ kind: kindIndex('scarecrow'), x: 3, z: 0 }], tuning: { ...TUNING, pull: { ...TUNING.pull, rise: 1.5 } } });
  assert.ok(sim.riseTime(0) * sim.speedNow > 2 * sim.pullReach(0), 'a pass is too short');
  const bot = new Bot(sim, { ...base, plan: 0, thinkTicks: 60 }, 1);
  let farthest = 0;
  for (let i = 0; i < 300 && sim.phase !== 'won'; i++) {
    bot.think();
    sim.update();
    if (sim.alive[0]) farthest = Math.max(farthest, sim.x - 3);
  }
  assert.equal(sim.phase, 'won', 'took the scarecrow within 5 s');
  assert.ok(farthest < sim.pullReach(0), `stayed in its reach (${farthest.toFixed(2)} m past it)`);
});

test('after "+15 s, keep going" the bot slides again within one reaction delay, as at a level\'s start (TOR-T30 chat 2)', () => {
  // A 2 s clock it cannot beat (99 crops); the level fails, goes on with 15 s and waits for the next slide.
  const sim = new Sim({ ...row, clock: 2 }, { objects: world() });
  const bot = new Bot(sim, { ...base, thinkTicks: 40 }, 1);
  for (let i = 0; i < 600 && sim.phase !== 'failed'; i++) { bot.think(); sim.update(); }
  assert.equal(sim.phase, 'failed', 'the clock ran out');
  assert.ok(sim.keepGoing(15), 'the level goes on');
  let waited = 0;
  while ((sim.phase as string) === 'ready' && waited < 600) { bot.think(); sim.update(); waited++; }
  assert.equal(sim.phase, 'playing', 'it slid again');
  assert.ok(waited <= 41, `within its 40-tick delay (${waited} ticks)`);
});

test('a thing caught mid-rise when the clock ran out does not hold the bot still after "+15 s" (TOR-T30 chat 2)', () => {
  // A scarecrow under the saucer at step 2 rises for 1.5 s; the 0.2 s clock runs out while it rises.
  const scarecrowRow: LevelRow = { ...row, startStep: 2, clock: 0.2, goal: { type: 'collect', needs: [{ kind: 'scarecrow', n: 1 }] } };
  const sim = new Sim(scarecrowRow, { objects: [{ kind: kindIndex('scarecrow'), x: 0.4, z: 0 }], tuning: { ...TUNING, pull: { ...TUNING.pull, rise: 1.5 } } });
  const bot = new Bot(sim, { ...base, plan: 0, thinkTicks: 10 }, 1);
  for (let i = 0; i < 120 && sim.phase !== 'failed'; i++) { bot.think(); sim.update(); }
  assert.equal(sim.phase, 'failed', 'the clock ran out');
  assert.ok(sim.rising.length > 0, 'with the scarecrow still rising');
  assert.ok(sim.keepGoing(15));
  let waited = 0;
  while ((sim.phase as string) === 'ready' && waited < 600) { bot.think(); sim.update(); waited++; }
  assert.equal(sim.phase, 'playing', `it slid again (${waited} ticks)`);
});
