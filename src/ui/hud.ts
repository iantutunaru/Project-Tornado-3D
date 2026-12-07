// The grey box's HTML screens over the 3D view: the goal and the clock at the top, the title over level 1 on a first
// visit (TOR-T04-Q5), home, and the win and fail cards with one-tap next or retry (rules.md section 4). Plain DOM;
// the words are placeholders until the text pass, and the name on screen is the brief's working name.
import { KINDS } from '../sim/kinds.ts';
import type { Sim } from '../sim/sim.ts';
import { classCss, goalCss } from '../view/look.ts';

const NAME: Record<string, string> = {
  farmer: 'Farmers', crop: 'Crops', bucket: 'Buckets', fence: 'Fences', crate: 'Crates', scarecrow: 'Scarecrows',
  tractor: 'Tractors', cart: 'Carts', shed: 'Sheds', house: 'Houses', greenhouse: 'Greenhouses', barn: 'Barn',
  silo: 'Silo',
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  parent.appendChild(e);
  return e;
};

export class Hud {
  private readonly top: HTMLDivElement;
  private readonly goal: HTMLDivElement;
  private readonly clock: HTMLDivElement;
  private readonly level: HTMLDivElement;
  private readonly title: HTMLDivElement;
  private readonly home: HTMLDivElement;
  private readonly homeLevel: HTMLDivElement;
  private readonly card: HTMLDivElement;
  private readonly cardHead: HTMLDivElement;
  private readonly cardLine: HTMLDivElement;
  readonly playButton: HTMLButtonElement;
  readonly cardButton: HTMLButtonElement;
  private goalKey = '';
  private shownSeconds = -1;

  constructor(root: HTMLElement) {
    this.top = el('div', 'hud-top', root);
    this.level = el('div', 'hud-level', this.top);
    this.goal = el('div', 'hud-goal', this.top);
    this.clock = el('div', 'hud-clock', this.top);

    this.title = el('div', 'overlay title', root);
    el('div', 'title-name', this.title, 'Tiny Tornado');
    el('div', 'title-hint', this.title, 'Drag to fly');

    this.home = el('div', 'overlay home', root);
    el('div', 'title-name', this.home, 'Tiny Tornado');
    this.homeLevel = el('div', 'home-level', this.home);
    this.playButton = el('button', 'btn', this.home, 'Play');
    this.playButton.id = 'play';

    this.card = el('div', 'overlay card', root);
    this.cardHead = el('div', 'card-head', this.card);
    this.cardLine = el('div', 'card-line', this.card);
    this.cardButton = el('button', 'btn', this.card);
    this.cardButton.id = 'card-button';
    this.hideAll();
  }

  hideAll(): void {
    for (const o of [this.title, this.home, this.card]) o.hidden = true;
  }

  showTitle(on: boolean): void { this.title.hidden = !on; }

  showHome(level: number): void {
    this.hideAll();
    this.top.hidden = true;
    this.homeLevel.textContent = `Level ${level}`;
    this.home.hidden = false;
  }

  showPlay(sim: Sim): void {
    this.hideAll();
    this.top.hidden = false;
    this.level.textContent = `Level ${sim.row.id}`;
    this.goalKey = '';
    this.shownSeconds = -1;
    this.update(sim);
  }

  showWon(level: number, secondsLeft: number, last: boolean): void {
    this.cardHead.textContent = `Level ${level} done!`;
    // Rounded up, as the clock shows it, so the card and the clock agree (chat 3: 0:28 on the clock, "27 s" here).
    this.cardLine.textContent = `${Math.ceil(secondsLeft)} s to spare`;
    this.cardButton.textContent = last ? 'Play again' : 'Next level';
    this.card.dataset.result = 'won';
    this.card.hidden = false;
  }

  showFailed(): void {
    this.cardHead.textContent = "Time's up";
    this.cardLine.textContent = 'So close. One more go?';
    this.cardButton.textContent = 'Retry';
    this.card.dataset.result = 'failed';
    this.card.hidden = false;
  }

  /** Each frame while playing: the goal's counts and the clock, rewritten only when they change. */
  update(sim: Sim): void {
    const key = sim.goal.map((g) => `${g.kind}:${g.got}`).join(',');
    if (key !== this.goalKey) {
      this.goalKey = key;
      this.goal.replaceChildren();
      for (const g of sim.goal) {
        const k = KINDS[g.kind];
        const chip = el('span', g.got >= g.n ? 'chip done' : 'chip', this.goal);
        const dot = el('span', 'dot', chip);
        // The goal's colour, as its things are drawn, rimmed with the size class's colour (look.ts).
        dot.style.background = goalCss;
        dot.style.boxShadow = `inset 0 0 0 3px ${classCss(k.cls)}`;
        el('span', '', chip, k.cls === 5 ? NAME[k.id] : `${NAME[k.id]} ${Math.min(g.got, g.n)}/${g.n}`);
      }
    }
    const s = Math.ceil(sim.secondsLeft);
    if (s !== this.shownSeconds) {
      this.shownSeconds = s;
      this.clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      this.clock.classList.toggle('low', s <= 10);
    }
  }
}
