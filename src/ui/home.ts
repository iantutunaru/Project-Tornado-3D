// Home (TOR-T25-Q1, layout C): the cat's den is the whole screen, the cat big in front; the name, Play with the level
// under the credits' row (topBar.ts) and the stars won by it (TOR-T30-Q6), the race's card, and the ways to the upgrades, the shop, the album
// and the level chooser (levels.ts; its tile with a star, TOR-T34-Q7); the looks screen (looks.ts) by a round hat button beside
// the cat and a tap on the cat, the button with the green mark while an open look is not yet seen (TOR-T27-Q4).
import { CatView } from './catView.ts';
import { button, el, gameName, icon, mark } from './parts.ts';
import strawHat from './pilot/hat_straw.webp';
import { eyesAt } from './pilot.ts';
import { dress } from './plates.ts';
import { CAT, Puppet, STAGE } from './puppet.ts';
import { starIcon } from './starRow.ts';

/** The cat reaches this far under its room, CSS px, behind the level's line, so its body never ends in the open; its
 * width at most this share of the screen's; smaller than the last it is not drawn. */
const CAT_UNDER = 62;
const CAT_WIDE = 0.76;
const CAT_LEAST = 70;

export class HomeScreen {
  private readonly root: HTMLDivElement;
  private readonly room: HTMLDivElement;
  private readonly cat = new Puppet();
  private readonly view: CatView;
  private readonly level: HTMLDivElement;
  readonly playButton: HTMLButtonElement;
  readonly upgradesButton: HTMLButtonElement;
  readonly shopButton: HTMLButtonElement;
  readonly albumButton: HTMLButtonElement;
  readonly levelsButton: HTMLButtonElement;
  /** The looks screen's way: the round hat button; the cat's own tap is `onCat`. */
  readonly looksButton: HTMLButtonElement;
  onCat: () => void = () => {};
  /** Where the race draws its card (src/race/screens.ts). */
  readonly race: HTMLDivElement;
  /** How many cards the album has not shown yet (TOR-T25-Q11). */
  private readonly fresh: HTMLElement;
  private t = 0;

  constructor(root: HTMLElement) {
    this.root = el('div', 'overlay home', root);
    gameName(this.root);
    this.room = el('div', 'home-cat', this.root);
    this.view = new CatView(this.room);
    /** A tap this close to the cat's drawn pixels counts as on the cat, CSS px (its antennae are thin). */
    const near = 12;
    this.view.canvas.addEventListener('click', (e) => { if (this.view.hits(e.clientX, e.clientY, near)) this.onCat(); });
    this.looksButton = button('round home-looks', this.room, 'looks');
    this.looksButton.setAttribute('aria-label', 'Looks');
    el('i', 'ic', this.looksButton).style.backgroundImage = `url(${strawHat})`;
    mark(this.looksButton);
    const low = el('div', 'home-low', this.root);
    this.level = el('div', 'home-level t', low);
    this.playButton = button('btn t', low, 'play', 'Play');
    dress(this.playButton, 'btn');
    this.race = el('div', 'race-slot', low);
    const tiles = el('div', 'tiles', low);
    const tile = (id: string, pic: string, words: string): HTMLButtonElement => {
      const b = button('tile t', tiles, id);
      icon(pic, b);
      el('span', '', b, words);
      dress(b, 'smallPanel');
      return b;
    };
    this.upgradesButton = tile('upgrades', 'size', 'Upgrades');
    mark(this.upgradesButton);
    this.shopButton = tile('shop', 'shop', 'Shop');
    this.albumButton = tile('album', 'album', 'Album');
    this.fresh = el('b', 'fresh-count', this.albumButton);
    this.levelsButton = tile('levels', 'star', 'Levels');
    starIcon(this.levelsButton.querySelector<HTMLElement>('.ic-star')!);
    new ResizeObserver(() => this.fit()).observe(this.room);
    this.hide();
  }

  get open(): boolean { return !this.root.hidden; }

  /** `stars`: the total won, by the level's line once there is one. */
  show(level: number, stars: number): void {
    this.level.replaceChildren(`Level ${level}`);
    if (stars > 0) {
      const total = el('span', 'home-stars', this.level);
      starIcon(total);
      total.append(String(stars));
      total.setAttribute('aria-label', `${stars} stars`);
    }
    this.root.hidden = false;
    this.fit();
  }

  hide(): void { this.root.hidden = true; }

  /** An upgrade can be paid for (TOR-T25-Q2). */
  setMark(on: boolean): void { this.upgradesButton.classList.toggle('marked', on); }

  /** An open look not yet seen on the looks screen (TOR-T27-Q4). */
  setLooksMark(on: boolean): void { this.looksButton.classList.toggle('marked', on); }

  setNewCards(n: number): void {
    this.fresh.hidden = n === 0;
    this.fresh.textContent = String(n);
    this.albumButton.setAttribute('aria-label', n ? `Album, ${n} new` : 'Album');
  }

  private fit(): void {
    if (!this.open) return;
    const side = Math.min(this.room.clientHeight + CAT_UNDER, this.root.clientWidth * CAT_WIDE);
    this.view.canvas.hidden = side < CAT_LEAST;
    if (this.view.canvas.hidden) return;
    const stage = (side * STAGE) / CAT;
    this.view.fit(stage);
    this.view.canvas.style.bottom = `${-CAT_UNDER - (stage - side) / 2}px`;
    this.view.draw(this.cat); // a canvas is cleared by its new size
  }

  /** Each frame on home, `dt` in seconds: the cat breathes and blinks. */
  frame(dt: number): void {
    if (!this.open) return;
    this.t += dt;
    this.cat.open = eyesAt('idle', this.t);
    this.cat.step(dt);
    if (!this.view.canvas.hidden) this.view.draw(this.cat);
  }
}
