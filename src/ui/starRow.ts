// The stars on the screens (TOR-T30-Q6): a row of three, on the win card filling one by one, in play by the clock
// losing one as its time passes, and home's total. The star is a stand-in drawn here until TOR-T33's sheet gives the
// picture (TOR-T30-Q8): an empty socket, and over it the gold star, shown when won (style.css, "The stars").
import { el } from './parts.ts';

/** The stand-in star: a five-pointed shape in a 24 by 24 box. */
const SHAPE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.7l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z"/></svg>';

/** One star in `parent`: its socket and its gold, which the class `won` shows. */
export function starIcon(parent: HTMLElement, won = true): HTMLElement {
  const s = el('i', `star${won ? ' won' : ''}`, parent);
  s.innerHTML = SHAPE + SHAPE;
  return s;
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
