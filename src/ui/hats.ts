// The cat's hats (TOR-T27-Q7): where each sits on the cat's head, and how it is drawn there. A hat is a picture
// (src/ui/pilot/hat_<id>.webp, art/generated/tor_t27/finals.py) laid on the head's top: on the puppet in the call, on the
// cards and home (puppet.ts, which turns it with the head), and on each cell of the dome's pose picture (scene.ts), where
// the cat stands at an eighth of the puppet's square with its head at the same place (art/hero/pack.py). Pure: the
// pictures are loaded by hatPictures.ts.

/** The middle of the head's top outline on the cat's own 1024 square (the idle cat, art/hero/cats/C1_kit.png; every pose
 * cell puts it at the same place, an eighth of this). */
export const HEAD_TOP: readonly [number, number] = [512, 232];

export interface Hat {
  readonly id: string;
  /** Its name on the looks screen and the win card. */
  readonly name: string;
  /** How wide it is drawn, the cat's pixels (the head is about 636 wide). */
  readonly wide: number;
  /** The point of the picture, from its top as a share of its height, that sits on the head's top. */
  readonly sit: number;
  /** How far down the head that point sits, the cat's pixels: a hat is worn, not perched. */
  readonly dip: number;
  /** Its height drawn as a share of what its width gives: under 1 lays a ring seen from the front onto the head. */
  readonly squash: number;
}

// Placed on art/sheets/TOR-T27-hats.html (TOR-T27 chat 2): each worn low enough that the brim meets the head in the four moods
// and the six dome cells, and inside the cat's square, so no dome cell cuts it (hats.test.ts).
export const HATS: Record<string, Hat> = {
  straw: { id: 'straw', name: 'Straw hat', wide: 470, sit: 0.78, dip: 62, squash: 1 },
  propeller: { id: 'propeller', name: 'Propeller cap', wide: 330, sit: 0.86, dip: 70, squash: 1 },
  tophat: { id: 'tophat', name: 'Top hat', wide: 330, sit: 0.86, dip: 46, squash: 1 },
  crown: { id: 'crown', name: 'Crown', wide: 275, sit: 0.9, dip: 38, squash: 1 },
  flowers: { id: 'flowers', name: 'Flower ring', wide: 500, sit: 0.55, dip: 48, squash: 0.5 },
  party: { id: 'party', name: 'Party hat', wide: 172, sit: 0.93, dip: 32, squash: 1 },
};

/** A hat's picture at its own size or smaller (hatPictures.ts), with its size in pixels: a small hat is drawn from a small
 * picture, or its outline sparkles. The biggest comes first. */
export interface HatSheet { picture: CanvasImageSource; width: number; height: number }

/** Where the hat's picture goes on the cat's square: its corner, width and height, the cat's pixels. */
export function hatBox(hat: Hat, aspect: number): { x: number; y: number; w: number; h: number } {
  const w = hat.wide;
  const h = (w / aspect) * hat.squash;
  return { x: HEAD_TOP[0] - w / 2, y: HEAD_TOP[1] + hat.dip - hat.sit * h, w, h };
}

/** Draws a hat on a canvas whose transform is the cat's square (`k` device pixels a cat pixel, to pick the picture). */
export function drawHat(g: CanvasRenderingContext2D, hat: Hat, sheets: readonly HatSheet[], k: number): void {
  const full = sheets[0];
  if (!full) return;
  const box = hatBox(hat, full.width / full.height);
  // The smallest picture that still holds a pixel for each drawn one.
  const sheet = sheets.filter((s) => s.width >= box.w * k).pop() ?? full;
  g.drawImage(sheet.picture, 0, 0, sheet.width, sheet.height, box.x, box.y, box.w, box.h);
}
