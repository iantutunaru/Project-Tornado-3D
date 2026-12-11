// The album (TOR-T25-Q11, Q17): all 16 cards on one screen, the ones not held as dark outlines with a "?", and the new
// card that flies off over the level the first time the beam takes its thing.
import { CARDS, type Card } from '../meta/album.ts';
import { el } from './parts.ts';

/** A card as the album and the flight show it: the picture over the name. */
function drawCard(card: Card, parent: HTMLElement): { root: HTMLElement; pic: HTMLElement; name: HTMLElement } {
  const root = el('div', card.person ? 'ac person' : 'ac', parent);
  const pic = el('i', 'ac-pic', el('div', 'ac-back', root));
  return { root, pic, name: el('span', '', root, card.name) };
}

export class AlbumScreen {
  private readonly root: HTMLDivElement;
  private readonly count: HTMLElement;
  private readonly cards: { card: Card; root: HTMLElement; pic: HTMLElement; name: HTMLElement; drawn: boolean }[];
  /** A card's picture as a CSS url, or null until the models are in. */
  private readonly picture: (card: Card) => string | null;

  constructor(root: HTMLElement, picture: (card: Card) => string | null) {
    this.picture = picture;
    this.root = el('div', 'overlay upgrades album', root);
    const head = el('div', 'head album-head', this.root, 'Album');
    this.count = el('small', 't', head);
    const grid = el('div', 'album-grid', this.root);
    this.cards = CARDS.map((card) => ({ card, ...drawCard(card, grid), drawn: false }));
    this.hide();
  }

  get open(): boolean { return !this.root.hidden; }

  show(held: readonly string[], fresh: readonly string[]): void {
    this.count.textContent = `${held.length} of ${CARDS.length}`;
    for (const c of this.cards) {
      const have = held.includes(c.card.id);
      c.root.classList.toggle('no', !have);
      c.root.classList.toggle('fresh', fresh.includes(c.card.id));
      c.name.textContent = have ? c.card.name : '?';
    }
    this.root.hidden = false;
  }

  hide(): void { this.root.hidden = true; }

  /** Each frame while open: one picture that is still missing, so the screen opens at once and fills. */
  frame(): void {
    const c = this.cards.find((k) => !k.drawn);
    if (!this.open || !c) return;
    const url = this.picture(c.card);
    if (!url) return;
    c.pic.style.backgroundImage = url;
    c.drawn = true;
  }
}

/** A new card's flight, ms: it pops up over the saucer, stands, and flies off to the upper right (TOR-T25-Q11: about 1 s). */
const FLIGHT = 1050;
/** Cards taken close together leave this far apart. */
const APART = 420;

export class CardFlight {
  private readonly layer: HTMLDivElement;
  private readonly waiting: { card: Card; url: string }[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(root: HTMLElement) { this.layer = el('div', 'card-flight', root); }

  fly(card: Card, url: string): void {
    this.waiting.push({ card, url });
    if (this.timer === null) this.next();
  }

  /** The level is left: nothing of it flies on. */
  stop(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.waiting.length = 0;
    this.layer.replaceChildren();
  }

  private next(): void {
    const one = this.waiting.shift();
    if (!one) { this.timer = null; return; }
    const c = drawCard(one.card, this.layer);
    c.pic.style.backgroundImage = one.url;
    const w = this.layer.clientWidth;
    const h = this.layer.clientHeight;
    const at = (x: number, y: number, s: number, turn: number): string => `translate(${w * x}px, ${h * y}px) translate(-50%, -50%) scale(${s}) rotate(${turn}deg)`;
    c.root.animate([
      { transform: at(0.5, 0.45, 0.3, -14), opacity: 0.4, easing: 'cubic-bezier(0.2, 1.5, 0.5, 1)' },
      { transform: at(0.5, 0.4, 1, -4), opacity: 1, offset: 0.2 },
      { transform: at(0.5, 0.39, 1, -4), opacity: 1, offset: 0.5, easing: 'ease-in' },
      { transform: at(0.94, 0.02, 0.3, 26), opacity: 0.2 },
    ], { duration: FLIGHT, fill: 'both' }).onfinish = () => c.root.remove();
    this.timer = setTimeout(() => this.next(), APART);
  }
}
