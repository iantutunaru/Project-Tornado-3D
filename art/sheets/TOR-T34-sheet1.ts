// TOR-T34 sheet 1 (TOR-T34-sheet1.html): where the level chooser opens (entries 1 and 2, or D with no chooser), its
// look (A grid, B list, C trail), the replay's win card (Play again under the ad, or as a round button), the pause's
// Restart and the line that upgrades bring stars. Drawn with the game's own screens; the new parts are added beside them.
// The state shown: levels 1 to 4 won with 3, 1, 2 and 2 stars, level 5 next, 150 credits, start size and speed bought once.
import { winPay } from '../../src/meta/economy.ts';
import { newProgress } from '../../src/meta/save.ts';
import { PauseController } from '../../src/platform/pause.ts';
import { catReady } from '../../src/ui/catView.ts';
import { HomeScreen } from '../../src/ui/home.ts';
import { Hud } from '../../src/ui/hud.ts';
import { Pilot } from '../../src/ui/pilot.ts';
import { dress } from '../../src/ui/plates.ts';
import { StarRow, starIcon } from '../../src/ui/starRow.ts';
import { TopBar } from '../../src/ui/topBar.ts';
import { UpgradesScreen } from '../../src/ui/upgrades.ts';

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
const ic = (n: string): string => `<i class="ic ic-${n}"></i>`;
/** The replay arrow: a stand-in drawn here; if picked, the kit's style model paints the icon (TOR-T24-Q12). */
const AGAIN = '<svg class="again" viewBox="0 0 32 32"><path class="back" d="M25.5 16a9.5 9.5 0 1 1-3.2-7.1"/><path d="M25.5 16a9.5 9.5 0 1 1-3.2-7.1"/>'
  + '<path class="tip" d="M19.5 3.8l7.6 1.6-3.1 7.1z"/></svg>';
const STARS = [3, 1, 2, 2];
const TOTAL = STARS.reduce((a, b) => a + b, 0);
const GOALS = ['5 farmers', '6 crates', 'Crops and fences', '3 tractors', '3 houses', 'The barn', 'Farmers and sheds', 'Houses and carts'];

function phone(id: string, title: string, back = ''): HTMLElement | null {
  if (only && only !== id) return null;
  const cell = el('cell', sheet, `<h2>${title}</h2>`);
  const p = el('phone', cell);
  if (back) { p.style.backgroundImage = `url(./TOR-T24/${back}.jpg)`; el('shade', p); }
  return p;
}
function stars(parent: HTMLElement, n: number): HTMLElement {
  const r = new StarRow(parent, '');
  r.set(n);
  return r.root;
}
const homes: HomeScreen[] = [];
function home(p: HTMLElement): HomeScreen {
  const h = new HomeScreen(p);
  h.show(5, TOTAL);
  h.setNewCards(0);
  new TopBar(p).show('home', 150);
  homes.push(h);
  return h;
}
const huds: Hud[] = [];

// Row 1: where the chooser opens, and its look.
{
  const p = phone('entry1', 'Entry 1: a fourth tile on home, "Levels"');
  if (p) {
    const h = home(p);
    p.classList.add('four');
    const t = el('tile t', h.albumButton.parentElement!, `<i class="ic ic-star"></i><span>Levels</span>`, 'button');
    starIcon(t.querySelector('.ic-star')!);
    dress(t, 'smallPanel');
  }
}
{
  const p = phone('entry2', "Entry 2: the level's line is a button");
  if (p) {
    const h = home(p);
    const line = p.querySelector<HTMLElement>('.home-level')!;
    const b = el('level-btn t', line.parentElement!, '', 'button');
    line.parentElement!.insertBefore(b, line);
    b.append(...line.childNodes);
    el('go', b, '›', 'span');
    line.remove();
    dress(b, 'smallPanel');
    void h;
  }
}
function chooser(p: HTMLElement): HTMLElement {
  const c = el('chooser', p);
  el('head chooser-head', c, 'Levels');
  const s = el('', c.firstElementChild as HTMLElement, '', 'small');
  starIcon(s);
  s.append(`${TOTAL} of 60`);
  new TopBar(p).show('upgrades', 150);
  return c;
}
{
  const p = phone('chooserA', 'A: a grid, all 20 levels on one screen');
  if (p) {
    const c = chooser(p);
    const g = el('grid', c);
    for (let n = 1; n <= 20; n++) {
      const t = el(`lv t${n === 5 ? ' next' : ''}${n > 5 ? ' shut' : ''}`, g, '', 'button');
      if (n <= 5) { el('', t, String(n), 'span'); stars(t, STARS[n - 1] ?? 0); } else t.innerHTML = `<span>${n}</span>${ic('lock')}`;
      dress(t, 'smallPanel');
    }
  }
}
{
  const p = phone('chooserB', "B: a list, a row a level with its order; scrolls");
  if (p) {
    const c = chooser(p);
    const l = el('list', c);
    for (let n = 1; n <= 8; n++) {
      const r = el(`lrow${n > 5 ? ' shut' : ''}`, l);
      el('num t', r, String(n));
      el('txt t', r, `<span>Level ${n}</span><small>${GOALS[n - 1]}</small>`);
      if (n < 5) stars(r, STARS[n - 1]);
      else if (n === 5) dress(el('btn go t', r, 'Play', 'button'), 'btn');
      else r.insertAdjacentHTML('beforeend', ic('lock'));
      dress(r, 'smallPanel');
    }
  }
}
{
  const p = phone('chooserC', 'C: a trail over the farm, bottom to top; scrolls');
  if (p) {
    const t = el('trail', p);
    const at = [[110, 600], [270, 530], [130, 450], [262, 372], [140, 280], [255, 196], [150, 120]];
    t.insertAdjacentHTML('beforeend', `<svg class="path" viewBox="0 0 390 664"><path d="M${at.map(([x, y]) => `${x} ${y}`).join(' L')}"/></svg>`);
    at.forEach(([x, y], i) => {
      const n = i + 1;
      const node = el(`node t${n === 5 ? ' next' : ''}${n > 5 ? ' shut' : ''}`, t, n > 5 ? ic('lock') : String(n));
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      if (n < 5) stars(node, STARS[n - 1]);
    });
    el('head chooser-head', t, 'Levels');
    new TopBar(p).show('upgrades', 150);
  }
}
{
  const p = phone('stepD', 'D: no chooser; arrows on home step back through the levels');
  if (p) {
    const h = home(p);
    const line = p.querySelector<HTMLElement>('.home-level')!;
    const row = el('stepper', line.parentElement!);
    line.parentElement!.insertBefore(row, line);
    el('round t', row, '‹', 'button');
    const mid = el('mid', row);
    line.replaceChildren('Level 3');
    mid.append(line);
    stars(mid, 2);
    el('round t', row, '›', 'button');
    h.playButton.textContent = 'Play again';
  }
}

// Row 2: the replay's card, the restart, the line about stars.
type CardDone = (p: HTMLElement, hud: Hud) => void;
function winCard(id: string, title: string, level: number, left: number, n: number, main: string, done: CardDone): void {
  const p = phone(id, title, 'bg-l5play');
  if (!p) return;
  const hud = new Hud(p);
  hud.showWon({ ...winPay(level, left), best: 0, paid: 1 }, main, n, null); // the sheet draws its own lines over these
  new TopBar(p).show('card', 150);
  done(p, hud);
  huds.push(hud);
}
const line = (p: HTMLElement): HTMLElement => p.querySelector<HTMLElement>('.card-line')!;
const playAgain = (p: HTMLElement, hud: Hud): void => {
  const b = el('quiet plain t', hud.cardButton.parentElement!, 'Play again', 'button');
  hud.cardButton.parentElement!.insertBefore(b, hud.cardButton);
  dress(b, 'smallPanel');
  void p;
};
/** A replay's pay: the run's own sum, the best before it, and what is paid now. */
function replayPay(hud: Hud, run: number, best: number): void {
  hud.cardPay.innerHTML = `<span>This run</span><span>${run}</span><span class="was">Best before</span><span class="was">${best}</span>`
    + `<span>Pay</span><span>+${Math.max(0, run - best)} ${ic('coin')}</span>`;
}
winCard('replayUp', 'Replay that beat its best: pays the gain; "Play again" under the ad', 2, 23, 3, 'Levels', (p, hud) => {
  replayPay(hud, winPay(2, 23).total, 104);
  playAgain(p, hud);
});
winCard('replayDown', "Replay short of its best: nothing to pay, no ad; the stars' line", 2, 14, 2, 'Levels', (p, hud) => {
  replayPay(hud, winPay(2, 14).total, 116);
  hud.adButton.hidden = true;
  const l = line(p);
  l.hidden = false;
  hud.cardPay.after(l);
  l.className = 'hint';
  l.innerHTML = '<b>3 stars:</b> win within 12 s. Speed and Start size get you there faster.';
  playAgain(p, hud);
});
winCard('firstRound', 'A first win: "Play again" as a round button by home', 5, 12, 2, 'Continue', (p) => {
  const home = p.querySelector<HTMLElement>('#go-home')!;
  const b = el('round', home.parentElement!, AGAIN, 'button');
  home.after(b);
});
{
  const p = phone('pause', 'The pause: Restart beside Home', 'bg-l5play');
  if (p) {
    const pause = new PauseController(p, { pause() {}, resume() {} });
    dress(pause.box, 'panel');
    const two = el('pause-two', pause.box);
    pause.box.insertBefore(two, pause.homeNote);
    const r = el('pause-home t', two, `${AGAIN}<span>Restart</span>`, 'button');
    pause.homeButton.hidden = false;
    two.append(pause.homeButton);
    dress(r, 'smallPanel');
    dress(pause.homeButton, 'smallPanel');
    pause.homeNote.hidden = false;
    pause.homeNote.textContent = 'Leaving or restarting counts as a lost level.';
    pause.pause();
    for (const e of ['touchend', 'mouseup']) p.querySelector('.pause')!.addEventListener(e, (ev) => ev.stopImmediatePropagation(), { capture: true });
  }
}
{
  const p = phone('upgrades', 'Or the line on the Upgrades screen');
  if (p) {
    const u = new UpgradesScreen(p, { buy() {}, short() {} });
    const w = newProgress();
    w.credits = 150;
    w.upgrades = { startSize: 1, speed: 1, time: 0 };
    u.show(w, false);
    new TopBar(p).show('upgrades', 150);
    const head = p.querySelector('.upgrades-head')!;
    head.insertAdjacentHTML('afterend', '<div class="up-hint">Speed and Start size win levels faster: more stars.</div>');
  }
}

// The cats: home's breathe, the cards' cheer.
const pilot = new Pilot();
pilot.mood = 'cheer';
let last = performance.now();
const frame = (now: number): void => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (catReady()) {
    for (const h of homes) h.frame(dt);
    for (const h of huds) h.showPilot(pilot, dt);
  }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
