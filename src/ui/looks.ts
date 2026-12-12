// The looks screen (TOR-T27-Q4, Q9; sheet 1's layout A, art/sheets/TOR-T27-looks.ts): reached from home by the round hat
// button beside the cat or a tap on the cat. Over the tiles the cat in its saucer as worn; then two rows by kind, saucers above
// hats, each free look first. A locked tile is dimmed with its lock and star count and takes no tap; the worn one has the gold
// ring and a tick; an open one not yet seen the green mark. A tap on an open tile wears it at once (TOR-T27-Q5: a new look is
// worn only by the player's own pick). The credits' row over it has only its close (topBar.ts, mode `looks`).
import { isOpen, looksOf, type Look, type LookKind } from '../meta/looks.ts';
import { drawSaucer, hatCat, saucerBox, type SaucerArt } from './lookArt.ts';
import { button, el, icon, mark } from './parts.ts';
import { dress } from './plates.ts';
import { starIcon } from './starRow.ts';

/** The cat in its saucer over the tiles, and a tile's picture, CSS px. */
const PREVIEW = 200;
const SAUCER_PIC = 76;
const HAT_PIC = 78;
/** The stars in all: 20 levels of 3. */
const ALL_STARS = 60;

export interface Worn { saucer: string; hat: string }

interface Tile { look: Look; button: HTMLButtonElement; foot: HTMLElement;
  /** A saucer's picture box, and whether its picture is drawn or being drawn (it waits for the dome's poses). */
  pic: HTMLElement | null; drawn: boolean }

export class LooksScreen {
  private readonly root: HTMLDivElement;
  private readonly total: HTMLElement;
  private readonly preview: HTMLDivElement;
  private readonly tiles: Tile[] = [];
  private worn: Worn = { saucer: 'teal', hat: 'none' };
  /** Which preview is drawn or being drawn, so a late one never covers a newer pick. */
  private shown = '';
  private readonly art: SaucerArt;

  /** `art` draws a saucer look; `pick`: an open tile was tapped. */
  constructor(root: HTMLElement, art: SaucerArt, pick: (look: Look) => void) {
    this.art = art;
    this.root = el('div', 'overlay chooser looks', root);
    const head = el('div', 'head chooser-head', this.root, 'Looks');
    this.total = el('small', '', head);
    this.preview = el('div', 'looks-preview', this.root);
    for (const [kind, title] of [['saucer', 'Saucers'], ['hat', 'Hats']] as const) {
      el('div', 'head lk-row-head', this.root, title);
      const grid = el('div', 'chooser-grid lk-grid', this.root);
      for (const look of looksOf(kind)) this.tiles.push(this.tile(grid, look, pick));
    }
    this.hide();
  }

  private tile(grid: HTMLElement, look: Look, pick: (look: Look) => void): Tile {
    const b = button('lk t', grid, `look-${look.kind}-${look.id}`);
    const pic = look.kind === 'saucer' ? saucerBox(b, SAUCER_PIC) : null;
    if (!pic) hatCat(b, look.id, HAT_PIC);
    const foot = el('span', 'lk-foot', b);
    icon('tick', b);
    mark(b);
    dress(b, 'smallPanel');
    b.addEventListener('click', () => { if (!b.disabled) pick(look); }); // a click on a locked tile's picture still reaches it in some browsers
    return { look, button: b, foot, pic, drawn: false };
  }

  get open(): boolean { return !this.root.hidden; }

  /** `stars`: the total won; `unseen`: the open looks' ids not shown open before, which carry the green mark. */
  show(stars: number, worn: Worn, unseen: readonly string[]): void {
    this.total.replaceChildren();
    starIcon(this.total);
    this.total.append(`${stars} of ${ALL_STARS}`);
    for (const { look, button: b, foot } of this.tiles) {
      const shut = !isOpen(look, stars);
      b.classList.toggle('shut', shut);
      b.disabled = shut; // a locked tile takes no tap and makes no sound
      b.classList.toggle('marked', unseen.includes(look.id));
      foot.replaceChildren();
      if (shut) {
        icon('lock', foot);
        starIcon(foot);
        foot.append(String(look.at));
      } else foot.append(look.name);
      b.setAttribute('aria-label', shut ? `${look.name}, ${look.at} stars` : look.name);
    }
    this.root.hidden = false;
    this.drawTiles();
    this.setWorn(worn);
  }

  /** Draws what could not be drawn yet: the page calls it once the dome's poses are in, in case the screen opened before. */
  refresh(): void {
    if (!this.open) return;
    this.drawTiles();
    this.setWorn(this.worn);
  }

  /** The saucer tiles' pictures not yet drawn: each waits for the dome's poses (a false from drawSaucer), and is tried again. */
  private drawTiles(): void {
    for (const t of this.tiles) {
      if (!t.pic || t.drawn) continue;
      t.drawn = true;
      drawSaucer(t.pic, this.art, t.look.id, 'none').then((ok) => { t.drawn = ok; }, () => { t.drawn = false; });
    }
  }

  /** What is worn: the ring and tick on its tiles, and the cat in its saucer over them. */
  setWorn(worn: Worn): void {
    this.worn = { ...worn };
    for (const { look, button: b } of this.tiles) b.classList.toggle('worn', look.id === this.worn[look.kind as LookKind]);
    const key = `${worn.saucer},${worn.hat}`;
    if (key === this.shown) return;
    this.shown = key;
    const lost = (): void => { if (this.shown === key) this.shown = ''; }; // not drawn: the next show or refresh tries again
    this.art(worn.saucer, worn.hat, Math.round(PREVIEW * Math.min(3, devicePixelRatio))).then((c) => {
      if (!c) { lost(); return; }
      if (this.shown !== key) return; // a newer pick is drawn or being drawn
      c.style.width = c.style.height = `${PREVIEW}px`;
      this.preview.replaceChildren(c);
    }, lost);
  }

  hide(): void { this.root.hidden = true; }
}
