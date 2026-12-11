// The versions flown in TOR-T23's rounds: which saucer motion, turn, beam, lift and rise the page shows. `?feel` puts buttons on the
// page that switch them in play (src/ui/feelPanel.ts); `?motion=`, `?turn=`, `?beam=`, `?lift=`, `?rise=` set one for a check. Each is
// `today` until the user has picked it by flying it; then its pick is the code and its row here goes.
export const FEEL = {
  /** The saucer's lean, swing and bob (motion.ts, TOR-T23-Q1). */
  motion: ['today', 'A', 'B', 'C'],
  /** The drag's anchor follows the thumb (src/input/drag.ts, TOR-T23-Q2). */
  turn: ['today', 'new'],
  /** Bands that rise in the beam, at two strengths (beam.ts, TOR-T23-Q3). */
  beam: ['today', 'soft', 'strong'],
  /** Dust where a thing leaves the ground, a flash and the ring's blink when it is in (puffs.ts, TOR-T23-Q4). */
  lift: ['today', 'new'],
  /** A rising thing shrinks under the saucer and is sucked in (rise.ts, TOR-T23-Q5). */
  rise: ['today', 'new'],
} as const;

export type FeelKey = keyof typeof FEEL;
export type Feel = { [K in FeelKey]: (typeof FEEL)[K][number] };

export const FEEL_KEYS = Object.keys(FEEL) as FeelKey[];
/** What a link without switches shows. */
export const TODAY: Feel = { motion: 'today', turn: 'today', beam: 'today', lift: 'today', rise: 'today' };
/** What the buttons start on: the answers of the question round. */
export const NEW: Feel = { motion: 'B', turn: 'new', beam: 'soft', lift: 'new', rise: 'new' };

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
