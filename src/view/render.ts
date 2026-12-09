// The renderer's switches for round 4's GPU test (TOR-T12-Q75): `&ratio=1|1.5` caps the pixel ratio below the game's 2
// (fewer pixels to fill), `&aa=0` turns the edge smoothing (MSAA) off. Without them the game draws as before. View only.

/** The game's pixel ratio cap: 2 (TOR-T01's method list, docs/research/mobile-3d.md). */
export const RATIO_CAP = 2;

export interface RenderOpts {
  /** The pixel ratio's cap; the screen's own ratio wins when lower. */
  ratio: number;
  /** Edge smoothing (the WebGL context's antialias). */
  aa: boolean;
}

/** Reads `&ratio=` and `&aa=` from the page's parameters; anything else leaves the default. */
export function readRender(ratio: string | null, aa: string | null): RenderOpts {
  const r = Number(ratio);
  return { ratio: r === 1 || r === 1.5 ? r : RATIO_CAP, aa: aa !== '0' };
}

/** The pixel ratio to draw at on a screen of `device` ratio. */
export function pixelRatio(opts: RenderOpts, device: number): number {
  return Math.min(opts.ratio, device);
}
