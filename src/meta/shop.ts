// The mock shop's packs (TOR-T25-Q10): credits at made-up prices. Nothing is paid: the credits arrive, each pack once a
// saved game.
export interface Pack {
  id: string;
  credits: number;
  price: string;
}

export const PACKS: readonly Pack[] = [
  { id: 'small', credits: 200, price: '$0.99' },
  { id: 'medium', credits: 600, price: '$1.99' },
  { id: 'large', credits: 1500, price: '$3.99' },
];

/** What a pack pays into: the credits, and the packs already taken (src/meta/save.ts). */
export interface PackHolder { credits: number; packs: string[] }

/** Takes a pack: the credits it paid in, or null with nothing changed when it was taken before or is no pack. */
export function takePack(p: PackHolder, id: string): number | null {
  const pack = PACKS.find((k) => k.id === id);
  if (!pack || p.packs.includes(id)) return null;
  p.credits += pack.credits;
  p.packs = [...p.packs, id];
  return pack.credits;
}
