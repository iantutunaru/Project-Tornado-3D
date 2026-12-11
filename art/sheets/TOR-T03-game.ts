// TOR-T03's working page: the game's own view with a candidate saucer (TOR-T03-saucer.ts) in place of today's, so every
// saucer on sheet 1 is drawn by the game at its real size, light and camera. `window.t03` is called by
// TOR-T03-shots.mjs: `stage` picks the level, the place and the size step, `put` the saucer, `shot` gives a crop round
// the saucer as a PNG, `box` measures the saucer's pixels, `close` draws a saucer alone at a close-up's size.
// "Today's" is the light grey disc the game had until commit 61368b3: since then the view holds the built saucer there, so the
// disc's widths in the ticket's run log (24 to 45 px) are measured again only on a commit before it.
import * as THREE from 'three';
import { LEVELS } from '../../src/sim/levels.ts';
import { levelLayout } from '../../src/sim/place.ts';
import { Sim } from '../../src/sim/sim.ts';
import { GROUND } from '../../src/view/look.ts';
import { DEFAULT_LOOK, LOOKS } from '../../src/view/light.ts';
import { GameView } from '../../src/view/scene.ts';
import { buildSaucer, type ShapeId } from './TOR-T03-saucer.ts';

interface Inside { scene: THREE.Scene; saucer: THREE.Mesh; beam: THREE.Mesh }
interface Pick { shape: ShapeId; color: string; dome: number; cat?: string; catSize?: number; turn?: number }

const canvas = document.getElementById('gl') as HTMLCanvasElement;
const look = LOOKS[DEFAULT_LOOK];
const view = new GameView(canvas, GROUND, look);
const inside = view as unknown as Inside;
view.resize(innerWidth, innerHeight);
let sim: Sim;
let mine: THREE.Group | null = null;
const cats = new Map<string, THREE.Texture>();

async function catOf(url?: string): Promise<THREE.Texture | null> {
  if (!url) return null;
  let t = cats.get(url);
  if (!t) {
    t = await new THREE.TextureLoader().loadAsync(url);
    t.colorSpace = THREE.SRGBColorSpace;
    cats.set(url, t);
  }
  return t;
}

function stage(level: number, x: number, z: number, step: number): void {
  const row = LEVELS[level - 1];
  const ground = levelLayout(row);
  sim = new Sim(row, { objects: ground.objects });
  view.load(sim, ground);
  sim.x = sim.px = x;
  sim.z = sim.pz = z;
  sim.step = step;
  sim.view = sim.pview = sim.tuning.viewRadius[step - 1];
}

/** Today's disc (null) or a candidate, standing where the view puts today's. */
async function put(p: Pick | null): Promise<void> {
  if (mine) inside.scene.remove(mine);
  mine = null;
  inside.saucer.visible = p === null;
  if (!p) return;
  mine = buildSaucer(p.shape, p.color, p.dome, await catOf(p.cat), p.catSize);
  mine.getObjectByName('turn')!.rotation.y = p.turn ?? 0.2;
  inside.scene.add(mine);
}

function draw(): void {
  view.frame(0);
  if (mine) {
    mine.position.copy(inside.saucer.position);
    mine.scale.setScalar(sim.beamRadius * 0.5);
    view.renderer.render(inside.scene, view.camera);
  }
}

function pixels(): { data: Uint8ClampedArray; w: number; h: number } {
  draw();
  const c = document.createElement('canvas');
  c.width = canvas.width;
  c.height = canvas.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(canvas, 0, 0);
  return { data: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
}

/** The saucer's box on the page, CSS pixels: the pixels that change when it is hidden. `hide: false` hides nothing in
 * the second picture, the check's fail case: no pixel changes, so the width is 0. */
function box(hide = true): { w: number; h: number; x: number; y: number } {
  const thing: THREE.Object3D = mine ?? inside.saucer;
  const a = pixels();
  thing.visible = !hide;
  const b = pixels();
  thing.visible = true;
  let x0 = Infinity; let x1 = -1; let y0 = Infinity; let y1 = -1;
  for (let i = 0; i < a.data.length; i += 4) {
    if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) < 12) continue;
    const px = (i / 4) % a.w;
    const py = Math.floor(i / 4 / a.w);
    x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
  }
  const k = a.w / innerWidth;
  return x1 < 0 ? { w: 0, h: 0, x: 0, y: 0 } : { w: (x1 - x0 + 1) / k, h: (y1 - y0 + 1) / k, x: (x0 + x1 + 1) / 2 / k, y: (y0 + y1 + 1) / 2 / k };
}

/** A crop of side `side` CSS pixels round the saucer (the whole page with side 0), at the screen's own pixels. */
function shot(side: number, tall = side): string {
  draw();
  const k = canvas.width / innerWidth;
  const at = view.toPage(inside.saucer.position.x, inside.saucer.position.y, inside.saucer.position.z)!;
  const c = document.createElement('canvas');
  const w = side || innerWidth;
  const h = side ? tall : innerHeight;
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const x = side ? Math.round((at.x - w / 2) * k) : 0;
  const y = side ? Math.round((at.y - h / 2) * k) : 0;
  c.getContext('2d')!.drawImage(canvas, x, y, c.width, c.height, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

/** A saucer alone in the game's light at a close-up's size, from the camera's own pitch or a lower one. */
async function close(p: Pick, size: number, pitch: number, bg: string): Promise<string> {
  const c = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(2);
  r.setSize(size, size, false);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  scene.add(new THREE.HemisphereLight(look.hemi.sky, look.hemi.ground, look.hemi.intensity));
  const sun = new THREE.DirectionalLight(look.sun.color, look.sun.intensity);
  sun.position.set(...look.sun.from);
  scene.add(sun);
  const url = p.cat;
  const tex = url ? await new THREE.TextureLoader().loadAsync(url) : null;
  if (tex) tex.colorSpace = THREE.SRGBColorSpace;
  const s = buildSaucer(p.shape, p.color, p.dome, tex, p.catSize);
  s.getObjectByName('turn')!.rotation.y = p.turn ?? 0.2;
  scene.add(s);
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  const a = (pitch * Math.PI) / 180;
  cam.position.set(0, Math.sin(a) * 6.6, Math.cos(a) * 6.6);
  cam.lookAt(0, 0, 0);
  r.render(scene, cam);
  const out = c.toDataURL('image/png');
  r.dispose();
  r.forceContextLoss();
  return out;
}

stage(1, 0, 0, 1);
declare global { interface Window { t03: unknown; __game: unknown } }
window.__game = { ready: () => view.modelsReady };
/** Where the saucer stands on the page: the middle of `shot`'s crop. */
const at = () => { draw(); return view.toPage(inside.saucer.position.x, inside.saucer.position.y, inside.saucer.position.z); };
window.t03 = { stage, put, box, shot, close, at };
