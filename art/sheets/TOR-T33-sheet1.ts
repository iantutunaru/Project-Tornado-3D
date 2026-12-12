// TOR-T33 sheet 1 (TOR-T33-sheet1.html): the logo (TOR-T33-Q3), the icon (Q4), the race's screens (Q5), the star (Q6), the
// Restart arrow, the music note and the album's card frames (Q2). Drawn with the game's own screens; the new pictures
// (art/sheets/TOR-T33/s1/, made by art/generated/tor_t33/) go in by the sheet's CSS, as the build will put them in.
// The state shown: level 5 next, 8 stars, 150 credits; a race running (you 3 of 5 wins, rivals 4, 2, 3, 1), and one ended 2nd.
import { CARDS } from '../../src/meta/album.ts';
import { winPay } from '../../src/meta/economy.ts';
import { PauseController } from '../../src/platform/pause.ts';
import type { RaceState } from '../../src/race/race.ts';
import { RaceScreens } from '../../src/race/screens.ts';
import { AlbumScreen } from '../../src/ui/album.ts';
import { catReady } from '../../src/ui/catView.ts';
import { HomeScreen } from '../../src/ui/home.ts';
import { Hud } from '../../src/ui/hud.ts';
import { Pilot } from '../../src/ui/pilot.ts';
import { dress } from '../../src/ui/plates.ts';
import { SettingsScreen } from '../../src/ui/settings.ts';
import { TopBar } from '../../src/ui/topBar.ts';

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

// Row 1: the logo on home.
const WORDS = ['Catvaders', 'from Mars!'];
/** The words set in Fredoka, each letter a little off its line, as the logo's bounce. */
function words(parent: HTMLElement): void {
  const w = el('lw', parent);
  WORDS.forEach((line, k) => {
    const l = el(`ll ll${k}`, w);
    [...line].forEach((ch, i) => {
      const s = el('', l, ch === ' ' ? '&nbsp;' : ch, 'span');
      s.style.setProperty('--r', `${((i * 7 + k * 3) % 5 - 2) * 2.2}deg`);
      s.style.setProperty('--y', `${((i * 5 + k) % 3 - 1) * 2}px`);
    });
  });
}
function logo(p: HTMLElement, kind: 'A' | 'B' | 'C'): void {
  const name = p.querySelector<HTMLElement>('.home .name')!;
  const L = el(`logo logo${kind}`, name.parentElement!);
  name.replaceWith(L);
  if (kind !== 'C') el('ls', L);
  const plate = el('lp', L);
  words(plate);
}
row('1. The logo', 'Recommended: A, the cat in its saucer over the words (TOR-T33-Q3).');
for (const [k, t] of [['A', 'A: the cat in its saucer over the words'], ['B', 'B: the saucer landed on the words, the cat cheering'],
  ['C', 'C, the control: the words alone']] as const) {
  const p = phone(`logo${k}`, t, `logo-${k}`);
  if (p) { home(p); logo(p, k); }
}

// Row 2: the icon at its real sizes.
row('2. The icon', 'Recommended: III, the cat in its saucer with the beam (TOR-T33-Q4). Each at 180, 64 and 32 px, the corners as iOS cuts them.');
for (const [k, t] of [['face', 'I: the cat\'s face in its dome'], ['cow', 'II: the saucer beaming up a cow'], ['beam', 'III: the cat in its saucer with the beam']] as const) {
  const c = cell(`icon-${k}`, t);
  if (!c) continue;
  for (const ground of ['dark', 'light']) {
    const g = el(`icons ${ground}`, c);
    for (const px of [180, 64, 32]) {
      const f = el('ico', g, `<i style="background-image:url(./TOR-T33/s1/icon_${k}.webp)"></i><small>${px}</small>`, 'figure');
      f.style.setProperty('--px', `${px}px`);
    }
  }
}

// Rows 3 and 4: the race, (a) the pieces alone, (b) with the crews and the beam lanes.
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
for (const opt of ['a', 'b'] as const) {
  const name = opt === 'a' ? '(a) the pieces alone' : '(b) with crews and beam lanes';
  row(`${opt === 'a' ? '3' : '4'}. The race, ${name}`, opt === 'a'
    ? 'Painted saucers in the racers\' colours, medals, a finish banner, the clock; the layout as it is.'
    : 'Recommended (TOR-T33-Q5): (a), and each rival\'s dome with a small cat crew, your own cat in the cyan one, the lanes as glass beam tubes, a bigger heading.');
  {
    const p = phone(`climb-${opt}`, `${opt}: after a won level, the climb`, `race-${opt}`, 'bg-l5play');
    if (p) {
      p.style.setProperty('--race-tall', '470px');
      const hud = new Hud(p);
      const r = race(p, false, el('', p), hud.raceCard);
      r.showTurn(true, 'Next level');
    }
  }
  {
    const p = phone(`results-${opt}`, `${opt}: the results`, `race-${opt}`, 'bg-l5play');
    if (p) race(p, true, el('', p), el('', p)).showResults();
  }
  {
    const p = phone(`homecard-${opt}`, `${opt}: home's card`, `race-${opt}`);
    if (p) {
      const h = home(p);
      race(p, false, h.race, el('', p)).showHome();
    }
  }
  {
    const p = phone(`fail-${opt}`, `${opt}: the fail card's line`, `race-${opt}`, 'bg-l5play');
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
}

// Row 5: the star.
row('5. The star', 'Recommended: N1 (TOR-T33-Q6). Won and empty at the sizes in use: 15, 18, 24, 40, 50 and 60 px; on the win card at 60.');
for (const [k, t] of [['K', 'K: the kit\'s star, a painted socket'], ['N1', 'N1: a new star and socket, seed 11'], ['N2', 'N2: a new star and socket, seed 23']] as const) {
  const p = phone(`star-${k}`, t, `star-${k}`, 'bg-l5play');
  if (!p) continue;
  const hud = new Hud(p);
  hud.showWon({ ...winPay(5, 18), best: 0, paid: 1 }, 'Continue', 2, null);
  new TopBar(p).show('card', 150);
  huds.push(hud);
  const strip = el('strip', p);
  for (const won of [true, false]) {
    const r = el('srow', strip);
    for (const px of [15, 18, 24, 40, 50, 60]) {
      const s = el(`star${won ? ' won' : ''}`, r, '', 'i');
      s.style.width = s.style.height = `${px}px`;
    }
  }
}

// Row 6: the Restart arrow, the music note, the card frames, two seeds each.
row('6. The Restart arrow, the music note, the album\'s card frames', 'Two seeds each (TOR-T33-Q2). Recommended: the arrow s11, the note s11, the frames s23.');
for (const s of ['11', '23']) {
  const p = phone(`again-${s}`, `The pause's Restart, seed ${s}`, `again-${s}`, 'bg-l5play');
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
for (const s of ['11', '23']) {
  const p = phone(`note-${s}`, `Settings' music note, seed ${s}; music off below`, `note-${s}`, 'bg-l5play');
  if (!p) continue;
  const vols = (music: number) => ({ get: (b: string) => (b === 'music' ? music : 0.8), toggle() {}, set() {} }) as never;
  new SettingsScreen(p, vols(0.7), () => {}).show();
  // A second screen with the music off gives the row with the note struck through, shown under the first.
  const off = new SettingsScreen(el('', p), vols(0), () => {});
  off.show();
  const offRow = [...p.querySelectorAll<HTMLElement>('.set-row')].filter((r) => r.querySelector('#music-mute'))[1];
  const firstMusic = p.querySelector<HTMLElement>('#music-mute')!.closest<HTMLElement>('.set-row')!;
  firstMusic.after(offRow);
  off.hide();
}
for (const s of ['11', '23']) {
  const p = phone(`frames-${s}`, `The album's card frames, seed ${s} (pictures left out here)`, `frames-${s}`);
  if (!p) continue;
  const a = new AlbumScreen(p, () => null);
  a.show(CARDS.filter((_, i) => i % 3 !== 2).map((c) => c.id), []);
  new TopBar(p).show('upgrades', 150);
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
