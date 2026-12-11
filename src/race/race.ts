// The limited-time race (rules.md section 7; TOR-T02-Q8 to Q11, TOR-T05-Q1 to Q11, Q24, Q25): 4 simulated rivals, the
// first of 5 racers to win 5 levels takes 1st, inside a 24 hour window that opens on a level win (the first, and after
// each race's results the next, TOR-T05-Q25); a race in which the player finished no level lapses (TOR-T05-Q24). Each time
// the player finishes a level, won or lost, every rival takes a turn: it wins with the pace's chance on its own level
// and climbs one level when it does (TOR-T05-Q10). The A/B arm sets the pace: A is the low bot's win rate, B fails
// half as often (TOR-T05-Q1, Q11).
//
// Its own module (criterion 19): it imports nothing outside src/race/ (race_imports.test.ts fails if it does), so a
// second game can host it. The host hands in its ports (RaceHost): the clock, a store for the state, a log for the
// events, the table of win chances and the prize amounts. The core is plain data and functions (no DOM, no Three.js);
// the Race class holds the ports, saves after each change and logs each event.
//
// The host's two signals come as one call, levelEnded(level, won): "a level was finished" and, when won, "a level was
// won", in the order the rules need (the player steps forward before the rivals' turns, so a tie goes to the player,
// TOR-T05-Q3). A quit after a level started is a finished level, lost (TOR-T05-Q5): the host sends it as one.

import { draw, mixSeed } from './rng.ts';

export type Arm = 'A' | 'B';

export const RACE = {
  rivals: 4,
  winsToFinish: 5,
  windowMs: 24 * 60 * 60 * 1000,
  /** How far each arm's rivals sit from the low bot's chance toward the middle bot's (TOR-T05-Q11). */
  pace: { A: 0, B: 0.5 } as Record<Arm, number>,
} as const;

/** Win chances per level, index 0 = level 1, each 0 to 1: the low bot's and the middle bot's with the upgrades a
 * player is expected to own (the bite batch's cells). Past the last row the last row's chance repeats (TOR-T05-Q8). */
export interface WinTable {
  low: readonly number[];
  mid: readonly number[];
}

export interface Rival {
  wins: number;
  /** The level the rival plays on its next turn. */
  level: number;
  /** Its random stream's state (rng.ts). */
  seed: number;
}

/** The last finished level, for the climb and the fail card's line: whether the player stepped forward and which rivals did. */
export interface Turn {
  level: number;
  won: boolean;
  rivals: boolean[];
}

export interface RaceResult {
  /** 1 to 5. */
  place: number;
  /** Credits for this place (0 below 3rd). */
  prize: number;
  reason: 'five' | 'time';
  endedAt: number;
}

export interface RaceState {
  v: 1;
  /** waiting: no race open, the next level win opens one; running; ended: results shown until their tap, which
   * pays and goes back to waiting (TOR-T05-Q25). */
  status: 'waiting' | 'running' | 'ended';
  /** The race's number, 1 for the first; while waiting the last race's (0 before the first). */
  race: number;
  arm: Arm;
  openedAt: number;
  endsAt: number;
  /** The level the player played next when the race opened, where every rival's ladder starts. */
  startLevel: number;
  /** The player's wins in this race. */
  player: number;
  rivals: Rival[];
  /** Levels finished in this race. */
  finished: number;
  last: Turn | null;
  result: RaceResult | null;
  /** Whether the prize was handed to the host. */
  paid: boolean;
}

export type RaceEvent = { name: string; data: Record<string, unknown> };

export function waitingState(arm: Arm = 'A', race = 0): RaceState {
  return { v: 1, status: 'waiting', race, arm, openedAt: 0, endsAt: 0, startLevel: 1, player: 0, rivals: [], finished: 0, last: null, result: null, paid: true };
}

/** The chance a rival of this arm wins a turn on this level (1-based). */
export function chance(table: WinTable, arm: Arm, level: number): number {
  const n = Math.min(table.low.length, table.mid.length);
  if (n === 0) return 0;
  const i = Math.min(Math.max(1, Math.floor(level)), n) - 1;
  const low = table.low[i];
  const c = low + RACE.pace[arm] * (table.mid[i] - low);
  return Math.min(1, Math.max(0, c));
}

/** The player's place now: 1 plus the rivals with more wins (a tie goes to the player, TOR-T05-Q3). */
export function place(s: RaceState): number {
  return 1 + s.rivals.filter((r) => r.wins > s.player).length;
}

/** Milliseconds left in the window (0 when not running). */
export function timeLeft(s: RaceState, now: number): number {
  return s.status === 'running' ? Math.max(0, s.endsAt - now) : 0;
}

/** Opens race number `race` with the player about to play `level` (1-based). Every racer starts at 0: the win
 * that opens the first race does not count (TOR-T05-Q4). */
export function openRace(race: number, level: number, now: number, arm: Arm): RaceState {
  const lvl = Math.max(1, Math.floor(level));
  const rivals: Rival[] = [];
  for (let i = 0; i < RACE.rivals; i++) rivals.push({ wins: 0, level: lvl, seed: mixSeed(now, race, i) });
  return { v: 1, status: 'running', race, arm, openedAt: now, endsAt: now + RACE.windowMs, startLevel: lvl, player: 0, rivals, finished: 0, last: null, result: null, paid: false };
}

function end(s: RaceState, reason: 'five' | 'time', now: number, prizes: readonly number[]): RaceState {
  const p = place(s);
  const prize = p <= 3 ? Math.max(0, Math.floor(prizes[p - 1] ?? 0)) : 0;
  return { ...s, status: 'ended', result: { place: p, prize, reason, endedAt: now }, paid: prize === 0 };
}

/** A window that ended with no level finished in it: no results, no prize, back to waiting (TOR-T05-Q24). */
function lapse(s: RaceState): { state: RaceState; events: RaceEvent[] } {
  const w = waitingState(s.arm, s.race);
  return { state: w, events: [{ name: 'race_end', data: { race: s.race, raceArm: s.arm, prize: 0, reason: 'lapsed', finished: 0, player: s.player, rivals: s.rivals.map((x) => x.wins) } }] };
}

/** The window's end: results by time, or a lapse when the player finished no level in the race (TOR-T05-Q6, Q24). */
function timeUp(s: RaceState, now: number, prizes: readonly number[]): { state: RaceState; events: RaceEvent[] } {
  if (s.finished === 0) return lapse(s);
  const e = end(s, 'time', now, prizes);
  return { state: e, events: [endEvent(e)] };
}

/**
 * A level ended (TOR-T02-Q8, rules.md section 7). Waiting: a win opens the next race on the next level
 * (TOR-T05-Q25). Running: a window already over ends the race first, with no turn (TOR-T05-Q6); a race that lapses
 * there leaves this level to the waiting rule, so a win opens the next race (TOR-T05-Q24). Otherwise the player
 * steps forward on a win, reaching 5 ends the race at once, else every rival takes its turn in index order, and a
 * rival at 5 ends it. Ended: nothing changes until the results' tap.
 */
export function levelEnded(s: RaceState, level: number, won: boolean, now: number, table: WinTable,
  prizes: readonly number[], arm: Arm): { state: RaceState; events: RaceEvent[] } {
  if (s.status === 'waiting') {
    if (!won) return { state: s, events: [] };
    const o = openRace(s.race + 1, level + 1, now, arm);
    return { state: o, events: [startEvent(o)] };
  }
  if (s.status === 'ended') return { state: s, events: [] };
  if (now >= s.endsAt) {
    const t = timeUp(s, now, prizes);
    if (t.state.status !== 'waiting') return t;
    const w = levelEnded(t.state, level, won, now, table, prizes, arm);
    return { state: w.state, events: [...t.events, ...w.events] };
  }
  const player = s.player + (won ? 1 : 0);
  const rivals = s.rivals.map((r) => ({ ...r }));
  const stepped = rivals.map(() => false);
  if (player < RACE.winsToFinish) {
    rivals.forEach((r, i) => {
      const d = draw(r.seed);
      r.seed = d.next;
      if (d.value < chance(table, s.arm, r.level)) {
        r.wins++;
        r.level++;
        stepped[i] = true;
      }
    });
  }
  let next: RaceState = { ...s, player, rivals, finished: s.finished + 1, last: { level, won, rivals: stepped } };
  const events: RaceEvent[] = [{ name: 'race_turn', data: { race: next.race, raceArm: next.arm, level, won, player, rivals: rivals.map((r) => r.wins), finished: next.finished, place: place(next) } }];
  if (player >= RACE.winsToFinish || rivals.some((r) => r.wins >= RACE.winsToFinish)) {
    next = end(next, 'five', now, prizes);
    events.push(endEvent(next));
  }
  return { state: next, events };
}

/**
 * A level won after it was lost and went on (the "+15 s" ad, TOR-T25-Q8): the player steps forward in the race that took
 * the loss's turn, and the rivals, who moved then, do not move again. With no race running it is a win like any other
 * while waiting; a race that ended on the loss stays as it ended.
 */
export function wonAfterLoss(s: RaceState, level: number, now: number, table: WinTable,
  prizes: readonly number[], arm: Arm): { state: RaceState; events: RaceEvent[] } {
  // A window that ended in between, or a running race whose last turn was not this loss: the usual rules.
  if (s.status !== 'running' || now >= s.endsAt || !s.last || s.last.won || s.last.level !== level) return levelEnded(s, level, true, now, table, prizes, arm);
  let next: RaceState = { ...s, player: s.player + 1, last: { ...s.last, won: true } };
  const events: RaceEvent[] = [{ name: 'race_turn', data: { race: next.race, raceArm: next.arm, level, won: true, afterLoss: true, player: next.player, rivals: next.rivals.map((r) => r.wins), finished: next.finished, place: place(next) } }];
  if (next.player >= RACE.winsToFinish) {
    next = end(next, 'five', now, prizes);
    events.push(endEvent(next));
  }
  return { state: next, events };
}

/** The clock checked: a running race whose window is over ends by time, or lapses when the player finished no level
 * in it (TOR-T02-Q9, TOR-T05-Q6, Q24). */
export function expire(s: RaceState, now: number, prizes: readonly number[]): { state: RaceState; events: RaceEvent[] } {
  if (s.status !== 'running' || now < s.endsAt) return { state: s, events: [] };
  return timeUp(s, now, prizes);
}

/** The results screen's one tap: hands over the ended race's unpaid prize and goes back to waiting; the next level
 * win opens the next race (TOR-T05-Q25). Only an ended race is collected. */
export function collect(s: RaceState): { state: RaceState; prize: number; events: RaceEvent[] } {
  if (s.status !== 'ended') return { state: s, prize: 0, events: [] };
  const prize = s.paid ? 0 : (s.result?.prize ?? 0);
  const events: RaceEvent[] = [];
  if (prize > 0) events.push({ name: 'race_prize', data: { race: s.race, raceArm: s.arm, place: s.result?.place, prize } });
  return { state: waitingState(s.arm, s.race), prize, events };
}

function startEvent(s: RaceState): RaceEvent {
  return { name: 'race_start', data: { race: s.race, raceArm: s.arm, startLevel: s.startLevel, endsAt: new Date(s.endsAt).toISOString() } };
}

function endEvent(s: RaceState): RaceEvent {
  const r = s.result!;
  return { name: 'race_end', data: { race: s.race, raceArm: s.arm, place: r.place, prize: r.prize, reason: r.reason, finished: s.finished, player: s.player, rivals: s.rivals.map((x) => x.wins) } };
}

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

/** Reads a saved state; anything that is not a whole, valid state gives null (the Race then starts waiting). */
export function parseState(raw: string | null): RaceState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as RaceState;
    if (!s || s.v !== 1 || !['waiting', 'running', 'ended'].includes(s.status) || (s.arm !== 'A' && s.arm !== 'B')) return null;
    if (![s.race, s.openedAt, s.endsAt, s.startLevel, s.player, s.finished].every(isNum) || !Array.isArray(s.rivals)) return null;
    if (s.status !== 'waiting' && (s.rivals.length !== RACE.rivals || !s.rivals.every((r) => isNum(r.wins) && isNum(r.level) && isNum(r.seed)))) return null;
    if (s.status === 'ended' && (!s.result || !isNum(s.result.place) || !isNum(s.result.prize))) return null;
    return s;
  } catch {
    return null;
  }
}

/** What the host hands the race. */
export interface RaceHost {
  /** Milliseconds since 1970, the host's real clock. */
  now(): number;
  /** The visit's A/B arm; a race keeps the arm it opened with. */
  arm: Arm;
  table: WinTable;
  /** Credits for 1st, 2nd and 3rd, asked when a race ends (the host prices them, TOR-T05-Q7). */
  prizes(): readonly number[];
  log(name: string, data: Record<string, unknown>): void;
  store: { load(): string | null; save(raw: string): void };
}

/** The race with the host's ports: every change is saved and every event logged. */
export class Race {
  private s: RaceState;
  private readonly host: RaceHost;

  constructor(host: RaceHost) {
    this.host = host;
    this.s = parseState(host.store.load()) ?? waitingState(host.arm);
  }

  get state(): Readonly<RaceState> { return this.s; }
  get place(): number { return place(this.s); }
  get timeLeft(): number { return timeLeft(this.s, this.host.now()); }

  /** The host's signals: a level ended, won or not (a quit after the start counts as lost, TOR-T05-Q5). */
  levelEnded(level: number, won: boolean): void {
    const r = levelEnded(this.s, level, won, this.host.now(), this.host.table, this.notRunning() ? [] : this.host.prizes(), this.host.arm);
    this.apply(r.state, r.events);
  }

  /** The host's signal after `levelEnded(level, false)` when that level went on and was won (TOR-T25-Q8). */
  wonAfterLoss(level: number): void {
    const r = wonAfterLoss(this.s, level, this.host.now(), this.host.table, this.notRunning() ? [] : this.host.prizes(), this.host.arm);
    this.apply(r.state, r.events);
  }

  /** Checks the clock; the host calls it on load and while home shows the countdown. */
  tick(): void {
    if (this.s.status !== 'running' || this.host.now() < this.s.endsAt) return;
    const r = expire(this.s, this.host.now(), this.host.prizes());
    this.apply(r.state, r.events);
  }

  /** The results screen's tap: returns the prize to pay into credits; the race then waits for the next level win. */
  collect(): number {
    const r = collect(this.s);
    this.apply(r.state, r.events);
    return r.prize;
  }

  /** Waiting or ended: no race to price prizes for. */
  private notRunning(): boolean { return this.s.status !== 'running'; }

  private apply(next: RaceState, events: RaceEvent[]): void {
    if (next === this.s) return;
    this.s = next;
    try { this.host.store.save(JSON.stringify(next)); } catch { /* a full or blocked store: the race lasts the visit */ }
    for (const e of events) this.host.log(e.name, e.data);
  }
}
