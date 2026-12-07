// Session length (rules.md section 9; TOR-T04-Q18): a session runs from the page's opening, or its coming back into
// view, to its being hidden or closed; it is logged as `session_start` and `session_end` with its seconds. Hidden is
// the last moment a phone reliably lets the page write. No DOM here: the page calls `shown` and `hidden`.

export class Sessions {
  private startedAt: number | null = null;
  private readonly log: (name: string, data?: Record<string, number>) => void;
  private readonly clock: () => number;

  constructor(log: (name: string, data?: Record<string, number>) => void, clock: () => number = () => performance.now()) {
    this.log = log;
    this.clock = clock;
  }

  /** The page opened or came back into view: a new session, unless one is running. */
  shown(): void {
    if (this.startedAt !== null) return;
    this.startedAt = this.clock();
    this.log('session_start');
  }

  /** The page was hidden or closed: the running session ends, once. */
  hidden(): void {
    if (this.startedAt === null) return;
    this.log('session_end', { seconds: Math.round((this.clock() - this.startedAt) / 1000) });
    this.startedAt = null;
  }
}
