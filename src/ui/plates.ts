// The kit's plates (TOR-T24-Q16): the painted button, panel and goal plate, stretched to any size with their corners
// kept. A CSS border-image shows hairlines between its nine slices when the page is drawn at a fractional scale (TOR-T24
// chat 5), and the game's column is a fraction of a pixel wide on most screens, so each plate is drawn once into one
// picture at the element's size; the border-image stands in until that picture is ready.
import btnUrl from './kit/btn.webp';
import panelUrl from './kit/panel.webp';
import { slices } from './slices.ts';

export interface Plate {
  url: string;
  /** The corner's side in the picture, pixels. */
  cut: number;
  /** The corner's side on the page, CSS pixels. */
  edge: number;
}

export const PLATES = {
  btn: { url: btnUrl, cut: 62, edge: 22 },
  panel: { url: panelUrl, cut: 63, edge: 26 },
  /** The panel's picture on a small card: the corners shrink with it (TOR-T24 chat 5). */
  smallPanel: { url: panelUrl, cut: 63, edge: 15 },
} satisfies Record<string, Plate>;
export type PlateName = keyof typeof PLATES;

const pictures = new Map<string, Promise<HTMLImageElement>>();
function picture(url: string): Promise<HTMLImageElement> {
  let p = pictures.get(url);
  if (!p) {
    const img = new Image();
    img.src = url;
    p = img.decode().then(() => img);
    pictures.set(url, p);
  }
  return p;
}

/** The plates already drawn, by name and size in device pixels: home's button and the card's share one. */
const drawn = new Map<string, Promise<string>>();
function draw(name: PlateName, w: number, h: number, ratio: number): Promise<string> {
  const key = `${name} ${w}x${h}@${ratio}`;
  let p = drawn.get(key);
  if (!p) {
    const { url, cut, edge } = PLATES[name];
    p = picture(url).then((img) => new Promise<string>((done, failed) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext('2d');
      if (!c) { failed(new Error('no 2d canvas')); return; }
      c.imageSmoothingQuality = 'high';
      for (const y of slices(img.height, h, cut, Math.round(edge * ratio))) {
        for (const x of slices(img.width, w, cut, Math.round(edge * ratio))) {
          if (x.to[1] <= 0 || y.to[1] <= 0) continue;
          c.drawImage(img, x.from[0], y.from[0], x.from[1], y.from[1], x.to[0], y.to[0], x.to[1], y.to[1]);
        }
      }
      canvas.toBlob((b) => b ? done(URL.createObjectURL(b)) : failed(new Error('no picture from the canvas')));
    }));
    drawn.set(key, p);
  }
  return p;
}

/** Dresses an element in a plate and keeps it fitted as the element's size changes. */
export function dress(el: HTMLElement, name: PlateName): void {
  const { url, cut, edge } = PLATES[name];
  el.classList.add('plate');
  el.style.borderImage = `url(${url}) ${cut} fill / ${edge}px stretch`;
  let shown = '';
  const fit = (): void => {
    const ratio = Math.min(3, Math.max(2, devicePixelRatio));
    const w = Math.round(el.offsetWidth * ratio);
    const h = Math.round(el.offsetHeight * ratio);
    if (w < 2 || h < 2 || `${w}x${h}` === shown) return; // hidden, or fitted already
    shown = `${w}x${h}`;
    const mine = shown;
    draw(name, w, h, ratio).then((src) => {
      if (mine !== shown) return; // the size changed while this one was drawn
      el.style.borderImage = 'none';
      el.style.backgroundImage = `url(${src})`;
    }, () => undefined); // the border-image stays
  };
  new ResizeObserver(fit).observe(el, { box: 'border-box' });
  fit();
}
