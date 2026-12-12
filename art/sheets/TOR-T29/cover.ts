// TOR-T29 chat 1: the cover's options (cover.html). Each option is a few layers: a background, a shade, the cat, the
// phone, and the game's own logo, scaled.
import '../../../src/ui/style.css';
import { el, gameName } from '../../../src/ui/parts';
import catCheer from './pieces/cat_cheer.webp';
import playL7 from './pieces/play_L7.webp';

const q = new URLSearchParams(location.search);
const opt = (q.get('opt') ?? 'D').toUpperCase();
const cover = document.getElementById('cover')!;

/** The game's logo at a scale, its top left corner at (x, y) in the cover's px. */
function logo(x: number, y: number, scale: number, saucer = true): void {
  const box = el('div', 'cv-logo-box', cover);
  if (!saucer) box.classList.add('cv-no-saucer');
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  box.style.transform = `scale(${scale})`;
  gameName(box);
}

function layer(cls: string, css: Partial<CSSStyleDeclaration> = {}): HTMLElement {
  const e = el('div', cls, cover);
  Object.assign(e.style, css);
  return e;
}

/** The play shot, its band around the saucer: the shot is 390 x 844 CSS px at 3x, shown 630 px wide. */
const band = (src: string, centreY: number) => layer('cv-full', {
  backgroundImage: `url(${src})`, backgroundSize: '630px auto', backgroundPosition: `0 ${-(centreY * 630 / 390 - 250)}px`,
});

if (opt === 'A') {
  band(playL7, 330);
  layer('cv-shade', { background: 'linear-gradient(160deg, rgba(10,20,36,0.7), rgba(10,20,36,0.1) 45%, transparent 65%)' });
  logo(24, 70, 1.25);
} else if (opt === 'B') {
  // The painted saucer is the logo's own cat: the logo's small saucer is left out, and the picture is drawn 12% larger
  // from its top right corner, so the painted saucer clears the plate.
  layer('cv-full', { backgroundImage: `url(${q.get('bg') ?? ''})`, backgroundSize: '112% auto', backgroundPosition: 'right top' });
  layer('cv-shade', { background: 'linear-gradient(160deg, rgba(10,20,36,0.4), transparent 40%)' });
  logo(14, 30, 1.05, false);
} else if (opt === 'C') {
  band(playL7, 330);
  layer('cv-shade', { background: 'linear-gradient(100deg, rgba(10,20,36,0.85), rgba(10,20,36,0.35) 50%, rgba(10,20,36,0.1) 75%)' });
  logo(24, 70, 1.25);
  layer('cv-cat', { backgroundImage: `url(${catCheer})`, left: '330px', top: '200px', width: '320px', height: '309px' });
} else {
  layer('cv-sky');
  layer('cv-field');
  layer('cv-phone', { backgroundImage: `url(${playL7})` });
  logo(22, 70, 1.2);
  layer('cv-cat', { backgroundImage: `url(${catCheer})`, left: '70px', top: '258px', width: '250px', height: '241px' });
}
document.title = `cover ${opt}`;
(window as unknown as { coverReady: boolean }).coverReady = true;
