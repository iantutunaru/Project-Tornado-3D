// TOR-T33 sheet 2 (TOR-T33-sheet2.html), after sheet 1's pick (TOR-T33-Q8 to Q14): the logo B with three ways to style
// "Cat", the cat in front of the cockpit's floor, the icon as picked, the race (b) fixed, four new Restart arrows, the ad
// button in three colours beside today's, and the note and the frames as picked. Drawn with the game's own screens; the
// pictures go in by the sheet's CSS, as the build will put them in. The state as sheet 1's: level 5 next, 8 stars,
// 150 credits; a race running (you 3 of 5 wins, rivals 4, 2, 3, 1), and one ended 2nd.
import { CARDS } from '../../src/meta/album.ts';
import { winPay } from '../../src/meta/economy.ts';
import { PauseController } from '../../src/platform/pause.ts';
import type { RaceState } from '../../src/race/race.ts';
import { RaceScreens } from '../../src/race/screens.ts'; // imports race.css first, as src/main.ts does
import { AlbumScreen } from '../../src/ui/album.ts';
import { catReady } from '../../src/ui/catView.ts';
import { HomeScreen } from '../../src/ui/home.ts';
import { Hud } from '../../src/ui/hud.ts';
import { Pilot } from '../../src/ui/pilot.ts';
import { dress } from '../../src/ui/plates.ts';
import { SettingsScreen } from '../../src/ui/settings.ts';
import { TopBar } from '../../src/ui/topBar.ts';
import '../../src/ui/style.css';
import '../../src/ui/meta.css';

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
function row(title: string, rec: string): void {
  if (!only) el('rowhead', sheet, `<b>${title}</b><span>${rec}</span>`);
}
function cell(id: string, title: string): HTMLElement | null {
  if (only && only !== id) return null;
  return el('cell', sheet, `<h2>${title}</h2>`);
}
function phone(id: string, title: string, opt: string, back = ''): HTMLElement | null {
  const c = cell(id, title);
  if (!c) return null;
  const p = el(`phone ${opt}`, c);
  if (back) { p.style.backgroundImage = `url(./TOR-T24/${back}.jpg)`; el('shade', p); }
  return p;
}
function gap(): void {
  if (!only) el('cell', sheet);
}

const homes: HomeScreen[] = [];
const huds: Hud[] = [];
function home(p: HTMLElement): HomeScreen {
  const h = new HomeScreen(p);
  h.show(5, 8);
  h.setNewCards(0);
  new TopBar(p).show('home', 150);
  homes.push(h);
  return h;
}

// Row 1: the logo B, three ways to style "Cat" (TOR-T33-Q8).
type Styling = 'ears' | 'silver' | 'face';
const Y = '#ffd23a', O = '#c8560e', INK = '#1b2433', PINK = '#ff9db5';
/** Two ears on the C, each a rounded triangle in the letters' yellow and rim with a pink inside. */
const EARS = `<svg viewBox="0 0 40 20" style="left:-3px;top:-12px;width:36px;height:18px">
  <g stroke="${O}" stroke-width="3.2" stroke-linejoin="round" fill="${Y}"><path d="M3 19 L7 2 L17 15 Z"/><path d="M20 15 L31 3 L34 19 Z"/></g>
  <g fill="${PINK}"><path d="M7.5 15 L8.6 7 L13 13 Z"/><path d="M24 14 L30 8.5 L31 15.5 Z"/></g></svg>`;
/** A tail curling up off the t's foot. */
const TAIL = `<svg viewBox="0 0 30 34" style="right:-17px;bottom:2px;width:24px;height:28px">
  <path d="M3 30 C 16 31, 25 24, 22 13 C 20 6, 13 6, 14 12" fill="none" stroke="${O}" stroke-width="8.5" stroke-linecap="round"/>
  <path d="M3 30 C 16 31, 25 24, 22 13 C 20 6, 13 6, 14 12" fill="none" stroke="${Y}" stroke-width="4" stroke-linecap="round"/></svg>`;
/** The a's bowl as a face: two eyes with a shine, a nose and a mouth; two small ears on its top. */
const FACE = `<svg viewBox="0 0 30 40" style="left:0;top:0;width:100%;height:100%">
  <g stroke="${O}" stroke-width="2.6" stroke-linejoin="round" fill="${Y}"><path d="M3.5 15 L5.5 4 L12 11 Z"/><path d="M15 10 L22 3.5 L23.5 15 Z"/></g>
  <g fill="${INK}"><ellipse cx="9.6" cy="25.4" rx="2.2" ry="2.6"/><ellipse cx="17.6" cy="25.4" rx="2.2" ry="2.6"/></g>
  <g fill="#fff"><circle cx="10.3" cy="24.5" r="0.8"/><circle cx="18.3" cy="24.5" r="0.8"/></g>
  <path d="M12.6 29 L15 29 L13.8 30.3 Z" fill="${PINK}"/>
  <path d="M11.6 31 Q 13.8 33.2 13.8 30.6 Q 13.8 33.2 16 31" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/></svg>`;

const WORDS = ['Catvaders', 'from Mars!'];
/** The words set in Fredoka, each letter a little off its line, as sheet 1's; "Cat" styled one of three ways. */
function words(parent: HTMLElement, styling: Styling): void {
  const w = el('lw', parent);
  WORDS.forEach((line, k) => {
    const l = el(`ll ll${k}`, w);
    [...line].forEach((ch, i) => {
      const s = el('', l, ch === ' ' ? '&nbsp;' : ch, 'span');
      s.style.setProperty('--r', `${((i * 7 + k * 3) % 5 - 2) * 2.2}deg`);
      s.style.setProperty('--y', `${((i * 5 + k) % 3 - 1) * 2}px`);
      if (k !== 0 || i > 2) return;
      if (styling === 'silver') s.classList.add('cat-silver');
      if (styling === 'ears' && i === 0) s.insertAdjacentHTML('beforeend', EARS);
      if (styling === 'ears' && i === 2) s.insertAdjacentHTML('beforeend', TAIL);
      if (styling === 'face' && i === 1) { s.classList.add('cat-face'); s.insertAdjacentHTML('beforeend', FACE); }
    });
  });
}
function logo(p: HTMLElement, styling: Styling): void {
  const name = p.querySelector<HTMLElement>('.home .name')!;
  const L = el('logo', name.parentElement!);
  name.replaceWith(L);
  el('ls', L);
  words(el('lp', L), styling);
}
row('1. The logo B, three ways to style "Cat"', 'TOR-T33-Q8. The cat now stands in front of the cockpit\'s floor. Pick one, or say what to change.');
for (const [k, t] of [['ears', 'S1: ears on the C, a tail off the t'], ['silver', 'S2: "Cat" in the cat\'s own silver and teal'],
  ['face', 'S3: the "a" as the cat\'s face']] as const) {
  const p = phone(`logo-${k}`, t, `logo-${k}`);
  if (p) { home(p); logo(p, k); }
}
gap(); gap();

// Row 2: the icon as picked (TOR-T33-Q9): III on the phone's home screen, I in the tab; the cat in front of the cockpit.
row('2. The icon, as picked', 'TOR-T33-Q9: III at 180 px on the phone, I at 64 and 32 px in the browser. The cat now stands in front of the dome\'s base and the cockpit\'s floor.');
{
  const c = cell('icon', 'On the phone\'s home screen and in the tab');
  if (c) {
    for (const ground of ['dark', 'light']) {
      const g = el(`icons ${ground}`, c);
      el('ico', g, '<i style="background-image:url(./TOR-T33/s2/icon_beam.webp)"></i><small>180, the phone</small>', 'figure').style.setProperty('--px', '180px');
      for (const px of [64, 32]) {
        el('ico tab', g, `<i style="background-image:url(./TOR-T33/s2/icon_face.webp)"></i><small>${px}</small>`, 'figure').style.setProperty('--px', `${px}px`);
      }
    }
  }
}
{
  const c = cell('icon-tab', 'The tab at its real size (16 px, drawn from the 32)');
  if (c) {
    const bar = el('tabbar', c);
    el('t', bar, '<i style="background-image:url(./TOR-T33/s2/icon_face.webp)"></i>Catvaders from Mars!');
    el('t dim', bar, '<i class="blank"></i>itch.io');
    el('tabbody', c);
    const big = el('icons dark', c);
    for (const [k, t] of [['face', 'I, before'], ['beam', 'III, before']] as const) {
      el('ico', big, `<i style="background-image:url(./TOR-T33/s1/icon_${k}.webp)"></i><small>${t}</small>`, 'figure').style.setProperty('--px', '120px');
    }
  }
}
gap(); gap(); gap();

// Row 3: the race (b), fixed (TOR-T33-Q10).
const NOW = Date.UTC(2026, 11, 12, 12);
function raceState(ended: boolean): RaceState {
  const rivals = [4, 2, 3, 1].map((wins) => ({ wins, level: 6, seed: 1 }));
  return {
    v: 1, status: ended ? 'ended' : 'running', race: 1, arm: 'A', openedAt: NOW - 8 * 3600e3, endsAt: NOW + 5 * 3600e3 + 42 * 60e3,
    startLevel: 2, player: ended ? 5 : 3, rivals: ended ? [{ ...rivals[0], wins: 5 }, ...rivals.slice(1)] : rivals, finished: 6,
    last: { level: 6, won: false, rivals: [true, false, true, false] },
    result: ended ? { place: 2, prize: 120, reason: 'five', endedAt: NOW } : null, paid: false,
  };
}
function race(p: HTMLElement, ended: boolean, home: HTMLElement, card: HTMLElement): RaceScreens {
  const r = new RaceScreens({ home, card, layer: p },
    { state: () => raceState(ended), timeLeft: () => 5 * 3600e3 + 42 * 60e3, prizes: () => [200, 120, 60] },
    { next() {}, collect() {} });
  for (const b of [r.closeButton, r.nextButton, r.collectButton]) dress(b, 'btn');
  for (const b of p.querySelectorAll<HTMLElement>('.race-box')) dress(b, 'panel');
  dress(r.homeButton, 'smallPanel');
  return r;
}
row('3. The race (b), fixed', 'TOR-T33-Q10: the climb\'s heading on one line; the banner\'s squares kept square, above the lanes; the buttons as the game draws them; the ribbon glowing, two seeds.');
{
  const p = phone('climb', 'After a won level, the climb (medals: ribbon s11)', 'race-b2 rib-11', 'bg-l5play');
  if (p) {
    p.style.setProperty('--race-tall', '470px');
    const hud = new Hud(p);
    race(p, false, el('', p), hud.raceCard).showTurn(true, 'Next level');
  }
}
for (const s of ['11', '23']) {
  const p = phone(`results-${s}`, `The results, the ribbon at seed ${s}`, `race-b2 rib-${s}`, 'bg-l5play');
  if (p) race(p, true, el('', p), el('', p)).showResults();
}
{
  const p = phone('homecard', 'Home\'s card', 'race-b2 rib-11');
  if (p) race(p, false, home(p).race, el('', p)).showHome();
}
{
  const p = phone('fail', 'The fail card\'s line', 'race-b2 rib-11', 'bg-l5play');
  if (p) {
    const hud = new Hud(p);
    hud.showWon({ ...winPay(5, 0), best: 0, paid: 1 }, 'Retry', 0, null);
    p.querySelector<HTMLElement>('.card')!.dataset.result = 'failed';
    const head = p.querySelector<HTMLElement>('.card-head');
    if (head) head.textContent = "Time's up";
    for (const s of ['.card-pay', '.stars']) p.querySelectorAll<HTMLElement>(`.card ${s}`).forEach((e) => { e.hidden = true; });
    race(p, false, el('', p), hud.raceCard).showNews();
    huds.push(hud);
  }
}

// Row 4: the Restart arrow, drawn again (TOR-T33-Q12).
row('4. The Restart arrow, drawn again', 'TOR-T33-Q12: two new shapes, two seeds each. A: a ring with a broad head; B: a thicker, more open ring with a longer head.');
for (const k of ['A11', 'A23', 'B11', 'B23']) {
  const p = phone(`again-${k}`, `${k[0]}, seed ${k.slice(1)}`, `again-${k}`, 'bg-l5play');
  if (!p) continue;
  const pause = new PauseController(p, { pause() {}, resume() {} });
  dress(pause.box, 'panel');
  pause.buttons.hidden = false;
  for (const b of [pause.restartButton, pause.homeButton]) dress(b, 'smallPanel');
  pause.homeNote.hidden = false;
  pause.homeNote.textContent = 'Leaving or restarting counts as a lost level.';
  pause.pause();
  for (const e of ['touchend', 'mouseup']) p.querySelector('.pause')!.addEventListener(e, (ev) => ev.stopImmediatePropagation(), { capture: true });
}
gap();

// Row 5: the ad button's colour (TOR-T33-Q14), on the win card with the star N1 (Q11).
row('5. The ad button\'s colour', 'TOR-T33-Q14: one colour for every ad button (win card, fail card, race fail card), apart from Play again, quieter than Continue.');
for (const [k, t] of [['navy', 'Today: the same navy as Play again'], ['purple', 'Purple, the mock ad\'s own sky'], ['green', 'Green'], ['teal', 'Teal']] as const) {
  const p = phone(`ad-${k}`, t, `n1 ad-${k}`, 'bg-l5play');
  if (!p) continue;
  const hud = new Hud(p);
  hud.showWon({ ...winPay(5, 18), best: 0, paid: 1 }, 'Continue', 2, null);
  new TopBar(p).show('card', 150);
  huds.push(hud);
}
gap();

// Row 6: settled on sheet 1, seen whole.
row('6. As picked on sheet 1', 'The music note at seed 11 (TOR-T33-Q12), the card frames at seed 11 (Q13); the album\'s title whole, as the game shows it.');
{
  const p = phone('note', 'Settings: the note s11; music off below', 'note-11', 'bg-l5play');
  if (p) {
    const vols = (music: number) => ({ get: (b: string) => (b === 'music' ? music : 0.8), toggle() {}, set() {} }) as never;
    new SettingsScreen(p, vols(0.7), () => {}).show();
    const off = new SettingsScreen(el('', p), vols(0), () => {});
    off.show();
    const offRow = [...p.querySelectorAll<HTMLElement>('.set-row')].filter((r) => r.querySelector('#music-mute'))[1];
    p.querySelector<HTMLElement>('#music-mute')!.closest<HTMLElement>('.set-row')!.after(offRow);
    off.hide();
  }
}
{
  const p = phone('frames', 'The album: the frames s11 (pictures left out here)', 'frames-11');
  if (p) {
    new AlbumScreen(p, () => null).show(CARDS.filter((_, i) => i % 3 !== 2).map((c) => c.id), []);
    new TopBar(p).show('album', 150);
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
