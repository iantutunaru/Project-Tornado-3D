// The test bot's decisions (TOR-T04-Q8; bot-ai skill): exact scenarios on hand-placed worlds, a bot with no
// steering noise, so no roll changes them. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from '../sim/kinds.ts';
import type { LevelRow } from '../sim/levels.ts';
import { Sim } from '../sim/sim.ts';
import { Bot, type Skill } from './bot.ts';

const row: LevelRow = {
  id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'crop', n: 99 }] },
  clock: 30, startStep: 1, seed: 1, half: 30, counts: { crop: 99 },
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

const base: Skill = { name: 'test', thinkTicks: 1, noise: 0, plan: 1, horizon: 0, frontier: 0 };

test('plan 1 heads for the best single patch: the near lone crop', () => {
  assert.ok(firstMove(base) > 0, 'moved right, toward the lone crop');
});

test('plan 2 weighs what the beam sweeps on the way: the line of five beats the nearer lone crop', () => {
  assert.ok(firstMove({ ...base, plan: 2, horizon: 3 }) < 0, 'moved left, along the line');
});
