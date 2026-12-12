// The browser side of a guided round (link parameter `round`): sends the event log since the page loaded to the PC's
// receiver (`tools/round_receiver.mjs`; browser-game-kit contract.md, "Round files") and shows one small status line,
// so a round is never played with nothing arriving. Without the parameter none of this runs and nothing shows.
// From Sushi Parade's `platform/round.ts` (its tap files and frame probe left out) and the spike's head line.
import type { LogEvent } from '../analytics/log.ts';

export interface EventsFile {
  kind: 'events';
  round: string;
  browser: string;
  /** When the page loaded, ISO 8601; names the file on the PC. */
  loadedAt: string;
  /** What the page knows of itself: the browser, the screen, the GPU. */
  head: Record<string, string | number | boolean>;
  events: LogEvent[];
}

export function browserLabel(ua = navigator.userAgent): string {
  const ios = /iPhone|iPad|iPod/.test(ua);
  const m = (re: RegExp) => ua.match(re)?.[1];
  if (ios) {
    if (m(/CriOS\/([\d.]+)/)) return `iOS-Chrome-${m(/CriOS\/([\d.]+)/)}`;
    if (m(/FxiOS\/([\d.]+)/)) return `iOS-Firefox-${m(/FxiOS\/([\d.]+)/)}`;
    if (m(/EdgiOS\/([\d.]+)/)) return `iOS-Edge-${m(/EdgiOS\/([\d.]+)/)}`;
    return `iOS-Safari-${m(/Version\/([\d.]+)/) ?? 'unknown'}`;
  }
  if (m(/Edg\/([\d.]+)/)) return `Edge-${m(/Edg\/([\d.]+)/)}`;
  if (m(/Firefox\/([\d.]+)/)) return `Firefox-${m(/Firefox\/([\d.]+)/)}`;
  if (m(/Chrome\/([\d.]+)/)) return `Chrome-${m(/Chrome\/([\d.]+)/)}`;
  if (m(/Version\/([\d.]+).*Safari/)) return `Safari-${m(/Version\/([\d.]+)/)}`;
  return 'unknown';
}

export function gpuName(): string {
  const gl = (document.createElement('canvas').getContext('webgl2') ?? document.createElement('canvas').getContext('webgl')) as WebGLRenderingContext | null;
  if (!gl) return 'unknown';
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
}

export class RoundLink {
  readonly name: string;
  private readonly line: HTMLDivElement;
  private readonly file: () => EventsFile;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private sends = 0;
  private state = 'recording';
  private extra = '';

  constructor(name: string, file: () => EventsFile) {
    this.name = name;
    this.file = file;
    this.line = document.createElement('div');
    this.line.className = 'round-line';
    document.body.appendChild(this.line);
    this.show('recording');
  }

  private show(state: string): void {
    this.state = state;
    this.line.textContent = `${this.name} · ${browserLabel()} · ${state}${this.extra ? ` · ${this.extra}` : ''}`;
  }

  /** A second part of the status, such as `frames NOT SENT` (TOR-T07); '' clears it. */
  flag(extra: string): void {
    if (extra === this.extra) return;
    this.extra = extra;
    this.show(this.state);
  }

  /** Send the events since the page loaded, at most once a second; the PC keeps one file per page load. */
  soon(): void {
    if (this.timer !== null) return;
    this.timer = setTimeout(() => { this.timer = null; void this.now(); }, 1000);
  }

  /** Send now (the page is being hidden). `keepalive` lets the send finish while the page goes away. */
  async now(): Promise<void> {
    if (this.timer !== null) { clearTimeout(this.timer); this.timer = null; }
    const body = JSON.stringify(this.file());
    try {
      // Browsers cap a keepalive body at 64 KB; a bigger one is sent plainly.
      const r = await fetch('/__report', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: body.length < 60_000, signal: AbortSignal.timeout(15_000) });
      // Read the reply: Chrome counts a keepalive send whose reply is never read against its 64 KB, and past it every
      // send failed (TOR-T10 chat 4's round check: from 77 s, 25 sends; with the reply read, 46 sends, none failed).
      await r.text();
      this.sends += r.ok ? 1 : 0;
      this.show(r.ok ? `sent ${this.sends}` : `NOT SENT (${r.status})`);
    } catch {
      this.show('NOT SENT (no answer from the PC)');
    }
  }
}
