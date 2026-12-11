// The woods (woods.ts; docs/research/map-rules.md, M4, M5, M7): off the plots, the roads' verge and the things; no
// tree in front of a plot or a thing on screen; no open grass left between the last plot and the trees; the windbreak in
// its strips; ponds only where the woods are wide. Run: npm test.
import assert from 'node:assert/strict';
import test from 'node:test';
import { roadRect } from '../sim/farmMap.ts';
import { LEVELS } from '../sim/levels.ts';
import { levelLayout, type Lane, type PatchRect } from '../sim/place.ts';
import { radiusOf, TUNING } from '../sim/tuning.ts';
import { planScenery, sceneryMeshes, type Clear, type Prop } from './scenery.ts';
import { hides, inFront, PASSES, planPonds, planWindbreak, planWoods, PLOT_HIDE, POND, POND_ROOM, pondParts, VERGE, type WoodsGround } from './woods.ts';

interface Box { x0: number; x1: number; z0: number; z1: number }
const off = (x: number, z: number, b: Box) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
const plantOf = (p: Prop) => PASSES.find((q) => q.model === p.model)!;

/** What is wrong with the woods, from the plants' own sizes, not the planner's helpers. */
function faults(woods: readonly Prop[], L: WoodsGround, things: readonly Clear[]): string[] {
  const out: string[] = [];
  for (const g of woods) {
    const r = plantOf(g).r * g.scale;
    const at = `${g.model} at (${g.x.toFixed(1)}, ${g.z.toFixed(1)})`;
    for (const q of L.patches) if (off(g.x, g.z, q) < r - 1e-9) out.push(`${at} over a ${q.type}`);
    for (const l of L.lanes) if (off(g.x, g.z, roadRect(l)) < VERGE + r - 1e-9) out.push(`${at} over a road's verge`);
    for (const t of things) if (Math.hypot(g.x - t.x, g.z - t.z) < t.r + r) out.push(`${at} over a thing`);
    // The strip it hides on screen, back from its foot by its height over tan(pitch) and its canopy.
    const back = g.z - hides(plantOf(g).h * g.scale) - r;
    for (const q of L.patches) {
      if (q.x1 > g.x - r && q.x0 < g.x + r && Math.min(q.z1, g.z) - Math.max(q.z0, back) > PLOT_HIDE + 1e-9) out.push(`${at} in front of a ${q.type}`);
    }
    for (const t of things) if (Math.abs(t.x - g.x) < r + t.r && t.z + t.r > back && t.z - t.r < g.z) out.push(`${at} in front of a thing`);
  }
  return out;
}

/** The gap a spot needs round it to count as open ground, metres: less is a hedge's or a verge's. */
const ROOM = 1.5;

/** How far the farthest open spot of the woods' ground lies from a canopy, metres: spots ROOM off the plots, the
 * windbreak and the roads' verge, and off the ponds' clearings and the things. */
function openGrass(woods: readonly Prop[], half: number, L: WoodsGround, things: readonly Clear[]): number {
  const ponds = planPonds(half, L);
  const boxes = [...L.patches, ...(L.windbreak ?? [])];
  let most = 0;
  for (let x = -half + 1; x < half; x++) {
    for (let z = -half + 1; z < half; z++) {
      if (boxes.some((b) => off(x, z, b) < ROOM) || L.lanes.some((l) => off(x, z, roadRect(l)) < VERGE + ROOM)) continue;
      if (ponds.some((p) => Math.hypot(p.x - x, p.z - z) < p.scale * 2.5) || things.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + 2)) continue;
      most = Math.max(most, Math.min(...woods.map((g) => Math.hypot(g.x - x, g.z - z) - plantOf(g).r * g.scale)));
    }
  }
  return most;
}

const field: PatchRect = { type: 'field', x0: -6, z0: -6, x1: 6, z1: 4, fx: 0, fz: 1 };
const lane: Lane = { x0: -30, z0: 6, x1: 30, z1: 6, cls: 'branch' };
const crate: Clear = { x: 16, z: -15, r: 0.8 };
const W: WoodsGround = { patches: [field], lanes: [lane] };
/** The most open grass the woods may leave anywhere, metres from a canopy's edge (M7). */
const OPEN = 2;

test('on a hand-made world the woods take all that is left, and nothing more', () => {
  const woods = planWoods(3, 30, W, [crate]);
  assert.deepEqual(faults(woods, W, [crate]), []);
  const open = openGrass(woods, 30, W, [crate]);
  assert.ok(open <= OPEN, `open grass ${open.toFixed(1)} m from a tree`);
  assert.deepEqual(planWoods(3, 30, W, [crate]), woods, 'the same for the same seed');
  // The fail cases: a tree just below the field and one on it; the land half planted, as before TOR-T21.
  const clump = PASSES[0];
  const bad: Prop[] = [{ model: clump.model, x: 0, z: 8, yaw: 0, scale: 0.4 }, { model: clump.model, x: 0, z: 0, yaw: 0, scale: 0.4 }];
  const said = faults(bad, W, []);
  assert.ok(said.some((f) => f.includes('in front of a field')) && said.some((f) => f.includes('over a field')), said.join('; '));
  assert.ok(inFront(0, 8, 2.9, 4.25, W, []) && !inFront(0, -12, 2.9, 4.25, W, []));
  assert.ok(openGrass(woods.filter((_, k) => k % 8 === 0), 30, W, [crate]) > OPEN, 'an eighth of the trees leaves open grass');
});

test('on the Farm levels the woods keep their rules and leave no open grass', () => {
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
    const woods = planWoods(row.seed, row.half, L, things);
    assert.deepEqual(faults(woods, L, things), [], `level ${row.id}`);
    const open = openGrass(woods, row.half, L, things);
    assert.ok(open <= OPEN, `level ${row.id}: open grass ${open.toFixed(1)} m from a tree`);
  }
});

test('the windbreak: a line of trees in its strips, hiding no more than a plot margin behind it (M5)', () => {
  const strips = [{ x0: -10, x1: 10, z0: -20, z1: -17 }, { x0: -13.5, x1: -10.5, z0: -17, z1: 0 }];
  const trees = planWindbreak(1, { patches: [], lanes: [], windbreak: strips });
  for (const s of strips) assert.ok(trees.filter((t) => off(t.x, t.z, s) === 0).length >= 8, 'a tree every 2 m or less');
  assert.ok(trees.every((t) => strips.some((s) => off(t.x, t.z, s) === 0)));
  assert.deepEqual(planWindbreak(1, { patches: [], lanes: [] }), []);
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const line = planWindbreak(row.seed, L);
    assert.equal(line.length > 0, L.windbreak.length > 0, `level ${row.id}`);
    assert.deepEqual(faults(line, { ...L, lanes: [] }, []).filter((f) => f.includes('in front')), [], `level ${row.id}`);
  }
});

test('ponds: in wide woods only, clear of the plots, the roads and the edge (M4)', () => {
  assert.deepEqual(planPonds(POND_ROOM - 2, { patches: [], lanes: [] }), [], 'a small world has none');
  assert.equal(planPonds(60, { patches: [], lanes: [lane] }).length, 2, 'two at most');
  for (const row of LEVELS) {
    const L = levelLayout(row);
    for (const p of planPonds(row.half, L)) {
      assert.ok([...L.patches, ...L.windbreak, ...L.lanes.map(roadRect)].every((b) => off(p.x, p.z, b) >= p.scale + 4), `level ${row.id}: a pond by a plot`);
      assert.ok(Math.max(Math.abs(p.x), Math.abs(p.z)) + p.scale < row.half - 4, `level ${row.id}: a pond at the edge`);
    }
  }
});

test('a pond lies 2 to 6 cm above the ground as drawn, and no flower or pebble stands in it', () => {
  const ponds = LEVELS.flatMap((row) => planPonds(row.half, levelLayout(row)));
  /** The drawn heights of a pond's two shapes, metres; `lift` scales them (1 as the game has them). */
  const heights = (lift: number) => {
    const parts = pondParts((m) => m).map((p) => ({ ...p, geometry: p.geometry.clone().scale(1, lift, 1) }));
    return sceneryMeshes(ponds, new Map([[POND, parts]])).flatMap((mesh) => {
      mesh.geometry.computeBoundingBox();
      return Array.from({ length: mesh.count }, (_, k) => mesh.geometry.boundingBox!.max.y * mesh.instanceMatrix.array[16 * k + 5]);
    });
  };
  const high = (h: number[]) => h.filter((y) => y < 0.02 || y > 0.06).length;
  assert.equal(heights(1).length, 2 * ponds.length);
  assert.equal(high(heights(1)), 0, heights(1).map((y) => y.toFixed(3)).join(' '));
  // The fail case: 3 and 5 cm at radius 1, lifted by the pond's scale as before TOR-T21's read.
  assert.equal(high(heights(6.5)), 2 * ponds.length);
  let dry = 0;
  for (const row of LEVELS) {
    const L = levelLayout(row);
    const at = planPonds(row.half, L);
    const things = L.objects.map((o) => ({ x: o.x, z: o.z, r: radiusOf(TUNING, o.kind) }));
    const wet = (q: { x: number; z: number }) => at.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < p.scale);
    const cover = planScenery(row.seed, row.half, L, things, 5).cover.filter((q) => q.model !== POND);
    assert.deepEqual(cover.filter(wet), [], `level ${row.id}`);
    dry += cover.length;
  }
  assert.ok(dry > 100, `${dry} pieces of cover looked at`);
});
