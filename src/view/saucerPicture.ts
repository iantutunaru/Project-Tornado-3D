// The saucer's pictures for the looks screen and the win card (TOR-T27-Q9, Q12): the game's own saucer (saucer.ts) in a look,
// with the cat in its dome as scene.ts dresses it, in the light of levels 1 to 10 (L1s) as sheet 1's close-ups were, drawn
// once into a canvas by the page's own renderer through a render target (as kindPictures.ts does), so no second graphics
// context is opened on the phone. A saucer of its own with its own poses texture: Saucer.showPose moves a texture's offset, and
// the one in play keeps its own. View only.
import * as THREE from 'three';
import { srgbByte } from './kindPictures.ts';
import { LOOKS } from './light.ts';
import { Saucer, type SaucerLook } from './saucer.ts';

/** Seen from this far above level, degrees, turned a little, from a long lens (sheet 1's close-ups: art/sheets/TOR-T27-game.ts). */
const PITCH = 34;
const TURN = 0.2;
const FOV = 20;
const DISTANCE = 6.4;

export class SaucerPictures {
  private readonly scene = new THREE.Scene();
  private readonly cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  private readonly ship = new Saucer();
  private readonly renderer: THREE.WebGLRenderer;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    const look = LOOKS.L1s;
    this.scene.add(new THREE.HemisphereLight(look.hemi.sky, look.hemi.ground, look.hemi.intensity));
    const sun = new THREE.DirectionalLight(look.sun.color, look.sun.intensity);
    sun.position.set(...look.sun.from);
    this.scene.add(sun);
    this.ship.turn.rotation.y = TURN;
    this.scene.add(this.ship.group);
    const a = THREE.MathUtils.degToRad(PITCH);
    this.cam.position.set(0, Math.sin(a) * DISTANCE, Math.cos(a) * DISTANCE);
    this.cam.lookAt(0, -0.1, 0);
  }

  /** A look's picture, `px` pixels square, clear behind; `poses`: the dome's poses as dressed (hats.ts dressPoses), or null for
   * an empty dome while they load. */
  draw(look: SaucerLook, poses: HTMLCanvasElement | null, px: number): HTMLCanvasElement {
    this.ship.setLook(look);
    if (poses) this.ship.setPoses(new THREE.CanvasTexture(poses));
    this.ship.frame(0, 'idle');
    const n = Math.min(1024, px * 2); // drawn at up to twice the size, then shrunk
    const target = new THREE.WebGLRenderTarget(n, n, { samples: 4 });
    const r = this.renderer;
    const before = { target: r.getRenderTarget(), colour: r.getClearColor(new THREE.Color()), alpha: r.getClearAlpha() };
    r.setRenderTarget(target);
    r.setClearColor(0x000000, 0);
    r.clear();
    r.render(this.scene, this.cam);
    const raw = new Uint8Array(n * n * 4);
    r.readRenderTargetPixels(target, 0, 0, n, n, raw);
    r.setRenderTarget(before.target);
    r.setClearColor(before.colour, before.alpha);
    target.dispose();

    const big = document.createElement('canvas');
    big.width = big.height = n;
    const bg = big.getContext('2d')!;
    const img = bg.createImageData(n, n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const s = ((n - 1 - y) * n + x) * 4; // the target's rows run bottom up
        const d = (y * n + x) * 4;
        const al = raw[s + 3];
        for (let c = 0; c < 3; c++) img.data[d + c] = al ? srgbByte(Math.min(1, raw[s + c] / al)) : 0;
        img.data[d + 3] = al;
      }
    }
    bg.putImageData(img, 0, 0);
    if (n === px) return big;
    const out = document.createElement('canvas');
    out.width = out.height = px;
    const g = out.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(big, 0, 0, px, px);
    return out;
  }
}
