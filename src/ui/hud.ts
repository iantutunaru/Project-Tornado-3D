// The game's HTML screens over the 3D view, in the kit (TOR-T24-Q16 to Q25): the HUD's one row (the clock's dial, the
// order, the pause button), the title over level 1 on a first visit (TOR-T04-Q5), and the win and fail cards with
// one-tap next or retry (rules.md section 4); home and the Upgrades screen are home.ts and upgrades.ts. The cat shows in two places here (TOR-T03-Q1, Q8): a call that slides in
// under the clock, and big on the fail card (not the win card, TOR-T34-Q12), both with its den behind it. The race draws in the place this hands out (`raceCard`
// for its line on the fail card, in place of the card's own, TOR-T05, TOR-T03-Q11, Q12). The stars (TOR-T30-Q6): a row
// of three under the clock that loses one as its time passes, and on the win card three filling one by one. A replay's win card
// (TOR-T34-Q2, Q3, Q6): this run's pay, the best before it and what it pays now, a quiet Play again over the main button, and
// with fewer than 3 stars a line on how to get them. A win whose stars unlock a look shows it over the heading, its small picture
// beside "New hat!" or "New saucer!" and its name (TOR-T27-Q5, Q12). Plain DOM; the words are the agreed list's (TOR-T18-Q5).
import type { Look } from '../meta/looks.ts';
import type { WinPay } from '../meta/save.ts';
import { starsFor, type StarTimes } from '../meta/stars.ts';
import type { Sim } from '../sim/sim.ts';
import { TICKS_PER_SECOND } from '../sim/tuning.ts';
import { CatView } from './catView.ts';
import { edgePoint, type Box } from './edge.ts';
import { button, el, gameName, icon } from './parts.ts';
import type { Pilot } from './pilot.ts';
import { Puppet, STAGE, CAT } from './puppet.ts';
import { clockText, failLine, LOW_SECONDS, orderItems, orderShare } from './order.ts';
import { dress } from './plates.ts';
import { StarRow } from './starRow.ts';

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
  private readonly playStars: StarRow;
  private readonly cardStars: StarRow;
  /** The level's star times; null: no row in play. `extended`: the ad's 15 s were taken, the win is 1 star (TOR-T30-Q4). */
  private starTimes: StarTimes | null = null;
  private extended = false;
  private readonly goals: HTMLDivElement;
  private readonly title: HTMLDivElement;
  private readonly tapHint: HTMLDivElement;
  private readonly card: HTMLDivElement;
  private readonly cardHead: HTMLDivElement;
  /** Over the heading, a look the win unlocked: its picture's frame and its words (TOR-T27-Q12). */
  private readonly cardNew: HTMLDivElement;
  private readonly cardNewPic: HTMLDivElement;
  private readonly cardNewWords: HTMLDivElement;
  private readonly cardLine: HTMLDivElement;
  /** The win card's pay, in place of its line (TOR-T25-Q4). */
  readonly cardPay: HTMLDivElement;
  /** Under the pay, with fewer than 3 stars: the 3-star time and what gets there (TOR-T34-Q6). */
  private readonly cardHint: HTMLDivElement;
  private readonly cardBar: HTMLDivElement;
  readonly pauseButton: HTMLButtonElement;
  readonly cardButton: HTMLButtonElement;
  /** The rewarded ad's button over the main one (TOR-T25-Q9). */
  readonly adButton: HTMLButtonElement;
  /** The win card's quiet Play again, between the ad and the main button (TOR-T34-Q3). */
  readonly againButton: HTMLButtonElement;
  private readonly adWords: HTMLSpanElement;
  /** The race's place under the card's heading (src/race/screens.ts). */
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
    this.playStars = new StarRow(this.dial, 'play-stars');
    this.goals = el('div', 'goals', this.top);
    this.pauseButton = el('button', 'round', this.top);
    this.pauseButton.id = 'pause-button';
    this.pauseButton.setAttribute('aria-label', 'Pause');
    el('i', 'ic ic-pause', this.pauseButton);

    this.title = el('div', 'overlay title', root);
    gameName(this.title);
    this.tapHint = el('div', 'tap-hint t', this.title, 'Tap for sound');

    this.card = el('div', 'overlay card', root);
    this.cardNew = el('div', 'card-new', this.card);
    this.cardNewPic = el('div', 'card-new-pic', this.cardNew);
    dress(this.cardNewPic, 'smallPanel');
    this.cardNewWords = el('div', 'card-new-words t', this.cardNew);
    this.cardNew.hidden = true;
    this.cardHead = el('div', 'head card-head', this.card);
    this.cardStars = new StarRow(this.card, 'card-stars');
    this.raceCard = el('div', 'race-slot', this.card); // before the line, which hides while the race has one (style.css)
    this.cardLine = el('div', 'card-line t', this.card);
    this.cardPay = el('div', 'card-pay t', this.card);
    this.cardHint = el('div', 'card-hint', this.card);
    this.cardBar = el('div', 'bar', this.card);
    el('i', '', this.cardBar);
    this.cardRoom = el('div', 'cat-room', this.card);
    this.cardWindow = el('div', 'cat-window', this.cardRoom);
    dress(el('div', 'frame big', this.cardWindow), 'panel');
    dress(el('div', 'frame low', this.cardWindow), 'smallPanel');
    this.cardCat = new CatView(el('div', 'den', this.cardWindow));
    new ResizeObserver(() => this.fitCard()).observe(this.cardRoom);
    this.adButton = button('quiet t', this.card, 'card-ad');
    dress(this.adButton, 'adPanel');
    icon('ad', this.adButton);
    this.adWords = el('span', '', this.adButton);
    this.againButton = button('quiet plain t', this.card, 'card-again', 'Play again');
    dress(this.againButton, 'smallPanel');
    this.cardButton = el('button', 'btn t', this.card); // the card's last thing: `cardTall` ends at it
    this.cardButton.id = 'card-button';
    dress(this.cardButton, 'btn');
    this.hideAll();
  }

  hideAll(): void {
    for (const o of [this.title, this.card, this.arrow]) o.hidden = true;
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

  /** Another screen takes the page (home, the Upgrades screen): nothing of the level's stays. */
  leave(): void {
    this.hideAll();
    this.top.hidden = true;
  }

  /** `stars`: the level's star times; `extended`: the level goes on after the ad's 15 s, so one star is left. */
  showPlay(sim: Sim, stars: StarTimes | null = null, extended = false): void {
    this.hideAll();
    this.top.hidden = false;
    this.starTimes = stars;
    this.extended = extended;
    this.playStars.root.hidden = stars === null;
    this.playStars.set(this.starsNow(sim));
    this.shownSeconds = -1;
    this.shownQuarter = -1;
    this.buildGoals(sim);
    this.update(sim);
  }

  /** The pay in two lines, its seconds as the clock showed them (TOR-T25-Q4); a replay's in three, this run's, the best
   * before it and what is paid now, and no ad with nothing to pay (TOR-T34-Q2). `button` names what the card's button opens:
   * the next level, the chooser, or another screen first. `hint`: the 3-star time, with or without the upgrades' sentence, or
   * null at 3 stars (TOR-T34-Q6). `fresh`: a look the win unlocked, with its picture drawn into the box it is handed (TOR-T27-Q12). */
  showWon(pay: WinPay, button: string, stars: number, hint: { seconds: number; upgrades: boolean } | null,
    fresh: { look: Look; draw: (box: HTMLElement) => void } | null = null): void {
    this.cardHead.textContent = 'Order filled!';
    this.cardNew.hidden = fresh === null;
    if (fresh) {
      this.cardNewPic.replaceChildren();
      fresh.draw(this.cardNewPic);
      this.cardNewWords.replaceChildren();
      el('b', '', this.cardNewWords, fresh.look.kind === 'hat' ? 'New hat!' : 'New saucer!');
      el('span', '', this.cardNewWords, fresh.look.name);
    }
    this.cardStars.root.hidden = false;
    this.cardStars.fill(stars);
    this.writePay(pay, 1);
    this.setAd(pay.paid > 0 ? '2x credits (ad)' : null); // TOR-T34-Q15
    this.againButton.hidden = false;
    this.cardHint.hidden = hint === null;
    if (hint) {
      this.cardHint.replaceChildren();
      el('b', '', this.cardHint, '3 stars:');
      this.cardHint.append(` win within ${hint.seconds} s.${hint.upgrades ? ' Speed and Start size get you there faster.' : ''}`);
    }
    this.cardPay.hidden = false;
    this.cardLine.hidden = true;
    this.cardBar.hidden = true;
    this.cardButton.textContent = button;
    this.showCard('won');
  }

  /** The pay's lines, what is paid `times` 1 or 2 (the ad); with no second to spare (a win after "+15 s", TOR-T25-Q8) the pay
   * alone. A replay's: this run's sum and the best before it, plain, then what is paid (TOR-T34-Q2). */
  private writePay(pay: WinPay, times: number): void {
    this.cardPay.replaceChildren();
    if (pay.best > 0) {
      el('span', '', this.cardPay, 'This run');
      el('span', '', this.cardPay, String(pay.total));
      el('span', 'was', this.cardPay, 'Best before');
      el('span', 'was', this.cardPay, String(pay.best));
      el('span', '', this.cardPay, 'Pay');
      icon('coin', el('span', '', this.cardPay, `+${pay.paid * times}`));
      return;
    }
    for (const [words, sum] of [['Pay', pay.base * times], [`${pay.seconds} s to spare`, pay.spare * times]] as const) {
      if (sum === 0) continue;
      el('span', '', this.cardPay, words);
      icon('coin', el('span', '', this.cardPay, `+${sum}`));
    }
  }

  /** The ad was watched: what was paid stands doubled, and its button goes but keeps its place, so the main button stays put. */
  showDoubled(pay: WinPay, button: string): void {
    this.writePay(pay, 2);
    this.adButton.style.visibility = 'hidden';
    this.cardButton.textContent = button;
  }

  private setAd(words: string | null): void {
    this.adButton.hidden = words === null;
    this.adButton.style.visibility = '';
    this.adWords.textContent = words;
  }

  /** `more`: the ad's 15 more seconds can still be had, once a try. */
  showFailed(sim: Sim, more: boolean): void {
    this.setAd(more ? '+15 s, keep going (ad)' : null);
    this.againButton.hidden = true;
    this.cardHint.hidden = true;
    this.cardNew.hidden = true;
    const share = orderShare(sim.goal);
    this.cardHead.textContent = "Time's up";
    this.cardStars.root.hidden = true;
    this.cardLine.textContent = failLine(share);
    this.cardLine.hidden = false;
    this.cardPay.hidden = true;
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

  /** The stars a win would give now: the row in play. */
  private starsNow(sim: Sim): number {
    if (!this.starTimes) return 3;
    return this.extended ? 1 : starsFor(this.starTimes, sim.tick / TICKS_PER_SECOND, false);
  }

  /** The stars lit now: on the win card while it shows, else the row in play (0 where neither shows); for the play check. */
  get starsShown(): number {
    if (!this.card.hidden) return this.cardStars.root.hidden ? 0 : this.cardStars.count;
    return this.top.hidden || this.playStars.root.hidden ? 0 : this.playStars.count;
  }

  /** Each frame while playing: what is left of each goal, the clock and its stars, rewritten only when they change. */
  update(sim: Sim): void {
    this.playStars.drop(this.starsNow(sim));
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
