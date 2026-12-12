// TOR-T27's working page for sheet 1: the game's own saucer (src/view/saucer.ts, a look of SAUCER_LOOKS) alone in the light of
// levels 1 to 10 (L1s) at a close-up's size, with the cat in its dome wearing a hat as scene.ts dresses the poses; and the
// cat's puppet (src/ui/puppet.ts) with a hat, for the looks screen's tiles. Called by TOR-T27-shots.mjs through window.t27,
// each call a PNG data URL.
import * as THREE from 'three';
import posesUrl from '../../src/view/pilot_poses.webp';
import partsUrl from '../../src/ui/pilot/parts.webp';
import { drawHat, HATS } from '../../src/ui/hats.ts';
import { hatSheets } from '../../src/ui/hatPictures.ts';
import { Puppet, type Sheet } from '../../src/ui/puppet.ts';
import type { Mood } from '../../src/ui/pilot.ts';
import { LOOKS } from '../../src/view/light.ts';
import { Saucer, SAUCER_LOOKS } from '../../src/view/saucer.ts';

const look = LOOKS.L1s;

async function picture(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}
const poses = picture(posesUrl);
const parts = picture(partsUrl);

/** The poses' picture with a hat on every cell (scene.ts dressPoses). */
async function dressed(hatId: string | null): Promise<HTMLCanvasElement> {
  const img = await poses;
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  const hat = hatId ? HATS[hatId] : null;
  if (hat) {
    const sheets = await hatSheets(hat.id);
    const cell = img.width / 3;
    g.imageSmoothingQuality = 'high';
    for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) {
      g.setTransform(cell / 1024, 0, 0, cell / 1024, col * cell, row * cell);
      drawHat(g, hat, sheets, cell / 1024);
    }
  }
  return c;
}

/** A saucer look alone, `size` CSS px square at 2x, from `pitch` degrees above level, on `bg` (or clear with 'none'). */
async function close(lookId: string, hatId: string | null, size: number, pitch: number, bg: string): Promise<string> {
  const c = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true, alpha: bg === 'none' });
  r.setPixelRatio(2);
  r.setSize(size, size, false);
  const scene = new THREE.Scene();
  if (bg !== 'none') scene.background = new THREE.Color(bg);
  scene.add(new THREE.HemisphereLight(look.hemi.sky, look.hemi.ground, look.hemi.intensity));
  const sun = new THREE.DirectionalLight(look.sun.color, look.sun.intensity);
  sun.position.set(...look.sun.from);
  scene.add(sun);
  const ship = new Saucer(SAUCER_LOOKS[lookId]);
  ship.setPoses(new THREE.CanvasTexture(await dressed(hatId)));
  ship.turn.rotation.y = 0.2;
  ship.frame(0, 'idle');
  scene.add(ship.group);
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  const a = (pitch * Math.PI) / 180;
  cam.position.set(0, Math.sin(a) * 6.6, Math.cos(a) * 6.6);
  cam.lookAt(0, -0.12, 0);
  r.render(scene, cam);
  const out = c.toDataURL('image/png');
  r.dispose();
  r.forceContextLoss();
  return out;
}

/** The cat with a hat (or none) in a mood, `size` CSS px square at 2x, clear behind. */
async function cat(hatId: string | null, mood: Mood, size: number): Promise<string> {
  const c = document.createElement('canvas');
  c.width = c.height = size * 2;
  const p = new Puppet();
  const hat = hatId ? HATS[hatId] : null;
  p.hat = hat ? { hat, sheets: await hatSheets(hat.id) } : null;
  p.set(mood);
  p.step(mood === 'cheer' ? 0.32 : 1.2);
  const sheet: Sheet = { picture: await parts, shrink: 1 };
  p.draw(c.getContext('2d')!, c.width, sheet);
  return c.toDataURL('image/png');
}

let ready = false;
void Promise.all([poses, parts]).then(() => { ready = true; });
declare global { interface Window { t27: unknown; __game: unknown } }
window.__game = { ready: () => ready };
window.t27 = { close, cat };
