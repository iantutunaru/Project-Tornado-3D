// Where the build put the sound files (art/audio/game/, made by art/audio/ship.py). `packs.bin` is git-ignored (TOR-T26-Q7): a
// build without it runs, with those sounds silent.
import LOOPS from '../../art/audio/game/loops.json' with { type: 'json' };

const urls = import.meta.glob('../../art/audio/game/*.{bin,m4a}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const url = (file: string): string | null => urls[`../../art/audio/game/${file}`] ?? null;

export const BUNDLES: readonly { name: string; url: string | null }[] = ['own.bin', 'packs.bin'].map((name) => ({ name, url: url(name) }));
export type Loop = 'play' | 'home';
export const LOOP_URLS: Readonly<Record<Loop, string | null>> = { play: url('play.m4a'), home: url('home.m4a') };
/** How long each looping sound really is, seconds. The iPhone decodes 12 to 17 ms of silence after it, a gap at each
 * start over unless the loop ends here (TOR-T26's round 1). */
export const LOOP_SECONDS: Readonly<Record<Loop | 'hum', number>> = { play: LOOPS.play.s, home: LOOPS.home.s, hum: LOOPS.hum.s };
