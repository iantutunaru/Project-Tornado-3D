// TOR-T27's hat page: each hat (src/ui/hats.ts) on the cat as the game draws it: the puppet (src/ui/puppet.ts) in its four
// moods big and at the call's 64 px, and the dome's six pose cells (src/view/pilot_poses.webp) with the hat drawn on each
// as scene.ts dressPoses does, at their packed 128 px and at 16 px. For placing the hats before sheet 1.
// ?only=<id,id> shows those hats; ?tune=<id>:<wide>,<sit>,<dip>,<squash>[;...] tries other numbers without editing hats.ts.
// `window.__game.ready()` is true once every picture is drawn (for the browser-game-kit's shot.mjs).
import posesUrl from '../../src/view/pilot_poses.webp';
import partsUrl from '../../src/ui/pilot/parts.webp';
import { drawHat, HATS, type Hat, type HatSheet } from '../../src/ui/hats.ts';
import { hatSheets } from '../../src/ui/hatPictures.ts';
import { lookOf } from '../../src/meta/looks.ts';
import { Puppet, STAGE, type Sheet } from '../../src/ui/puppet.ts';
import type { Mood } from '../../src/ui/pilot.ts';

const params = new URLSearchParams(location.search);
const only = params.get('only')?.split(',');
const tuned: Record<string, Partial<Hat>> = {};
for (const part of (params.get('tune') ?? '').split(';').filter(Boolean)) {
  const [id, nums] = part.split(':');
  const [wide, sit, dip, squash] = nums.split(',').map(Number);
  tuned[id] = { wide, sit, dip, squash };
}
const MOODS: Mood[] = ['idle', 'cheer', 'alarm', 'sulk'];
let ready = false;
declare global { interface Window { __game: unknown } }
window.__game = { ready: () => ready };

async function picture(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

function puppetCanvas(hat: Hat | null, sheets: readonly HatSheet[], mood: Mood, side: number, parts: Sheet): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const px = side * 2;
  c.width = c.height = px;
  c.style.width = c.style.height = `${side}px`;
  const p = new Puppet();
  p.hat = hat ? { hat, sheets } : null;
  p.set(mood);
  p.step(mood === 'cheer' ? 0.32 : 1.2);
  p.draw(c.getContext('2d')!, px, parts);
  return c;
}

function posesCanvas(hat: Hat | null, sheets: readonly HatSheet[], img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const cell = img.width / 3;
  if (hat) {
    g.imageSmoothingQuality = 'high';
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      g.setTransform(cell / 1024, 0, 0, cell / 1024, col * cell, row * cell);
      drawHat(g, hat, sheets, cell / 1024);
    }
  }
  return c;
}

/** One pose cell at `side` device pixels, as the dome's texture shrinks it. */
function cellAt(poses: HTMLCanvasElement, side: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = side;
  c.style.width = c.style.height = `${side * 4}px`;
  c.style.imageRendering = 'pixelated';
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(poses, 0, 0, 128, 128, 0, 0, side, side);
  return c;
}

async function main(): Promise<void> {
  const partsImg = await picture(partsUrl);
  const parts: Sheet = { picture: partsImg, shrink: 1 };
  const poses = await picture(posesUrl);
  const ids = [null, ...Object.keys(HATS).filter((id) => !only || only.includes(id))];
  for (const id of ids) {
    const hat = id ? { ...HATS[id], ...tuned[id] } : null;
    const sheets = id ? await hatSheets(id) : [];
    const row = document.createElement('section');
    const h = document.createElement('h2');
    h.textContent = hat ? `${lookOf('hat', hat.id)?.name ?? hat.id} (${hat.id}): wide ${hat.wide}, sit ${hat.sit}, dip ${hat.dip}, squash ${hat.squash}` : 'No hat';
    row.appendChild(h);
    const line = document.createElement('div');
    line.className = 'line';
    for (const mood of MOODS) line.appendChild(puppetCanvas(hat, sheets, mood, 200, parts));
    line.appendChild(puppetCanvas(hat, sheets, 'idle', 64, parts));
    const dressed = posesCanvas(hat, sheets, poses);
    dressed.style.width = `${dressed.width * 0.75}px`;
    line.appendChild(dressed);
    line.appendChild(cellAt(dressed, 16));
    row.appendChild(line);
    document.body.appendChild(row);
  }
  ready = true;
}
void STAGE;
main().catch((e: unknown) => { document.body.textContent = String(e); console.error(e); });
