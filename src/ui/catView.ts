// The cat on the page: a square canvas that shows the puppet (puppet.ts), in the call and on the cards.
import partsUrl from './pilot/parts.webp';
import { STAGE, type Puppet, type Sheet } from './puppet.ts';

/** The parts' picture at its own size and at a half and a quarter of it: a small cat is drawn from a small picture, or its
 * outlines sparkle as it moves. */
let sheets: Sheet[] = [];
(async () => {
  const img = new Image();
  img.src = partsUrl;
  await img.decode();
  const made: Sheet[] = [{ picture: img, shrink: 1 }];
  let from: CanvasImageSource = img;
  for (const shrink of [2, 4]) {
    const c = document.createElement('canvas');
    c.width = img.width / shrink;
    c.height = img.height / shrink;
    const g = c.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(from, 0, 0, c.width, c.height);
    made.push({ picture: c, shrink });
    from = c;
  }
  sheets = made;
})().catch((err: unknown) => console.error('the cat:', err));

/** True once the cat can be drawn (the test hook, and checks). */
export const catReady = (): boolean => sheets.length > 0;

export class CatView {
  readonly canvas: HTMLCanvasElement;
  private readonly g: CanvasRenderingContext2D;
  /** The side last asked for, device pixels. */
  private px = 0;

  constructor(parent: HTMLElement) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'cat';
    parent.appendChild(this.canvas);
    this.g = this.canvas.getContext('2d')!;
  }

  /** Sizes the canvas: `side` CSS pixels, the cat's margin included. */
  fit(side: number): void {
    const px = Math.round(side * Math.min(3, devicePixelRatio));
    if (this.px === px) return;
    this.px = px;
    this.canvas.width = this.canvas.height = px;
    this.canvas.style.width = this.canvas.style.height = `${side}px`;
  }

  draw(cat: Puppet): void {
    const size = this.canvas.width;
    // The smallest picture that still holds a pixel for each drawn one (the parts are packed at half the cat's size).
    const sheet = sheets.filter((s) => 0.5 / s.shrink >= size / STAGE).pop() ?? sheets[0];
    if (sheet) cat.draw(this.g, size, sheet);
  }
}
