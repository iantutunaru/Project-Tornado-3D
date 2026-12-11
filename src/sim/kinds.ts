// The kinds of things in the Farm (rules.md section 3, the size ladder, TOR-T02-Q19). Each kind has a size class
// (the step that lifts it); where kinds stand is the patches' (place.ts, TOR-T10). How a kind looks is the view's
// (src/view/look.ts); the sim knows only its class.

export interface Kind {
  id: string;
  /** Size class, 1 to 5. */
  cls: number;
  /** A person: waves and flails, becomes a card (rules.md section 3). */
  person?: boolean;
  /** A building: it stops the saucer until the saucer can lift it (TOR-T20-Q5, Q6), and gets a soil skirt and a worn
   * path in the view (TOR-T12-Q33). */
  building?: boolean;
}

export const KINDS: readonly Kind[] = [
  { id: 'farmer', cls: 1, person: true },
  { id: 'crop', cls: 1 },
  { id: 'bucket', cls: 1 },
  { id: 'fence', cls: 2 },
  { id: 'crate', cls: 2 },
  { id: 'scarecrow', cls: 2 },
  { id: 'tractor', cls: 3 },
  { id: 'cart', cls: 3 },
  { id: 'shed', cls: 3, building: true },
  { id: 'house', cls: 4, building: true },
  { id: 'greenhouse', cls: 4, building: true },
  { id: 'barn', cls: 5, building: true },
  { id: 'silo', cls: 5, building: true },
  { id: 'windmill', cls: 5, building: true }, // level 15's landmark (TOR-T22-Q2)
];

/** A kind's index in KINDS: the sim stores kinds as these integers (sim-patterns: ids, not references). */
export const KIND_INDEX: Readonly<Record<string, number>> = Object.fromEntries(KINDS.map((k, i) => [k.id, i]));

export function kindIndex(id: string): number {
  const i = KIND_INDEX[id];
  if (i === undefined) throw new Error(`Unknown kind "${id}"`);
  return i;
}
