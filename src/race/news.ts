// The race in one line, for a card that does not show the climb (TOR-T03-Q11): who leads after a level's turn, what
// changed, and the player's place. Pure words from the state; screens.ts draws them.
import { place, RACE, type RaceState } from './race.ts';

/** The rivals: alien saucer pilots with made-up names (TOR-T05-Q14, TOR-T18-Q5). */
export const RIVAL_NAMES = ['Zib', 'Kora', 'Blip', 'Nox'] as const;

export const ordinal = (n: number): string => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

/** Every racer's wins, the player's first. */
export const counts = (s: Readonly<RaceState>): number[] => [s.player, ...s.rivals.map((r) => r.wins)];

/** The wins before the last turn. */
export function countsBefore(s: Readonly<RaceState>): number[] {
  const now = counts(s);
  const t = s.last;
  return t ? now.map((n, i) => n - ((i === 0 ? t.won : t.rivals[i - 1]) ? 1 : 0)) : now;
}

/** The wins of a race the player last saw (on a climb) or missed seeing (a lost level shows only its line). */
export interface Seen { race: number; wins: number[] }

/** Where the next climb of this race starts: from what was last seen, else from before the last turn (TOR-T03-Q11). */
export const climbFrom = (seen: Readonly<Seen> | null, s: Readonly<RaceState>): number[] =>
  seen?.race === s.race ? seen.wins : countsBefore(s);

/** Who leads: the player alone on a tie with rivals (TOR-T05-Q3), else every rival with the most wins. 0 is the player. */
export function leaders(wins: readonly number[]): number[] {
  const top = Math.max(...wins);
  return wins[0] === top ? [0] : wins.flatMap((n, i) => (n === top ? [i] : []));
}

export interface News {
  /** The racer whose saucer stands by the words, or null for a tie. */
  who: number | null;
  lead: string;
  /** The player's place, or '' when the lead says it. */
  you: string;
}

const listed = (who: readonly number[]): string => {
  const names = who.map((i) => RIVAL_NAMES[i - 1]);
  return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

/** After a level the player lost: the last turn's news, or null when the race took no turn and did not end. */
export function failNews(s: Readonly<RaceState>): News | null {
  if (s.status === 'waiting' || (s.status === 'running' && !s.last)) return null;
  if (s.status === 'ended' && s.result?.reason === 'time') return { who: null, lead: 'The Saucer Race is over', you: '' };
  const now = counts(s);
  const before = countsBefore(s);
  const at = place(s);
  const was = 1 + before.slice(1).filter((n) => n > before[0]).length;
  const you = at > was ? `You drop to ${ordinal(at)}` : `You are ${ordinal(at)}`;
  const lead = leaders(now);
  if (s.status === 'ended') {
    const first = now.indexOf(RACE.winsToFinish); // rivals level at 5 keep their order, as on the results
    return { who: first, lead: `${RIVAL_NAMES[first - 1]} wins the race`, you };
  }
  if (lead[0] === 0) return { who: 0, lead: 'You still lead the race', you: '' };
  const led = leaders(before);
  const same = led.length === lead.length && lead.every((i) => led.includes(i));
  const fresh = lead.length === 1 || !lead.some((i) => led.includes(i));
  const who = lead.length === 1 ? lead[0] : null;
  if (lead.length === RACE.rivals) return { who, lead: `All ${RACE.rivals} rivals ${same ? 'still' : 'now'} lead the race`, you };
  if (same) return { who, lead: `${listed(lead)} still lead${who ? 's' : ''} the race`, you };
  if (fresh) return { who, lead: `New race leader${who ? '' : 's'}: ${listed(lead)}`, you };
  return { who, lead: `${listed(lead)} now lead the race`, you };
}
