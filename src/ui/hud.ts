// The game's HTML screens over the 3D view, in the kit (TOR-T24-Q16 to Q25): the HUD's one row (the clock's dial, the
// order, the pause button), the title over level 1 on a first visit (TOR-T04-Q5), home, and the win and fail cards with
// one-tap next or retry (rules.md section 4). The cat shows in two places here (TOR-T03-Q1, Q8): a call that slides in
// under the clock, and big on the cards, both with its den behind it. The race draws in the places this hands out (`raceHome`
// under Play, `raceCard` for its line on the fail card, in place of the card's own, TOR-T05, TOR-T03-Q11, Q12). Plain DOM; the words are the agreed list's (TOR-T18-Q5).
import type { Sim } from '../sim/sim.ts';
import { CatView } from './catView.ts';
import { edgePoint, type Box } from './edge.ts';
import type { Pilot } from './pilot.ts';
import { Puppet, STAGE, CAT } from './puppet.ts';
import { clockText, failLine, LOW_SECONDS, orderItems, orderShare } from './order.ts';
import { dress } from './plates.ts';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  parent.appendChild(e);
  return e;
};

/** The game's name in the kit's heading type, on two lines. */
const name = (parent: HTMLElement): void => {
  const n = el('div', 'head name', parent, 'Catvaders');
  n.append(document.createElement('br'), 'from Mars!');
};

/** One goal's place in the bar. */
interface GoalView {
  kind: string;
  box: HTMLElement;
  pic: HTMLElement;
  count: HTMLElement;
  /** What is shown now: its count, done and locked, as one key. */
  shown: string;
}
/** The edge arrow's bubble keeps this far from the screen's edges, CSS px: half its length and the nudge. */
const ARROW_INSET = 42;
/** The call's cat, CSS px without its margin: it fills the 64 px window, its ears just inside (the motion page's size). */
const CALL_CAT = 62;
/** The cards' window at its tallest, CSS px; its width as a share of its height; its frame (style.css, .cat-window .den);
 * the cat as a share of the den inside the frame, so a low window on a short screen still holds the antennae. */
const CARD_WINDOW = 236;
const CARD_WIDE = 290 / 236;
const CARD_FRAME = 12;
/** Under this height the window takes the small panel and its thinner frame (style.css, .cat-window.small): the big one's corners meet. */
const CARD_SMALL = 130;
const SMALL_FRAME = 8;
const CARD_CAT = 204 / 212;
/** With less room than this (a very short screen) the card shows no window: the cat would be a smudge. */
const CARD_LEAST = 60;
/** The call is drawn this long after it closes, while it slides out, seconds. */
const SLIDE = 0.3;

export class Hud {
  private readonly root: HTMLElement;
  private readonly top: HTMLDivElement;
  private readonly dial: HTMLDivElement;
  private readonly ring: SVGCircleElement;
  private readonly clock: HTMLSpanElement;
  private readonly goals: HTMLDivElement;
  private readonly title: HTMLDivElement;
  private readonly tapHint: HTMLDivElement;
  private readonly home: HTMLDivElement;
  private readonly homeLevel: HTMLDivElement;
  private readonly card: HTMLDivElement;
  private readonly cardHead: HTMLDivElement;
  private readonly cardLine: HTMLDivElement;
  private readonly cardBar: HTMLDivElement;
  readonly pauseButton: HTMLButtonElement;
  readonly playButton: HTMLButtonElement;
  readonly cardButton: HTMLButtonElement;
  /** The race's places: under Play on home, and under the card's heading (src/race/screens.ts). */
  readonly raceHome: HTMLDivElement;
  readonly raceCard: HTMLDivElement;
  /** A kind's picture as a CSS url, or null until the models are in (src/view/kindPictures.ts, TOR-T24-Q19). */
  picture: (kind: string) => string | null = () => null;
  /** The edge arrow (TOR-T10-Q3, Q4): a bubble with the thing inside, upright whichever way it points (TOR-T24-Q27). */
  private readonly arrow: HTMLDivElement;
  private readonly arrowPic: HTMLElement;
  private arrowKind = '';
  /** The cat: one puppet, shown by the call or by the card. */
  private readonly cat = new Puppet();
  private readonly call: HTMLDivElement;
  private readonly callCat: CatView;
  private callLeft = 0;
  private readonly cardRoom: HTMLDivElement;
  private readonly cardWindow: HTMLDivElement;
  private readonly cardCat: CatView;
  private catBumps = 0;
  private views: GoalView[] = [];
  private shownSeconds = -1;
  private shownQuarter = -1;

  constructor(root: HTMLElement) {
    this.root = root;
    // `?test&nohud`: the world alone, for the kit's sheets (TOR-T24-Q2: every screen drawn over the real Farm).
    const q = new URLSearchParams(location.search);
    if (q.has('test') && q.has('nohud')) root.classList.add('nohud');
    this.call = el('div', 'call', root);
    dress(this.call, 'callPanel');
    this.callCat = new CatView(el('div', 'den', this.call));
    this.callCat.fit((CALL_CAT * STAGE) / CAT);
    this.arrow = el('div', 'edge-arrow', root);
    this.arrowPic = el('i', 'pic', el('div', 'bubble', this.arrow));
    this.top = el('div', 'hud-top', root);
    this.dial = el('div', 'dial', this.top);
    this.dial.innerHTML = '<svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="18.5" pathLength="100"/></svg>';
    this.ring = this.dial.querySelector('circle')!;
    this.clock = el('span', 'num t', this.dial);
    this.goals = el('div', 'goals', this.top);
    this.pauseButton = el('button', 'round', this.top);
    this.pauseButton.id = 'pause-button';
    this.pauseButton.setAttribute('aria-label', 'Pause');
    el('i', 'ic ic-pause', this.pauseButton);

    this.title = el('div', 'overlay title', root);
    name(this.title);
    this.tapHint = el('div', 'tap-hint t', this.title, 'Tap for sound');

    this.home = el('div', 'overlay home', root);
    name(this.home);
    this.homeLevel = el('div', 'home-level t', this.home);
    this.playButton = el('button', 'btn t', this.home, 'Play');
    this.playButton.id = 'play';
    this.raceHome = el('div', 'race-slot', this.home);

    this.card = el('div', 'overlay card', root);
    this.cardHead = el('div', 'head card-head', this.card);
    this.raceCard = el('div', 'race-slot', this.card); // before the line, which hides while the race has one (style.css)
    this.cardLine = el('div', 'card-line t', this.card);
    this.cardBar = el('div', 'bar', this.card);
    el('i', '', this.cardBar);
    this.cardRoom = el('div', 'cat-room', this.card);
    this.cardWindow = el('div', 'cat-window', this.cardRoom);
    dress(el('div', 'frame big', this.cardWindow), 'panel');
    dress(el('div', 'frame low', this.cardWindow), 'smallPanel');
    this.cardCat = new CatView(el('div', 'den', this.cardWindow));
    new ResizeObserver(() => this.fitCard()).observe(this.cardRoom);
    this.cardButton = el('button', 'btn t', this.card);
    this.cardButton.id = 'card-button';
    for (const b of [this.playButton, this.cardButton]) dress(b, 'btn');
    this.hideAll();
  }

  hideAll(): void {
    for (const o of [this.title, this.home, this.card, this.arrow]) o.hidden = true;
    this.setCall(false, false);
  }

  private setCall(open: boolean, low: boolean): void {
    this.call.classList.toggle('open', open);
    this.call.classList.toggle('low', low);
  }

  /** The card's window at its full size, less where the screen is too short or narrow for it; too little room, no window. */
  private fitCard(): void {
    if (this.card.hidden) return;
    const tall = Math.min(CARD_WINDOW, this.cardRoom.clientHeight, this.cardRoom.clientWidth / CARD_WIDE);
    this.cardWindow.hidden = tall < CARD_LEAST;
    if (this.cardWindow.hidden) return;
    const small = tall < CARD_SMALL;
    this.cardWindow.classList.toggle('small', small);
    this.cardWindow.style.height = `${tall}px`;
    this.cardWindow.style.width = `${tall * CARD_WIDE}px`;
    this.cardCat.fit(((tall - 2 * (small ? SMALL_FRAME : CARD_FRAME)) * CARD_CAT * STAGE) / CAT);
    this.cardCat.draw(this.cat); // a canvas is cleared by its new size
  }

  /** Each frame of a level, its cards included: the cat moves, where it is on show. */
  showPilot(pilot: Pilot, dt: number): void {
    this.setCall(pilot.calling, pilot.mood === 'alarm');
    this.callLeft = pilot.calling ? SLIDE : this.callLeft - dt;
    this.cat.set(pilot.mood);
    this.cat.open = pilot.eyes;
    this.cardWindow.classList.toggle('cheer', pilot.mood === 'cheer');
    if (pilot.bumps !== this.catBumps) { this.catBumps = pilot.bumps; this.cat.bump(); }
    this.cat.step(dt);
    if (this.callLeft > 0) this.callCat.draw(this.cat);
    if (!this.card.hidden) this.cardCat.draw(this.cat);
  }

  hideCard(): void { this.card.hidden = true; }

  /** The card's height, CSS px, from its heading to its button's lower edge. */
  get cardTall(): number { return this.cardButton.offsetTop + this.cardButton.offsetHeight - this.cardHead.offsetTop; }

  showTitle(on: boolean): void { this.title.hidden = !on; }

  /** The hint under the title, until the sound is let in or the first slide clears them both: a long drag alone never lets it in on the iPhone (TOR-T26-Q20). */
  showTapHint(on: boolean): void { this.tapHint.hidden = !on; }

  showHome(level: number): void {
    this.hideAll();
    this.top.hidden = true;
    this.homeLevel.textContent = `Level ${level}`;
    this.home.hidden = false;
  }

  showPlay(sim: Sim): void {
    this.hideAll();
    this.top.hidden = false;
    this.shownSeconds = -1;
    this.shownQuarter = -1;
    this.buildGoals(sim);
    this.update(sim);
  }

  /** `button` names what the card's button opens: the next level, or the race's screen first. */
  showWon(secondsLeft: number, button: string): void {
    this.cardHead.textContent = 'Order filled!';
    // Rounded up, as the clock shows it, so the card and the clock agree (chat 3: 0:28 on the clock, "27 s" here).
    this.cardLine.textContent = `${Math.ceil(secondsLeft)} s to spare`;
    this.cardBar.hidden = true;
    this.cardButton.textContent = button;
    this.showCard('won');
  }

  showFailed(sim: Sim): void {
    const share = orderShare(sim.goal);
    this.cardHead.textContent = "Time's up";
    this.cardLine.textContent = failLine(share);
    this.cardBar.hidden = false;
    (this.cardBar.firstElementChild as HTMLElement).style.width = `${Math.round(share * 100)}%`;
    this.cardButton.textContent = 'Retry';
    this.showCard('failed');
  }

  private showCard(result: 'won' | 'failed'): void {
    this.card.dataset.result = result;
    this.top.hidden = true;
    this.arrow.hidden = true;
    this.card.hidden = false;
  }

  /** The order slip: one place a goal, the client's stamp on its stub (TOR-T24-Q26). */
  private buildGoals(sim: Sim): void {
    this.goals.replaceChildren();
    const slip = el('div', 'slip', this.goals);
    this.views = orderItems(sim.goal, sim.step).map((item) => {
      const box = el('span', 'item t', slip);
      const pic = el('i', 'pic', box);
      el('i', 'mark lock', box);
      const count = el('span', 'count', box);
      // The widest number this goal shows, unseen, holds the place, so the slip does not jump from 12 to 9.
      if (!item.landmark) count.dataset.room = '0'.repeat(String(item.left).length);
      el('i', 'mark tick', item.landmark ? box : count);
      el('span', 'n', count);
      return { kind: item.kind, box, pic, count, shown: '' };
    });
    el('i', 'stamp', slip);
    dress(slip, 'slip');
    this.showPictures();
  }

  /** Puts the goals' pictures in their places: at a level's start, and once the models are in. */
  showPictures(): void {
    for (const v of this.views) {
      const url = this.picture(v.kind);
      if (url) v.pic.style.backgroundImage = url;
    }
    this.arrowKind = '';
  }

  /** Points the edge arrow along a direction on the screen from the saucer (x right, y down; `screenDir` in
   * src/sim/sight.ts turns a ground offset into one, TOR-T10-Q22), at the screen's edge, with the picture of the kind it
   * points to; null hides it. The saucer is the screen's centre; the arrow keeps clear of the HUD's row. */
  pointArrow(dir: { x: number; y: number } | null, kind = ''): void {
    if (!dir || (dir.x === 0 && dir.y === 0)) { this.arrow.hidden = true; return; }
    if (kind !== this.arrowKind) {
      this.arrowKind = kind;
      this.arrowPic.style.backgroundImage = this.picture(kind) ?? 'none';
    }
    const w = this.root.clientWidth;
    const h = this.root.clientHeight;
    const len = Math.hypot(dir.x, dir.y);
    const ux = dir.x / len;
    const uy = dir.y / len;
    const free: Box = { left: ARROW_INSET, right: w - ARROW_INSET, top: this.top.offsetTop + this.top.offsetHeight + ARROW_INSET, bottom: h - ARROW_INSET };
    // An open call is kept clear too, its own box and the bubble's half round it.
    const c = this.call;
    const keep = c.classList.contains('open')
      ? { left: 0, top: 0, right: c.offsetLeft + c.offsetWidth + ARROW_INSET - 4, bottom: c.offsetTop + c.offsetHeight + ARROW_INSET - 4 } : null;
    const at = edgePoint(w, h, ux, uy, free, keep);
    const turn = Math.atan2(uy, ux);
    this.arrow.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) rotate(${turn}rad)`;
    this.arrowPic.style.transform = `rotate(${-turn}rad)`;
    this.arrow.hidden = false;
  }

  /** Each frame while playing: what is left of each goal and the clock, rewritten only when they change. */
  update(sim: Sim): void {
    orderItems(sim.goal, sim.step).forEach((item, k) => {
      const v = this.views[k];
      const key = `${item.left}${item.locked ? ' locked' : ''}`;
      if (key === v.shown) return;
      v.shown = key;
      // The padlock pops off once, when the saucer grows big enough (TOR-T24-Q22); a level that opens without it shows none.
      if (!item.locked && v.box.classList.contains('locked')) v.box.classList.add('popped');
      v.box.classList.toggle('locked', item.locked);
      v.box.classList.toggle('done', item.left === 0);
      v.count.lastElementChild!.textContent = item.landmark ? '' : String(item.left);
    });
    const s = Math.ceil(sim.secondsLeft);
    if (s !== this.shownSeconds) {
      const low = s <= LOW_SECONDS;
      this.shownSeconds = s;
      this.clock.textContent = clockText(s);
      this.clock.classList.toggle('long', s >= 600);
      this.dial.classList.toggle('low', low);
      // One beat a second in the last 5 s (TOR-T24-Q24).
      if (low && s > 0) this.clock.animate([{ transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 350, easing: 'ease-out' });
    }
    // The ring empties in quarter seconds: a change every frame would redraw the HUD every frame.
    const quarter = Math.ceil(sim.secondsLeft * 4);
    if (quarter !== this.shownQuarter) {
      this.shownQuarter = quarter;
      this.ring.style.strokeDasharray = `${(25 * quarter) / sim.clockSeconds} 100`;
    }
  }
}
