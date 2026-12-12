// The hats' pictures (hats.ts), each loaded once with a half and a quarter of it, for the page only (the tests import
// hats.ts, which holds no picture).
import crown from './pilot/hat_crown.webp';
import flowers from './pilot/hat_flowers.webp';
import party from './pilot/hat_party.webp';
import propeller from './pilot/hat_propeller.webp';
import straw from './pilot/hat_straw.webp';
import tophat from './pilot/hat_tophat.webp';
import type { HatSheet } from './hats.ts';

const URLS: Record<string, string> = { crown, flowers, party, propeller, straw, tophat };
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
    loads.set(id, p);
  }
  return p;
}
