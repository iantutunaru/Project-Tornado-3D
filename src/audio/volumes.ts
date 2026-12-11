// The two volumes, Sound and Music (TOR-T26-Q12), kept between visits. Until the settings screen draws the sliders (TOR-T25),
// `?sound=0..1` and `?music=0..1` set them for one visit. For a slider: `set` while it is dragged, `keep` when it is let
// go, `toggle` for a tap on its icon.

export type Bus = 'sound' | 'music';
export interface VolumeStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const KEY = 'tor.sound.v1';
/** Where the sliders stood on the listening page. */
const START: Readonly<Record<Bus, number>> = { sound: 1, music: 0.6 };

const read = (v: unknown): number | null => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : null;
};

export class Volumes {
  private readonly now: Record<Bus, number> = { ...START };
  /** What a tap on a muted icon brings back: the last volume let go of above 0. */
  private readonly back: Record<Bus, number> = { ...START };
  /** The kept volume a link's stands in for, until the slider is moved: the link's is for this visit only. */
  private readonly behind: Partial<Record<Bus, number>> = {};
  private readonly store: VolumeStore | null;
  /** Told after every change. */
  onChange: (() => void) | null = null;

  constructor(store: VolumeStore | null, params = new URLSearchParams()) {
    this.store = store;
    let saved: { now?: Partial<Record<Bus, unknown>>; back?: Partial<Record<Bus, unknown>> } = {};
    try { saved = JSON.parse(store?.getItem(KEY) ?? '{}') ?? {}; } catch { /* damaged or private: the start values */ }
    for (const bus of ['sound', 'music'] as const) {
      this.now[bus] = read(saved.now?.[bus]) ?? START[bus];
      this.back[bus] = read(saved.back?.[bus]) || START[bus];
      const linked = read(params.get(bus));
      if (linked !== null) { this.behind[bus] = this.now[bus]; this.now[bus] = linked; }
    }
  }

  /** Where the slider stands, 0 to 1. */
  get(bus: Bus): number { return this.now[bus]; }

  /** The gain for it: the ear hears loudness far from evenly, so the slider's middle is about a third. */
  gain(bus: Bus): number { return this.now[bus] ** 1.5; }

  /** The slider moved: heard at once, not kept yet. */
  set(bus: Bus, v: number): void {
    this.now[bus] = read(v) ?? this.now[bus];
    delete this.behind[bus];
    this.onChange?.();
  }

  /** The slider was let go: kept for the next visit. Let go at 0 is off, and the icon brings back what was before. */
  keep(): void {
    const now = { ...this.now, ...this.behind };
    for (const bus of ['sound', 'music'] as const) if (now[bus] > 0) this.back[bus] = now[bus];
    try { this.store?.setItem(KEY, JSON.stringify({ now, back: this.back })); } catch { /* private mode: lasts the visit */ }
  }

  /** A tap on the icon: mute, or back to the volume before. */
  toggle(bus: Bus): void {
    this.set(bus, this.now[bus] > 0 ? 0 : this.back[bus]);
    this.keep();
  }
}
