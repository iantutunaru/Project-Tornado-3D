// What a lift throws up (TOR-T23-Q4): a puff of dust and grass where a thing leaves the ground, and a soft flash round the saucer's
// belly when one is in. One draw each: the bits are instances of one small shape in a fixed pool, the oldest given up when it is full.
import * as THREE from 'three';
import { roadRect } from '../sim/farmMap.ts';
import type { Layout } from '../sim/place.ts';
import type { GroundTints } from './look.ts';

/** The most bits at once: about ten small lifts' worth. */
export const BITS = 160;
const LIFE = 0.6;
/** Bits a puff: a small thing's, and the most a big one throws. */
const FEW = 6;
const MANY = 16;
/** What the ground's colour goes toward in the air. */
const DUST = new THREE.Color(0xf1e6cb);
/** How long the flash lasts, seconds. */
const FLASH = 0.22;

/** How many bits a thing of footprint radius `r` throws under a beam of radius `beam`. */
export const bitsOf = (r: number, beam: number): number => Math.round(FEW + (MANY - FEW) * Math.min(1, r / beam / 0.6));

/** The ground's colour at a point: the road's, the patch's, else the grass's. */
export function groundTint(x: number, z: number, L: Pick<Layout, 'patches' | 'lanes'>, tints: GroundTints): number {
  const on = (r: { x0: number; z0: number; x1: number; z1: number }) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
  if (L.lanes.some((l) => on(roadRect(l)))) return tints.lane;
  const p = L.patches.find(on);
  return p ? tints.patch[p.type] : tints.grass;
}

interface Bit { t: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; size: number; spin: number }

export class Puffs {
  readonly mesh: THREE.InstancedMesh;
  readonly flash: THREE.Sprite;
  private readonly bits: Bit[] = Array.from({ length: BITS }, () => ({ t: LIFE, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0, spin: 0 }));
  private next = 0;
  private lit = 0;
  /** How big and how long the flash is: 1 for a lift, more for the one that wins. */
  private big = 1;
  /** How strong the ring's blink is now, 0 to 1. */
  blink = 0;
  private seed = 1;
  private shown = false;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly e = new THREE.Euler();

  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), BITS);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(BITS * 3).fill(1), 3);
    this.mesh.frustumCulled = false;
    for (let k = 0; k < BITS; k++) this.mesh.setMatrixAt(k, this.m.makeScale(0, 0, 0));
    this.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: 0xdffaff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.flash.visible = false;
  }

  /** A new level: nothing in the air. */
  clear(): void { for (const b of this.bits) b.t = LIFE; this.shown = true; this.lit = this.blink = 0; }

  private rand(): number { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

  /** A thing of footprint radius `r` leaves the ground at (x, z), whose colour is `ground`; `beam` is the beam's radius. `y` is how high
   * over the ground the dust starts, and `big` how much bigger its bits are (a wall that is hit). */
  puff(x: number, z: number, r: number, beam: number, ground: number, y = 0, big = 1): void {
    const n = bitsOf(r, beam);
    const out = Math.max(r * 0.8, beam * 0.12);
    for (let j = 0; j < n; j++) {
      const k = this.next;
      this.next = (this.next + 1) % BITS;
      const a = ((j + this.rand()) / n) * Math.PI * 2;
      const b = this.bits[k];
      b.t = -0.04 * this.rand();
      b.x = x + Math.cos(a) * out;
      b.y = y;
      b.z = z + Math.sin(a) * out;
      const v = beam * (0.5 + 0.6 * this.rand());
      b.vx = Math.cos(a) * v;
      b.vz = Math.sin(a) * v;
      b.vy = beam * (0.9 + 1.1 * this.rand());
      b.size = big * Math.max(beam * 0.05, Math.min(beam * 0.085, r * 0.2)) * (0.7 + 0.6 * this.rand());
      b.spin = this.rand() * 6;
      // Every other bit is the ground's own (grass, clods), a little brighter to stand out on it; the rest pale dust.
      this.color.setHex(ground);
      if (j % 2) this.color.multiplyScalar(1.3 + 0.5 * this.rand());
      else this.color.lerp(DUST, 0.35 + 0.3 * this.rand());
      this.mesh.setColorAt(k, this.color);
    }
    this.mesh.instanceColor!.needsUpdate = true;
  }
  private readonly color = new THREE.Color();

  /** A thing is in: the flash and the ring's blink, stronger for a big one (`share`: its radius against the beam's). */
  take(share: number): void {
    this.lit = Math.max(this.lit, Math.min(1, 0.4 + share));
    this.big = 1;
    this.blink = 1;
  }

  /** The thing that fills the order is in (TOR-T23-Q8): the flash twice as wide and long. */
  win(): void { this.lit = this.blink = 1; this.big = 2; }

  /** Each drawn frame: the saucer at (x, y, z), `beam` the beam's radius. */
  frame(dt: number, x: number, y: number, z: number, beam: number): void {
    let any = false;
    for (let k = 0; k < BITS; k++) {
      const b = this.bits[k];
      if (b.t >= LIFE) continue;
      any = true;
      b.t += dt;
      const t = Math.max(0, b.t);
      const p = Math.min(1, t / LIFE);
      const far = t * (1 - 0.5 * p); // slows as it spreads
      const size = b.t < 0 ? 0 : b.size * Math.min(1, t / 0.06) * (1 - p * p);
      this.m.compose(this.v.set(b.x + b.vx * far, b.y * (1 - p * p) + b.size * 0.5 + b.vy * t * (1 - p), b.z + b.vz * far),
        this.q.setFromEuler(this.e.set(b.spin + t * 5, b.spin, t * 3)), this.s.setScalar(size));
      this.mesh.setMatrixAt(k, this.m);
    }
    if (any || this.shown) this.mesh.instanceMatrix.needsUpdate = true;
    if (!any && this.shown) for (let k = 0; k < BITS; k++) this.mesh.setMatrixAt(k, this.m.makeScale(0, 0, 0));
    this.mesh.visible = any;
    this.shown = any;
    this.lit = Math.max(0, this.lit - dt / FLASH / this.big);
    this.blink *= Math.exp(-dt * 9);
    this.flash.visible = this.lit > 0;
    if (this.lit > 0) {
      // Behind the hull from the camera, so it shines out from under it and leaves the cat clear.
      this.flash.position.set(x, y - beam * 0.5, z);
      this.flash.scale.setScalar(beam * (0.9 + 0.4 * this.lit) * this.big);
      this.flash.material.opacity = 0.7 * this.lit;
    }
  }
}

/** The flash's picture: a soft round glow. */
function glow(): THREE.DataTexture {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = Math.hypot((i + 0.5) / n * 2 - 1, (j + 0.5) / n * 2 - 1);
    const v = Math.round(255 * Math.max(0, 1 - r) ** 1.6);
    data.set([v, v, v, 255], (j * n + i) * 4);
  }
  const t = new THREE.DataTexture(data, n, n);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
