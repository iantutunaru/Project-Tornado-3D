// The album's 16 cards (TOR-T25-Q11, Q18): one for each kind the beam can take, the farmer as three people. A card is
// held from the first time its thing is lifted, in a lost level too.
import { KINDS } from '../sim/kinds.ts';

export interface Card {
  id: string;
  /** The kind's id (src/sim/kinds.ts). */
  kind: string;
  /** Which of the kind's models, for the farmer's three people; -1 is any. */
  model: number;
  name: string;
  person: boolean;
}

/** The farmer's people in the album's order: the model's number in the bundle (src/view/scene.ts draws thing `i` with
 * model `i % 3`), and the name. */
const PEOPLE: readonly (readonly [number, string])[] = [[2, 'Old farmer'], [1, 'Farmer'], [0, 'Farm boy']];
const NAMES: Readonly<Record<string, string>> = {
  crop: 'Pumpkin', bucket: 'Bucket', fence: 'Fence', crate: 'Crate', scarecrow: 'Scarecrow', tractor: 'Tractor', cart: 'Trailer',
  shed: 'Shed', house: 'House', greenhouse: 'Greenhouse', barn: 'Barn', silo: 'Silo', windmill: 'Windmill',
};

export const CARDS: readonly Card[] = KINDS.flatMap((k): Card[] => (k.person
  ? PEOPLE.map(([model, name]) => ({ id: `${k.id}-${model}`, kind: k.id, model, name, person: true }))
  : [{ id: k.id, kind: k.id, model: -1, name: NAMES[k.id] ?? k.id, person: false }]));

/** The card of a lifted thing: its kind's place in KINDS and its own number in the level. */
export function cardOf(kind: number, i: number): Card {
  const k = KINDS[kind];
  const id = k.person ? `${k.id}-${i % PEOPLE.length}` : k.id;
  return CARDS.find((c) => c.id === id)!;
}

/** The cards held, and those of them the album has not shown yet (src/meta/save.ts). */
export interface CardHolder { cards: string[]; newCards: string[] }

/** Puts a card into the album; false when it was there. */
export function takeCard(p: CardHolder, id: string): boolean {
  if (p.cards.includes(id)) return false;
  p.cards = [...p.cards, id];
  p.newCards = [...p.newCards, id];
  return true;
}
