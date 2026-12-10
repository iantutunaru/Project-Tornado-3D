// The stuck probe's watch (tools/stuck_probe.ts, TOR-T20 Done when 4) on hand-placed worlds: a saucer held against a
// house counts as stuck, one sliding along it or flying in the open does not. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { kindIndex } from '../src/sim/kinds.ts';
import type { LevelRow } from '../src/sim/levels.ts';
import { Sim } from '../src/sim/sim.ts';
import { StuckWatch } from './stuck_probe.ts';

function row(): LevelRow {
  return {
    id: 99, setting: 'farm', goal: { type: 'collect', needs: [{ kind: 'farmer', n: 99 }] },
    clock: 99, startStep: 1, seed: 1, half: 40, role: 'build', patches: [{ type: 'field', at: 'start' }],
  };
}

/** Flies `ticks` ticks heading (dx, dz) past a house 8 m ahead, and returns the watch. */
function fly(dx: number, dz: number, ticks: number, house = true): StuckWatch {
  const sim = new Sim(row(), { objects: house ? [{ kind: kindIndex('house'), x: 0, z: -8, yaw: 0 }] : [] });
  const watch = new StuckWatch();
  for (let t = 0; t < ticks; t++) {
    sim.move(dx, dz);
    sim.update();
    watch.tick(sim);
  }
  return watch;
}

test('held straight against a house for 3 s: stuck', () => {
  assert.equal(fly(0, -1, 180).stuck, true);
});

test('in the open, or sliding along the house: not stuck', () => {
  assert.equal(fly(0, -1, 180, false).stuck, false, 'nothing in the way');
  const slide = fly(0.3, -1, 240);
  assert.ok(slide.contact > 60, `the slide kept to the wall past a second: ${slide.contact} ticks`);
  assert.equal(slide.stuck, false, 'slanting into the wall slides the saucer along and off it');
});
