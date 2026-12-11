// Pause when the page is hidden, loses focus or is scrolled out of view (criterion 12); resume only on a tap ("tap to
// continue"), never by itself (TOR-T04-Q16). Ported from Sushi Parade's `platform/pause.ts`, measured on the iPhone
// 13 in Safari and Chrome, in a cross-origin frame and on itch.io (SB-T04 rounds 2 to 7).

export interface PauseHooks {
  /** Stop the game loop and silence the sound. */
  pause(): void;
  /** Called inside the user's tap: restart the loop and the sound (resume the AudioContext here). */
  resume(): void;
}

const OFFSCREEN_RATIO = 0.5;

/** The Restart's arrow: a stand-in drawn here (TOR-T34 sheet 1) until the kit's style model paints the icon (TOR-T24-Q12). */
const AGAIN = '<svg class="again" viewBox="0 0 32 32" aria-hidden="true"><path class="back" d="M25.5 16a9.5 9.5 0 1 1-3.2-7.1"/>'
  + '<path d="M25.5 16a9.5 9.5 0 1 1-3.2-7.1"/><path class="tip" d="M19.5 3.8l7.6 1.6-3.1 7.1z"/></svg>';

export class PauseController {
  paused = false;
  private readonly overlay: HTMLDivElement;
  /** The panel in the overlay's middle, for the page to dress (src/ui/plates.ts). */
  readonly box: HTMLElement;
  /** The ways out of a level, Restart and Home side by side (TOR-T25-Q3, TOR-T34-Q4), and what leaving costs; the page shows
   * them (`buttons`), names them and gives the clicks. */
  readonly buttons: HTMLElement;
  readonly restartButton: HTMLButtonElement;
  readonly homeButton: HTMLButtonElement;
  readonly homeNote: HTMLElement;
  /** The warning before a way out that costs a lost level in the race (TOR-T34-Q4): its line, the action, Cancel and the tick. */
  private readonly warn: HTMLElement;
  readonly warnGo: HTMLButtonElement;
  readonly warnCancel: HTMLButtonElement;
  readonly warnTick: HTMLButtonElement;
  private answer: ((go: boolean, tick: boolean) => void) | null = null;
  private readonly hooks: PauseHooks;

  constructor(watched: HTMLElement, hooks: PauseHooks) {
    this.hooks = hooks;
    this.overlay = document.createElement('div');
    this.overlay.className = 'pause';
    this.overlay.innerHTML = '<div class="pause-box"><div class="head pause-head">Paused</div><div class="pause-line t">Tap to continue</div>'
      + `<div class="pause-two" hidden><button class="pause-home t" id="pause-restart">${AGAIN}<span>Restart</span></button>`
      + '<button class="pause-home t" id="pause-home"><i class="ic ic-home"></i><span>Home</span></button></div><div class="pause-note" hidden></div>'
      + '<div class="pause-warn" hidden><div class="pause-warn-line t">This counts as a lost level in the race.</div>'
      + '<div class="pause-two"><button class="pause-home t" id="warn-go"></button><button class="pause-home t" id="warn-cancel">Cancel</button></div>'
      + '<button class="pause-tick t" id="warn-tick" aria-pressed="false"><i class="tick-box"></i><span>Don\'t ask again</span></button></div></div>';
    this.box = this.overlay.firstElementChild as HTMLElement;
    const find = (id: string) => this.box.querySelector<HTMLButtonElement>(`#${id}`)!;
    this.buttons = this.box.querySelector('.pause-two')!;
    this.restartButton = find('pause-restart');
    this.homeButton = find('pause-home');
    this.homeNote = this.box.querySelector('.pause-note')!;
    this.warn = this.box.querySelector('.pause-warn')!;
    this.warnGo = find('warn-go');
    this.warnCancel = find('warn-cancel');
    this.warnTick = find('warn-tick');
    // A tap on them is their own, not the overlay's "continue"; on the warning, anywhere in it.
    for (const t of [this.restartButton, this.homeButton, this.warn]) {
      for (const on of ['touchend', 'mouseup', 'pointerdown']) t.addEventListener(on, (e) => e.stopPropagation());
    }
    this.warnTick.addEventListener('click', () => {
      this.warnTick.setAttribute('aria-pressed', String(this.warnTick.getAttribute('aria-pressed') !== 'true'));
    });
    this.warnGo.addEventListener('click', () => this.answered(true));
    this.warnCancel.addEventListener('click', () => this.answered(false));
    watched.appendChild(this.overlay);
    // touchend is the gesture WebKit documents for lifting the audio restriction; mouseup covers the PC. touchend is
    // prevented so no copied mouse events follow it. pointerdown is stopped so the tap does not start a steer.
    const onTap = (e: Event) => { e.preventDefault(); this.resume(); };
    this.overlay.addEventListener('touchend', onTap);
    this.overlay.addEventListener('mouseup', onTap);
    this.overlay.addEventListener('pointerdown', (e) => e.stopPropagation());

    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.pause(); });
    window.addEventListener('pagehide', () => this.pause());
    window.addEventListener('blur', () => this.pause());

    if ('IntersectionObserver' in window) {
      // With no root, an observer inside a cross-origin iframe measures against the top page's viewport, so this
      // catches the iframe being scrolled out of a feed.
      const io = new IntersectionObserver(
        (entries) => { for (const en of entries) if (en.intersectionRatio < OFFSCREEN_RATIO) this.pause(); },
        { threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      io.observe(watched);
    }
  }

  /** The warning is up. */
  get asking(): boolean { return !this.warn.hidden; }

  /** Shows the warning in place of the ways out, its button named `go`; `answer` gets which button and the tick, which starts
   * unticked. A tap outside it still goes on, and takes the warning away unanswered. */
  ask(go: string, answer: (go: boolean, tick: boolean) => void): void {
    this.answer = answer;
    this.warnGo.textContent = go;
    this.warnTick.setAttribute('aria-pressed', 'false');
    this.showWarn(true);
  }

  private answered(go: boolean): void {
    const answer = this.answer;
    const tick = this.warnTick.getAttribute('aria-pressed') === 'true';
    this.showWarn(false);
    answer?.(go, tick);
  }

  private showWarn(on: boolean): void {
    if (!on) this.answer = null;
    this.warn.hidden = !on;
    this.box.classList.toggle('asking', on); // the line, the ways out and the note give the warning their place (meta.css)
  }

  pause(): void {
    if (this.paused) return;
    this.showWarn(false);
    this.paused = true;
    this.overlay.classList.add('on');
    this.hooks.pause();
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.showWarn(false);
    this.overlay.classList.remove('on');
    this.hooks.resume();
  }
}
