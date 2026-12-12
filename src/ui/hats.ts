// The cat's hats (TOR-T27-Q7, the three picked in Q8; their names and star counts are src/meta/looks.ts): where each sits on the cat's head, and how it is drawn there. A hat is a picture
// (src/ui/pilot/hat_<id>.webp, art/generated/tor_t27/finals.py) laid on the head's top: on the puppet in the call, on the
// cards and home (puppet.ts, which turns it with the head), and on each cell of the dome's pose picture (scene.ts), where
// the cat stands at an eighth of the puppet's square with its head at the same place (art/hero/pack.py). Pure: the
// pictures are loaded by hatPictures.ts.

/** The middle of the head's top outline on the cat's own 1024 square (the idle cat, art/hero/cats/C1_kit.png; every pose
 * cell puts it at the same place, an eighth of this). */
export const HEAD_TOP: readonly [number, number] = [512, 232];

export interface Hat {
  readonly id: string;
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
// The three unpicked (top hat, flower ring, party hat) left with TOR-T27 chat 3; sheet 1 keeps their pictures.
export const HATS: Record<string, Hat> = {
  straw: { id: 'straw', wide: 470, sit: 0.78, dip: 62, squash: 1 },
  propeller: { id: 'propeller', wide: 330, sit: 0.86, dip: 70, squash: 1 },
  crown: { id: 'crown', wide: 275, sit: 0.9, dip: 38, squash: 1 },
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

/** The dome's poses' picture (src/view/pilot_poses.webp, three cells across and two down) with a hat on every cell, or as it
 * is: each cell holds the cat at an eighth of its square, its head at the same place (scene.ts, saucerPicture.ts). */
export function dressPoses(img: HTMLImageElement, hat: { hat: Hat; sheets: readonly HatSheet[] } | null): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const cell = img.width / 3;
  if (hat) {
    g.imageSmoothingQuality = 'high';
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      g.setTransform(cell / 1024, 0, 0, cell / 1024, col * cell, row * cell);
      drawHat(g, hat.hat, hat.sheets, cell / 1024);
    }
  }
  return c;
}
