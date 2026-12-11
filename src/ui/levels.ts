// The level chooser (TOR-T34-Q7, Q8; sheet 1's look A): all the levels in a grid, 4 across, on one screen, opened by home's
// Levels tile. Each open level's tile has its number and its best stars, the newest open one a gold ring, the locked ones
// dimmed with a lock; a tap on an open tile plays it. The credits' row over it has its close (topBar.ts, mode `levels`).
import { button, el, icon } from './parts.ts';
import { dress } from './plates.ts';
import { StarRow, starIcon } from './starRow.ts';

export class LevelsScreen {
  private readonly root: HTMLDivElement;
  private readonly total: HTMLElement;
  private readonly tiles: { button: HTMLButtonElement; stars: StarRow }[] = [];

  /** `count`: how many levels; `pick` plays a level (1-based). */
  constructor(root: HTMLElement, count: number, pick: (level: number) => void) {
    this.root = el('div', 'overlay chooser', root);
    const head = el('div', 'head chooser-head', this.root, 'Levels');
    this.total = el('small', '', head);
    const grid = el('div', 'chooser-grid', this.root);
    for (let n = 1; n <= count; n++) {
      const b = button('lv t', grid, `level-${n}`);
      el('span', '', b, String(n));
      const stars = new StarRow(b, '');
      icon('lock', b);
      dress(b, 'smallPanel');
      b.addEventListener('click', () => pick(n));
      this.tiles.push({ button: b, stars });
    }
    this.hide();
  }

  get open(): boolean { return !this.root.hidden; }

  /** `unlocked`: the newest open level; `stars`: the best per level, index 0 = level 1. */
  show(unlocked: number, stars: readonly number[]): void {
    const won = stars.reduce((a, b) => a + b, 0);
    this.total.replaceChildren();
    starIcon(this.total);
    this.total.append(`${won} of ${this.tiles.length * 3}`);
    this.tiles.forEach(({ button: b, stars: row }, i) => {
      const shut = i + 1 > unlocked;
      b.classList.toggle('shut', shut);
      b.disabled = shut; // a locked tile takes no tap and makes no sound
      b.classList.toggle('next', i + 1 === unlocked);
      b.setAttribute('aria-label', shut ? `Level ${i + 1}, locked` : `Level ${i + 1}, ${stars[i] ?? 0} stars`);
      row.root.hidden = shut;
      row.set(stars[i] ?? 0);
    });
    this.root.hidden = false;
  }

  hide(): void { this.root.hidden = true; }
}
