// TOR-T29 chat 2b: the itch.io page's banner (banner.html): the cover's sky and field, the game's own logo and the cat,
// centred together as one group.
import '../../../src/ui/style.css';
import { el, gameName } from '../../../src/ui/parts';
import catCheer from './pieces/cat_cheer.webp';
import tileFarm from './theme/tile_farm.png';
import tileSaucers from './theme/tile_saucers.png';
import tileSaucersGreen from './theme/tile_saucers_green.png';
import tileStars from './theme/tile_stars.png';

const q = new URLSearchParams(location.search);
const cover = document.getElementById('cover')!;
const layer = (cls: string, css: Partial<CSSStyleDeclaration> = {}): HTMLElement => {
  const e = el('div', cls, cover);
  Object.assign(e.style, css);
  return e;
};
// ?bg=stars|saucers|saucers_green|farm (chat 2c, the user's comment on TOR-T29-Q12): the page's own background tile in
// place of the sky and field, in the phase itch.io draws it, so the banner runs on into the page with no edge. itch.io puts the tile on
// #wrapper at "50% 0" (centred, from the top) and the 960 px banner centred at the wrapper's top (read on Sushi Parade's
// live page): a tile's left edge then falls (480 - w / 2) mod w px into the banner, and its top at the banner's top.
// The tile is drawn at its own 1x size, as the page draws it, whatever the shot's scale.
const bg = q.get('bg');
const tiles: Record<string, string> = { stars: tileStars, saucers: tileSaucers, saucers_green: tileSaucersGreen, farm: tileFarm };
if (bg && !tiles[bg]) throw new Error(`no tile ${bg}`);
const tileReady = new Promise<void>((done) => {
  if (!bg) { layer('cv-sky'); layer('cv-field'); done(); return; }
  const img = new Image();
  img.onload = () => {
    const w = img.naturalWidth;
    const x = (((480 - w / 2) % w) + w) % w;
    Object.assign(cover.style, { backgroundImage: `url(${tiles[bg]})`, backgroundRepeat: 'repeat',
      backgroundSize: `${w}px ${img.naturalHeight}px`, backgroundPosition: `${x}px 0px` });
    done();
  };
  img.src = tiles[bg];
});
const scale = Number(q.get('logo') ?? 1.2);
const box = el('div', 'cv-logo-box', cover);
box.style.transform = `scale(${scale})`;
gameName(box);
// The cat picture is 520 x 501 (frame.ts); its height sets its width.
const catH = Number(q.get('cat') ?? 250);
const catW = Math.round(catH * 520 / 501);
const gap = 10;
Promise.all([document.fonts.ready, tileReady]).then(() => {
  // The logo's whole extent, its saucer included (the saucer sits outside the plate's box), already scaled.
  const rs = [box, ...box.querySelectorAll('*')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const x0 = Math.min(...rs.map((r) => r.left)), x1 = Math.max(...rs.map((r) => r.right));
  const y0 = Math.min(...rs.map((r) => r.top)), y1 = Math.max(...rs.map((r) => r.bottom));
  const left = Math.round((960 - (x1 - x0 + gap + catW)) / 2);
  box.style.left = `${left - x0}px`;
  box.style.top = `${Math.round((300 - (y1 - y0)) / 2 - y0 - 8)}px`;
  layer('cv-cat', { backgroundImage: `url(${catCheer})`, left: `${left + Math.round(x1 - x0) + gap}px`, top: `${300 - catH + 4}px`,
    width: `${catW}px`, height: `${catH}px` });
  (window as unknown as { coverReady: boolean }).coverReady = true;
});
