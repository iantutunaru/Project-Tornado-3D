// The saucer, built when the page loads (TOR-T03-Q4, Q8): the old film saucer S2, a profile spun round its axis with lamps,
// legs and a trim, a see-through dome 60% of its width, and the cat's picture inside (TOR-Q44). All from numbers: a saucer
// look (TOR-T27) is another SaucerLook. The rim's radius is 1 and the dome's seat is at height 0; the scene scales it.
// Two meshes, the dome and the cat: four draws. Hull and lamps spin, the cat and the glass do not.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SHUT, type Mood } from '../ui/pilot.ts';

type Profile = readonly (readonly [radius: number, height: number])[];
export interface SaucerLook {
  hull: number;
  under: number;
  trim: number;
  lamp: number;
  /** The floor under the glass: dark, so the pale cat stands out on every hull. */
  floor: number;
  /** The dome's width as a share of the saucer's. */
  dome: number;
  /** From the dome's seat out to the rim, and from the rim back under. */
  top: Profile;
  bottom: Profile;
  lamps: number;
  legs: number;
}

export const SAUCER: SaucerLook = {
  hull: 0x1fa6b8, under: 0x12687c, trim: 0xe6edf4, lamp: 0xfff2c0, floor: 0x16243a,
  dome: 0.6,
  top: [[0, 0.02], [0.64, 0], [0.683, -0.13], [0.726, -0.17], [1, -0.27]],
  bottom: [[1, -0.27], [0.6, -0.36], [0.45, -0.52], [0, -0.56]],
  lamps: 10,
  legs: 3,
};

/** The poses in their picture (art/hero/pack.py), three to a row and two rows: each one's column and its row from the top;
 * a row's third is its blink, the calm cat's above, the sulk's below. */
export const POSE_CELL: Record<Mood, readonly [number, number]> = { idle: [0, 0], cheer: [1, 0], alarm: [0, 1], sulk: [1, 1] };

/** What is drawn last and in which order: the cat, then the glass over it. */
export const CAT_ORDER = 5;
export const DOME_ORDER = 6;

const SEGS = 28;
const FLINCH = 0.45;

/** One colour for a whole shape, its faces flat. */
function painted(geo: THREE.BufferGeometry, color: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute('uv');
  g.computeVertexNormals(); // no shared corners, so each face gets its own
  const n = g.getAttribute('position').count;
  const c = new THREE.Color(color);
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

const lathe = (p: Profile): THREE.BufferGeometry =>
  new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)).reverse(), SEGS);
const hoop = (r: number, thick: number, y: number): THREE.BufferGeometry =>
  new THREE.TorusGeometry(r, thick, 6, SEGS).rotateX(Math.PI / 2).translate(0, y, 0);
/** `n` balls in a ring. */
const balls = (n: number, size: number, r: number, y: number): THREE.BufferGeometry[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return new THREE.IcosahedronGeometry(size, 1).translate(Math.cos(a) * r, y, Math.sin(a) * r);
});

/** The lit parts and the glowing ones, each one mesh's shape. */
export function saucerShapes(look: SaucerLook): { lit: THREE.BufferGeometry; glow: THREE.BufferGeometry } {
  return {
    lit: mergeGeometries([
      painted(lathe(look.top), look.hull),
      painted(lathe(look.bottom), look.under),
      painted(hoop(look.dome + 0.09, 0.05, -0.06), look.trim),
      painted(hoop(look.dome, 0.03, 0.03), look.trim),
      ...balls(look.legs, 0.12, 0.62, -0.52).map((b) => painted(b, look.trim)),
    ]),
    glow: mergeGeometries([
      ...balls(look.lamps, 0.055, 0.84, -0.2).map((b) => painted(b, look.lamp)),
      painted(new THREE.CircleGeometry(look.dome, SEGS).rotateX(-Math.PI / 2).translate(0, 0.035, 0), look.floor),
    ]),
  };
}

/** The glass: clear in its middle, brighter at its edge, with one drawn glint, from the view's angle. */
function glass(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { tint: { value: new THREE.Color(0xbdf3ff) } },
    vertexShader: `varying vec3 n;
      void main() { n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 n; uniform vec3 tint;
      void main() {
        vec3 m = normalize(n);
        float e = 1.0 - clamp(m.z, 0.0, 1.0);
        float g = smoothstep(0.19, 0.12, distance(m.xy * vec2(1.0, 1.4), vec2(-0.5, 0.86)));
        gl_FragColor = vec4(mix(tint, vec3(1.0), max(g, e * 0.6)), max(0.14 + 0.62 * pow(e, 2.2), g * 0.85));
        #include <colorspace_fragment>
      }`,
  });
}

export class Saucer {
  readonly group = new THREE.Group();
  /** What spins. */
  readonly turn = new THREE.Group();
  /** What casts the one real shadow of the look L3. */
  readonly hull: THREE.Mesh;
  private readonly cat: THREE.Sprite;
  private readonly size: number;
  private readonly seat: number;
  private mood: Mood = 'idle';
  private shut = false;
  private t = 0;
  private hit = FLINCH;

  constructor(look: SaucerLook = SAUCER) {
    const { lit, glow } = saucerShapes(look);
    this.hull = new THREE.Mesh(lit, new THREE.MeshLambertMaterial({ vertexColors: true }));
    this.turn.add(this.hull, new THREE.Mesh(glow, new THREE.MeshBasicMaterial({ vertexColors: true })));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(look.dome, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass());
    dome.position.y = -0.01;
    dome.renderOrder = DOME_ORDER;
    // The cat always faces the camera; the floor and the hull cut it off below. Unseen until its picture is in.
    this.cat = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
    this.cat.renderOrder = CAT_ORDER;
    this.cat.visible = false;
    this.size = look.dome * 1.5;
    this.seat = look.dome * 0.36;
    this.group.add(this.turn, dome, this.cat);
    this.frame(0, 'idle');
  }

  /** The poses' picture, once loaded. */
  setPoses(tex: THREE.Texture): void {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.repeat.set(1 / 3, 0.5);
    this.cat.material.map = tex;
    this.cat.material.needsUpdate = true;
    this.cat.visible = true;
    this.showPose();
  }

  /** A bump against a building: the cat is jolted in its dome (TOR-T03-Q3). */
  flinch(): void { this.hit = 0; }

  private showPose(): void {
    const [col, row] = POSE_CELL[this.mood];
    this.cat.material.map?.offset.set((this.shut ? 2 : col) / 3, row === 0 ? 0.5 : 0); // a texture's rows count from its bottom
  }

  /** Each drawn frame: the mood's picture with the eyes `open` 0 to 1, and its small move in code; `lean` is how far the saucer
   * tips to the screen's right, radians: the cat, a picture that faces the camera, is turned by it (TOR-T23-Q1). */
  frame(dt: number, mood: Mood, open = 1, lean = 0): void {
    const shut = open < SHUT && (mood === 'idle' || mood === 'sulk');
    if (mood !== this.mood || shut !== this.shut) {
      if (mood !== this.mood) this.t = 0;
      this.mood = mood;
      this.shut = shut;
      this.showPose();
    }
    this.t += dt;
    this.hit = Math.min(FLINCH, this.hit + dt);
    const t = this.t;
    const pop = Math.exp(-t * 9) * Math.cos(t * 24); // a squash as the pose changes
    const hop = mood === 'cheer' ? Math.abs(Math.sin(t * Math.PI * 2.3)) : 0;
    const bob = mood === 'idle' ? Math.sin(t * Math.PI * 0.84) : 0;
    const jolt = (1 - this.hit / FLINCH) ** 2 * Math.sin(this.hit * 56);
    const shake = jolt + (mood === 'alarm' ? 0.18 * Math.sin(t * 82) : 0);
    this.cat.position.set(shake * 0.07 * this.size, this.seat + (hop * 0.07 + bob * 0.012) * this.size, 0);
    this.cat.scale.set(this.size * (1 + 0.08 * pop), this.size * (1 - 0.12 * pop), 1);
    this.cat.material.rotation = jolt * 0.25 - lean;
  }
}
