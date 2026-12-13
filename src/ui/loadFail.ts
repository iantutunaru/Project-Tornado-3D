// The message when the farm's models or the cat's poses did not arrive after every try (TOR-T28-Q1): the pause panel's
// plate, a line on what to do and a Try again button that downloads again without a reload, so the save and the screen
// stay as they are. No new art: the pause's own look (style.css `.pause`, meta.css `.pause-home`).

export class LoadFailMessage {
  private readonly overlay: HTMLDivElement;
  /** The panel, for the page to dress (src/ui/plates.ts). */
  readonly box: HTMLElement;
  readonly button: HTMLButtonElement;

  constructor(parent: HTMLElement, onRetry: () => void) {
    this.overlay = document.createElement('div');
    this.overlay.className = 'pause load-fail';
    this.overlay.innerHTML = '<div class="pause-box"><div class="head pause-head">The farm didn\'t load</div>'
      + '<div class="pause-line t">Check your connection</div>'
      + '<button class="pause-home t" id="load-retry"><i class="ic ic-again"></i><span>Try again</span></button></div>';
    this.box = this.overlay.firstElementChild as HTMLElement;
    this.button = this.box.querySelector<HTMLButtonElement>('#load-retry')!;
    // A tap here is the message's own, never a steer on the level under it.
    for (const on of ['pointerdown', 'touchstart', 'mousedown']) this.overlay.addEventListener(on, (e) => e.stopPropagation());
    this.button.addEventListener('click', () => {
      this.hide();
      onRetry();
    });
    parent.appendChild(this.overlay);
  }

  get shown(): boolean { return this.overlay.classList.contains('on'); }

  show(): void { this.overlay.classList.add('on'); }

  hide(): void { this.overlay.classList.remove('on'); }
}
