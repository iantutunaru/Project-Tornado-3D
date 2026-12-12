// The race's screens (rules.md section 7, "How the screens look"; TOR-T05-Q13 to Q22): HTML over the game, a separate
// part of the module that reads the race's state and calls back (TOR-T05-Q9). It imports nothing outside src/race/
// (criterion 19): the host hands it the places to draw in and what it shows.
//
// - Home (H-A, TOR-T05-Q15): a card under Play with the race's name, the place, the wins out of 5 and a countdown
//   chip; a tap opens the race panel (the climb with Close).
// - After a won level's card, a screen of its own (TOR-T03-Q11; the climb S-A, TOR-T05-Q16, Q21): five beam tubes under
//   the finish banner (TOR-T33-Q10), the player's first in cyan; the player's saucer steps first, then each rival steps up ("+1") or shows "miss", about 2 s
//   in all, from where the player last saw them; its button works at once. The opening win shows everyone at 0.
// - The fail card: one line, who leads the race and what changed (news.ts).
// - The results (R-C, TOR-T05-Q17, Q20): the place as a medal, the prize, the finishing order, one button.
// - Every race screen: the goal line and, under it as a note, that the rivals are simulated (TOR-T05-Q18, Q22).
// The words are the agreed list's (TOR-T18-Q5); the look is race.css, and the host may dress the boxes and the buttons.
import './race.css';
import { climbFrom, counts, failNews, ordinal, RIVAL_NAMES, type Seen } from './news.ts';
import { place, RACE, type RaceState } from './race.ts';

const RACE_NAME = 'Saucer Race';
/** Px a win in the climb (the sheet's S-A); 20 since TOR-T33's saucers, 34 px tall, so at five wins the saucer stops under
 * its column's count in the 170 px tube. */
const STEP = 20;
/** When each column moves in a turn: the player's first, then the rivals in order (about 2 s in all, TOR-T05-Q16). */
export const PLAYER_AT = 300;
const RIVAL_AT = (i: number) => 550 + i * 380;
/** The turn's length, after which the results may replace its screen (TOR-T05-Q20). */
export const TURN_MS = RIVAL_AT(RACE.rivals - 1) + 400;

/** Where the host lets the race draw. */
export interface RacePlaces {
  /** Under home's Play button. */
  home: HTMLElement;
  /** Inside the level's card, under its heading: the fail card's line. */
  card: HTMLElement;
  /** Over the whole game, for the panel and the results. */
  layer: HTMLElement;
}

/** What the screens read from the host. */
export interface RaceView {
  state(): Readonly<RaceState>;
  /** Milliseconds left in the window. */
  timeLeft(): number;
  /** Credits for 1st, 2nd and 3rd if the race ended now. */
  prizes(): readonly number[];
}

export interface RaceCalls {
  /** The button of the race's screen after a won level. */
  next(): void;
  /** The results' one button: the host pays the prize and goes on; the next win opens the next race (TOR-T05-Q25). */
  collect(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement | null, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent?.appendChild(e);
  return e;
};

/** "21h 14m", "42m", "<1m". */
export function countdown(ms: number): string {
  const m = Math.floor(ms / 60000);
  if (m < 1) return '<1m';
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
}

/** The finishing order: most wins first; a tie goes to the player (TOR-T05-Q3), rivals tied keep their order.
 * Index 0 is the player, 1 to 4 the rivals. */
export function finishOrder(s: Readonly<RaceState>): number[] {
  const wins = [s.player, ...s.rivals.map((r) => r.wins)];
  return wins.map((_, i) => i).sort((a, b) => wins[b] - wins[a] || a - b);
}

function saucer(i: number, parent: HTMLElement): HTMLElement {
  return el('div', `race-saucer race-c${i}`, parent);
}

/** The goal line and the simulated note under it (TOR-T05-Q22). */
function goalLines(parent: HTMLElement, ended = false): void {
  el('div', 'race-goal', parent, `First crew to win ${RACE.winsToFinish} levels.`);
  el('div', 'race-note', parent, `Your ${RACE.rivals} rival crews ${ended ? 'were' : 'are'} simulated.`);
}

/** The climb (S-A): five columns with counts, names under, the prizes and the countdown chip below. */
class Climb {
  readonly root: HTMLDivElement;
  private readonly cols: { saucer: HTMLElement; count: HTMLElement; pop: HTMLElement }[] = [];
  private readonly chip: HTMLElement;
  private readonly prizes: HTMLElement;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor(parent: HTMLElement) {
    this.root = el('div', 'race-strip', parent);
    const grid = el('div', 'race-climb', this.root);
    for (let i = 0; i <= RACE.rivals; i++) {
      const col = el('div', i === 0 ? 'race-col race-you' : 'race-col', grid);
      const count = el('div', 'race-count', col);
      for (let k = 1; k <= RACE.winsToFinish; k++) el('div', 'race-rung', col).style.bottom = `${8 + k * STEP - 2}px`;
      const s = saucer(i, col);
      const pop = el('div', 'race-pop', col);
      this.cols.push({ saucer: s, count, pop });
    }
    const names = el('div', 'race-names', this.root);
    el('span', 'race-name race-you-text', names, 'You');
    for (const n of RIVAL_NAMES) el('span', 'race-name', names, n);
    const foot = el('div', 'race-foot', this.root);
    this.prizes = el('span', 'race-prizes', foot);
    this.chip = el('span', 'race-chip', foot);
  }

  /** Every column at these counts at once. */
  set(counts: readonly number[]): void {
    this.stop();
    counts.forEach((n, i) => this.place(i, n));
  }

  private place(i: number, n: number): void {
    const c = this.cols[i];
    c.saucer.style.bottom = `${8 + n * STEP - 6}px`;
    c.count.textContent = `${n}/${RACE.winsToFinish}`;
  }

  /** Plays from one set of counts to another: the player steps first, then each rival steps up (by more than one when
   * lost levels lie between) or shows a miss; with `noMiss` (the player's 5th win ends the race before the rivals' turn)
   * a rival that gained nothing stays still. */
  play(from: readonly number[], to: readonly number[], noMiss: boolean): void {
    this.set(from);
    to.forEach((n, i) => {
      const up = n - from[i];
      if (up <= 0 && (i === 0 || noMiss)) return;
      this.later(i === 0 ? PLAYER_AT : RIVAL_AT(i - 1), () => {
        this.place(i, n);
        this.pop(i, up > 0 ? `+${up}` : 'miss', up <= 0);
      });
    });
  }

  foot(prizes: readonly number[], left: string): void {
    this.prizes.replaceChildren();
    prizes.slice(0, 3).forEach((p, i) => {
      const s = el('span', 'race-prize', this.prizes);
      el('span', `race-medal race-m${i + 1}`, s);
      s.append(String(p));
    });
    this.chip.replaceChildren();
    el('span', 'race-clock', this.chip);
    this.chip.append(left);
  }

  private pop(i: number, text: string, miss: boolean): void {
    const p = this.cols[i].pop;
    p.textContent = text;
    p.className = miss ? 'race-pop race-miss' : 'race-pop';
    void p.offsetWidth; // restart the rise
    p.classList.add('race-show');
    this.later(650, () => p.classList.remove('race-show'));
  }

  private later(ms: number, f: () => void): void {
    this.timers.push(setTimeout(f, ms));
  }

  stop(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }
}

export class RaceScreens {
  private readonly places: RacePlaces;
  private readonly view: RaceView;
  private readonly calls: RaceCalls;
  private readonly homeCard: HTMLButtonElement;
  get homeButton(): HTMLButtonElement { return this.homeCard; }
  private readonly homePlace: HTMLElement;
  private readonly homeWins: HTMLElement;
  private readonly homeChip: HTMLElement;
  private readonly panel: HTMLDivElement;
  private readonly panelClimb: Climb;
  readonly closeButton: HTMLButtonElement;
  private readonly results: HTMLDivElement;
  private readonly resultsBox: HTMLDivElement;
  readonly collectButton: HTMLButtonElement;
  /** The race's screen after a won level (TOR-T03-Q11). */
  private readonly turn: HTMLDivElement;
  private readonly turnTitle: HTMLElement;
  private readonly turnClimb: Climb;
  readonly nextButton: HTMLButtonElement;
  /** Where the next climb starts: in memory only, so after a reload it plays the last turn alone. */
  private seen: Seen | null = null;

  constructor(places: RacePlaces, view: RaceView, calls: RaceCalls) {
    this.places = places;
    this.view = view;
    this.calls = calls;

    // Home's card (H-A).
    this.homeCard = el('button', 'race-home', places.home);
    this.homeCard.id = 'race-card';
    saucer(0, this.homeCard);
    const txt = el('div', 'race-home-text', this.homeCard);
    this.homePlace = el('div', 'race-home-place', txt);
    this.homeWins = el('div', 'race-home-wins', txt);
    this.homeChip = el('span', 'race-chip', this.homeCard);
    this.homeCard.addEventListener('click', () => this.openPanel());
    this.homeCard.hidden = true;

    // The race panel: the climb with Close.
    this.panel = el('div', 'race-layer', places.layer);
    const pbox = el('div', 'race-box', this.panel);
    el('div', 'race-title', pbox, RACE_NAME);
    goalLines(pbox);
    this.panelClimb = new Climb(pbox);
    this.closeButton = el('button', 'race-btn', pbox, 'Close');
    this.closeButton.id = 'race-close';
    this.closeButton.addEventListener('click', () => this.closePanel());
    this.panel.hidden = true;

    // After a won level: the climb again, its button where the level's card had its own (race.css, --race-tall).
    this.turn = el('div', 'race-layer race-turn', places.layer);
    const tbox = el('div', 'race-box', this.turn);
    this.turnTitle = el('div', 'race-title', tbox);
    goalLines(tbox);
    this.turnClimb = new Climb(tbox);
    this.nextButton = el('button', 'race-btn', tbox);
    this.nextButton.id = 'race-next';
    this.nextButton.addEventListener('click', () => this.calls.next());
    this.turn.hidden = true;

    // The results (R-C): filled when shown.
    this.results = el('div', 'race-layer', places.layer);
    this.resultsBox = el('div', 'race-box', this.results);
    this.collectButton = el('button', 'race-btn race-btn-wide', null);
    this.collectButton.id = 'race-collect';
    this.collectButton.addEventListener('click', () => this.calls.collect());
    this.results.hidden = true;

    // A press on the race's screens must not start a steer on the host's drag surface.
    for (const e of [this.homeCard, this.panel, this.turn, this.results]) e.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  }

  /** Home: the card while a race runs (hidden while none is open, and the panel closed with it: a race can lapse
   * while the panel shows, TOR-T05-Q24); the countdown kept fresh by `refresh`. */
  showHome(): void {
    const s = this.view.state();
    this.homeCard.hidden = s.status !== 'running';
    if (s.status !== 'running') this.panel.hidden = true;
    this.refresh();
  }

  /** The countdowns now (home's card, the open panel). */
  refresh(): void {
    const s = this.view.state();
    if (s.status !== 'running') return;
    const left = countdown(this.view.timeLeft());
    this.homePlace.textContent = `${RACE_NAME}: ${ordinal(place(s))}`;
    this.homeWins.textContent = `${s.player} of ${RACE.winsToFinish} wins`;
    this.homeChip.replaceChildren();
    el('span', 'race-clock', this.homeChip);
    this.homeChip.append(left);
    if (!this.panel.hidden) this.panelClimb.foot(this.view.prizes(), left);
  }

  openPanel(): void {
    const s = this.view.state();
    if (s.status !== 'running') return;
    this.panel.hidden = false;
    this.panelClimb.set(counts(s));
    this.seen = { race: s.race, wins: counts(s) };
    this.refresh();
  }

  closePanel(): void { this.panel.hidden = true; }

  get panelOpen(): boolean { return !this.panel.hidden; }
  get turnOpen(): boolean { return !this.turn.hidden; }
  get resultsOpen(): boolean { return !this.results.hidden; }

  /** After a won level (TOR-T03-Q11): `opened` when this win opened the race (everyone at 0 under "starts now", TOR-T05-Q21);
   * otherwise the climb plays from what the player last saw to now, so a lost level's moves are in it. */
  showTurn(opened: boolean, button: string): void {
    const s = this.view.state();
    this.turnTitle.textContent = opened ? `The ${RACE_NAME} starts now` : RACE_NAME;
    this.nextButton.textContent = button;
    this.turnClimb.foot(this.view.prizes(), s.status === 'running' ? countdown(this.view.timeLeft()) : 'over');
    const now = counts(s);
    if (opened) this.turnClimb.set(now);
    else this.turnClimb.play(climbFrom(this.seen, s), now, s.player >= RACE.winsToFinish);
    this.seen = { race: s.race, wins: now };
    this.turn.hidden = false;
  }

  /** The fail card's line (TOR-T03-Q11): the leader, what changed, the player's place. Returns whether there is one. */
  showNews(): boolean {
    this.places.card.replaceChildren();
    const s = this.view.state();
    const n = failNews(s);
    if (!n) return false;
    this.seen = { race: s.race, wins: climbFrom(this.seen, s) }; // this turn's moves wait for the next climb
    const box = el('div', 'race-news', this.places.card);
    const lead = el('div', 'race-news-lead', box);
    if (n.who !== null) saucer(n.who, lead);
    el('span', '', lead, n.lead);
    if (n.you) el('div', 'race-news-you', box, n.you);
    return true;
  }

  /** The results (R-C) of an ended race: the medal, the prize, the order, the note, one button. */
  showResults(): void {
    const s = this.view.state();
    const r = s.result;
    if (s.status !== 'ended' || !r) return;
    this.panel.hidden = true;
    this.closeTurn();
    const b = this.resultsBox;
    b.replaceChildren();
    el('div', 'race-head', b, 'Race over');
    el('div', `race-big-medal race-bm${Math.min(r.place, 4)}`, b, ordinal(r.place));
    el('div', 'race-came', b, `You came ${ordinal(r.place)}`);
    const prize = s.paid ? 0 : r.prize;
    if (prize > 0) {
      const p = el('div', 'race-won', b);
      el('span', 'race-coin', p);
      p.append(`+${prize} credits`);
    }
    const order = el('div', 'race-order', b);
    finishOrder(s).forEach((who, k) => {
      const d = el('div', '', order);
      saucer(who, d);
      el('span', who === 0 ? 'race-you-text' : '', d, `${k + 1} ${who === 0 ? 'You' : RIVAL_NAMES[who - 1]}`);
    });
    el('div', 'race-goal', b, `First crew to win ${RACE.winsToFinish} levels.`);
    el('div', 'race-note', b, `Your ${RACE.rivals} rival crews were simulated.`);
    this.collectButton.textContent = prize > 0 ? `Collect ${prize}` : 'Continue';
    b.appendChild(this.collectButton);
    this.results.hidden = false;
  }

  hideResults(): void { this.results.hidden = true; }

  /** Closes every race overlay and stops the strip (the host starts a level). */
  hideAll(): void {
    this.panel.hidden = true;
    this.results.hidden = true;
    this.closeTurn();
    this.places.card.replaceChildren();
  }

  private closeTurn(): void {
    this.turnClimb.stop();
    this.turn.hidden = true;
  }
}
