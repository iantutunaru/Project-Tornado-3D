// The row on top of home, the cards and the Upgrades screen (TOR-T25-Q1, Q2): the credits, and that screen's small
// buttons. A win's pay flies into the credits as coins (TOR-T25-Q4, Q5); nothing waits for it.
import { button, deafen, el, icon, mark, roundButton } from './parts.ts';

/** Which screen the row stands on; `offer` is the Upgrades screen opened between two levels, which closes by its main button. */
export type BarMode = 'home' | 'card' | 'upgrades' | 'offer' | 'shop' | 'album' | 'levels' | 'looks';

/** The flight: how many coins, how long each flies and how far apart they leave, ms (about 1 s in all, TOR-T25-Q5). */
const COINS = 8;
const FLY = 480;
const APART = 60;
/** The coins leave once the card has been seen. */
const WAIT = 250;

export class TopBar {
  private readonly root: HTMLElement;
  private readonly row: HTMLDivElement;
  readonly homeButton: HTMLButtonElement;
  /** The credits: on home and on the Upgrades screen opened from home a tap opens the shop. */
  readonly credits: HTMLButtonElement;
  readonly settingsButton: HTMLButtonElement;
  readonly closeButton: HTMLButtonElement;
  private readonly sum: HTMLSpanElement;
  private readonly coin: HTMLElement;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private flying: HTMLElement[] = [];
  private held = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.row = el('div', 'top-bar', root);
    this.homeButton = roundButton('home', this.row, 'go-home', 'Home');
    mark(this.homeButton);
    this.credits = button('pill t', this.row, 'credits');
    this.coin = icon('coin', this.credits);
    this.sum = el('span', '', this.credits);
    icon('plus', this.credits);
    this.settingsButton = roundButton('gear', this.row, 'settings', 'Settings');
    this.closeButton = roundButton('close', this.row, 'upgrades-close', 'Close');
    this.hide();
  }

  /** Shows the row for a screen with the credits as held. */
  show(mode: BarMode, credits: number): void {
    this.settle();
    this.row.dataset.mode = mode;
    this.credits.disabled = mode !== 'home' && mode !== 'upgrades'; // elsewhere it only shows the sum
    this.row.hidden = false;
    this.set(credits);
  }

  hide(): void {
    this.settle();
    this.row.hidden = true;
  }

  /** After a close: the gear, or the next screen's close, lies where the tap was. */
  deafen(): void {
    deafen(this.settingsButton);
    deafen(this.closeButton);
  }

  /** The credits as held, at once. */
  set(credits: number): void {
    this.settle();
    this.held = credits;
    this.write(credits);
  }

  private write(n: number): void {
    this.sum.textContent = n.toLocaleString('en-US');
    this.credits.setAttribute('aria-label', `${n} credits`);
  }

  /** An upgrade can be paid for: the green mark on the home button (TOR-T25-Q2). */
  setMark(on: boolean): void { this.homeButton.classList.toggle('marked', on); }

  /** Coins fly from an element into the credits, which count up to `credits` as they land. */
  fly(from: HTMLElement, credits: number): void {
    if (credits === this.held) return; // nothing paid, no coins (a replay's Pay +0, TOR-T34-Q14)
    this.flown++;
    const before = this.held;
    this.held = credits;
    for (let k = 0; k < COINS; k++) {
      this.later(WAIT + k * APART, () => this.launch(from, k));
      this.later(WAIT + k * APART + FLY, () => {
        this.write(Math.round(before + ((credits - before) * (k + 1)) / COINS));
        this.coin.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 120 });
      });
    }
  }

  private launch(from: HTMLElement, k: number): void {
    const page = this.root.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = this.coin.getBoundingClientRect();
    if (a.width === 0 || b.width === 0) return;
    const c = el('i', 'fly-coin', this.root);
    this.flying.push(c);
    const spread = (((k * 37) % COINS) / (COINS - 1) - 0.5) * a.width * 0.8;
    const x0 = a.left + a.width / 2 + spread - page.left;
    const y0 = a.top + a.height / 2 - page.top;
    const x1 = b.left + b.width / 2 - page.left;
    const y1 = b.top + b.height / 2 - page.top;
    const at = (x: number, y: number, s: number): string => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`;
    c.animate([
      { transform: at(x0, y0, 0.6) },
      { transform: at(x0 + (x1 - x0) * 0.25 + spread * 0.5, y0 + (y1 - y0) * 0.35, 1.1), offset: 0.45 },
      { transform: at(x1, y1, 1) },
    ], { duration: FLY, easing: 'ease-in' }).onfinish = () => c.remove();
  }

  private flown = 0;
  /** How many flights started on this page (the test hook's `flights`). */
  get flights(): number { return this.flown; }

  private later(ms: number, f: () => void): void { this.timers.push(setTimeout(f, ms)); }

  /** Ends a flight: the coins go and the credits stand at their sum. */
  private settle(): void {
    if (!this.timers.length) return;
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    for (const c of this.flying) c.remove();
    this.flying = [];
    this.write(this.held);
  }
}
