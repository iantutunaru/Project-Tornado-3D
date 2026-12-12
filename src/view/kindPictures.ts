// The goal's pictures (TOR-T24-Q19): a small picture of each kind, taken from the game's own loaded models, for the goal
// bar and the edge arrow. No image file: a kind whose model changes gets its new picture at the next load. View only.
import * as THREE from 'three';
import { KINDS } from '../sim/kinds.ts';
import { LOOKS, type Look } from './light.ts';
import type { KindModels, Model } from './models.ts';
import { unseen } from './seeThrough.ts';

/** How a kind is seen: turned by `yaw` and from `pitch` above, degrees; `top` is the share of its height kept from the
 * top (a whole person is a thin line at 30 px, so people show from the waist up). */
export interface Shot { yaw: number; pitch: number; top: number;
  /** Which of the kind's models, in the bundle's name order (src/view/models.ts). */
  model: number }

const DEFAULT_SHOT: Shot = { yaw: 35, pitch: 22, top: 1, model: 0 };
const SHOTS: Readonly<Record<string, Partial<Shot>>> = {
  farmer: { yaw: 18, pitch: 6, top: 0.5, model: 2 }, // the bearded man in overalls; the first, a boy in a T-shirt, reads as no farmer
  scarecrow: { yaw: 18, pitch: 6, top: 0.6 },
  crop: { pitch: 30 },
  fence: { yaw: 50, pitch: 24 },
  shed: { yaw: 35, pitch: 10 },
};
export const shotFor = (kind: string): Shot => ({ ...DEFAULT_SHOT, ...SHOTS[kind] });

/** The square, in the camera's own axes, that holds the points: its centre and half its side. */
export function frameOf(points: Iterable<readonly [number, number]>): { x: number; y: number; half: number } {
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
  for (const [x, y] of points) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x0 > x1) throw new Error('a kind picture needs at least one point');
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, half: Math.max(x1 - x0, y1 - y0) / 2 };
}

/** A linear colour share (0 to 1) as an sRGB byte: a render target holds linear light, a canvas wants sRGB. */
export const srgbByte = (v: number): number =>
  Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));

let straight: Uint8Array | null = null;
/** `srgbByte(min(1, v / a))` for every pair of bytes, at `a << 8 | v`, and 0 where the alpha `a` is 0: a render target's
 * premultiplied linear byte to a canvas's straight sRGB byte by one look-up, made once at the first picture (TOR-T32-Q14:
 * the sums for each pixel took 5 to 38 ms of a card's picture on the PC). */
export function straightTable(): Uint8Array {
  if (straight) return straight;
  const t = new Uint8Array(65536);
  const full = srgbByte(1);
  for (let a = 1; a < 256; a++) for (let v = 0; v < 256; v++) t[a << 8 | v] = v < a ? srgbByte(v / a) : full;
  return (straight = t);
}

/** A square render target's pixels (`n` by `n`, rows bottom up, premultiplied linear light) as a canvas's (rows top down,
 * straight sRGB), into `out`. */
export function toCanvasBytes(raw: Uint8Array, n: number, out: Uint8ClampedArray): void {
  const t = straightTable();
  const row = n * 4;
  for (let y = 0; y < n; y++) {
    let s = (n - 1 - y) * row;
    const end = s + row;
    for (let d = y * row; s < end; s += 4, d += 4) {
      const a = raw[s + 3];
      const k = a << 8;
      out[d] = t[k | raw[s]];
      out[d + 1] = t[k | raw[s + 1]];
      out[d + 2] = t[k | raw[s + 2]];
      out[d + 3] = a;
    }
  }
}

/** Draws one model into a square canvas of `px` pixels with a rim of `rim` pixels in `rimCss` round its outline. The
 * building's props are left out, so the shape reads. Uses the caller's renderer and puts its target back. */
function takePicture(renderer: THREE.WebGLRenderer, model: Model, shot: Shot, px: number, rim: number, rimCss: string,
  look: Look = LOOKS.L1): HTMLCanvasElement {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(look.hemi.sky, look.hemi.ground, look.hemi.intensity));
  const cam = new THREE.OrthographicCamera();
  const yaw = THREE.MathUtils.degToRad(shot.yaw);
  const pitch = THREE.MathUtils.degToRad(shot.pitch);
  cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(100);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  // The sun stands to the camera's left, above: every picture is lit the same way however its model is turned.
  const sun = new THREE.DirectionalLight(look.sun.color, look.sun.intensity);
  sun.position.set(-0.5, 0.8, 0.6).applyQuaternion(cam.quaternion);
  scene.add(sun);

  const parts = model.filter((p) => !p.prop);
  const v = new THREE.Vector3();
  let top = -Infinity; let foot = Infinity;
  for (const p of parts) {
    p.geometry.computeBoundingBox();
    top = Math.max(top, p.geometry.boundingBox!.max.y);
    foot = Math.min(foot, p.geometry.boundingBox!.min.y);
    scene.add(new THREE.Mesh(p.geometry, p.material));
  }
  const cut = top - (top - foot) * shot.top;
  function* seen(): Generator<[number, number]> {
    for (const p of parts) {
      const pos = p.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        if (v.y < cut) continue;
        v.applyMatrix4(cam.matrixWorldInverse);
        yield [v.x, v.y];
      }
    }
  }
  const f = frameOf(seen());
  // Room for the rim, and the frame's foot on the cut, so a bust ends at the picture's edge.
  const half = f.half * (px / (px - 2 * rim - 2));
  const yc = shot.top < 1 ? f.y - f.half + half : f.y;
  Object.assign(cam, { left: f.x - half, right: f.x + half, top: yc + half, bottom: yc - half, near: 0.1, far: 300 });
  cam.updateProjectionMatrix();

  const n = px * 2; // drawn at twice the size, then shrunk
  const target = new THREE.WebGLRenderTarget(n, n, { samples: 4 });
  const before = { target: renderer.getRenderTarget(), colour: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha() };
  renderer.setRenderTarget(target);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  unseen(() => renderer.render(scene, cam));
  const raw = new Uint8Array(n * n * 4);
  renderer.readRenderTargetPixels(target, 0, 0, n, n, raw);
  renderer.setRenderTarget(before.target);
  renderer.setClearColor(before.colour, before.alpha);
  target.dispose();

  const big = document.createElement('canvas');
  big.width = big.height = n;
  const bg = big.getContext('2d')!;
  const img = bg.createImageData(n, n);
  toCanvasBytes(raw, n, img.data);
  bg.putImageData(img, 0, 0);

  const out = document.createElement('canvas');
  out.width = out.height = px;
  const c = out.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  // The rim: the picture's outline stamped round a circle in one colour, the picture on top.
  for (let i = 0; i < 24; i++) c.drawImage(big, Math.cos((i / 12) * Math.PI) * rim, Math.sin((i / 12) * Math.PI) * rim, px, px);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = rimCss;
  c.fillRect(0, 0, px, px);
  c.globalCompositeOperation = 'source-over';
  c.drawImage(big, 0, 0, px, px);
  return out;
}

/** One kind's picture, by its id: the model its shot names, with a white rim. The game and the kit's sheet both draw here. */
export function kindPicture(renderer: THREE.WebGLRenderer, kinds: KindModels, id: string, px: number, rim: number): HTMLCanvasElement {
  const shot = shotFor(id);
  const models = kinds[KINDS.findIndex((k) => k.id === id)];
  return takePicture(renderer, models[shot.model] ?? models[0], shot, px, rim, '#ffffff');
}
