// TOR-T29 chat 3d: the GitHub social preview's options (social.html), 1280 x 640. Each is a few layers, as the cover's:
//   A  Sushi Parade's social card: the logo and the cat on the page's pattern, two game screens beside them
//   B  the cover (TOR-T29-Q6) made wide: the night sky and field, the logo, the cat, the game on a tilted phone
//   C  the trailer's frame: the logo, one game screen upright in the middle, the cat
import '../../../src/ui/style.css';
import { el, gameName } from '../../../src/ui/parts';
import shotFarmer from '../../../page/screenshots/1-level-1-old-farmer.png';
import shotTractor from '../../../page/screenshots/2-level-12-tractor.png';
import shotBarn from '../../../page/screenshots/3-level-20-barn.png';
import catCheer from './pieces/cat_cheer.webp';
import tileSaucers from './theme/tile_saucers.png';

const opt = (new URLSearchParams(location.search).get('opt') ?? 'A').toUpperCase();
const cover = document.getElementById('cover')!;
const layer = (cls: string, css: Partial<CSSStyleDeclaration> = {}): HTMLElement => {
  const e = el('div', cls, cover);
  Object.assign(e.style, css);
  return e;
};
const px = (n: number): string => `${Math.round(n)}px`;

/** Set once the logo is in its place: the logo is measured only after its font has loaded. */
let placed: Promise<void> = Promise.resolve();

/** The game's logo at a scale, its whole extent (the saucer sits outside the plate's box) centred on (cx, cy). It is
 *  built at once, which asks for the font, and measured and moved once the font is there (as banner.ts does): measured
 *  in the fallback font it would sit a few px off. */
function logo(cx: number, cy: number, scale: number): void {
  const box = el('div', 'cv-logo-box', cover);
  box.style.transform = `scale(${scale})`;
  gameName(box);
  placed = Promise.all([document.fonts.load('700 46px Fredoka'), document.fonts.ready]).then(() => centre(box, cx, cy));
}

function centre(box: HTMLElement, cx: number, cy: number): void {
  const rs = [box, ...box.querySelectorAll('*')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const x0 = Math.min(...rs.map((r) => r.left)), x1 = Math.max(...rs.map((r) => r.right));
  const y0 = Math.min(...rs.map((r) => r.top)), y1 = Math.max(...rs.map((r) => r.bottom));
  box.style.left = px(cx - (x0 + x1) / 2);
  box.style.top = px(cy - (y0 + y1) / 2);
}

/** The cheering cat (520 x 501), h px tall, centred on cx with its top at y. */
const cat = (cx: number, y: number, h: number): HTMLElement => {
  const w = h * 520 / 501;
  return layer('cv-cat', { backgroundImage: `url(${catCheer})`, left: px(cx - w / 2), top: px(y), width: px(w), height: px(h) });
};

/** A game screenshot (9:16), h px tall, its top left corner at (x, y). */
const screen = (cls: string, src: string, x: number, y: number, h: number): HTMLElement =>
  layer(cls, { backgroundImage: `url(${src})`, left: px(x), top: px(y), width: px(h * 9 / 16), height: px(h) });

{
  if (opt === 'A') {
    layer('cv-tile', { backgroundImage: `url(${tileSaucers})` });
    logo(288, 160, 1.5);
    cat(300, 335, 335);
    screen('cv-screen', shotFarmer, 618, 50, 540);
    screen('cv-screen', shotBarn, 942, 50, 540);
  } else if (opt === 'B') {
    layer('cv-sky');
    layer('cv-field');
    screen('cv-phone', shotTractor, 800, 34, 640);
    logo(390, 170, 1.9);
    cat(390, 322, 340);
  } else if (opt === 'C') {
    layer('cv-sky');
    layer('cv-field');
    logo(240, 250, 1.3);
    screen('cv-screen', shotBarn, 486, 26, 588);
    cat(1060, 262, 385);
  } else {
    throw new Error(`no option ${opt}`);
  }
  document.title = `social ${opt}`;
  placed.then(() => { (window as unknown as { coverReady: boolean }).coverReady = true; });
}
