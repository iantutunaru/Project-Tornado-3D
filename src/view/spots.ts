// The painted spots (TOR-T12-Q85): as the low dressing fades with the camera pulling back (thinning.ts), each grass
// tuft, bush and wildflower leaves a soft patch on the ground in its own colour with a darker middle, so the wide view
// keeps the dressing's pattern with no extra draws. Painted into one more mask of the ground shader (groundPaint.ts):
// one channel a kind of plant, its value 1 at the plant's foot falling to 0 at the edge of its footprint. The mask is
// pure data and runs in the tests; the scene sets the spots' strength each frame. Rocks, stumps and trees leave none.

/** The spot kinds: the mask's channel and the colour each paints, the plant's mean colour seen from above, measured
 * from the game bundle (TOR-T12 chat 25: each triangle's texels at 6 points, weighted by its area seen from above and
 * the texel's alpha, times the baked shade; grass patch 03 #717c45, patch 02 #6c7741, the bush #58702f, the wildflowers
 * #c08f3a). The tufts take patch 03's, which stands six times as often as 02 on level 6. */
export const SPOT_KINDS: readonly { models: readonly string[]; color: number }[] = [
  { models: ['SM_Generic_Grass_Patch_03', 'SM_Generic_Grass_Patch_02'], color: 0x717c45 },
  { models: ['SM_Env_Grass_Bush_01'], color: 0x58702f },
  { models: ['SM_Env_Wildflowers_01'], color: 0xc08f3a },
];

/** A spot's radius as a share of its plant's footprint radius (its model's widest half across x and z, times its
 * scale), and how much darker its middle is than its rim: none, flat (TOR-T12-Q88; Q85's 0.3 read as dark blots). */
export const SPOT = { size: 0.85, dark: 0 };

/** The channel a model's spot goes in, or -1 for one that leaves none. */
export function spotChannel(model: string): number {
  return SPOT_KINDS.findIndex((k) => k.models.includes(model));
}

/** The spots of these props as an RGBA mask over the world's square (as groundPaint.ts's masks: `size` pixels a side,
 * row 0 at z = -half, column 0 at x = -half): each prop with a spot kind adds a round spot of SPOT.size times its
 * footprint radius (`radius`, the model's at scale 1), its value 255 * (1 - (d / r)^2), the greater of two
 * overlapping spots kept. */
export function spotMask(props: readonly { model: string; x: number; z: number; scale: number }[], half: number, size: number,
  radius: (model: string) => number): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  const m = size / (2 * half);
  for (const p of props) {
    const ch = spotChannel(p.model);
    if (ch < 0) continue;
    const r = radius(p.model) * p.scale * SPOT.size * m;
    if (!(r > 0)) continue;
    const cx = (p.x + half) * m - 0.5;
    const cz = (p.z + half) * m - 0.5;
    const i0 = Math.max(0, Math.floor(cx - r));
    const i1 = Math.min(size - 1, Math.ceil(cx + r));
    const j0 = Math.max(0, Math.floor(cz - r));
    const j1 = Math.min(size - 1, Math.ceil(cz + r));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const d2 = ((i - cx) ** 2 + (j - cz) ** 2) / (r * r);
        if (d2 >= 1) continue;
        const v = Math.round(255 * (1 - d2));
        const q = (j * size + i) * 4 + ch;
        if (v > out[q]) out[q] = v;
      }
    }
  }
  return out;
}
