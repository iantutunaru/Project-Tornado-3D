// The looks' small pictures (TOR-T27-Q9, Q12), for the looks screen's tiles and the win card's line: a hat on the cat's puppet
// from the antennae to the shoulders (sheet 1's hat tiles), and a saucer look drawn by the game's own renderer through the port
// main.ts hands in (src/view/saucerPicture.ts). Page only: it loads the hats' pictures.
import { hatSheets } from './hatPictures.ts';
import { HATS } from './hats.ts';
import { catReady, CatView } from './catView.ts';
import { el } from './parts.ts';
import { CAT, Puppet, STAGE } from './puppet.ts';

/** How the page draws a saucer look: the look's id, the hat the cat in its dome wears ('none' for none), `px` pixels square;
 * null while the dome's poses are not in yet. */
export type SaucerArt = (id: string, hat: string, px: number) => Promise<HTMLCanvasElement | null>;

/** The cat's picture is tried again this often while its parts load, ms, and this many times. */
const RETRY = 100;
const TRIES = 60;

/** The cat wearing a hat ('none' for none), still, its square's top `side` CSS px down the box: a box `side` px square shows the
 * antennae and the hat to the shoulders. */
export function hatCat(parent: HTMLElement, hatId: string, side: number): HTMLElement {
  const box = el('div', 'hat-cat', parent);
  box.style.width = box.style.height = `${side}px`;
  const k = (side * 1.07) / CAT; // CSS px a cat px: the square a little wider than the box, so the cat's shoulders fill it
  const view = new CatView(box);
  view.fit(STAGE * k);
  view.canvas.style.left = `${(side - STAGE * k) / 2}px`;
  view.canvas.style.top = `${(-(STAGE - CAT) / 2 - 10) * k}px`;
  view.canvas.style.transform = 'none';
  const cat = new Puppet();
  const hat = HATS[hatId];
  cat.hat = null;
  cat.step(1.2); // settled on its idle pose
  let tries = 0;
  const paint = (): void => {
    if (!catReady() && tries++ < TRIES) { setTimeout(paint, RETRY); return; }
    view.draw(cat);
  };
  if (hat) void hatSheets(hat.id).then((sheets) => { cat.hat = { hat, sheets }; paint(); });
  else paint();
  return box;
}

/** An empty box `side` CSS px square for a saucer look's picture. */
export function saucerBox(parent: HTMLElement, side: number): HTMLElement {
  const box = el('div', 'saucer-pic', parent);
  box.style.width = box.style.height = `${side}px`;
  return box;
}

/** Draws a saucer look's picture into its box (`art`); false, and the box left as it was, while the page cannot yet. */
export async function drawSaucer(box: HTMLElement, art: SaucerArt, id: string, hat: string): Promise<boolean> {
  const side = parseFloat(box.style.width);
  const c = await art(id, hat, Math.round(side * Math.min(3, devicePixelRatio)));
  if (!c) return false;
  c.style.width = c.style.height = `${side}px`;
  box.replaceChildren(c);
  return true;
}
