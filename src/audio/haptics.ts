// A short buzz at a size step and a win, where the browser can (Android; TOR-T18-Q4). No iPhone browser has
// `navigator.vibrate`, so there this does nothing. From Sushi Parade's `audio/haptics.ts`.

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
