// The hats' pictures (hats.ts), each loaded once with a half and a quarter of it, for the page only (the tests import
// hats.ts, which holds no picture).
import crown from './pilot/hat_crown.webp';
import propeller from './pilot/hat_propeller.webp';
import straw from './pilot/hat_straw.webp';
import type { HatSheet } from './hats.ts';

const URLS: Record<string, string> = { crown, propeller, straw };
/** Every hat's picture (TOR-T28-Q5: fetched early, src/ui/warmPictures.ts). */
export const HAT_URLS: readonly string[] = Object.values(URLS);
const loads = new Map<string, Promise<HatSheet[]>>();

/** A hat's pictures, biggest first; none for a hat with no picture. */
export function hatSheets(id: string): Promise<HatSheet[]> {
  const url = URLS[id];
  if (!url) return Promise.resolve([]);
  let p = loads.get(id);
  if (!p) {
    p = (async () => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const made: HatSheet[] = [{ picture: img, width: img.width, height: img.height }];
      for (let i = 0; i < 2; i++) {
        const from = made[made.length - 1];
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(from.width / 2));
        c.height = Math.max(1, Math.round(from.height / 2));
        const g = c.getContext('2d')!;
        g.imageSmoothingQuality = 'high';
        g.drawImage(from.picture, 0, 0, c.width, c.height);
        made.push({ picture: c, width: c.width, height: c.height });
      }
      return made;
    })();
    p.catch(() => loads.delete(id)); // a picture that failed to load is tried again at the next call
    loads.set(id, p);
  }
  return p;
}
