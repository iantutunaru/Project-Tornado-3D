// TOR-T29 chat 2b: the itch.io page's banner (banner.html): the cover's sky and field, the game's own logo and the cat,
// centred together as one group.
import '../../../src/ui/style.css';
import { el, gameName } from '../../../src/ui/parts';
import catCheer from './pieces/cat_cheer.webp';

const q = new URLSearchParams(location.search);
const cover = document.getElementById('cover')!;
const layer = (cls: string, css: Partial<CSSStyleDeclaration> = {}): HTMLElement => {
  const e = el('div', cls, cover);
  Object.assign(e.style, css);
  return e;
};
layer('cv-sky');
layer('cv-field');
const scale = Number(q.get('logo') ?? 1.2);
const box = el('div', 'cv-logo-box', cover);
box.style.transform = `scale(${scale})`;
gameName(box);
// The cat picture is 520 x 501 (frame.ts); its height sets its width.
const catH = Number(q.get('cat') ?? 250);
const catW = Math.round(catH * 520 / 501);
const gap = 10;
document.fonts.ready.then(() => {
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
