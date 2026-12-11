// The Upgrades screen (TOR-T25-Q2, Q6): a row for each upgrade with its five pips, what it gives now and next, and its
// price, which one tap pays. Opened from home it closes by the top row's button; opened by itself between two levels it
// has the next level's button.
import { canBuy, nextPrice, UPGRADE_IDS, UPGRADE_TOP, type UpgradeId, type Wallet } from '../meta/economy.ts';
import { givesText } from './gives.ts';
import { button, el, icon } from './parts.ts';
import { dress } from './plates.ts';

const ROWS: Record<UpgradeId, { name: string; pic: string }> = {
  startSize: { name: 'Start size', pic: 'size' },
  speed: { name: 'Speed', pic: 'speed' },
  time: { name: 'Extra time', pic: 'time' },
};

interface Row { id: UpgradeId; pips: HTMLElement[]; gives: HTMLElement; buy: HTMLButtonElement; price: HTMLElement; full: HTMLElement }

export interface UpgradesCalls {
  /** A tap on a price in reach: the host pays it and calls `update`. */
  buy(id: UpgradeId): void;
  /** A tap on a price out of reach: the shop (TOR-T25-Q6). */
  short(): void;
}

/** Opened by itself, the screen takes no tap on its button for this long, ms: quick taps on the cards before it ran through it
 * unseen (TOR-T25-Q20). */
const DEAF = 500;

export class UpgradesScreen {
  private readonly root: HTMLDivElement;
  private readonly rows: Row[];
  /** The next level's button, only when the screen opened between two levels. */
  readonly nextButton: HTMLButtonElement;
  private wallet: Readonly<Wallet> | null = null;

  constructor(root: HTMLElement, calls: UpgradesCalls) {
    this.root = el('div', 'overlay upgrades', root);
    el('div', 'head upgrades-head', this.root, 'Upgrades');
    this.rows = UPGRADE_IDS.map((id) => {
      const row = el('div', 'up-row', this.root);
      dress(row, 'smallPanel');
      icon(ROWS[id].pic, row);
      const text = el('div', 'up-text t', row);
      el('span', '', text, ROWS[id].name);
      const line = el('span', 'pips', text);
      const pips = Array.from({ length: UPGRADE_TOP }, () => el('i', '', line));
      const gives = el('small', '', text);
      const buy = button('up-buy t', row, `buy-${id}`);
      dress(buy, 'btn');
      icon('coin', buy);
      const price = el('span', '', buy);
      const full = icon('tick', row);
      buy.addEventListener('click', () => {
        if (this.wallet && canBuy(this.wallet, id)) calls.buy(id);
        else calls.short();
      });
      return { id, pips, gives, buy, price, full };
    });
    this.nextButton = button('btn t', this.root, 'upgrades-next', 'Next level');
    dress(this.nextButton, 'btn');
    this.hide();
  }

  get open(): boolean { return !this.root.hidden; }

  /** `next` is true between two levels; `itself` when no tap asked for the screen. */
  show(wallet: Readonly<Wallet>, next: boolean, itself = false): void {
    this.nextButton.hidden = !next;
    if (itself) {
      this.nextButton.style.pointerEvents = 'none';
      setTimeout(() => { this.nextButton.style.pointerEvents = ''; }, DEAF);
    }
    this.root.hidden = false;
    this.update(wallet);
  }

  hide(): void { this.root.hidden = true; }

  /** The rows as the wallet stands; the pip just bought pops. */
  update(wallet: Readonly<Wallet>, bought?: UpgradeId): void {
    this.wallet = wallet;
    for (const r of this.rows) {
      const n = wallet.upgrades[r.id];
      const price = nextPrice(wallet.upgrades, r.id);
      r.pips.forEach((p, k) => p.classList.toggle('on', k < n));
      r.gives.textContent = givesText(r.id, n);
      r.buy.hidden = price === null;
      r.full.hidden = price !== null;
      r.price.textContent = String(price ?? '');
      r.buy.setAttribute('aria-label', `${ROWS[r.id].name}, ${price} credits`);
      r.buy.classList.toggle('poor', !canBuy(wallet, r.id));
      if (r.id === bought) r.pips[n - 1]?.animate([{ transform: 'scale(1, 2.4)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], { duration: 380, easing: 'ease-out' });
    }
  }
}
