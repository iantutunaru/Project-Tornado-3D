// `&hide=` leaves parts of the picture out, to measure on the phone what each costs (TOR-T32): the frame with a part minus
// the frame without it. Comma separated: `ground` (the painted grass and fields, the still shadows' picture on it), `scenery`
// (trees, hedges, walls, the low plants: scenery.ts), `things` (what the beam lifts), `moving` (the lifted things' own
// shadows, cast.ts), `outside` (the dark land past the wall), `saucer` (the saucer and its beam). Never in the game: only a
// round's link carries it. View only.

export const LAYERS = ['ground', 'scenery', 'things', 'moving', 'outside', 'saucer'] as const;
export type Layer = (typeof LAYERS)[number];

/** The layers a link leaves out; unknown names are ignored. */
export function readHide(raw: string | null): ReadonlySet<Layer> {
  const out = new Set<Layer>();
  for (const name of (raw ?? '').split(',')) {
    if ((LAYERS as readonly string[]).includes(name)) out.add(name as Layer);
  }
  return out;
}
