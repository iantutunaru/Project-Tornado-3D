// The local event log (rules.md section 9; criteria 6 and 17): every event goes to a local store and to the console,
// and carries the A/B arm. Nothing on screen. No DOM and no Three.js here: the store, the clock and the random draw
// are handed in, so it runs in Node's tests. Ported from Sushi Parade's `analytics/log.ts`; the arm of a first visit
// with no `?ab=` is drawn at random and kept (TOR-T04-Q15).

export type AbArm = 'A' | 'B';
export type EventData = Record<string, string | number | boolean>;

export interface LogEvent {
  name: string;
  /** When it happened, ISO 8601. */
  at: string;
  ab: AbArm;
  data?: EventData;
}

/** The part of the browser's localStorage the log needs. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const LOG_KEY = 'tor.events';
export const AB_KEY = 'tor.ab';
/** The store keeps the newest events only, so it cannot grow without end. */
export const LOG_CAP = 2000;

/**
 * The A/B arm (TOR-T04-Q15): the link parameter `ab` sets it and it is kept for later visits; with no parameter the
 * kept arm; with neither (a first visit) `draw()` picks it, 50/50, and it is kept. What the arm changes is the race's
 * (TOR-T05: the rivals' pace).
 */
export function readAb(param: string | null, store: KeyValueStore | null, draw: () => number = Math.random): AbArm {
  const keep = (arm: AbArm): AbArm => {
    try { store?.setItem(AB_KEY, arm); } catch { /* a full or blocked store: the arm holds for this visit */ }
    return arm;
  };
  const p = (param ?? '').toUpperCase();
  if (p === 'A' || p === 'B') return keep(p);
  let saved: string | null = null;
  try { saved = store?.getItem(AB_KEY) ?? null; } catch { /* blocked store */ }
  if (saved === 'A' || saved === 'B') return saved;
  return keep(draw() < 0.5 ? 'A' : 'B');
}

export class EventLog {
  readonly ab: AbArm;
  /** The store as last read or written: every load's events, oldest first. */
  private events: LogEvent[] = [];
  /** Events this page load logged (the store also holds earlier loads', and a page unloading may write after the
   * next load began, so a time filter cannot tell them apart). */
  private own: LogEvent[] = [];
  private readonly store: KeyValueStore | null;
  private readonly now: () => Date;
  private readonly print: ((name: string, data?: EventData) => void) | null;

  constructor(
    store: KeyValueStore | null,
    ab: AbArm,
    now: () => Date = () => new Date(),
    print: ((name: string, data?: EventData) => void) | null = null,
  ) {
    this.store = store;
    this.ab = ab;
    this.now = now;
    this.print = print;
    this.events = this.read() ?? [];
  }

  /** The store's events now, or null with no store or an unreadable one. */
  private read(): LogEvent[] | null {
    try {
      const raw = this.store?.getItem(LOG_KEY);
      if (raw === undefined) return null;
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? (parsed as LogEvent[]) : null;
    } catch {
      return null;
    }
  }

  log(name: string, data?: EventData): LogEvent {
    const e: LogEvent = { name, at: this.now().toISOString(), ab: this.ab };
    if (data) e.data = data;
    // Read the store again before writing: another load (one unloading after this one began) may have added to it.
    this.events = this.read() ?? this.events;
    this.events.push(e);
    this.own.push(e);
    if (this.events.length > LOG_CAP) this.events.splice(0, this.events.length - LOG_CAP);
    if (this.own.length > LOG_CAP) this.own.splice(0, this.own.length - LOG_CAP);
    this.print?.(name, data);
    try {
      this.store?.setItem(LOG_KEY, JSON.stringify(this.events));
    } catch {
      /* a full or blocked store: the event stays in memory and in the console */
    }
    return e;
  }

  /** Every stored event, oldest first. */
  all(): LogEvent[] {
    return (this.read() ?? this.events).slice();
  }

  /** The events this page load logged, oldest first (what a round sends; the test hook's `events()`). */
  mine(): LogEvent[] {
    return this.own.slice();
  }

  clear(): void {
    this.events = [];
    this.own = [];
    try { this.store?.removeItem(LOG_KEY); } catch { /* blocked store */ }
  }
}
