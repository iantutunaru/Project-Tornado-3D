// The mock shop (TOR-T25-Q10, Q15): a row for each pack with its made-up price. A tap on a price opens the box that says
// no payment was taken, whose one button, or the top row's close, pays the credits. Each pack once a saved game.
import { PACKS, type Pack } from '../meta/shop.ts';
import { button, deafen, el, icon } from './parts.ts';
import { dress } from './plates.ts';

/** Where each pack's coins lie in their heap of 66 x 56 CSS px: left and top; the one coin of the smallest is bigger. */
const HEAPS: readonly (readonly (readonly [number, number])[])[] = [
  [[10, 5]],
  [[0, 20], [30, 20], [15, 2]],
  [[-6, 24], [16, 24], [38, 24], [5, 10], [27, 10], [16, -5]],
];

const sum = (n: number): string => n.toLocaleString('en-US');

interface Row { pack: Pack; heap: HTMLElement; buy: HTMLButtonElement; got: HTMLElement }

export class ShopScreen {
  private readonly root: HTMLDivElement;
  private readonly list: HTMLDivElement;
  private readonly rows: Row[];
  private readonly box: HTMLDivElement;
  private readonly boxSum: HTMLSpanElement;
  readonly collectButton: HTMLButtonElement;
  /** The pack whose box is open. */
  private taking: Pack | null = null;
  private readonly collect: (pack: Pack) => void;

  /** `collect` pays a pack in: the box is closed by then. */
  constructor(root: HTMLElement, collect: (pack: Pack) => void) {
    this.collect = collect;
    this.root = el('div', 'overlay upgrades', root);
    this.list = el('div', 'shop-list', this.root);
    el('div', 'head upgrades-head', this.list, 'Shop');
    this.rows = PACKS.map((pack, k) => {
      const row = el('div', 'up-row pack-row', this.list);
      dress(row, 'smallPanel');
      const heap = el('div', k === 0 ? 'coins one' : 'coins', row);
      for (const [x, y] of HEAPS[k]) {
        const c = el('i', '', heap);
        c.style.left = `${x}px`;
        c.style.top = `${y}px`;
      }
      const text = el('div', 'up-text t', row);
      el('span', '', text, sum(pack.credits));
      el('small', '', text, 'credits');
      const buy = button('up-buy t', row, `pack-${pack.id}`, pack.price);
      buy.setAttribute('aria-label', `${sum(pack.credits)} credits, ${pack.price}`);
      dress(buy, 'btn');
      buy.addEventListener('click', () => this.openBox(pack));
      return { pack, heap, buy, got: icon('tick', row) };
    });
    el('div', 'shop-line', this.list, 'No payment taken. This shop is a demo.');

    this.box = el('div', 'box', this.root);
    dress(this.box, 'panel');
    el('div', 'head', this.box, 'No payment taken');
    el('p', '', this.box, 'This shop is a demo. The credits are yours anyway.');
    const line = el('div', 'sum t', this.box);
    icon('coin', line);
    this.boxSum = el('span', '', line);
    this.collectButton = button('btn t', this.box, 'pack-collect');
    dress(this.collectButton, 'btn');
    this.collectButton.addEventListener('click', () => { this.closeBox(); });
    this.hide();
  }

  get open(): boolean { return !this.root.hidden; }

  show(taken: readonly string[]): void {
    this.taking = null;
    this.box.hidden = true;
    this.list.hidden = false;
    this.root.hidden = false;
    this.update(taken);
  }

  hide(): void { this.root.hidden = true; }

  /** A tick stands in place of a taken pack's price. */
  update(taken: readonly string[]): void {
    for (const r of this.rows) {
      const got = taken.includes(r.pack.id);
      r.buy.hidden = got;
      r.got.hidden = !got;
    }
  }

  /** A pack's coins, for their flight into the credits. */
  heapOf(id: string): HTMLElement { return this.rows.find((r) => r.pack.id === id)!.heap; }

  private openBox(pack: Pack): void {
    this.taking = pack;
    this.boxSum.textContent = `+${sum(pack.credits)}`;
    this.collectButton.textContent = `Collect ${sum(pack.credits)}`;
    this.list.hidden = true;
    this.box.hidden = false;
    deafen(this.collectButton); // it lies on the last pack's price
  }

  /** Closes the box and pays its pack; false when none is open (the close button then leaves the shop). */
  closeBox(): boolean {
    const pack = this.taking;
    if (!pack) return false;
    this.taking = null;
    this.box.hidden = true;
    this.list.hidden = false;
    for (const r of this.rows) deafen(r.buy); // the last pack's price lies under Collect's corner
    this.collect(pack);
    return true;
  }
}
