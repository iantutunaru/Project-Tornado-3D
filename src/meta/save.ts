// Progress kept between visits in localStorage (rules.md section 6; criterion 4): whether this is a first visit
// (TOR-T04-Q5: a first visit opens on level 1, later ones on home), the highest level unlocked and the credits (only
// the race's prize pays into them until the meta screens, TOR-T05-Q23). Upgrades join it with the meta screens.

const KEY = 'tor.progress.v1';

export interface Progress {
  /** The highest level the player may start, 1-based. */
  unlocked: number;
  /** Credits held (rules.md section 6). */
  credits: number;
}

export function loadProgress(): Progress | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Progress>;
    return { unlocked: Math.max(1, Math.floor(Number(p.unlocked) || 1)), credits: Math.max(0, Math.floor(Number(p.credits) || 0)) };
  } catch {
    return null;
  }
}

export function saveProgress(p: Progress): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode: progress lasts the visit */ }
}
