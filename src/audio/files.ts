// Where the build put the sound files (art/audio/game/, made by art/audio/ship.py). `packs.bin` is git-ignored (TOR-T26-Q7): a
// build without it runs, with those sounds silent.
const urls = import.meta.glob('../../art/audio/game/*.{bin,m4a}', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const url = (file: string): string | null => urls[`../../art/audio/game/${file}`] ?? null;

export const BUNDLES: readonly { name: string; url: string | null }[] = ['own.bin', 'packs.bin'].map((name) => ({ name, url: url(name) }));
export type Loop = 'play' | 'home';
export const LOOP_URLS: Readonly<Record<Loop, string | null>> = { play: url('play.m4a'), home: url('home.m4a') };
