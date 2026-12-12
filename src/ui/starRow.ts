// The stars on the screens (TOR-T30-Q6): a row of three, on the win card filling one by one, in play by the clock
// losing one as its time passes, and home's total. The star is TOR-T33's painted socket and, over it, the gold star, shown
// when won (TOR-T33-Q11; style.css, "The stars").
import { el } from './parts.ts';

/** One star in `parent`: its socket and its gold, which the class `won` shows. */
export function starIcon(parent: HTMLElement, won = true): HTMLElement {
  return el('i', `star${won ? ' won' : ''}`, parent);
}

/** Seconds before the first star fills on the win card, and between two. */
export const FILL_FIRST = 0.25;
export const FILL_STEP = 0.35;

export class StarRow {
  readonly root: HTMLDivElement;
  private readonly stars: HTMLElement[];
  private lit = 3;

  constructor(parent: HTMLElement, cls: string) {
    this.root = el('div', `stars ${cls}`, parent);
    this.stars = [0, 1, 2].map(() => starIcon(this.root, false));
  }

  /** How many stars are lit (or filling) now. */
  get count(): number { return this.lit; }

  /** The first `n` lit at once, with no animation: the row in play as a level starts or goes on. */
  set(n: number): void {
    this.lit = n;
    this.stars.forEach((s, i) => { s.className = `star${i < n ? ' won' : ''}`; s.style.animationDelay = ''; });
  }

  /** The row in play loses its lit stars past `n`, each with a pop (style.css, `star-lose`). */
  drop(n: number): void {
    if (n >= this.lit) return;
    for (let i = n; i < this.lit; i++) this.stars[i].className = 'star lost';
    this.lit = n;
  }

  /** The win card: every star empty, then the first `n` fill one by one (style.css, `star-fill`), FILL_STEP apart. */
  fill(n: number): void {
    this.set(0);
    this.lit = n;
    for (let i = 0; i < n; i++) {
      const s = this.stars[i];
      void s.offsetWidth; // a fresh animation on a card shown again
      s.className = 'star won filling';
      s.style.animationDelay = `${FILL_FIRST + i * FILL_STEP}s`;
    }
  }
}
