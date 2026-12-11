// The versions flown in TOR-T23's rounds: which size-up moment, reactions and bump the page shows. `?feel` puts buttons on the page that
// switch them in play (src/ui/feelPanel.ts); `?size=`, `?things=`, `?bump=` set one for a check. Each is `today` until the user has picked
// it by flying it; then its pick is the code and its row here goes (round 1's went with TOR-T23-Q12).
export const FEEL = {
  /** The saucer's pop and the ring of light at a size step (grow.ts, TOR-T23-Q6). */
  size: ['today', 'new'],
  /** What stands near the beam leans, trembles, looks and hops (react.ts, TOR-T23-Q7). */
  things: ['today', 'soft', 'strong'],
  /** The saucer and the building on a hit (bump.ts, react.ts, TOR-T23-Q7, Q13). */
  bump: ['today', 'nudge', 'thud'],
} as const;

export type FeelKey = keyof typeof FEEL;
export type Feel = { [K in FeelKey]: (typeof FEEL)[K][number] };

export const FEEL_KEYS = Object.keys(FEEL) as FeelKey[];
/** What a link without switches shows. */
export const TODAY: Feel = { size: 'today', things: 'today', bump: 'today' };
/** What the buttons start on. */
export const NEW: Feel = { size: 'new', things: 'soft', bump: 'thud' };

/** The page's versions: today's, or with `?feel` the new ones, each changed by its own parameter; an unknown value changes nothing. */
export function readFeel(params: URLSearchParams): Feel {
  const f: Record<FeelKey, string> = { ...(params.has('feel') ? NEW : TODAY) };
  for (const k of FEEL_KEYS) {
    const v = params.get(k);
    if (v !== null && (FEEL[k] as readonly string[]).includes(v)) f[k] = v;
  }
  return f as Feel;
}

/** The versions with `key` moved on to its next, round to the first. */
export function nextFeel(f: Feel, key: FeelKey): Feel {
  const all = FEEL[key] as readonly string[];
  return { ...f, [key]: all[(all.indexOf(f[key]) + 1) % all.length] } as Feel;
}
