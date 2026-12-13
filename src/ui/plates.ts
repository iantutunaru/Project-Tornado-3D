// The kit's plates (TOR-T24-Q16): the painted button, panel and goal plate, stretched to any size with their corners
// kept. A CSS border-image shows hairlines between its nine slices when the page is drawn at a fractional scale (TOR-T24
// chat 5), and the game's column is a fraction of a pixel wide on most screens, so each plate is drawn once into one
// picture at the element's size; the border-image stands in until that picture is ready.
import adPanelUrl from './kit/panel_ad.webp';
import btnUrl from './kit/btn.webp';
import panelUrl from './kit/panel.webp';
import slipUrl from './kit/slip.webp';
import { ends, slices } from './slices.ts';

export interface Plate {
  url: string;
  /** The corner's side in the picture, pixels. */
  cut: number;
  /** The corner's side on the page, CSS pixels. */
  edge: number;
}

/** A plate with shaped ends: as tall as its element, its ends keep their shape, its middle stretches. */
export interface Strip {
  url: string;
  /** The ends' share of the picture's width. */
  left: number;
  right: number;
}

export const PLATES = {
  btn: { url: btnUrl, cut: 62, edge: 22 },
  panel: { url: panelUrl, cut: 63, edge: 26 },
  /** The panel's picture on a small card: the corners shrink with it (TOR-T24 chat 5). */
  smallPanel: { url: panelUrl, cut: 63, edge: 15 },
  /** Every ad button's plate: the small panel in purple, the mock ad's own sky (TOR-T33-Q14, Q19). */
  adPanel: { url: adPanelUrl, cut: 63, edge: 15 },
  /** The call's frame, smaller still (TOR-T03-Q8). */
  callPanel: { url: panelUrl, cut: 63, edge: 13 },
  /** The order slip: its bitten left end; its stub, the row of holes and its bitten right end (TOR-T24-Q26). */
  slip: { url: slipUrl, left: 0.12, right: 0.3 },
} satisfies Record<string, Plate | Strip>;
export type PlateName = keyof typeof PLATES;
/** The plates' pictures, each once (TOR-T28-Q5: fetched early, src/ui/warmPictures.ts). */
export const PLATE_URLS: readonly string[] = [...new Set(Object.values(PLATES).map((p) => p.url))];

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
    const plate: Plate | Strip = PLATES[name];
    p = picture(plate.url).then((img) => new Promise<string>((done, failed) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext('2d');
      if (!c) { failed(new Error('no 2d canvas')); return; }
      c.imageSmoothingQuality = 'high';
      const nine = 'cut' in plate;
      const rows = nine ? slices(img.height, h, plate.cut, Math.round(plate.edge * ratio)) : [{ from: [0, img.height], to: [0, h] }];
      const cols = nine ? slices(img.width, w, plate.cut, Math.round(plate.edge * ratio)) : ends(img.width, w, plate.left, plate.right, h / img.height);
      for (const y of rows) {
        for (const x of cols) {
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
  const plate: Plate | Strip = PLATES[name];
  el.classList.add('plate');
  // The stand-in: a nine-slice border-image, or the whole picture stretched for a strip.
  if ('cut' in plate) el.style.borderImage = `url(${plate.url}) ${plate.cut} fill / ${plate.edge}px stretch`;
  else el.style.backgroundImage = `url(${plate.url})`;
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
    }, () => undefined); // the stand-in stays
  };
  new ResizeObserver(fit).observe(el, { box: 'border-box' });
  fit();
}
