// What the hand feels. A short buzz at a size step and a win, where the browser can (Android; TOR-T18-Q4; from Sushi
// Parade's `audio/haptics.ts`). No iPhone browser has `navigator.vibrate`; there the buttons give the tick of a real
// switch instead (TOR-T26-Q21).

/** Each cause's pattern, ms (on, off, on). */
export const BUZZ = { step: [30], win: [30, 60, 60] } as const;
export type Buzz = keyof typeof BUZZ;

/** The parts of `navigator` this needs. */
export interface Vibrator {
  vibrate?: unknown;
  userActivation?: { hasBeenActive: boolean };
}

/** Buzzes; true when the browser was asked to. Before the page's first touch it does not ask: Chrome refuses and says
 * so as a console error. */
export function buzz(nav: Vibrator | undefined, what: Buzz): boolean {
  if (typeof nav?.vibrate !== 'function' || nav.userActivation?.hasBeenActive === false) return false;
  try {
    return (nav.vibrate as (p: number[]) => boolean).call(nav, [...BUZZ[what]]) !== false;
  } catch {
    return false;
  }
}

/** The tick on every button under `root`, those added later too. iOS plays it only when the finger itself flips a native
 * switch (felt on iOS 27.2 in Safari, TOR-T26's round 1), so a clear one fills each button. It is the button's child: its
 * click goes on up to the button, and the keyboard, the focus and a screen reader keep to the button alone. A browser
 * with no such switch, or no touch, gets nothing. */
export function tickButtons(root: HTMLElement): void {
  if (!('switch' in HTMLInputElement.prototype) || navigator.maxTouchPoints === 0) return;
  const fill = (): void => {
    for (const b of root.querySelectorAll('button')) {
      if (b.querySelector(':scope > .tick-switch')) continue;
      const s = document.createElement('input');
      s.type = 'checkbox';
      s.setAttribute('switch', '');
      s.className = 'tick-switch';
      s.tabIndex = -1;
      s.setAttribute('aria-hidden', 'true');
      s.addEventListener('focus', () => b.focus());
      b.append(s);
    }
  };
  // A button whose words change loses its children, and the meta screens come and go: each change on the page is looked at.
  new MutationObserver(fill).observe(root, { childList: true, subtree: true });
  fill();
}
