// The looks the player wears (TOR-Q29; TOR-T27): three saucer looks and three cat hats, unlocked by the stars won, never by
// credits, on one ladder of hat and saucer by turns (TOR-T27-Q1 to Q3, Q8, Q11); today's teal saucer and no hat are free. What
// each look draws is src/view/saucer.ts (SAUCER_LOOKS) and src/ui/hats.ts (HATS), by the same ids. Pure data, no DOM.

export type LookKind = 'saucer' | 'hat';

export interface Look {
  readonly kind: LookKind;
  readonly id: string;
  /** The star total that unlocks it; 0 for a free look. */
  readonly at: number;
  /** Its name on the looks screen and the win card. */
  readonly name: string;
}

/** What a new player wears. */
export const FREE: Record<LookKind, Look> = {
  saucer: { kind: 'saucer', id: 'teal', at: 0, name: 'Teal' },
  hat: { kind: 'hat', id: 'none', at: 0, name: 'No hat' },
};

/** The ladder in star order (TOR-T27-Q2: 5 to 50; Q3: a hat first; Q8 the hats, Q11 the saucers). */
export const LADDER: readonly Look[] = [
  { kind: 'hat', id: 'straw', at: 5, name: 'Straw hat' },
  { kind: 'saucer', id: 'S1-pink', at: 12, name: 'Pink' },
  { kind: 'hat', id: 'propeller', at: 20, name: 'Propeller cap' },
  { kind: 'saucer', id: 'S3-sun', at: 28, name: 'Sunny' },
  { kind: 'hat', id: 'crown', at: 38, name: 'Crown' },
  { kind: 'saucer', id: 'S4-violet', at: 50, name: 'Violet' },
];

/** A kind's looks, free one first, then in star order. */
export const looksOf = (kind: LookKind): Look[] => [FREE[kind], ...LADDER.filter((l) => l.kind === kind)];

/** A look by its kind and id; undefined for one the game does not have. */
export const lookOf = (kind: LookKind, id: string): Look | undefined => looksOf(kind).find((l) => l.id === id);

/** Whether a look is open at a star total: at its count and above, not one star earlier. */
export const isOpen = (look: Look, stars: number): boolean => stars >= look.at;

/** The ladder's looks open at a star total. */
export const openLooks = (stars: number): Look[] => LADDER.filter((l) => isOpen(l, stars));

/** What a rise in the star total unlocks, in star order (a win's, TOR-T27-Q5, Q12). */
export const newlyOpen = (before: number, after: number): Look[] => LADDER.filter((l) => !isOpen(l, before) && isOpen(l, after));

/** The id a kind is worn as: the saved one when the game has it and it is open at the star total, else the free look's. */
export function wornId(kind: LookKind, id: unknown, stars: number): string {
  const look = typeof id === 'string' ? lookOf(kind, id) : undefined;
  return look && isOpen(look, stars) ? look.id : FREE[kind].id;
}

/** The open looks not yet seen on the looks screen: home's button and their tiles carry the green mark (TOR-T27-Q4, Q9). */
export const unseenLooks = (stars: number, seen: readonly string[]): Look[] => openLooks(stars).filter((l) => !seen.includes(l.id));
