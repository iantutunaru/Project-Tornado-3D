// TOR-T25 sheet 2 (TOR-T25-sheet2.html): the mock ad's two looks, the shop's two, the box after a pack, the settings' two
// sliders, the album's two and the new card in play, with the game's own plates, cat and kind pictures. The state shown:
// 150 credits, the first pack taken, 9 cards held, one of them new.
import * as THREE from 'three';
import glbUrl from '../synty-converted/farm_kinds.glb?url';
import { KINDS } from '../../src/sim/kinds.ts';
import { dress, type PlateName } from '../../src/ui/plates.ts';
import { CatView, catReady } from '../../src/ui/catView.ts';
import { CAT, Puppet, STAGE } from '../../src/ui/puppet.ts';
import { kindPicture } from '../../src/view/kindPictures.ts';
import { DEFAULT_LOOK, LOOKS, lookMaterial } from '../../src/view/light.ts';
import { loadBundle } from '../../src/view/models.ts';

const only = new URLSearchParams(location.search).get('only');
const sheet = document.querySelector<HTMLElement>('#sheet')!;

function el(cls: string, parent: HTMLElement, html = '', tag = 'div'): HTMLElement {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = html;
  parent.appendChild(e);
  return e;
}
const plate = (e: HTMLElement, name: PlateName): HTMLElement => { dress(e, name); return e; };
const ic = (n: string): string => `<i class="ic ic-${n}"></i>`;

type Mood = Parameters<Puppet['set']>[0];
const cats: { view: CatView; cat: Puppet; size: number }[] = [];
function cat(parent: HTMLElement, tall: number, mood: Mood, bottom: number): void {
  const puppet = new Puppet();
  puppet.set(mood);
  puppet.step(0.9);
  const view = new CatView(parent);
  view.canvas.style.bottom = `${bottom}px`;
  cats.push({ view, cat: puppet, size: (tall * STAGE) / CAT });
}

function phone(id: string, title: string, cls = ''): HTMLElement | null {
  if (only && only !== id) return null;
  const cell = el('cell', sheet, `<h2>${title}</h2>`);
  const p = el(`phone ${cls}`, cell);
  p.id = id;
  return p;
}
const bar = (p: HTMLElement, sum = '150'): void => {
  const r = el('top-bar', p, `<button class="pill t">${ic('coin')}<span>${sum}</span></button><button class="round" style="margin-left:auto">${ic('close')}</button>`);
  r.style.zIndex = '2';
};
const screen = (p: HTMLElement, head: string): HTMLElement => {
  const s = el('overlay upgrades', p);
  s.style.background = 'none';
  el('head upgrades-head', s, head);
  return s;
};

function ad(id: string, title: string, back: string, words: (a: HTMLElement) => void, tall: number, mood: Mood, bottom: number): void {
  const p = phone(id, title);
  if (!p) return;
  const a = el('ad', p);
  a.style.backgroundImage = `url(./TOR-T25/${back}.webp)`;
  cat(a, tall, mood, bottom);
  words(a);
  el('ad-top', a, `<span class="ad-tag">Demo ad</span><span style="display:flex;gap:10px"><span class="ad-ring t" style="--left:60%">3</span><button class="round">${ic('close')}</button></span>`);
}
ad('adA', 'Ad A: the used saucer lot', 'ad-lot', (a) => {
  el('ad-head head', a, 'Used<br>saucers!').style.top = '66px';
  el('ad-line t', a, 'Nine careful owners.').style.top = '320px';
  el('ad-price t', a, '<s>900</s>99').style.cssText += ';right:12px;top:196px';
}, 300, 'cheer', -96);
ad('adB', 'Ad B: the TV shopping show', 'ad-studio', (a) => {
  el('ad-head head', a, 'Only today!').style.top = '92px';
  el('ad-line t', a, 'One saucer. Nine careful owners.').style.top = '440px';
  el('ad-price t', a, '<s>900</s>99').style.cssText += ';right:14px;top:236px';
}, 270, 'cheer', -110);

const PACKS = [[200, '$0.99', 1, true], [600, '$1.99', 3, false], [1500, '$3.99', 6, false]] as const;
const heap = (n: number): string => {
  const at = n === 1 ? [[10, 5]] : n === 3 ? [[0, 20], [30, 20], [15, 2]] : [[-6, 24], [16, 24], [38, 24], [5, 10], [27, 10], [16, -5]];
  return `<div class="coins ${n === 1 ? 'one' : ''}">${at.map(([x, y]) => `<i style="left:${x}px;top:${y}px"></i>`).join('')}</div>`;
};
{
  const p = phone('shopA', 'Shop A: rows, like Upgrades', 'den-back');
  if (p) {
    bar(p); const s = screen(p, 'Shop');
    for (const [n, price, k, got] of PACKS) {
      const r = plate(el('up-row pack-row', s, `${heap(k)}<div class="up-text t"><span>${n.toLocaleString('en-US')}</span><small>credits</small></div>`), 'smallPanel');
      if (got) el('ic ic-tick', r, '', 'i').style.marginRight = '20px';
      else plate(el('up-buy t', r, price, 'button'), 'btn');
    }
    el('shop-line', s, 'No payment taken. This shop is a demo.');
  }
}
{
  const p = phone('shopB', 'Shop B: three packs side by side', 'den-back');
  if (p) {
    bar(p); const s = screen(p, 'Shop');
    const row = el('packs', s);
    for (const [n, price, k, got] of PACKS) {
      const r = plate(el('pack t', row, `${heap(k)}<div style="text-align:center">${n.toLocaleString('en-US')}<small>credits</small></div>`), 'smallPanel');
      if (got) { const w = el('', r); w.style.cssText = 'height:54px;display:grid;place-items:center'; el('ic ic-tick', w, '', 'i').style.cssText = 'width:54px;height:46px'; } else plate(el('up-buy t', r, price, 'button'), 'btn');
    }
    el('shop-line', s, 'No payment taken. This shop is a demo.');
  }
}
{
  const p = phone('bought', 'After a tap on a price', 'den-back');
  if (p) {
    bar(p); const s = screen(p, ''); s.firstElementChild!.remove();
    const b = plate(el('box', s, `<div class="head">No payment taken</div><p>This shop is a demo. The credits are yours anyway.</p><div class="sum t">${ic('coin')}+600</div>`), 'panel');
    plate(el('btn t', b, 'Collect 600', 'button'), 'btn').style.marginTop = '8px';
  }
}
const note = '<svg viewBox="0 0 30 30" width="28" height="28"><path d="M11 23V7l14-3v16" fill="none" stroke="#1b2433" stroke-width="7" stroke-linejoin="round"/><ellipse cx="7.5" cy="23" rx="4.6" ry="3.8" fill="#fff" stroke="#1b2433" stroke-width="2.4"/><ellipse cx="21.5" cy="20" rx="4.6" ry="3.8" fill="#fff" stroke="#1b2433" stroke-width="2.4"/><path d="M11 23V7l14-3v16" fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><path d="M11 9l14-3" stroke="#fff" stroke-width="5"/></svg>';
function settings(id: string, title: string, slide: (v: number) => string): void {
  const p = phone(id, title, 'den-back');
  if (!p) return;
  const s = screen(p, ''); s.firstElementChild!.remove();
  const b = plate(el('box', s, '<div class="head">Settings</div>'), 'panel');
  for (const [w, i, v] of [['Sound', ic('sound'), 0.8], ['Music', note, 0.45]] as const) {
    el('set-row', b, `<button class="round">${i}</button><div class="set-text t">${w}${slide(v)}</div>`);
  }
  plate(el('btn t', b, 'Close', 'button'), 'btn').style.marginTop = '10px';
}
settings('setA', 'Settings A: a smooth slider', (v) => `<div class="slider" style="--v:${v * 100}%"><b></b></div>`);
settings('setB', 'Settings B: ten steps', (v) => `<div class="steps">${Array.from({ length: 10 }, (_, k) => `<i class="${k < Math.round(v * 10) ? 'on' : ''}"></i>`).join('')}</div>`);

// The album's 16 cards (TOR-T25-Q11): the farmer's three people, then the other kinds in their size order.
const NAMES: Record<string, string> = { crop: 'Pumpkin', bucket: 'Bucket', fence: 'Fence', crate: 'Crate', scarecrow: 'Scarecrow', tractor: 'Tractor', cart: 'Trailer',
  shed: 'Shed', house: 'House', greenhouse: 'Greenhouse', barn: 'Barn', silo: 'Silo', windmill: 'Windmill' };
const CARDS = [['farmer', 2, 'Old farmer'], ['farmer', 1, 'Farmer'], ['farmer', 0, 'Farm boy'], ...KINDS.slice(1).map((k) => [k.id, -1, NAMES[k.id]] as const)] as readonly (readonly [string, number, string])[];
const HELD = new Set([0, 1, 2, 3, 4, 5, 6, 7, 9]);

async function album(): Promise<void> {
  const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector<HTMLCanvasElement>('#gl')!, antialias: true });
  const { kinds } = await loadBundle(glbUrl, (src) => lookMaterial(LOOKS[DEFAULT_LOOK], src));
  const pic = (i: number): string => {
    const [id, m] = CARDS[i];
    const k = KINDS.findIndex((x) => x.id === id);
    const own = m < 0 ? kinds : Object.assign([...kinds], { [k]: kinds[k].map(() => kinds[k][m]) });
    return kindPicture(renderer, own, id, 312, 7).toDataURL();
  };
  const pics = CARDS.map((_, i) => pic(i));
  const card = (i: number, parent: HTMLElement, held = HELD.has(i), fresh = false): HTMLElement =>
    el(`ac ${held ? '' : 'no'} ${CARDS[i][0] === 'farmer' ? 'person' : ''}`, parent, `<div class="pic"><img src="${pics[i]}" alt=""></div><span>${held ? CARDS[i][2] : '?'}</span>${fresh ? '<b class="new">New</b>' : ''}`);
  for (const [id, title, cls] of [['albumA', 'Album A: all 16 on one screen', 'a'], ['albumB', 'Album B: bigger cards, it scrolls', 'b']] as const) {
    const p = phone(id, title, 'den-back');
    if (!p) continue;
    bar(p); p.querySelector('.pill')!.remove();
    const s = screen(p, ''); s.firstElementChild!.remove();
    s.style.cssText += ';justify-content:flex-start;padding-top:10px;gap:14px';
    el('album-head head', s, 'Album<small class="t">9 of 16</small>').style.height = '40px';
    const g = el(`grid ${cls}`, s);
    CARDS.forEach((_, i) => card(i, g, undefined, i === 9));
  }
  const p = phone('newCard', 'In play: a new card flies off');
  if (p) {
    p.style.backgroundImage = 'url(./TOR-T24/bg-l5play.jpg)';
    const t = el('trail', p);
    for (const [x, y, s, o, r] of [[151, 214, 1, 1, -4], [232, 120, 0.72, 0.6, 10], [292, 38, 0.42, 0.35, 24]] as const) {
      const c = card(9, t, true);
      c.classList.add('fly');
      c.style.cssText = `left:${x}px;top:${y}px;transform:scale(${s}) rotate(${r}deg);opacity:${o}`;
    }
  }
}

const draw = (): void => {
  if (!catReady()) { setTimeout(draw, 50); return; }
  for (const c of cats) { c.view.fit(c.size); c.view.draw(c.cat); }
};
draw();
album().then(() => { document.body.dataset.ready = '1'; }, (err: unknown) => { document.title = `FAILED ${String(err)}`; });
