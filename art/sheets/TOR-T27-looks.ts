// TOR-T27's looks screen as two layouts for sheet 1 (Q4's screen), made of the game's own pieces and styles (style.css,
// meta.css, parts.ts, plates.ts, starRow.ts) on the level chooser's den and shade, at a star total:
//   A: two rows by kind, the saucers above the hats, each row free look first;
//   B: one ladder of six in star order (hat 5, saucer 12, hat 20, saucer 28, hat 38, saucer 50: TOR-T27-Q2, Q3) after the
//      two free looks.
// Over the tiles, the cat in its saucer as it is worn. A worn tile has the gold ring and a tick; an unlocked look not yet seen
// the green mark; a locked one is dimmed with its lock and its star count.
// ?layout=A|B&stars=N&s=<three saucer ids, star order>&h=<three hat ids, star order>&worn=<saucer>,<hat|none>
// The pictures are sheet 1's (TOR-T27/tile-<saucer>.webp, TOR-T27/tilecat-<hat>.webp, TOR-T27/preview-<saucer>-<hat>.webp).
import '../../src/ui/style.css';
import '../../src/ui/meta.css';
import { button, el, icon, mark } from '../../src/ui/parts.ts';
import { dress } from '../../src/ui/plates.ts';
import { starIcon } from '../../src/ui/starRow.ts';
import { HATS } from '../../src/ui/hats.ts';

const q = new URLSearchParams(location.search);
const layout = q.get('layout') ?? 'A';
const stars = Number(q.get('stars') ?? 14);
const saucers = (q.get('s') ?? 'S1-pink,S3-sun,S4-violet').split(',');
const hats = (q.get('h') ?? 'straw,propeller,crown').split(',');
const [wornSaucer, wornHat] = (q.get('worn') ?? 'teal,straw').split(',');
const NAMES: Record<string, string> = {
  teal: 'Teal', 'S1-silver': 'Silver', 'S1-violet': 'Violet', 'S3-navy': 'Navy', 'S3-sun': 'Sunny', 'S4-gold': 'Gold', 'S4-pink': 'Pink', 'S1-pink': 'Pink', 'S4-violet': 'Violet',
};

interface Look { kind: 'saucer' | 'hat'; id: string; at: number; name: string; pic: string }
const saucerLook = (id: string, at: number): Look => ({ kind: 'saucer', id, at, name: NAMES[id] ?? id, pic: `./TOR-T27/tile-${id}.webp` });
const hatLook = (id: string, at: number): Look => ({ kind: 'hat', id, at, name: id === 'none' ? 'No hat' : HATS[id].name, pic: `./TOR-T27/tilecat-${id}.webp` });
const ladder: Look[] = [hatLook(hats[0], 5), saucerLook(saucers[0], 12), hatLook(hats[1], 20), saucerLook(saucers[1], 28),
  hatLook(hats[2], 38), saucerLook(saucers[2], 50)];
const free = [saucerLook('teal', 0), hatLook('none', 0)];

const app = document.getElementById('app')!;
const root = el('div', 'overlay chooser looks', app);
const close = button('round', app, 'looks-close');
icon('close', close);
close.style.cssText = 'position:absolute; top:8px; right:10px; z-index:2;';
const head = el('div', 'head chooser-head', root, 'Looks');
const total = el('small', '', head);
starIcon(total);
total.append(`${stars} of 60`);
const preview = el('div', 'looks-preview', root);
const img = el('img', '', preview);
img.src = `./TOR-T27/preview-${wornSaucer}-${wornHat}.webp`;

function tile(parent: HTMLElement, look: Look): void {
  const b = button('lk t', parent, `look-${look.kind}-${look.id}`);
  const pic = el('img', `lk-pic ${look.kind}`, b);
  pic.src = look.pic;
  const shut = look.at > stars;
  const worn = look.kind === 'saucer' ? look.id === wornSaucer : look.id === wornHat;
  b.classList.toggle('shut', shut);
  b.classList.toggle('worn', worn);
  const foot = el('span', 'lk-foot', b);
  if (shut) {
    icon('lock', foot);
    starIcon(foot);
    foot.append(String(look.at));
  } else foot.append(look.name);
  if (worn) icon('tick', b);
  if (!shut && !worn && look.at > 0 && look.at === Math.max(...ladder.filter((l) => l.at <= stars).map((l) => l.at))) {
    mark(b);
    b.classList.add('marked');
  }
  dress(b, 'smallPanel');
}

if (layout === 'A') {
  for (const [kind, title] of [['saucer', 'Saucers'], ['hat', 'Hats']] as const) {
    el('div', 'head lk-row-head', root, title);
    const grid = el('div', 'chooser-grid lk-grid', root);
    for (const look of [...free, ...ladder].filter((l) => l.kind === kind)) tile(grid, look);
  }
} else {
  const grid = el('div', 'chooser-grid lk-grid', root);
  for (const look of [...free, ...ladder]) tile(grid, look);
}

const css = document.createElement('style');
css.textContent = `
.looks { gap: 8px; }
.looks-preview { width: 200px; height: 150px; display: flex; justify-content: center; }
.looks-preview img { width: 200px; height: 200px; margin-top: -30px; }
.lk-row-head { font-size: 22px; --stroke: 4px; align-self: flex-start; margin: 4px 0 -2px 8px; }
.lk { box-sizing: border-box; height: 112px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0; padding: 0 0 8px;
  border: 0; background-color: transparent; font: inherit; color: #fff; font-size: 14px; --stroke: 3px; cursor: pointer; }
.lk-pic { width: 76px; height: 76px; object-fit: contain; }
.lk-pic.hat { width: 82px; height: 82px; margin-bottom: -4px; }
.lk-foot { display: inline-flex; align-items: center; gap: 2px; height: 20px; white-space: nowrap; }
.lk-foot .ic-lock { width: 18px; height: 18px; margin-right: 2px; } .lk-foot .star { width: 17px; height: 17px; }
.lk.shut .lk-pic { filter: saturate(0.25) brightness(0.5); }
.lk.shut { color: #d6dde6; }
.lk.worn { box-shadow: 0 0 0 4px #ffd23a, 0 0 16px 5px rgba(255, 210, 58, 0.6); border-radius: 10px; }
.lk > .ic-tick { position: absolute; top: 4px; right: 4px; width: 22px; height: 19px; }
.lk .mark-up { position: absolute; top: -6px; right: -6px; }
`;
document.head.appendChild(css);

declare global { interface Window { __game: unknown } }
window.__game = { ready: () => [...document.images].every((i) => i.complete) };
