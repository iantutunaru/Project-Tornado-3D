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

export class PauseController {
  paused = false;
  private readonly overlay: HTMLDivElement;
  /** The panel in the overlay's middle, for the page to dress (src/ui/plates.ts). */
  readonly box: HTMLElement;
  /** The way home from a level (TOR-T25-Q3), and what leaving costs; the page shows them, names them and gives the click. */
  readonly homeButton: HTMLButtonElement;
  readonly homeNote: HTMLElement;
  private readonly hooks: PauseHooks;

  constructor(watched: HTMLElement, hooks: PauseHooks) {
    this.hooks = hooks;
    this.overlay = document.createElement('div');
    this.overlay.className = 'pause';
    this.overlay.innerHTML = '<div class="pause-box"><div class="head pause-head">Paused</div><div class="pause-line t">Tap to continue</div>'
      + '<button class="pause-home t" id="pause-home" hidden><i class="ic ic-home"></i><span>Home</span></button><div class="pause-note" hidden></div></div>';
    this.box = this.overlay.firstElementChild as HTMLElement;
    this.homeButton = this.box.querySelector('button')!;
    this.homeNote = this.box.querySelector('.pause-note')!;
    // A tap on it is its own, not the overlay's "continue".
    for (const on of ['touchend', 'mouseup', 'pointerdown']) this.homeButton.addEventListener(on, (e) => e.stopPropagation());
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

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.overlay.classList.add('on');
    this.hooks.pause();
  }

  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    this.overlay.classList.remove('on');
    this.hooks.resume();
  }
}
