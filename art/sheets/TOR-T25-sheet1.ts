// TOR-T25 sheet 1 (TOR-T25-sheet1.html): the three homes (Q1), the win card's two pays (Q4), the fail card and the
// Upgrades screen, drawn with the game's own plates and cat. The state shown: level 5 is next (or just won with 12 s
// left), 150 credits, start size and speed bought once.
import { dress, type PlateName } from '../../src/ui/plates.ts';
import { CatView, catReady } from '../../src/ui/catView.ts';
import { CAT, Puppet, STAGE } from '../../src/ui/puppet.ts';

const only = new URLSearchParams(location.search).get('only');
const sheet = document.querySelector<HTMLElement>('#sheet')!;
if (only) sheet.classList.add('only');

function el(cls: string, parent: HTMLElement, html = '', tag = 'div'): HTMLElement {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = html;
  parent.appendChild(e);
  return e;
}
const plate = (e: HTMLElement, name: PlateName): HTMLElement => { dress(e, name); return e; };
const ic = (n: string, more = ''): string => `<i class="ic ic-${n} ${more}"></i>`;

type Mood = Parameters<Puppet['set']>[0];
const cats: { view: CatView; cat: Puppet; size: number }[] = [];
function cat(parent: HTMLElement, tall: number, mood: Mood): void {
  const puppet = new Puppet();
  puppet.set(mood);
  puppet.step(0.9);
  cats.push({ view: new CatView(parent), cat: puppet, size: (tall * STAGE) / CAT });
}
function catWindow(parent: HTMLElement, tall: number, mood: Mood): void {
  const w = el(`win ${mood}`, parent);
  w.style.cssText = `height:${tall}px;width:${(tall * 290) / 236}px`;
  plate(el('frame', w), 'panel');
  cat(el('den', w), ((tall - 24) * 204) / 212, mood);
}

function phone(id: string, title: string, back: string): HTMLElement | null {
  if (only && only !== id) return null;
  const cell = el('cell', sheet, `<h2>${title}</h2>`);
  const p = el('phone', cell);
  if (back) { p.style.backgroundImage = `url(./TOR-T24/${back}.jpg)`; el('shade', p); }
  return p;
}
const pill = (parent: HTMLElement, sum: string, plus = true): void => {
  el(`pill t${plus ? '' : ' bare'}`, parent, `<i class="c"></i><span>${sum}</span>${plus ? '<i class="p"></i>' : ''}`);
};
const round = (parent: HTMLElement, icon: string, badge = false): HTMLElement => el('round', parent, ic(icon) + (badge ? '<b class="badge"></b>' : ''), 'button');
const gap = (parent: HTMLElement, px: number): void => { el('', parent).style.cssText = `flex:none;height:${px}px`; };
const pips = (n: number): string => `<span class="pips">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const name = (parent: HTMLElement): void => { el('head name one', parent, 'Catvaders<br>from Mars!'); };
const race = (parent: HTMLElement): void => {
  const r = plate(el('race-home', parent, '<div class="race-saucer race-c0"></div><div class="race-home-text"><div class="race-home-place">Saucer Race: 2nd</div><div class="race-home-wins">2 of 5 wins</div></div><span class="race-chip"><span class="race-clock"></span>21h 14m</span>', 'button'), 'smallPanel');
  r.style.marginTop = '0';
};
const play = (parent: HTMLElement): void => {
  el('t', parent, 'Level 5').style.cssText = 'font-size:22px;--stroke:4px;margin-bottom:3px';
  plate(el('btn t', parent, 'Play', 'button'), 'btn');
};
function nav(parent: HTMLElement): void {
  const row = el('tiles', parent);
  for (const [i, w, b] of [['size', 'Upgrades', 1], ['shop', 'Shop', 0], ['album', 'Album', 0]] as const) {
    plate(el('tile t', row, `${ic(i)}<span>${w}</span>${b ? '<b class="badge"></b>' : ''}`, 'button'), 'smallPanel');
  }
}
const UPS = [['size', 'Start size', 1, 170, '+20%, next +40%'], ['speed', 'Speed', 1, 170, '+6%, next +12%'], ['time', 'Extra time', 0, 120, 'Next +2 s']] as const;

{
  const p = phone('homeA', 'Home A: the cat in its window', 'bg-l5play');
  if (p) {
    const top = el('toprow', p); pill(top, '150'); el('gap', top); round(top, 'gear');
    const c = el('col', p); gap(c, 66); name(c); gap(c, 8); catWindow(c, 196, 'idle'); gap(c, 10); play(c); gap(c, 12); race(c); gap(c, 16); nav(c);
  }
}
{
  const p = phone('homeB', 'Home B: the upgrades bought on home', 'bg-l5play');
  if (p) {
    const top = el('toprow', p); pill(top, '150'); el('gap', top); round(top, 'album'); round(top, 'gear');
    const c = el('col', p); gap(c, 66); name(c); gap(c, 8); catWindow(c, 150, 'idle'); gap(c, 8); play(c); gap(c, 12); race(c); gap(c, 16);
    const row = el('tiles', c);
    for (const [i, w, n, price] of UPS) {
      plate(el(`tile up t${price > 150 ? ' poor' : ''}`, row, `${ic(i)}<span>${w}</span>${pips(n)}<span class="price">${ic('coin')}${price}</span>`, 'button'), 'smallPanel');
    }
  }
}
{
  const p = phone('homeC', "Home C: the cat's den is the whole screen", '');
  if (p) {
    cat(el('bigden bigcat', p), 262, 'idle');
    const top = el('toprow', p); pill(top, '150'); el('gap', top); round(top, 'gear');
    const c = el('col', p); c.style.zIndex = '1'; gap(c, 62); name(c); gap(c, 238); play(c); gap(c, 12); race(c); gap(c, 16); nav(c);
  }
}
{
  const p = phone('upgrades', 'The Upgrades screen (homes A and C)', 'bg-l5play');
  if (p) {
    const top = el('toprow', p); pill(top, '150'); el('gap', top); round(top, 'close');
    const c = el('col', p); gap(c, 112); el('head', c, 'Upgrades').style.cssText = 'font-size:38px;--stroke:6px'; gap(c, 20);
    const rows = el('rows', c);
    for (const [i, w, n, price, gives] of UPS) {
      const r = plate(el('row', rows, `${ic(i, 'big')}<div class="txt t"><span>${w}</span>${pips(n)}<small>${gives}</small></div>`), 'smallPanel');
      plate(el(`btn buy t${price > 150 ? ' poor' : ''}`, r, `${ic('coin')}${price}`, 'button'), 'btn');
    }
  }
}
function card(id: string, title: string, mood: Mood, head: string, mid: (c: HTMLElement) => void, ad: string, main: string, sum: string): void {
  const p = phone(id, title, 'bg-l5play');
  if (!p) return;
  const top = el('toprow', p); round(top, 'home', true); el('gap', top); pill(top, sum, false);
  const c = el('col', p); c.style.justifyContent = 'center'; c.style.gap = '10px'; c.style.paddingTop = '56px';
  el('head card-head', c, head); mid(c); catWindow(c, 200, mood);
  plate(el('quiet t', c, `${ic('ad')}${ad}`, 'button'), 'smallPanel'); plate(el('btn t', c, main, 'button'), 'btn');
}
card('winA', 'Win card A: pay and seconds apart', 'cheer', 'Order filled!', (c) => {
  el('sums t', c, `<span>Pay</span><span>+130 ${ic('coin')}</span><span>12 s to spare</span><span>+24 ${ic('coin')}</span>`);
}, 'Double your pay (ad)', 'Next level', '304');
card('winB', 'Win card B: one sum', 'cheer', 'Order filled!', (c) => {
  el('sum t', c, `${ic('coin')}+154`); el('card-line t', c, '12 s to spare');
}, 'Double your pay (ad)', 'Next level', '304');
card('fail', 'The fail card with the ad', 'sulk', "Time's up", (c) => {
  el('card-line t', c, 'So close. One more go?'); el('bar', c, '<i style="width:78%"></i>');
}, '+15 s, keep going (ad)', 'Retry', '150');

const draw = (): void => {
  if (!catReady()) { setTimeout(draw, 50); return; }
  for (const c of cats) { c.view.fit(c.size); c.view.draw(c.cat); }
};
draw();
