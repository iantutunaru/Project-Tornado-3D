// TOR-T29 chat 2: the capture's wide frame (frame.html): the cover's sky and field, the game's own logo, the cat, the slot.
import '../../../src/ui/style.css';
import { el, gameName } from '../../../src/ui/parts';
import catCheer from './pieces/cat_cheer.webp';

const cover = document.getElementById('cover')!;
const layer = (cls: string, css: Partial<CSSStyleDeclaration> = {}): HTMLElement => {
  const e = el('div', cls, cover);
  Object.assign(e.style, css);
  return e;
};
layer('cv-sky');
layer('cv-field');
layer('cv-slot');
const box = el('div', 'cv-logo-box', cover);
Object.assign(box.style, { left: '44px', top: '330px', transform: `scale(${Number(new URLSearchParams(location.search).get('logo') ?? 1.72)})` });
gameName(box);
layer('cv-cat', { backgroundImage: `url(${catCheer})`, left: '1330px', top: '420px', width: '520px', height: '501px' });
(window as unknown as { coverReady: boolean }).coverReady = true;
