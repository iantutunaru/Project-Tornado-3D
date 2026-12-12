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

  /** Whether a page point falls on the drawn cat or within `margin` CSS px of it: a tap on the cat, not on its square's empty
   * margin (home, TOR-T27-Q4). */
  hits(x: number, y: number, margin: number): boolean {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width) return false;
    const k = this.canvas.width / r.width;
    const m = Math.ceil(margin * k);
    const cx = Math.round((x - r.left) * k);
    const cy = Math.round((y - r.top) * k);
    const x0 = Math.max(0, cx - m);
    const y0 = Math.max(0, cy - m);
    const w = Math.min(this.canvas.width, cx + m + 1) - x0;
    const h = Math.min(this.canvas.height, cy + m + 1) - y0;
    if (w <= 0 || h <= 0) return false;
    const a = this.g.getImageData(x0, y0, w, h).data;
    for (let i = 3; i < a.length; i += 4) if (a[i] > 0) return true;
    return false;
  }

  draw(cat: Puppet): void {
    const size = this.canvas.width;
    // The smallest picture that still holds a pixel for each drawn one (the parts are packed at half the cat's size).
    const sheet = sheets.filter((s) => 0.5 / s.shrink >= size / STAGE).pop() ?? sheets[0];
    if (sheet) cat.draw(this.g, size, sheet);
  }
}
