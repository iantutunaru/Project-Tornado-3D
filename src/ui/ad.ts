// The mock rewarded ad (TOR-T25-Q9, Q13, Q14): the cat's used saucer lot, marked as a demo, for 5 s with a ring counting
// down. At its end it closes by itself and the reward comes at once; closed early it gives nothing. The host drives it
// frame by frame, so it stands still while the page is paused.
import { CatView } from './catView.ts';
import { el, roundButton } from './parts.ts';
import { CAT, Puppet, STAGE } from './puppet.ts';

/** How long the ad runs, seconds. */
export const AD_SECONDS = 5;
/** The cat's size as a share of the ad's height and at most of its width, and how much of it stands below the edge. */
const CAT_TALL = 0.45;
const CAT_WIDE = 0.77;
const CAT_UNDER = 0.2;

/** What the ad is watched for. */
export type AdMoment = 'double' | 'plus15';

export class AdScreen {
  private readonly root: HTMLDivElement;
  private readonly ring: HTMLElement;
  private readonly cat = new Puppet();
  private readonly view: CatView;
  readonly closeButton: HTMLButtonElement;
  private moment: AdMoment | null = null;
  private left = 0;
  private shown = -1;
  private readonly finished: (moment: AdMoment) => void;

  constructor(root: HTMLElement, calls: { finished(moment: AdMoment): void; closed(moment: AdMoment, left: number): void }) {
    this.finished = calls.finished;
    this.root = el('div', 'ad', root);
    // A press on the ad never reaches the drag surface under it.
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.view = new CatView(this.root);
    const head = el('div', 'head ad-head', this.root, 'Used');
    head.append(document.createElement('br'), 'saucers!');
    const price = el('div', 'ad-price t', this.root);
    el('s', '', price, '900');
    el('span', '', price, '99');
    el('div', 'ad-line t', this.root, 'Nine careful owners.');
    const top = el('div', 'ad-top', this.root);
    el('span', 'ad-tag', top, 'Demo ad');
    this.ring = el('span', 'ad-ring t', top);
    this.closeButton = roundButton('close', top, 'ad-close', 'Close');
    this.closeButton.addEventListener('click', () => {
      const m = this.moment;
      if (!m) return;
      const left = this.left;
      this.hide();
      calls.closed(m, left);
    });
    new ResizeObserver(() => this.fit()).observe(this.root);
    this.hide();
  }

  get open(): boolean { return this.moment !== null; }
  /** Seconds still to run. */
  get secondsLeft(): number { return this.left; }

  show(moment: AdMoment): void {
    this.moment = moment;
    this.left = AD_SECONDS;
    this.shown = -1;
    this.root.hidden = false;
    this.cat.set('idle');
    this.fit();
    this.cat.set('cheer');
    this.count();
  }

  private hide(): void {
    this.moment = null;
    this.root.hidden = true;
  }

  private fit(): void {
    if (this.root.hidden) return;
    const side = Math.min(this.root.clientHeight * CAT_TALL, this.root.clientWidth * CAT_WIDE);
    const stage = (side * STAGE) / CAT;
    this.view.fit(stage);
    this.view.canvas.style.bottom = `${-CAT_UNDER * side - (stage - side) / 2}px`;
    this.view.draw(this.cat);
  }

  private count(): void {
    this.ring.style.setProperty('--left', `${(100 * this.left) / AD_SECONDS}%`);
    const s = Math.ceil(this.left);
    if (s === this.shown) return;
    this.shown = s;
    this.ring.textContent = String(s);
  }

  /** Each frame, `dt` in seconds. */
  frame(dt: number): void {
    const m = this.moment;
    if (!m) return;
    this.left = Math.max(0, this.left - dt);
    if (this.left === 0) {
      this.hide();
      this.finished(m);
      return;
    }
    this.count();
    this.cat.step(dt);
    this.view.draw(this.cat);
  }
}
